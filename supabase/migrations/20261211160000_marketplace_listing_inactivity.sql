alter table public.marketplace_listings add column listing_changed_at timestamptz;

create function public.marketplace_track_listing_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (new.title, new.snapshot->'price', new.snapshot->'listingType', new.snapshot->'description',
      new.snapshot->'pictures', new.snapshot->'attributes', new.snapshot->'shipping',
      new.snapshot->'condition')
      is distinct from
     (old.title, old.snapshot->'price', old.snapshot->'listingType', old.snapshot->'description',
      old.snapshot->'pictures', old.snapshot->'attributes', old.snapshot->'shipping',
      old.snapshot->'condition') then
    new.listing_changed_at := statement_timestamp();
  end if;
  return new;
end;
$$;
revoke all on function public.marketplace_track_listing_change() from public, anon, authenticated;
create trigger marketplace_track_listing_change before update of title, snapshot on public.marketplace_listings
for each row execute function public.marketplace_track_listing_change();

create table public.marketplace_listing_inactivity_snoozes (
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  dismissed_at timestamptz not null default now(),
  primary key (empresa_id, user_id, listing_id)
);
alter table public.marketplace_listing_inactivity_snoozes enable row level security;
revoke all on public.marketplace_listing_inactivity_snoozes from public, anon, authenticated;
grant select, insert, update on public.marketplace_listing_inactivity_snoozes to service_role;

create function public.marketplace_inactivity_timestamp(value text)
returns timestamptz language plpgsql stable strict set search_path = '' as $$
begin
  if value !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' then return null; end if;
  return value::timestamptz;
exception when invalid_datetime_format or datetime_field_overflow then return null;
end;
$$;
revoke all on function public.marketplace_inactivity_timestamp(text) from public, anon, authenticated;
grant execute on function public.marketplace_inactivity_timestamp(text) to service_role;

create function public.marketplace_listing_inactivity(p_empresa uuid, p_user uuid, p_listing uuid default null)
returns table(id uuid, title text, provider text, connection_id uuid, listing_code text, account_name text, since timestamptz)
language sql stable set search_path = '' as $$
  with paid_sales as (
    select s.connection_id, s.provider, line->>'listingId' as listing_code,
           max(coalesce(
             public.marketplace_inactivity_timestamp(s.snapshot->>'confirmedAt'),
             public.marketplace_inactivity_timestamp(s.snapshot->>'soldAt'),
             s.created_at
           )) as sale_at
    from public.marketplace_sales s
    cross join lateral jsonb_array_elements(
      case when jsonb_typeof(s.snapshot->'inventoryLines') = 'array' then s.snapshot->'inventoryLines' else '[]'::jsonb end
    ) line
    where s.empresa_id = p_empresa and s.status in ('paid','confirmed')
    group by s.connection_id, s.provider, line->>'listingId'
  ), candidates as (
    select l.id, l.title, l.provider, l.connection_id, l.provider_listing_id,
           coalesce(nullif(n.local_label,''), c.seller_name, c.seller_reference, l.provider_listing_id) as account_name,
           greatest(
             public.marketplace_inactivity_timestamp(l.snapshot->>'createdAt'),
             l.price_changed_at, l.listing_changed_at, sales.sale_at
           ) as since,
           a.dismissed_at
    from public.marketplace_listings l
    join public.marketplace_connections c on c.id = l.connection_id and c.empresa_id = l.empresa_id
    left join public.marketplace_connection_labels n on n.connection_id = c.id and n.empresa_id = c.empresa_id
    left join paid_sales sales on sales.connection_id = l.connection_id and sales.provider = l.provider and sales.listing_code = l.provider_listing_id
    left join public.marketplace_listing_inactivity_snoozes a on a.empresa_id = l.empresa_id and a.user_id = p_user and a.listing_id = l.id
    where l.empresa_id = p_empresa and l.status = 'active' and c.status = 'connected'
      and (p_listing is null or l.id = p_listing)
      and public.marketplace_inactivity_timestamp(l.snapshot->>'createdAt') is not null
  )
  select c.id, c.title, c.provider, c.connection_id, c.provider_listing_id, c.account_name, c.since
  from candidates c
  where greatest(c.since,c.dismissed_at) <= statement_timestamp() - interval '15 days'
  order by c.since, c.id;
$$;
revoke all on function public.marketplace_listing_inactivity(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.marketplace_listing_inactivity(uuid, uuid, uuid) to service_role;

create function public.marketplace_snooze_listing_inactivity(p_empresa uuid, p_user uuid, p_listing uuid)
returns void language sql volatile set search_path = '' as $$
  insert into public.marketplace_listing_inactivity_snoozes as stored (empresa_id,user_id,listing_id)
  select p_empresa,p_user,notice.id
  from public.marketplace_listing_inactivity(p_empresa,p_user,p_listing) notice
  on conflict (empresa_id,user_id,listing_id) do update set dismissed_at=excluded.dismissed_at
  where stored.dismissed_at <= statement_timestamp() - interval '15 days';
$$;
revoke all on function public.marketplace_snooze_listing_inactivity(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.marketplace_snooze_listing_inactivity(uuid, uuid, uuid) to service_role;
