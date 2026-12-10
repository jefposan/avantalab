begin;

create table public.marketplace_price_sale_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null
);
alter table public.marketplace_price_sale_push_subscriptions enable row level security;
revoke all on public.marketplace_price_sale_push_subscriptions from public, anon, authenticated;
grant select, insert, update, delete on public.marketplace_price_sale_push_subscriptions to service_role;

create table public.marketplace_price_sale_push_jobs (
  sale_id uuid not null references public.marketplace_sales(id) on delete cascade,
  subscription_id uuid not null references public.marketplace_price_sale_push_subscriptions(id) on delete cascade,
  available_at timestamptz not null default now(),
  attempts integer not null default 0,
  sent_at timestamptz,
  primary key (sale_id, subscription_id)
);
create index marketplace_price_sale_push_pending on public.marketplace_price_sale_push_jobs(available_at)
  where sent_at is null and attempts < 5;
alter table public.marketplace_price_sale_push_jobs enable row level security;
revoke all on public.marketplace_price_sale_push_jobs from public, anon, authenticated;
grant select, update, delete on public.marketplace_price_sale_push_jobs to service_role;

create function public.enqueue_marketplace_price_sale_push()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not (new.status = 'paid' or (new.provider = 'magalu' and new.status = 'confirmed')) then return new; end if;
  if tg_op = 'UPDATE' then
    if old.status = 'paid' or (old.provider = 'magalu' and old.status = 'confirmed') then return new; end if;
  end if;
  if coalesce(nullif(new.snapshot->>'confirmedAt', ''), nullif(new.snapshot->>'soldAt', '')) is null then return new; end if;
  begin
    if coalesce(nullif(new.snapshot->>'confirmedAt', ''), new.snapshot->>'soldAt')::timestamptz < now() - interval '24 hours' then return new; end if;
  exception when invalid_datetime_format or datetime_field_overflow then return new;
  end;
  insert into public.marketplace_price_sale_push_jobs(sale_id, subscription_id)
    select new.id, s.id from public.marketplace_price_sale_push_subscriptions s where s.empresa_id = new.empresa_id
  on conflict do nothing;
  return new;
end;
$$;
revoke all on function public.enqueue_marketplace_price_sale_push() from public, anon, authenticated;
create trigger marketplace_price_sale_push after insert or update of status on public.marketplace_sales
for each row execute function public.enqueue_marketplace_price_sale_push();

create function public.claim_marketplace_price_sale_push()
returns setof public.marketplace_price_sale_push_jobs language sql security definer set search_path = '' as $$
  with batch as (
    select sale_id, subscription_id from public.marketplace_price_sale_push_jobs
    where sent_at is null and attempts < 5 and available_at <= now()
    order by available_at, sale_id, subscription_id limit 20 for update skip locked
  )
  update public.marketplace_price_sale_push_jobs j
    set attempts = j.attempts + 1, available_at = now() + interval '5 minutes'
    from batch b where j.sale_id = b.sale_id and j.subscription_id = b.subscription_id
    returning j.*;
$$;
revoke all on function public.claim_marketplace_price_sale_push() from public, anon, authenticated;
grant execute on function public.claim_marketplace_price_sale_push() to service_role;

commit;
