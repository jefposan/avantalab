begin;

alter table public.ofertas_checkout_cartao_asaas add column checkout_url text;

create table public.ofertas_compradores (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  nome text not null check (char_length(nome) between 5 and 120),
  celular text not null unique check (celular ~ '^\+55[1-9][0-9]9[0-9]{8}$'),
  celular_confirmado_em timestamptz not null default now(),
  aceite_versao text not null,
  aceite_em timestamptz not null default now()
);

create table public.ofertas_comprador_sms (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  celular text not null unique,
  nome text not null,
  verificador text,
  enviado_em timestamptz not null default now(),
  tentativas integer not null default 0
);

create table public.ofertas_pedido_comprador (
  pedido_id uuid primary key references public.ofertas_pix_asaas(id) on delete cascade,
  usuario_id uuid references auth.users(id) on delete set null,
  produto_nome text not null check (char_length(produto_nome) between 1 and 250),
  criado_em timestamptz not null default now()
);
create index ofertas_pedido_comprador_historico on public.ofertas_pedido_comprador (usuario_id, criado_em desc, pedido_id desc);

alter table public.ofertas_compradores enable row level security;
alter table public.ofertas_comprador_sms enable row level security;
alter table public.ofertas_pedido_comprador enable row level security;
revoke all on public.ofertas_compradores, public.ofertas_comprador_sms, public.ofertas_pedido_comprador from public, anon, authenticated;
grant select, insert, update, delete on public.ofertas_compradores, public.ofertas_comprador_sms, public.ofertas_pedido_comprador to service_role;

create function public.ofertas_iniciar_sms_comprador(p_usuario uuid, p_celular text,p_nome text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('ofertas-sms-usuario:' || p_usuario::text,0));
  perform pg_advisory_xact_lock(hashtextextended('ofertas-sms-celular:' || p_celular,0));
  if exists (select 1 from public.ofertas_compradores where usuario_id=p_usuario or celular=p_celular)
    or exists (
      select 1 from public.ofertas_comprador_sms
      where (usuario_id=p_usuario and enviado_em > now()-interval '1 minute')
        or (celular=p_celular and enviado_em > now()-interval '10 minutes' and usuario_id<>p_usuario)
    ) then return false;
  end if;
  delete from public.ofertas_comprador_sms where celular=p_celular and enviado_em <= now()-interval '10 minutes';
  insert into public.ofertas_comprador_sms(usuario_id,celular,nome) values(p_usuario,p_celular,p_nome)
  on conflict(usuario_id) do update set celular=excluded.celular,nome=excluded.nome,
    enviado_em=now(),tentativas=0,verificador=null;
  return true;
end;
$$;

create function public.ofertas_tentar_sms_comprador(p_usuario uuid)
returns table(celular text,verificador text) language sql security definer set search_path = '' as $$
  update public.ofertas_comprador_sms s set tentativas=s.tentativas+1
  where s.usuario_id=p_usuario and s.enviado_em>now()-interval '10 minutes'
    and s.verificador is not null and s.tentativas<5
  returning s.celular,s.verificador;
$$;

create function public.ofertas_confirmar_sms_comprador(p_usuario uuid,p_verificador text,p_aceite_versao text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare desafio public.ofertas_comprador_sms%rowtype;
begin
  select * into desafio from public.ofertas_comprador_sms
    where usuario_id=p_usuario and verificador=p_verificador and enviado_em>now()-interval '10 minutes'
    for update;
  if not found then return false; end if;
  insert into public.ofertas_compradores(usuario_id,nome,celular,aceite_versao)
    values(p_usuario,desafio.nome,desafio.celular,p_aceite_versao)
    on conflict do nothing;
  if not found then return false; end if;
  delete from public.ofertas_comprador_sms where usuario_id=p_usuario;
  return true;
end;
$$;

create function public.ofertas_reservar_pedido_comprador(
  p_usuario uuid,p_produto_nome text,
  p_pedido uuid,p_empresa uuid,p_produto uuid,p_estoque uuid,p_ator uuid,p_cliente text,p_valor integer,
  p_metodo text,p_carteira uuid,p_comprador_hash text,p_canal text,p_parcelas integer default null
) returns text language plpgsql security definer set search_path = '' as $$
declare situacao text;
begin
  if not exists (select 1 from public.ofertas_compradores where usuario_id=p_usuario) then return 'conflito'; end if;
  perform pg_advisory_xact_lock(hashtextextended('warehouse:' || p_empresa::text, 0));
  if exists (select 1 from public.ofertas_pix_asaas where id=p_pedido) and not exists (
    select 1 from public.ofertas_pedido_comprador where pedido_id=p_pedido and usuario_id=p_usuario
  ) then return 'conflito'; end if;

  if p_parcelas is null then
    situacao := public.ofertas_reservar_checkout_publico(p_pedido,p_empresa,p_produto,p_estoque,p_ator,
      p_cliente,p_valor,p_metodo,p_carteira,p_comprador_hash,p_canal);
  else
    situacao := public.ofertas_reservar_checkout_fatura(p_pedido,p_empresa,p_produto,p_estoque,p_ator,
      p_cliente,p_valor,p_metodo,p_carteira,p_comprador_hash,p_canal,p_parcelas);
  end if;
  if situacao='novo' then
    insert into public.ofertas_pedido_comprador(pedido_id,usuario_id,produto_nome)
      values(p_pedido,p_usuario,p_produto_nome);
  end if;
  return situacao;
end;
$$;

revoke all on function public.ofertas_iniciar_sms_comprador(uuid,text,text),
  public.ofertas_tentar_sms_comprador(uuid), public.ofertas_confirmar_sms_comprador(uuid,text,text),
  public.ofertas_reservar_pedido_comprador(uuid,text,uuid,uuid,uuid,uuid,uuid,text,integer,text,uuid,text,text,integer)
  from public,anon,authenticated;
grant execute on function public.ofertas_iniciar_sms_comprador(uuid,text,text),
  public.ofertas_tentar_sms_comprador(uuid), public.ofertas_confirmar_sms_comprador(uuid,text,text),
  public.ofertas_reservar_pedido_comprador(uuid,text,uuid,uuid,uuid,uuid,uuid,text,integer,text,uuid,text,text,integer)
  to service_role;
commit;
