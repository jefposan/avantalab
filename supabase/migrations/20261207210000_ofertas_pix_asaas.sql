begin;

create table public.ofertas_pix_asaas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null,
  reserva_id uuid not null unique,
  pagamento_id text unique check (pagamento_id ~ '^pay_[a-zA-Z0-9_]{1,80}$'),
  cliente_id text not null,
  referencia text not null unique,
  valor_centavos integer not null check (valor_centavos > 0),
  venda_id uuid,
  confirmado_em timestamptz,
  revisao_necessaria_em timestamptz,
  foreign key (empresa_id, reserva_id)
    references public.marketplace_stock_reservations (empresa_id, id),
  foreign key (empresa_id, venda_id)
    references public.marketplace_direct_sales (empresa_id, id),
  check ((venda_id is null) = (confirmado_em is null)),
  check (venda_id is null or revisao_necessaria_em is null)
);

alter table public.ofertas_pix_asaas enable row level security;
revoke all on public.ofertas_pix_asaas from public, anon, authenticated;
grant select, insert on public.ofertas_pix_asaas to service_role;

-- Apenas a primeira execução pode enviar o POST ao provedor. As demais
-- consultam a referência, inclusive se a resposta do primeiro POST se perdeu.
create function public.ofertas_reservar_pix_sandbox(
  p_pedido uuid, p_empresa uuid, p_produto uuid, p_estoque uuid,
  p_ator uuid, p_cliente text, p_valor integer
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  revisao integer;
  reserva uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || p_empresa::text, 0));
  if exists (select 1 from public.ofertas_pix_asaas where id = p_pedido) then
    if not exists (
      select 1 from public.ofertas_pix_asaas p
      join public.marketplace_stock_reservations r on r.id = p.reserva_id and r.empresa_id = p.empresa_id
      where p.id = p_pedido and p.empresa_id = p_empresa and r.product_id = p_produto
        and r.warehouse_id = p_estoque and p.cliente_id = p_cliente and p.valor_centavos = p_valor
        and r.status in ('active','sold')
    ) then
      raise exception 'A tentativa diverge do pedido ou a reserva foi encerrada.';
    end if;
    return false;
  end if;
  select b.revision into revisao from public.marketplace_warehouse_balances b
    where b.empresa_id = p_empresa and b.product_id = p_produto and b.warehouse_id = p_estoque
      and b.quantity >= 1;
  if not found then raise exception 'Oferta sem saldo disponível.'; end if;
  reserva := (public.marketplace_reservation_command(
    p_empresa, p_ator, 'reserve',
    jsonb_build_object('productId', p_produto, 'warehouseId', p_estoque, 'revision', revisao,
      'quantity', 1, 'buyer', 'Pedido Pix do PWA', 'note', p_pedido::text), p_pedido
  )->>'reservationId')::uuid;
  insert into public.ofertas_pix_asaas (id, empresa_id, reserva_id, cliente_id, referencia, valor_centavos)
    values (p_pedido, p_empresa, reserva, p_cliente, p_pedido::text, p_valor);
  return true;
end;
$$;
revoke all on function public.ofertas_reservar_pix_sandbox(uuid,uuid,uuid,uuid,uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_reservar_pix_sandbox(uuid,uuid,uuid,uuid,uuid,text,integer) to service_role;

create function public.ofertas_vincular_pix_asaas(p_pedido uuid, p_pagamento text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_pagamento is null or p_pagamento !~ '^pay_[a-zA-Z0-9_]{1,80}$' then
    raise exception 'Identificador de cobrança inválido.';
  end if;
  update public.ofertas_pix_asaas set pagamento_id = p_pagamento
    where id = p_pedido and (pagamento_id is null or pagamento_id = p_pagamento);
  if not found then raise exception 'Pedido Pix ausente ou com outra cobrança.'; end if;
end;
$$;
revoke all on function public.ofertas_vincular_pix_asaas(uuid,text) from public, anon, authenticated;
grant execute on function public.ofertas_vincular_pix_asaas(uuid,text) to service_role;

create function public.ofertas_confirmar_pix_asaas(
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
  if pedido.pagamento_id is distinct from p_pagamento
     or pedido.valor_centavos is distinct from p_valor_centavos then
    raise exception 'A cobrança não corresponde ao pedido Pix.';
  end if;
  if pedido.confirmado_em is not null or pedido.revisao_necessaria_em is not null then
    return;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || pedido.empresa_id::text, 0));
  select * into strict reserva from public.marketplace_stock_reservations
    where empresa_id = pedido.empresa_id and id = pedido.reserva_id for update;
  if reserva.status <> 'active' then
    update public.ofertas_pix_asaas set revisao_necessaria_em = now() where id = pedido.id;
    return;
  end if;
  if pedido.valor_centavos % reserva.quantity <> 0 then
    raise exception 'O valor Pix não corresponde à quantidade reservada.';
  end if;

  resultado := public.marketplace_reservation_command(
    pedido.empresa_id, reserva.actor_id, 'sell',
    jsonb_build_object('reservationId', reserva.id, 'reservationRevision', reserva.revision,
      'unitPriceCents', pedido.valor_centavos / reserva.quantity,
      'soldOn', (now() at time zone 'America/Sao_Paulo')::date), gen_random_uuid()
  );
  if resultado->>'status' is distinct from 'sold' or resultado->>'saleId' is null then
    raise exception 'A reserva Pix não foi convertida em venda.';
  end if;
  update public.ofertas_pix_asaas
    set venda_id = (resultado->>'saleId')::uuid, confirmado_em = now() where id = pedido.id;
end;
$$;

revoke all on function public.ofertas_confirmar_pix_asaas(uuid,text,integer) from public, anon, authenticated;
grant execute on function public.ofertas_confirmar_pix_asaas(uuid,text,integer) to service_role;
commit;
