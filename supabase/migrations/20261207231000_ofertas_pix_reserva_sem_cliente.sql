begin;

create function public.ofertas_liberar_pix_sem_cliente(p_empresa uuid, p_pedido uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
  reserva public.marketplace_stock_reservations%rowtype;
  resultado jsonb;
begin
  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || p_empresa::text, 0));
  select * into pedido from public.ofertas_pix_asaas
    where id = p_pedido and empresa_id = p_empresa and ambiente = 'producao' and metodo = 'PIX'
      and cliente_id = 'cliente_pix_pendente' and pagamento_id is null
      and cancelado_em is null and confirmado_em is null and revisao_necessaria_em is null
      and criado_em <= now() - interval '10 minutes'
    for update;
  if not found then return false; end if;

  -- Criar a cobrança exige antes vincular o cliente ao pedido ainda ativo.
  select * into strict reserva from public.marketplace_stock_reservations
    where id = pedido.reserva_id and empresa_id = p_empresa for update;
  if reserva.status = 'sold' then return false; end if;
  if reserva.status = 'active' then
    resultado := public.marketplace_reservation_command(
      p_empresa, reserva.actor_id, 'cancel',
      jsonb_build_object('reservationId', reserva.id, 'reservationRevision', reserva.revision),
      gen_random_uuid()
    );
    if resultado->>'status' is distinct from 'cancelled' then
      raise exception 'A reserva Pix não foi cancelada.';
    end if;
  end if;
  update public.ofertas_pix_asaas set cancelado_em = now() where id = pedido.id;
  return true;
end;
$$;

revoke all on function public.ofertas_liberar_pix_sem_cliente(uuid,uuid) from public, anon, authenticated;
grant execute on function public.ofertas_liberar_pix_sem_cliente(uuid,uuid) to service_role;

commit;
