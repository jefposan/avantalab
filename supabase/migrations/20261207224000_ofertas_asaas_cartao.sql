begin;
create table public.ofertas_checkout_cartao_asaas (
  pedido_id uuid primary key references public.ofertas_pix_asaas (id),
  checkout_id uuid not null unique
);
alter table public.ofertas_checkout_cartao_asaas enable row level security;
revoke all on public.ofertas_checkout_cartao_asaas from public, anon, authenticated;
grant select, insert on public.ofertas_checkout_cartao_asaas to service_role;

create function public.ofertas_confirmar_cartao_asaas(
  p_pedido uuid, p_checkout uuid, p_pagamento text, p_valor_centavos integer
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
begin
  select * into strict pedido from public.ofertas_pix_asaas where id = p_pedido for update;
  if pedido.valor_centavos is distinct from p_valor_centavos or not exists (
    select 1 from public.ofertas_checkout_cartao_asaas c
      where c.pedido_id = pedido.id and c.checkout_id = p_checkout
  ) then
    raise exception 'A cobrança não corresponde ao pedido de cartão.';
  end if;
  perform public.ofertas_vincular_pix_asaas(p_pedido, p_pagamento);
  perform public.ofertas_confirmar_pix_asaas(p_pedido, p_pagamento, p_valor_centavos);
end;
$$;
revoke all on function public.ofertas_confirmar_cartao_asaas(uuid,uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_confirmar_cartao_asaas(uuid,uuid,text,integer) to service_role;

create function public.ofertas_cancelar_cartao_asaas(p_pedido uuid,p_checkout uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
  reserva public.marketplace_stock_reservations%rowtype;
  resultado jsonb;
begin
  select * into strict pedido from public.ofertas_pix_asaas where id = p_pedido for update;
  if not exists (
    select 1 from public.ofertas_checkout_cartao_asaas c where c.pedido_id = pedido.id and c.checkout_id = p_checkout
  ) then
    raise exception 'Checkout de cartão divergente.';
  end if;
  if pedido.confirmado_em is not null or pedido.cancelado_em is not null
     or pedido.revisao_necessaria_em is not null or pedido.pagamento_id is not null then
    return;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || pedido.empresa_id::text, 0));
  select * into strict reserva from public.marketplace_stock_reservations
    where empresa_id = pedido.empresa_id and id = pedido.reserva_id for update;
  if reserva.status = 'sold' then return; end if;
  if reserva.status = 'active' then
    resultado := public.marketplace_reservation_command(
      pedido.empresa_id, reserva.actor_id, 'cancel',
      jsonb_build_object('reservationId', reserva.id, 'reservationRevision', reserva.revision), gen_random_uuid()
    );
    if resultado->>'status' is distinct from 'cancelled' then raise exception 'Não foi possível cancelar a reserva.'; end if;
  end if;
  update public.ofertas_pix_asaas set cancelado_em = now() where id = pedido.id;
end;
$$;
revoke all on function public.ofertas_cancelar_cartao_asaas(uuid,uuid) from public, anon, authenticated;
grant execute on function public.ofertas_cancelar_cartao_asaas(uuid,uuid) to service_role;

create or replace function public.ofertas_retirar_lote_pix_asaas(p_empresa uuid, p_ambiente text, p_limite integer)
returns table (id uuid, referencia text, cliente_id text, valor_centavos integer, pagamento_id text)
language sql security definer set search_path = ''
as $$
  with lote as (
    select p.id from public.ofertas_pix_asaas p
      where p.empresa_id = p_empresa and p.ambiente = p_ambiente
        and p.confirmado_em is null and p.cancelado_em is null and p.revisao_necessaria_em is null
        and p.conciliar_apos <= now()
        and p.cliente_id <> 'checkout_cartao'
        and not exists (select 1 from public.ofertas_checkout_cartao_asaas c where c.pedido_id = p.id)
      order by p.conciliar_apos, p.id
      limit least(greatest(coalesce(p_limite, 1), 1), 20)
      for update skip locked
  )
  update public.ofertas_pix_asaas p set conciliar_apos = now() + interval '5 minutes'
    from lote where p.id = lote.id
    returning p.id, p.referencia, p.cliente_id, p.valor_centavos, p.pagamento_id;
$$;
commit;
