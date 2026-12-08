begin;
create function public.ofertas_reservar_checkout_fatura(
  p_pedido uuid, p_empresa uuid, p_produto uuid, p_estoque uuid,
  p_ator uuid, p_cliente text, p_valor integer, p_metodo text,
  p_carteira uuid, p_comprador_hash text, p_canal text, p_parcelas integer
) returns text language plpgsql security definer set search_path = ''
as $$
declare situacao text;
begin
  if p_parcelas is null or p_parcelas not between 1 and 10
    or p_cliente is distinct from 'fatura_cartao_pendente' or p_metodo is distinct from 'CREDIT_CARD'
  then raise exception 'Plano de fatura inválido.'; end if;
  situacao := public.ofertas_reservar_checkout_publico(p_pedido,p_empresa,p_produto,p_estoque,p_ator,
    p_cliente,p_valor,p_metodo,p_carteira,p_comprador_hash,p_canal);
  if situacao = 'novo' then
    update public.ofertas_pix_asaas set parcelas_fatura=p_parcelas where id=p_pedido;
  end if;
  return situacao;
end;
$$;
revoke all on function public.ofertas_reservar_checkout_fatura(uuid,uuid,uuid,uuid,uuid,text,integer,text,uuid,text,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_reservar_checkout_fatura(uuid,uuid,uuid,uuid,uuid,text,integer,text,uuid,text,text,integer) to service_role;


create function public.ofertas_liberar_fatura_sem_emissao(p_empresa uuid, p_pedido uuid)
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
    where id = p_pedido and empresa_id = p_empresa and ambiente = 'producao' and metodo = 'CREDIT_CARD'
      and cliente_id = 'fatura_cartao_pendente' and pagamento_id is null
      and cancelado_em is null and confirmado_em is null and revisao_necessaria_em is null
      and criado_em <= now() - interval '10 minutes'
    for update;
  if not found then return false; end if;

  -- O emissor só chama o Asaas após gravar o cliente no pedido ativo.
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
      raise exception 'A reserva da fatura não foi cancelada.';
    end if;
  end if;
  update public.ofertas_pix_asaas set cancelado_em = now() where id = pedido.id;
  return true;
end;
$$;

revoke all on function public.ofertas_liberar_fatura_sem_emissao(uuid,uuid) from public, anon, authenticated;
grant execute on function public.ofertas_liberar_fatura_sem_emissao(uuid,uuid) to service_role;

drop function public.ofertas_retirar_faturas_sem_vinculo(uuid);
create function public.ofertas_retirar_faturas_sem_vinculo(p_empresa uuid)
returns table (id uuid, carteira_id uuid, cliente_id text, valor_centavos integer, parcelas integer, requer_atencao boolean)
language sql security definer set search_path = ''
as $$
  with lote as (
    select p.id from public.ofertas_pix_asaas p
    where p.empresa_id = p_empresa and p.ambiente = 'producao' and p.metodo = 'CREDIT_CARD'
      and p.parcelas_fatura is not null and p.cancelado_em is null
      and p.confirmado_em is null and p.revisao_necessaria_em is null
      and p.conciliar_apos <= now() and p.criado_em < now() - interval '2 minutes'
      and not exists (select 1 from public.ofertas_fatura_cartao_asaas f where f.pedido_id = p.id)
    order by p.conciliar_apos, p.id limit 5 for update skip locked
  )
  update public.ofertas_pix_asaas p set conciliar_apos = now() + interval '5 minutes'
  from lote where p.id = lote.id
  returning p.id, p.carteira_id, p.cliente_id, p.valor_centavos, p.parcelas_fatura, p.criado_em < now() - interval '25 minutes';
$$;
revoke all on function public.ofertas_retirar_faturas_sem_vinculo(uuid) from public, anon, authenticated;
grant execute on function public.ofertas_retirar_faturas_sem_vinculo(uuid) to service_role;

commit;
