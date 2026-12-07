begin;

alter table public.ofertas_pix_asaas
  add column metodo text not null default 'PIX' check (metodo in ('PIX','CREDIT_CARD')),
  add column carteira_id uuid,
  add column comprador_hash text check (comprador_hash ~ '^[a-f0-9]{64}$'),
  add column canal text check (canal in ('online','saldao')),
  add column criado_em timestamptz not null default now();

update public.ofertas_pix_asaas p set metodo = 'CREDIT_CARD'
  where p.cliente_id = 'checkout_cartao'
     or exists (select 1 from public.ofertas_checkout_cartao_asaas c where c.pedido_id = p.id);

alter table public.ofertas_pix_asaas add check (
  ambiente <> 'producao' or (carteira_id is not null and comprador_hash is not null and canal is not null)
);
create index ofertas_checkout_comprador_ativo on public.ofertas_pix_asaas (empresa_id, comprador_hash, criado_em)
  where ambiente = 'producao' and confirmado_em is null and cancelado_em is null;

create function public.ofertas_reservar_checkout_publico(
  p_pedido uuid, p_empresa uuid, p_produto uuid, p_estoque uuid,
  p_ator uuid, p_cliente text, p_valor integer, p_metodo text,
  p_carteira uuid, p_comprador_hash text, p_canal text
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  existente public.ofertas_pix_asaas%rowtype;
begin
  if p_metodo is null or p_metodo not in ('PIX','CREDIT_CARD')
     or p_carteira is null or p_comprador_hash is null or p_comprador_hash !~ '^[a-f0-9]{64}$'
     or p_canal is null or p_canal not in ('online','saldao') then
    raise exception 'Dados do pedido inválidos.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || p_empresa::text, 0));
  select * into existente from public.ofertas_pix_asaas where id = p_pedido;
  if found then
    if existente.ambiente <> 'producao' or existente.empresa_id <> p_empresa
       or existente.metodo <> p_metodo or existente.canal <> p_canal
       or existente.carteira_id is distinct from p_carteira
       or existente.comprador_hash is distinct from p_comprador_hash
       or not exists (select 1 from public.marketplace_stock_reservations r
                      where r.id = existente.reserva_id and r.product_id = p_produto) then
      return 'conflito';
    end if;
    return 'existente';
  end if;

  if (select count(*) from public.ofertas_pix_asaas
    where empresa_id = p_empresa and ambiente = 'producao' and comprador_hash = p_comprador_hash
      and confirmado_em is null and cancelado_em is null and revisao_necessaria_em is null) >= 2 then
    return 'limite';
  end if;

  perform public.ofertas_reservar_pix_sandbox(p_pedido, p_empresa, p_produto, p_estoque, p_ator, p_cliente, p_valor);
  update public.ofertas_pix_asaas
    set ambiente = 'producao', metodo = p_metodo, carteira_id = p_carteira,
        comprador_hash = p_comprador_hash, canal = p_canal
    where id = p_pedido;
  return 'novo';
end;
$$;

revoke all on function public.ofertas_reservar_checkout_publico(uuid,uuid,uuid,uuid,uuid,text,integer,text,uuid,text,text) from public, anon, authenticated;
grant execute on function public.ofertas_reservar_checkout_publico(uuid,uuid,uuid,uuid,uuid,text,integer,text,uuid,text,text) to service_role;

create function public.ofertas_vincular_cliente_pix_publico(p_pedido uuid,p_cliente text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_cliente is null or p_cliente !~ '^cus_[a-zA-Z0-9_]{1,80}$' then
    raise exception 'Cliente Asaas inválido.';
  end if;
  update public.ofertas_pix_asaas
    set cliente_id = p_cliente
    where id = p_pedido and ambiente = 'producao' and metodo = 'PIX'
      and cliente_id in ('cliente_pix_pendente',p_cliente) and cancelado_em is null;
  if not found then raise exception 'Cliente Asaas divergente do pedido.'; end if;
end;
$$;
revoke all on function public.ofertas_vincular_cliente_pix_publico(uuid,text) from public, anon, authenticated;
grant execute on function public.ofertas_vincular_cliente_pix_publico(uuid,text) to service_role;

create or replace function public.ofertas_retirar_lote_pix_asaas(p_empresa uuid, p_ambiente text, p_limite integer)
returns table (id uuid, referencia text, cliente_id text, valor_centavos integer, pagamento_id text)
language sql security definer set search_path = ''
as $$
  with lote as (
    select p.id from public.ofertas_pix_asaas p
      where p.empresa_id = p_empresa and p.ambiente = p_ambiente
        and p.confirmado_em is null and p.cancelado_em is null and p.revisao_necessaria_em is null
        and p.conciliar_apos <= now() and p.metodo = 'PIX'
        and p.cliente_id <> 'checkout_cartao'
      order by p.conciliar_apos, p.id
      limit least(greatest(coalesce(p_limite, 1), 1), 20)
      for update skip locked
  )
  update public.ofertas_pix_asaas p set conciliar_apos = now() + interval '5 minutes'
    from lote where p.id = lote.id
    returning p.id, p.referencia, p.cliente_id, p.valor_centavos, p.pagamento_id;
$$;
commit;
