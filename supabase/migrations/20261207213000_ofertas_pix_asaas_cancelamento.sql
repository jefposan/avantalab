begin;

alter table public.ofertas_pix_asaas add column cancelado_em timestamptz;
alter table public.ofertas_pix_asaas add check (cancelado_em is null or venda_id is null);

create function public.ofertas_cancelar_pix_asaas(
  p_pedido uuid, p_pagamento text, p_valor_centavos integer
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
  reserva public.marketplace_stock_reservations%rowtype;
  resultado jsonb;
begin
  select * into strict pedido from public.ofertas_pix_asaas where id = p_pedido for update;
  if pedido.pagamento_id is null or pedido.pagamento_id is distinct from p_pagamento
     or pedido.valor_centavos is distinct from p_valor_centavos then
    raise exception 'A cobrança não corresponde ao pedido Pix.';
  end if;
  if pedido.confirmado_em is not null or pedido.cancelado_em is not null
     or pedido.revisao_necessaria_em is not null then
    return;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || pedido.empresa_id::text, 0));
  select * into strict reserva from public.marketplace_stock_reservations
    where empresa_id = pedido.empresa_id and id = pedido.reserva_id for update;
  if reserva.status = 'sold' then
    return;
  end if;
  if reserva.status = 'active' then
    resultado := public.marketplace_reservation_command(
      pedido.empresa_id, reserva.actor_id, 'cancel',
      jsonb_build_object('reservationId', reserva.id, 'reservationRevision', reserva.revision),
      gen_random_uuid()
    );
    if resultado->>'status' is distinct from 'cancelled' then
      raise exception 'A reserva Pix não foi cancelada.';
    end if;
  end if;
  update public.ofertas_pix_asaas set cancelado_em = now() where id = pedido.id;
end;
$$;

revoke all on function public.ofertas_cancelar_pix_asaas(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_cancelar_pix_asaas(uuid,text,integer) to service_role;
commit;
