begin;
create table public.ofertas_pix_asaas_contas (
  empresa_id uuid not null references public.empresas (id),
  ambiente text not null check (ambiente in ('sandbox')),
  carteira_id uuid not null,
  credencial jsonb not null,
  validado_em timestamptz not null default now(),
  validado_por uuid not null references auth.users (id),
  primary key (empresa_id, ambiente)
);
alter table public.ofertas_pix_asaas_contas enable row level security;
revoke all on public.ofertas_pix_asaas_contas from public, anon, authenticated;
grant select, insert, update on public.ofertas_pix_asaas_contas to service_role;
commit;
