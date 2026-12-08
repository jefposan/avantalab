begin;

create function public.ofertas_retirar_lote_cartao_asaas(p_empresa uuid, p_ambiente text, p_limite integer)
returns table (id uuid, referencia text, checkout_id uuid, valor_centavos integer, carteira_id uuid, pode_encerrar boolean)
language sql security definer set search_path = ''
as $$
  with lote as (
    select p.id, c.checkout_id from public.ofertas_pix_asaas p
      join public.ofertas_checkout_cartao_asaas c on c.pedido_id = p.id
      where p.empresa_id = p_empresa and p.ambiente = p_ambiente and p.metodo = 'CREDIT_CARD'
        and p.confirmado_em is null and p.cancelado_em is null and p.revisao_necessaria_em is null
        and p.conciliar_apos <= now()
      order by p.conciliar_apos, p.id
      limit least(greatest(coalesce(p_limite, 1), 1), 20)
      for update of p skip locked
  )
  update public.ofertas_pix_asaas p set conciliar_apos = now() + interval '5 minutes'
    from lote where p.id = lote.id
    returning p.id, p.referencia, lote.checkout_id, p.valor_centavos, p.carteira_id,
      p.criado_em <= now() - interval '25 minutes';
$$;

revoke all on function public.ofertas_retirar_lote_cartao_asaas(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_retirar_lote_cartao_asaas(uuid,text,integer) to service_role;
commit;
