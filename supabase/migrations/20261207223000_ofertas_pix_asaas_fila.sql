begin;

alter table public.ofertas_pix_asaas
  add column ambiente text not null default 'sandbox' check (ambiente in ('sandbox', 'producao')),
  add column conciliar_apos timestamptz not null default now();

create index ofertas_pix_asaas_fila
  on public.ofertas_pix_asaas (empresa_id, ambiente, conciliar_apos, id)
  where confirmado_em is null and cancelado_em is null and revisao_necessaria_em is null;

create function public.ofertas_retirar_lote_pix_asaas(p_empresa uuid, p_ambiente text, p_limite integer)
returns table (id uuid, referencia text, cliente_id text, valor_centavos integer, pagamento_id text)
language sql security definer set search_path = ''
as $$
  with lote as (
    select p.id
      from public.ofertas_pix_asaas p
      where p.empresa_id = p_empresa and p.ambiente = p_ambiente
        and p.confirmado_em is null and p.cancelado_em is null and p.revisao_necessaria_em is null
        and p.conciliar_apos <= now()
      order by p.conciliar_apos, p.id
      limit least(greatest(coalesce(p_limite, 1), 1), 20)
      for update skip locked
  )
  update public.ofertas_pix_asaas p
    set conciliar_apos = now() + interval '5 minutes'
    from lote where p.id = lote.id
    returning p.id, p.referencia, p.cliente_id, p.valor_centavos, p.pagamento_id;
$$;

revoke all on function public.ofertas_retirar_lote_pix_asaas(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_retirar_lote_pix_asaas(uuid,text,integer) to service_role;
commit;
