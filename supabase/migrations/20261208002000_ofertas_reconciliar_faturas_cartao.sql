begin;

create function public.ofertas_cancelar_fatura_cartao_asaas(p_pedido uuid,p_pagamento text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
  reserva public.marketplace_stock_reservations%rowtype;
  resultado jsonb;
begin
  select * into strict pedido from public.ofertas_pix_asaas where id = p_pedido and ambiente = 'producao' and metodo = 'CREDIT_CARD' for update;
  if not exists (
    select 1 from public.ofertas_fatura_cartao_asaas c where c.pedido_id = pedido.id and c.pagamento_id = p_pagamento
  ) then
    raise exception 'Fatura de cartão divergente.';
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
revoke all on function public.ofertas_cancelar_fatura_cartao_asaas(uuid,text) from public, anon, authenticated;
grant execute on function public.ofertas_cancelar_fatura_cartao_asaas(uuid,text) to service_role;

create function public.ofertas_retirar_lote_faturas_cartao(p_empresa uuid)
returns table (id uuid, carteira_id uuid, pagamento_id text, parcelamento_id uuid,
  parcelas integer, cliente_id text, valor_centavos integer, pode_encerrar boolean)
language sql security definer set search_path = ''
as $$
  with lote as (
    select p.id from public.ofertas_pix_asaas p
    join public.ofertas_fatura_cartao_asaas f on f.pedido_id = p.id
    where p.empresa_id = p_empresa and p.ambiente = 'producao' and p.metodo = 'CREDIT_CARD'
      and p.confirmado_em is null and p.cancelado_em is null and p.revisao_necessaria_em is null
      and p.conciliar_apos <= now()
    order by p.conciliar_apos, p.id limit 5 for update of p skip locked
  )
  update public.ofertas_pix_asaas p set conciliar_apos = now() + interval '5 minutes'
  from lote join public.ofertas_fatura_cartao_asaas f on f.pedido_id = lote.id
  where p.id = lote.id
  returning p.id, p.carteira_id, f.pagamento_id, f.parcelamento_id, f.parcelas, f.cliente_id,
    p.valor_centavos, p.criado_em <= now() - interval '25 minutes';
$$;
revoke all on function public.ofertas_retirar_lote_faturas_cartao(uuid) from public, anon, authenticated;
grant execute on function public.ofertas_retirar_lote_faturas_cartao(uuid) to service_role;

commit;
