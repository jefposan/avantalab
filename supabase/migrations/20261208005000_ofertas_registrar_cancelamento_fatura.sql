begin;
alter table public.ofertas_fatura_cartao_asaas add column parcelas_cancelamento text[];

create function public.ofertas_registrar_cancelamento_fatura(p_pedido uuid, p_ids text[])
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if p_ids is null or exists (select 1 from unnest(p_ids) id where id is null or id !~ '^pay_[a-zA-Z0-9_]{1,80}$')
    or cardinality(p_ids) <> (select count(distinct id) from unnest(p_ids) id)
  then raise exception 'Cobranças inválidas para cancelamento.'; end if;
  update public.ofertas_fatura_cartao_asaas f set parcelas_cancelamento=p_ids
    from public.ofertas_pix_asaas p
    where f.pedido_id=p_pedido and p.id=f.pedido_id and p.ambiente='producao' and p.metodo='CREDIT_CARD'
      and p.confirmado_em is null and p.cancelado_em is null and p.revisao_necessaria_em is null
      and cardinality(p_ids)=f.parcelas and f.pagamento_id=any(p_ids)
      and (f.parcelas_cancelamento is null or f.parcelas_cancelamento=p_ids);
  if not found then raise exception 'Pedido divergente para cancelamento.'; end if;
end;
$$;
revoke all on function public.ofertas_registrar_cancelamento_fatura(uuid,text[]) from public, anon, authenticated;
grant execute on function public.ofertas_registrar_cancelamento_fatura(uuid,text[]) to service_role;
commit;
