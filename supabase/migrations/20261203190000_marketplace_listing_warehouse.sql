-- Vínculo durável de anúncio a estoque físico. NULL preserva o Online legado.
begin;
set local lock_timeout='5s';
set local statement_timeout='120s';
alter table marketplace_product_links add column stock_warehouse_id uuid;
alter table marketplace_product_links add constraint marketplace_link_stock_warehouse_fk foreign key(empresa_id,stock_warehouse_id) references marketplace_warehouses(empresa_id,id);
alter table marketplace_inventory_events add column stock_warehouse_id uuid;
alter table marketplace_inventory_events add constraint marketplace_event_stock_warehouse_fk foreign key(empresa_id,stock_warehouse_id) references marketplace_warehouses(empresa_id,id);
alter table marketplace_warehouse_movements alter column actor_id drop not null;
alter table marketplace_warehouse_movements drop constraint marketplace_warehouse_movements_kind_check;
alter table marketplace_warehouse_movements add constraint marketplace_warehouse_movements_kind_check check(kind in ('create','rename','archive','online','add','set','transfer','reserve','reservation_cancel','sale','sale_reversal','withdraw','sale_return'));
create index marketplace_link_stock_warehouse on marketplace_product_links(empresa_id,stock_warehouse_id,product_id) where stock_warehouse_id is not null;

create function marketplace_is_open_box(snapshot jsonb) returns boolean language sql immutable set search_path=public as $$
 select coalesce(snapshot->>'condition'='open_box',false) or exists(
  select 1 from jsonb_array_elements(case when jsonb_typeof(snapshot->'attributes')='array' then snapshot->'attributes' else '[]'::jsonb end) a
  where a->>'id'='ITEM_CONDITION' and a->>'value_id'='46759135')
$$;
create function marketplace_pin_listing_warehouse() returns trigger language plpgsql security definer set search_path=public as $$
declare w marketplace_warehouses; v_id uuid;
begin
 if tg_op='UPDATE' and old.stock_warehouse_id is not null then
  if new.stock_warehouse_id is distinct from old.stock_warehouse_id or new.product_id<>old.product_id then raise exception 'O estoque de um anúncio vinculado exige reconciliação; não pode ser trocado silenciosamente.';end if;
 end if;
 if marketplace_is_open_box(new.source_snapshot) and new.stock_warehouse_id is null then
  if tg_op='UPDATE' then raise exception 'Anúncio existente exige reconciliação do vínculo Saldão.';end if;
  v_id:=nullif(new.source_snapshot->>'stockWarehouseId','')::uuid;
  if v_id is null then raise exception 'Confirme o estoque Saldão antes de vincular Caixa aberta.';end if;
  new.stock_warehouse_id:=v_id;
 end if;
 if new.stock_warehouse_id is not null then
  select * into w from marketplace_warehouses where empresa_id=new.empresa_id and id=new.stock_warehouse_id and archived_at is null;
  if not found or w.is_online then raise exception 'Estoque Saldão do anúncio indisponível.';end if;
  if new.provider<>'mercado_livre' then raise exception 'Vínculo de Saldão disponível somente no Mercado Livre.';end if;
 end if;
 return new;
end $$;
create trigger marketplace_pin_listing_warehouse before insert or update on marketplace_product_links for each row execute function marketplace_pin_listing_warehouse();

-- Online continua usando o núcleo existente. Um ajuste no Saldão não pode
-- autorizar aumento nem substituir uma pendência do Online (ou vice-versa).
do $patch$
declare original text; changed text;
begin
 original:=pg_get_functiondef('public.marketplace_enqueue_stock(uuid,uuid,boolean)'::regprocedure);
 changed:=replace(original,'join marketplace_inventory_settings s', 'and l.stock_warehouse_id is null and not marketplace_is_open_box(l.source_snapshot) join marketplace_inventory_settings s');
 if changed=original then raise exception 'Contrato da fila mudou.';end if;
 execute changed;
end $patch$;
create function marketplace_enqueue_specific_warehouse(p_company uuid,p_product uuid,p_warehouse uuid,p_increase boolean) returns void language plpgsql security definer set search_path=public as $$
begin
 insert into marketplace_inventory_outbox(link_id,empresa_id,product_id,desired_quantity,revision,allow_increase)
 select l.id,l.empresa_id,l.product_id,b.quantity,b.revision,p_increase
 from marketplace_product_links l
 join marketplace_warehouse_balances b on b.empresa_id=l.empresa_id and b.product_id=l.product_id and b.warehouse_id=l.stock_warehouse_id
 join marketplace_inventory_settings s on s.empresa_id=l.empresa_id and s.enabled
 join marketplace_products p on p.empresa_id=l.empresa_id and p.id=l.product_id and p.archived_at is null
 where l.empresa_id=p_company and l.product_id=p_product and l.stock_warehouse_id=p_warehouse
 and b.quantity is not null and b.confirmed_at is not null
 on conflict(link_id) do update set product_id=excluded.product_id,desired_quantity=excluded.desired_quantity,revision=excluded.revision,
 generation=gen_random_uuid(),allow_increase=excluded.allow_increase or (marketplace_inventory_outbox.state='pending' and marketplace_inventory_outbox.allow_increase and marketplace_inventory_outbox.product_id=excluded.product_id and marketplace_inventory_outbox.revision=excluded.revision and marketplace_inventory_outbox.desired_quantity=excluded.desired_quantity),
 state='pending',issue=null,attempts=0,next_attempt_at=now(),updated_at=now();
end $$;
create function marketplace_enqueue_link_warehouse() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.stock_warehouse_id is not null and (tg_op='INSERT' or new.stock_warehouse_id is distinct from old.stock_warehouse_id) then
  perform marketplace_enqueue_specific_warehouse(new.empresa_id,new.product_id,new.stock_warehouse_id,false);
 end if;
 return new;
end $$;
create trigger marketplace_enqueue_link_warehouse after insert or update on marketplace_product_links for each row execute function marketplace_enqueue_link_warehouse();

create function marketplace_enqueue_warehouse_stock() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if (tg_op='INSERT' or new.quantity is distinct from old.quantity) and exists(select 1 from marketplace_product_links where empresa_id=new.empresa_id and product_id=new.product_id and stock_warehouse_id=new.warehouse_id) then
  perform marketplace_enqueue_specific_warehouse(new.empresa_id,new.product_id,new.warehouse_id,tg_op='INSERT' or new.quantity>old.quantity);
 end if;
 return new;
end $$;
create trigger marketplace_enqueue_warehouse_stock after insert or update on marketplace_warehouse_balances for each row execute function marketplace_enqueue_warehouse_stock();

-- Cancelamento de reserva conserva recibo/revisão por estoque. Nunca usa
-- uma liberação Online para reativar anúncio Saldão.
create table marketplace_warehouse_reservation_releases (
 empresa_id uuid not null,product_id uuid not null,warehouse_id uuid not null,
 revision bigint not null,since_at timestamptz not null,created_at timestamptz not null default now(),
 primary key(empresa_id,product_id,warehouse_id),
 foreign key(empresa_id,product_id) references marketplace_products(empresa_id,id),
 foreign key(empresa_id,warehouse_id) references marketplace_warehouses(empresa_id,id)
);
alter table marketplace_warehouse_reservation_releases enable row level security;
revoke all on marketplace_warehouse_reservation_releases from public,anon,authenticated;
grant select,insert,update on marketplace_warehouse_reservation_releases to service_role;
create function marketplace_record_warehouse_reservation_release() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.status='cancelled' and old.status='active' and exists(select 1 from marketplace_warehouses where empresa_id=new.empresa_id and id=new.warehouse_id and not is_online) then
  insert into marketplace_warehouse_reservation_releases(empresa_id,product_id,warehouse_id,revision,since_at)
  select new.empresa_id,new.product_id,new.warehouse_id,b.revision,new.created_at from marketplace_warehouse_balances b
   where b.empresa_id=new.empresa_id and b.product_id=new.product_id and b.warehouse_id=new.warehouse_id
  on conflict(empresa_id,product_id,warehouse_id) do update set revision=excluded.revision,since_at=excluded.since_at,created_at=now();
 end if;
 return new;
end $$;
create trigger marketplace_record_warehouse_reservation_release after update on marketplace_stock_reservations for each row execute function marketplace_record_warehouse_reservation_release();

-- O evento fixa a origem na primeira aplicação. Cancelamentos e repetições
-- nunca consultam outro estoque, mesmo que o anúncio/cadastro mude depois.
create function marketplace_apply_warehouse_inventory_event(p_id uuid) returns void language plpgsql security definer set search_path=public as $$
declare e marketplace_inventory_events; s marketplace_inventory_settings; l marketplace_product_links; p marketplace_products; b marketplace_warehouse_balances; w marketplace_warehouses; sale marketplace_sales; qty integer; after_qty integer; safe_cancel boolean; kind_value text;
begin
 select * into e from marketplace_inventory_events where id=p_id for update;
 if not found then return;end if;
 select * into s from marketplace_inventory_settings where empresa_id=e.empresa_id and enabled;
 if not found then return;end if;
 if e.stock_warehouse_id is null then
  select * into l from marketplace_product_links where empresa_id=e.empresa_id and connection_id=e.connection_id and provider=e.provider and provider_listing_id=e.listing_id;
  if not found or l.stock_warehouse_id is null or e.state<>'pending' then return;end if;
  e.stock_warehouse_id:=l.stock_warehouse_id;e.product_id:=l.product_id;
  update marketplace_inventory_events set stock_warehouse_id=e.stock_warehouse_id,product_id=e.product_id where id=e.id;
 end if;
 select * into p from marketplace_products where empresa_id=e.empresa_id and id=e.product_id and archived_at is null for update;
 select * into w from marketplace_warehouses where empresa_id=e.empresa_id and id=e.stock_warehouse_id and not is_online and archived_at is null;
 select * into b from marketplace_warehouse_balances where empresa_id=e.empresa_id and product_id=e.product_id and warehouse_id=e.stock_warehouse_id for update;
 if p.id is null or w.id is null or b.quantity is null or b.confirmed_at is null then update marketplace_inventory_events set issue='stock_not_confirmed',updated_at=now() where id=e.id;return;end if;
 select * into sale from marketplace_sales where empresa_id=e.empresa_id and connection_id=e.connection_id and provider_order_id=e.order_id;
 safe_cancel:=coalesce(sale.status='cancelled' and sale.label_status='unavailable' and coalesce(sale.shipment_status,'') in ('','pending','not_verified','cancelled'),false);
 if e.state='applied' and sale.status='cancelled' then
  if not safe_cancel or e.issue='cancelled_requires_manual_return' then update marketplace_inventory_events set issue='cancelled_requires_manual_return',updated_at=now() where id=e.id;return;end if;
  qty:=e.applied_quantity;after_qty:=least(99999-b.reserved_quantity,b.quantity+qty);kind_value:='sale_reversal';
  update marketplace_inventory_events set state='reversed',issue=null,updated_at=now() where id=e.id;
 else
  if e.state in ('reversed','cancelled') and sale.status is distinct from 'cancelled' then e.state:='pending';end if;
  if e.state<>'pending' then return;end if;
  if sale.status='cancelled' then update marketplace_inventory_events set state='cancelled',issue=null,updated_at=now() where id=e.id;return;end if;
  if e.confirmed_at<=s.activated_at or e.confirmed_at<=b.confirmed_at then update marketplace_inventory_events set state='baseline',issue=null,updated_at=now() where id=e.id;return;end if;
  if e.variation_id<>'' then update marketplace_inventory_events set issue='variation_not_linked',updated_at=now() where id=e.id;return;end if;
  qty:=least(e.quantity,b.quantity);after_qty:=b.quantity-qty;kind_value:='sale';
  update marketplace_inventory_events set state='applied',applied_quantity=qty,shortfall=e.quantity-qty,issue=case when e.quantity>qty then 'insufficient_stock' end,updated_at=now() where id=e.id;
 end if;
 if qty>0 then
  update marketplace_warehouse_balances set quantity=after_qty,revision=revision+1,updated_at=now() where empresa_id=e.empresa_id and product_id=e.product_id and warehouse_id=e.stock_warehouse_id;
  insert into marketplace_warehouse_movements(empresa_id,product_id,warehouse_id,actor_id,kind,quantity,stock_before,stock_after,note,warehouse_name)
  values(e.empresa_id,e.product_id,w.id,null,kind_value,qty,b.quantity,after_qty,'Mercado Livre · '||e.order_id||' · '||e.listing_id,w.name);
 end if;
end $$;
do $patch$
declare original text; changed text;
begin
 original:=pg_get_functiondef('public.marketplace_apply_inventory_event(uuid)'::regprocedure);
 changed:=replace(original,'if not found then return; end if;', 'if not found then return; end if;
  if e.state=''pending'' and exists(select 1 from marketplace_product_links x where x.empresa_id=e.empresa_id and x.connection_id=e.connection_id and x.provider=e.provider and x.provider_listing_id=e.listing_id and x.stock_warehouse_id is null and marketplace_is_open_box(x.source_snapshot)) then
   update marketplace_inventory_events set issue=''saldao_link_required'',updated_at=now() where id=e.id;return;
  end if;
  if e.stock_warehouse_id is not null or (e.state=''pending'' and exists(select 1 from marketplace_product_links x where x.empresa_id=e.empresa_id and x.connection_id=e.connection_id and x.provider=e.provider and x.provider_listing_id=e.listing_id and x.stock_warehouse_id is not null)) then
   perform marketplace_apply_warehouse_inventory_event(p_id);return;
  end if;');
 if changed=original then raise exception 'Contrato de eventos mudou.';end if;execute changed;
end $patch$;
create function marketplace_guard_linked_warehouse() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if (new.archived_at is distinct from old.archived_at or new.is_online is distinct from old.is_online) and exists(select 1 from marketplace_product_links where empresa_id=old.empresa_id and stock_warehouse_id=old.id) then raise exception 'Estoque vinculado a anúncios: revise os vínculos antes de arquivar ou trocar para Online.';end if;
 return new;
end $$;
create trigger marketplace_guard_linked_warehouse before update on marketplace_warehouses for each row execute function marketplace_guard_linked_warehouse();
revoke all on function marketplace_is_open_box(jsonb),marketplace_record_warehouse_reservation_release(),marketplace_pin_listing_warehouse(),marketplace_enqueue_specific_warehouse(uuid,uuid,uuid,boolean),marketplace_enqueue_link_warehouse(),marketplace_enqueue_warehouse_stock(),marketplace_apply_warehouse_inventory_event(uuid),marketplace_guard_linked_warehouse() from public,anon,authenticated;
grant execute on function marketplace_apply_warehouse_inventory_event(uuid) to service_role;
-- Realtime é invalidação de leitura; não transporta autorização de escrita.
do $$ begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='marketplace_warehouse_balances') then alter publication supabase_realtime add table marketplace_warehouse_balances;end if;
end $$;
create function marketplace_stock_read_allowed(p_company uuid) returns boolean language sql stable security definer set search_path=public as $$
 select auth.uid() is not null and marketplace_price_reference_allowed(p_company,auth.uid())
$$;
revoke all on function marketplace_stock_read_allowed(uuid) from public,anon;
grant execute on function marketplace_stock_read_allowed(uuid) to authenticated;
grant select on marketplace_warehouse_balances to authenticated;
create policy marketplace_stock_live_read on marketplace_warehouse_balances for select to authenticated using(marketplace_stock_read_allowed(empresa_id));
notify pgrst,'reload schema';
commit;
