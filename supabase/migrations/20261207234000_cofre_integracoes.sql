begin;

create table public.cofre_integracoes (
  empresa_id uuid not null references public.empresas(id),
  ambiente text not null check (ambiente in ('sandbox', 'producao')),
  integracao text not null check (integracao ~ '^[a-z0-9][a-z0-9_-]{0,63}$'),
  finalidade text not null check (finalidade ~ '^[a-z0-9][a-z0-9_-]{0,63}$'),
  credencial jsonb not null check (
    jsonb_typeof(credencial) = 'object'
    and credencial @> '{"version":1,"algorithm":"aes-256-gcm"}'::jsonb
    and coalesce(jsonb_typeof(credencial->'iv') = 'string', false)
    and coalesce(jsonb_typeof(credencial->'tag') = 'string', false)
    and coalesce(jsonb_typeof(credencial->'ciphertext') = 'string', false)
  ),
  identificador_publico text check (length(identificador_publico) <= 160),
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid not null references auth.users(id),
  primary key (empresa_id, ambiente, integracao, finalidade)
);
alter table public.cofre_integracoes enable row level security;
revoke all on public.cofre_integracoes from public, anon, authenticated;
grant select, insert, update on public.cofre_integracoes to service_role;

commit;
