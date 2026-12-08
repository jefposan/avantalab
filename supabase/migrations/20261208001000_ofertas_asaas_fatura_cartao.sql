begin;

create table public.ofertas_fatura_cartao_asaas (
  pedido_id uuid primary key references public.ofertas_pix_asaas (id),
  pagamento_id text not null unique check (pagamento_id ~ '^pay_[a-zA-Z0-9_]{1,80}$'),
  parcelamento_id uuid unique,
  cliente_id text not null check (cliente_id ~ '^cus_[a-zA-Z0-9_]{1,80}$'),
  parcelas integer not null check (parcelas between 1 and 10),
  check ((parcelas = 1) = (parcelamento_id is null))
);
alter table public.ofertas_fatura_cartao_asaas enable row level security;
revoke all on public.ofertas_fatura_cartao_asaas from public, anon, authenticated;
grant select, insert on public.ofertas_fatura_cartao_asaas to service_role;

create function public.ofertas_vincular_fatura_cartao_asaas(
  p_pedido uuid, p_cliente text, p_pagamento text, p_parcelamento uuid, p_parcelas integer
) returns void language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
begin
  select * into strict pedido from public.ofertas_pix_asaas
    where id = p_pedido and metodo = 'CREDIT_CARD' and cancelado_em is null
    for update;
  if pedido.confirmado_em is not null or pedido.cliente_id not in ('fatura_cartao_pendente',p_cliente)
    or exists (select 1 from public.ofertas_checkout_cartao_asaas where pedido_id = p_pedido)
  then raise exception 'Pedido indisponível para vincular fatura.'; end if;

  insert into public.ofertas_fatura_cartao_asaas (pedido_id, cliente_id, pagamento_id, parcelamento_id, parcelas)
    values (p_pedido, p_cliente,p_pagamento,p_parcelamento,p_parcelas)
    on conflict (pedido_id) do nothing;
  if not exists (select 1 from public.ofertas_fatura_cartao_asaas f where f.pedido_id=p_pedido
    and f.cliente_id=p_cliente and f.pagamento_id=p_pagamento
    and f.parcelamento_id is not distinct from p_parcelamento and f.parcelas=p_parcelas)
  then raise exception 'Pedido já vinculado a outra fatura.'; end if;
  update public.ofertas_pix_asaas set cliente_id=p_cliente where id=p_pedido;
end;
$$;
revoke all on function public.ofertas_vincular_fatura_cartao_asaas(uuid,text,text,uuid,integer) from public, anon, authenticated;
grant execute on function public.ofertas_vincular_fatura_cartao_asaas(uuid,text,text,uuid,integer) to service_role;

create function public.ofertas_confirmar_fatura_cartao_asaas(
  p_pedido uuid, p_empresa uuid, p_ambiente text, p_carteira uuid,
  p_pagamento text, p_valor integer
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  pedido public.ofertas_pix_asaas%rowtype;
begin
  select * into strict pedido from public.ofertas_pix_asaas
    where id = p_pedido and empresa_id = p_empresa
      and ambiente = p_ambiente and metodo = 'CREDIT_CARD'
    for update;
  if pedido.valor_centavos is distinct from p_valor
    or pedido.carteira_id is distinct from p_carteira
    or not exists (select 1 from public.ofertas_fatura_cartao_asaas f
      where f.pedido_id = pedido.id and f.pagamento_id = p_pagamento
        and f.cliente_id = pedido.cliente_id)
  then
    raise exception 'A fatura de cartão não corresponde a este pedido.';
  end if;

  perform public.ofertas_vincular_pix_asaas(p_pedido, p_pagamento);
  perform public.ofertas_confirmar_pix_asaas(p_pedido, p_pagamento, p_valor);
end;
$$;
revoke all on function public.ofertas_confirmar_fatura_cartao_asaas(uuid,uuid,text,uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_confirmar_fatura_cartao_asaas(uuid,uuid,text,uuid,text,integer) to service_role;

commit;
