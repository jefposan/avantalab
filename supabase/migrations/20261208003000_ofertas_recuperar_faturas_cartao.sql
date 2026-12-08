begin;
alter table public.ofertas_pix_asaas
  add column parcelas_fatura integer check (parcelas_fatura between 1 and 10);

create function public.ofertas_retirar_faturas_sem_vinculo(p_empresa uuid)
returns table (id uuid, carteira_id uuid, cliente_id text, valor_centavos integer, parcelas integer)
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
  returning p.id, p.carteira_id, p.cliente_id, p.valor_centavos, p.parcelas_fatura;
$$;
revoke all on function public.ofertas_retirar_faturas_sem_vinculo(uuid) from public, anon, authenticated;
grant execute on function public.ofertas_retirar_faturas_sem_vinculo(uuid) to service_role;
commit;
