begin;

insert into public.modulos
  (id, nome, descricao, icone, disponivel, perfis, ordem, preco_mensal, vendavel_business, incluido_business_pro, modo_navegacao, rota_web, superficies)
values
  ('crm', 'CRM de Vendas', 'Organize clientes em quadros e acompanhe retornos.', 'projetos', true, array['empresa'], 8, 14.90, true, true, 'pagina_total', '/crm', array['web'])
on conflict (id) do nothing;

-- Um documento por quadro mantém ordem e movimentação em uma atualização atômica.
create table public.crm_quadros (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  nome text not null check (length(btrim(nome)) between 1 and 100),
  revisao integer not null default 0 check (revisao >= 0),
  documento jsonb not null check (jsonb_typeof(documento) = 'object'),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create unique index crm_quadros_empresa_nome_idx on public.crm_quadros (empresa_id, lower(btrim(nome)));
create index crm_quadros_empresa_ordem_idx on public.crm_quadros (empresa_id, criado_em, id);
alter table public.crm_quadros enable row level security;
revoke all on public.crm_quadros from public, anon, authenticated;
grant select, insert, update on public.crm_quadros to service_role;

commit;
