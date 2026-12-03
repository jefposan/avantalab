-- SOMENTE LEITURA. Executar antes de autorizar/aplicar a migração de Saldão.
-- Não aplica SQL histórico, não altera estoque e não ativa o agendador.
begin read only;
select 'enqueue_contract' as check_name,
 coalesce(position('join marketplace_inventory_settings s' in pg_get_functiondef(to_regprocedure('public.marketplace_enqueue_stock(uuid,uuid,boolean)')))>0,false) as ready
union all select 'event_contract',
 coalesce(position('if not found then return; end if;' in pg_get_functiondef(to_regprocedure('public.marketplace_apply_inventory_event(uuid)')))>0,false)
union all select 'warehouses',to_regclass('public.marketplace_warehouses') is not null
union all select 'warehouse_balances',to_regclass('public.marketplace_warehouse_balances') is not null
union all select 'stock_reservations',to_regclass('public.marketplace_stock_reservations') is not null
union all select 'inventory_outbox',to_regclass('public.marketplace_inventory_outbox') is not null
union all select 'read_permission',to_regprocedure('public.marketplace_price_reference_allowed(uuid,uuid)') is not null
union all select 'realtime_publication',exists(select 1 from pg_publication where pubname='supabase_realtime');

select table_name,column_name from information_schema.columns
 where table_schema='public' and
 ((table_name='marketplace_warehouse_balances' and column_name in ('reserved_quantity','revision','confirmed_at'))
 or (table_name in ('marketplace_product_links','marketplace_inventory_events') and column_name='stock_warehouse_id'))
 order by table_name,column_name;

-- Identificar vínculos preexistentes que exigem reconciliação administrativa.
-- A extração jsonb funciona tanto antes quanto depois da coluna nova existir.
select l.empresa_id,l.product_id,l.connection_id,l.provider_listing_id,l.status,
 to_jsonb(l)->>'stock_warehouse_id' as stock_warehouse_id
 from public.marketplace_product_links l
 where l.provider='mercado_livre' and
 (l.source_snapshot->>'condition'='open_box' or exists(
  select 1 from jsonb_array_elements(case when jsonb_typeof(l.source_snapshot->'attributes')='array' then l.source_snapshot->'attributes' else '[]'::jsonb end) a
  where a->>'id'='ITEM_CONDITION' and a->>'value_id'='46759135'))
 order by l.empresa_id,l.product_id,l.connection_id;

select empresa_id,enabled,activated_at from public.marketplace_inventory_settings order by empresa_id;
select state,count(*) as jobs from public.marketplace_inventory_outbox group by state order by state;
-- Confere existência do agendador sem depender de o schema cron estar instalado.
select exists(select 1 from pg_namespace where nspname='cron') as cron_schema_present;
commit;
