alter table public.marketplace_products add column clearance_price_changed_at timestamptz;
alter table public.marketplace_listings add column price_changed_at timestamptz;

create function public.marketplace_track_channel_price_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_table_name = 'marketplace_products' then
    if new.clearance_price_cents is distinct from old.clearance_price_cents then
      new.clearance_price_changed_at := statement_timestamp();
    end if;
  elsif new.snapshot->'price' is distinct from old.snapshot->'price' then
    new.price_changed_at := statement_timestamp();
  end if;
  return new;
end;
$$;
revoke all on function public.marketplace_track_channel_price_change() from public, anon, authenticated;

create trigger marketplace_track_clearance_price
before update of clearance_price_cents on public.marketplace_products
for each row execute function public.marketplace_track_channel_price_change();

create trigger marketplace_track_listing_price
before update of snapshot on public.marketplace_listings
for each row execute function public.marketplace_track_channel_price_change();

create function public.marketplace_catalog_online_prices(p_empresa_id uuid, p_products uuid[])
returns table(product_id uuid, listing_id text, account text, price numeric, changed_at timestamptz, fee numeric, freight numeric)
language sql stable set search_path = '' as $$
  select link.product_id, item.provider_listing_id, coalesce(nullif(names.local_label,''),conn.seller_name,conn.seller_reference,item.provider_listing_id),
         (item.snapshot->>'price')::numeric, item.price_changed_at,
         case when jsonb_typeof(item.snapshot->'feeEstimate') = 'number' then (item.snapshot->>'feeEstimate')::numeric end,
         case when jsonb_typeof(item.snapshot->'freightEstimate') = 'number' then (item.snapshot->>'freightEstimate')::numeric end
  from public.marketplace_product_links link
  join public.marketplace_listings item using (empresa_id, connection_id, provider, provider_listing_id)
  join public.marketplace_connections conn on conn.id = link.connection_id and conn.empresa_id = link.empresa_id
  left join public.marketplace_connection_labels names on names.connection_id = conn.id and names.empresa_id = conn.empresa_id
  left join public.marketplace_warehouses w on w.id = link.stock_warehouse_id and w.empresa_id = link.empresa_id
  where link.empresa_id = p_empresa_id and link.product_id = any(p_products)
    and link.provider = 'mercado_livre' and link.status = 'active' and item.status = 'active'
    and conn.status = 'connected' and (link.stock_warehouse_id is null or (w.is_online and w.archived_at is null))
    and item.snapshot->>'currency' = 'BRL' and jsonb_typeof(item.snapshot->'price') = 'number';
$$;
revoke all on function public.marketplace_catalog_online_prices(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.marketplace_catalog_online_prices(uuid, uuid[]) to service_role;

create function public.marketplace_catalog_clearance_post_prices(p_empresa_id uuid, p_products uuid[])
returns table(product_id uuid, price_cents numeric)
language sql stable set search_path = '' as $$
  select latest.product_id, latest.price
  from (
    select distinct on (p.product_id) p.product_id,
      case when jsonb_typeof(p.draft->'priceCents') = 'number' then (p.draft->>'priceCents')::numeric end as price
    from public.marketplace_product_posts p
    where p.empresa_id = p_empresa_id and p.product_id = any(p_products)
    order by p.product_id, p.revision desc
  ) latest
  where latest.price between 1 and 999999999 and trunc(latest.price) = latest.price;
$$;
revoke all on function public.marketplace_catalog_clearance_post_prices(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.marketplace_catalog_clearance_post_prices(uuid, uuid[]) to service_role;
