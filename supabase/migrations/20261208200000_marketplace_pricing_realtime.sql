-- Transmite somente o identificador. Os valores continuam nas APIs autenticadas.
create function public.marketplace_pricing_topic_allowed(p_topic text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.usuarios_empresa u
    where u.user_id = auth.uid() and u.status = 'ativo'
      and p_topic = 'marketplace-pricing:' || u.empresa_id::text
  ) or exists (
    select 1 from public.marketplace_price_users u
    where u.user_id = auth.uid() and u.ativo
      and p_topic = 'marketplace-pricing:' || u.empresa_id::text
  );
$$;
revoke execute on function public.marketplace_pricing_topic_allowed(text) from public, anon;
grant execute on function public.marketplace_pricing_topic_allowed(text) to authenticated;

create policy marketplace_pricing_receive on realtime.messages
for select to authenticated
using (
  extension = 'broadcast'
  and (select public.marketplace_pricing_topic_allowed(realtime.topic()))
);

create function public.marketplace_notify_pricing()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if old.unit_cost_cents is distinct from new.unit_cost_cents
    or old.price_cents is distinct from new.price_cents then
    perform realtime.send(jsonb_build_object('productId', new.id), 'pricing_changed',
      'marketplace-pricing:' || new.empresa_id::text, true);
  end if;
  return null;
end;
$$;
revoke execute on function public.marketplace_notify_pricing() from public, anon, authenticated;

create trigger marketplace_pricing_changed
after update of price_cents, unit_cost_cents on public.marketplace_products
for each row execute function public.marketplace_notify_pricing();

create function public.marketplace_notify_listing_pricing()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if old.snapshot->'price' is distinct from new.snapshot->'price'
    or old.snapshot->'feeEstimate' is distinct from new.snapshot->'feeEstimate'
    or old.snapshot->'freightEstimate' is distinct from new.snapshot->'freightEstimate' then
    perform realtime.send(jsonb_build_object('connectionId', new.connection_id, 'listingId', new.provider_listing_id),
      'listing_pricing_changed', 'marketplace-pricing:' || new.empresa_id::text, true);
  end if;
  return null;
end;
$$;
revoke execute on function public.marketplace_notify_listing_pricing() from public, anon, authenticated;

create trigger marketplace_listing_pricing_changed
after update of snapshot on public.marketplace_listings
for each row execute function public.marketplace_notify_listing_pricing();
