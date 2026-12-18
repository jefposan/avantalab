begin;

create function public.custos_chave_categoria_catalogo(text)
returns text language sql immutable strict set search_path = '' as $$
  select pg_catalog.regexp_replace(
    normalize(pg_catalog.lower(pg_catalog.btrim(pg_catalog.regexp_replace($1, '[[:space:]]+', ' ', 'g'))), NFD),
    U&'[\0300-\036f]', '', 'g'
  )
$$;

create table public.custos_categorias_catalogo (
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  nome text not null check (
    nome = trim(regexp_replace(nome, '[[:space:]]+', ' ', 'g'))
    and char_length(nome) between 1 and 100
  ),
  chave text generated always as (public.custos_chave_categoria_catalogo(nome)) stored,
  codigo_origem text,
  primary key (empresa_id, chave),
  unique (empresa_id, codigo_origem)
);

alter table public.custos_categorias_catalogo enable row level security;
revoke all on public.custos_categorias_catalogo from public, anon, authenticated;
grant select on public.custos_categorias_catalogo to authenticated;
grant insert (empresa_id, nome) on public.custos_categorias_catalogo to authenticated;

create policy custos_categorias_catalogo_leitura on public.custos_categorias_catalogo
  for select to authenticated using (public.custos_pode_acessar_empresa(empresa_id, false));
create policy custos_categorias_catalogo_criacao on public.custos_categorias_catalogo
  for insert to authenticated with check (public.custos_pode_acessar_empresa(empresa_id, true));

-- IDs da migração do vhsys, confirmados no cadastro da Tridium.
insert into public.custos_categorias_catalogo (empresa_id, nome, codigo_origem)
select empresa.id, mapeamento.nome, mapeamento.codigo
from public.empresas empresa
cross join (values
  ('Embalagens', '144085'),
  ('Linha Home Care', '34478'),
  ('Linha Profissional', '34477'),
  ('Material de Apoio', '119776')
) as mapeamento(nome, codigo)
where empresa.id = 'ec9604fd-38f2-429b-9c00-c4bc6c642b0e';

update public.vendas_mobile_catalogo_produtos produto
set categoria = categoria.nome
from public.vendas_mobile_catalogos catalogo
join public.custos_categorias_catalogo categoria on categoria.empresa_id = catalogo.empresa_id
where produto.catalogo_id = catalogo.id
  and produto.excluido_em is null
  and trim(produto.categoria) = categoria.codigo_origem;

create table public.custos_subcategorias_catalogo (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null,
  categoria_chave text not null,
  nome text not null check (
    nome = trim(regexp_replace(nome, '[[:space:]]+', ' ', 'g'))
    and char_length(nome) between 1 and 100
  ),
  chave text generated always as (public.custos_chave_categoria_catalogo(nome)) stored,
  codigo_origem text,
  foreign key (empresa_id, categoria_chave)
    references public.custos_categorias_catalogo(empresa_id, chave) on delete cascade,
  unique (empresa_id, categoria_chave, chave),
  unique (empresa_id, codigo_origem)
);

alter table public.custos_subcategorias_catalogo enable row level security;
revoke all on public.custos_subcategorias_catalogo from public, anon, authenticated;
grant select on public.custos_subcategorias_catalogo to authenticated, service_role, avanta_vendas_runtime;
grant insert (empresa_id, categoria_chave, nome) on public.custos_subcategorias_catalogo to authenticated;

create policy custos_subcategorias_catalogo_leitura on public.custos_subcategorias_catalogo
  for select to authenticated using (public.custos_pode_acessar_empresa(empresa_id, false));
create policy custos_subcategorias_catalogo_criacao on public.custos_subcategorias_catalogo
  for insert to authenticated with check (public.custos_pode_acessar_empresa(empresa_id, true));

create policy custos_subcategorias_catalogo_runtime on public.custos_subcategorias_catalogo
  for select to avanta_vendas_runtime using (exists (
    select 1 from public.vendas_mobile_catalogos catalogo
    where catalogo.empresa_id = custos_subcategorias_catalogo.empresa_id
  ));

create function public.custos_criar_subcategoria_catalogo(p_empresa_id uuid, p_categoria text, p_nome text)
returns table(id uuid, categoria_chave text, nome text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_categoria text := pg_catalog.btrim(pg_catalog.regexp_replace(p_categoria, '[[:space:]]+', ' ', 'g'));
begin
  -- Categorias de cadastros antigos podem existir apenas no produto.
  insert into public.custos_categorias_catalogo(empresa_id, nome)
  values (p_empresa_id, v_categoria) on conflict (empresa_id, chave) do nothing;

  return query
  insert into public.custos_subcategorias_catalogo as subcategoria (empresa_id, categoria_chave, nome)
  values (p_empresa_id, public.custos_chave_categoria_catalogo(v_categoria), p_nome)
  returning subcategoria.id, subcategoria.categoria_chave, subcategoria.nome;
end;
$$;
revoke all on function public.custos_criar_subcategoria_catalogo(uuid, text, text) from public, anon;
grant execute on function public.custos_criar_subcategoria_catalogo(uuid, text, text) to authenticated;

insert into public.custos_subcategorias_catalogo (empresa_id, categoria_chave, nome, codigo_origem)
select empresa_id, chave, 'TRIDIUM Seu Jeito', '457498'
from public.custos_categorias_catalogo
where empresa_id = 'ec9604fd-38f2-429b-9c00-c4bc6c642b0e' and codigo_origem = '34478';

alter table public.vendas_mobile_catalogo_produtos
  add column subcategorias_ids uuid[] not null default '{}';

create function public.custos_validar_subcategorias_produto()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE'
    and public.custos_chave_categoria_catalogo(old.categoria) is distinct from public.custos_chave_categoria_catalogo(new.categoria)
    and old.subcategorias_ids = new.subcategorias_ids then
    -- Escritores anteriores podem alterar a categoria sem enviar subcategorias.
    new.subcategorias_ids := '{}';
  end if;

  if cardinality(new.subcategorias_ids) > 0 and (
    select count(*)
    from public.custos_subcategorias_catalogo subcategoria
    join public.vendas_mobile_catalogos catalogo on catalogo.empresa_id = subcategoria.empresa_id
    where catalogo.id = new.catalogo_id
      and subcategoria.categoria_chave = public.custos_chave_categoria_catalogo(new.categoria)
      and subcategoria.id = any(new.subcategorias_ids)
  ) <> cardinality(new.subcategorias_ids) then
    raise exception 'As subcategorias selecionadas devem pertencer à categoria do produto.'
      using errcode = '23514', constraint = 'custos_subcategorias_produto_validas';
  end if;

  return new;
end;
$$;
revoke all on function public.custos_validar_subcategorias_produto() from public, anon, authenticated;
create trigger custos_validar_subcategorias_produto
before insert or update of catalogo_id, categoria, subcategorias_ids on public.vendas_mobile_catalogo_produtos
for each row execute function public.custos_validar_subcategorias_produto();

commit;
