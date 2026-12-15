-- Executar somente no projeto Supabase da cópia fiscal.
begin;
set local lock_timeout = '3s';

create table if not exists fiscal_history_backup.nfe_numbers (
  issuer text not null check (issuer ~ '^[A-Z0-9]{12}[0-9]{2}$'),
  series int not null check (series between 0 and 999),
  number int not null check (number between 1 and 999999999),
  emission_id uuid not null,
  access_key_digest text not null check (access_key_digest ~ '^[a-f0-9]{64}$'),
  recorded_at timestamptz not null default now(),
  primary key (issuer, series, number)
);
alter table fiscal_history_backup.nfe_numbers enable row level security;
revoke all on fiscal_history_backup.nfe_numbers from public, anon, authenticated, service_role;
drop trigger if exists nfe_numbers_immutable on fiscal_history_backup.nfe_numbers;
create trigger nfe_numbers_immutable before update or delete on fiscal_history_backup.nfe_numbers
  for each row execute function fiscal_history_backup.reject_change();

create table if not exists fiscal_history_backup.nfe_number_attempts (
  issuer text not null,
  series int not null,
  number int not null,
  attempt int not null check (attempt > 0),
  recorded_at timestamptz not null default now(),
  primary key (issuer, series, number, attempt),
  foreign key (issuer, series, number) references fiscal_history_backup.nfe_numbers
);
alter table fiscal_history_backup.nfe_number_attempts enable row level security;
revoke all on fiscal_history_backup.nfe_number_attempts from public, anon, authenticated, service_role;
drop trigger if exists nfe_number_attempts_immutable on fiscal_history_backup.nfe_number_attempts;
create trigger nfe_number_attempts_immutable before update or delete on fiscal_history_backup.nfe_number_attempts
  for each row execute function fiscal_history_backup.reject_change();

-- A origem inclui somente tentativas de NF-e de produção. Reaplicar mantém
-- os registros anteriores, inclusive números com resultado ainda incerto.
with manifests as (
  select fiscal_history_backup.read_batch(checksum) as manifest
  from fiscal_history_backup.batches
), attempts as (
  select e->'row_data'->>'access_key' as key, e->'row_data'->>'emission_id' as emission_id,
    (e->>'id')::bigint as entry_id
  from manifests cross join lateral jsonb_array_elements(manifest->'entries') e
  where manifest->>'version'='1' and manifest->>'origin'='qzewxhdkwettnlmkjoqd'
    and e->>'relation_name'='transmission_attempts'
)
insert into fiscal_history_backup.nfe_numbers (issuer, series, number, emission_id, access_key_digest)
select distinct on (substring(key,7,14), substring(key,23,3), substring(key,26,9))
  substring(key,7,14), substring(key,23,3)::int, substring(key,26,9)::int, emission_id::uuid,
  encode(sha256(convert_to(key,'UTF8')),'hex')
from attempts
where key ~ '^[0-9]{6}[A-Z0-9]{12}[0-9]{2}55[0-9]{22}$' and substring(key,26,9) <> '000000000'
order by substring(key,7,14), substring(key,23,3), substring(key,26,9), entry_id desc
on conflict do nothing;

with manifests as (
  select fiscal_history_backup.read_batch(checksum) as manifest from fiscal_history_backup.batches
), attempts as (
  select e->'row_data'->>'access_key' as key, (e->'row_data'->>'attempt_number')::int as attempt
  from manifests cross join lateral jsonb_array_elements(manifest->'entries') e
  where manifest->>'version'='1' and manifest->>'origin'='qzewxhdkwettnlmkjoqd'
    and e->>'relation_name'='transmission_attempts'
)
insert into fiscal_history_backup.nfe_number_attempts (issuer, series, number, attempt)
select n.issuer, n.series, n.number, a.attempt from attempts a
join fiscal_history_backup.nfe_numbers n on n.access_key_digest=encode(sha256(convert_to(a.key,'UTF8')),'hex')
on conflict do nothing;

drop function if exists public.vendas_nfe_guarda_numero_v1(text,int,text,uuid,boolean);

create or replace function public.vendas_nfe_guarda_numero_v1(
  fiscal_issuer text, fiscal_series int, fiscal_key text, fiscal_emission_id uuid, fiscal_attempt int
) returns integer language plpgsql security definer set search_path = '' as $$
declare
  protected_number int;
  protected_digest text;
begin
  -- Mesma identidade restrita às gravações fiscais no projeto de backup.
  if auth.uid() is distinct from '8858b071-cf86-4db8-86df-93f84a6b4a22'::uuid then
    raise exception 'Identidade fiscal inválida.' using errcode = '42501';
  end if;
  if fiscal_issuer is null or fiscal_issuer !~ '^[A-Z0-9]{12}[0-9]{2}$'
      or fiscal_series is null or fiscal_series not between 0 and 999 then
    raise exception 'Série fiscal inválida.' using errcode = '22023';
  end if;
  if fiscal_key is null and fiscal_emission_id is null then
    return coalesce((select max(n.number) from fiscal_history_backup.nfe_numbers n
      where n.issuer = fiscal_issuer and n.series = fiscal_series), 0);
  end if;
  if fiscal_emission_id is null or fiscal_attempt is null or fiscal_attempt < 1 or fiscal_key is null or fiscal_key !~ '^[0-9]{6}[A-Z0-9]{12}[0-9]{2}55[0-9]{22}$'
      or substring(fiscal_key,7,14) <> fiscal_issuer or substring(fiscal_key,23,3)::int <> fiscal_series then
    raise exception 'Chave fiscal incompatível.' using errcode = '22023';
  end if;
  protected_number := substring(fiscal_key,26,9)::int;
  protected_digest := encode(sha256(convert_to(fiscal_key,'UTF8')),'hex');

  insert into fiscal_history_backup.nfe_numbers (issuer, series, number, emission_id, access_key_digest)
  values (fiscal_issuer, fiscal_series, protected_number, fiscal_emission_id, protected_digest)
  on conflict do nothing;
  if not exists (select 1 from fiscal_history_backup.nfe_numbers n
    where (n.issuer,n.series,n.number,n.emission_id,n.access_key_digest) =
      (fiscal_issuer,fiscal_series,protected_number,fiscal_emission_id,protected_digest)) then
    raise exception 'Este número já está protegido no histórico fiscal.' using errcode = '23505';
  end if;
  insert into fiscal_history_backup.nfe_number_attempts (issuer,series,number,attempt)
  values (fiscal_issuer,fiscal_series,protected_number,fiscal_attempt)
  on conflict do nothing;
  if not found then raise exception 'Esta tentativa já está protegida no histórico fiscal.' using errcode = '23505'; end if;
  return protected_number;
end;
$$;
revoke all on function public.vendas_nfe_guarda_numero_v1(text,int,text,uuid,int) from public, anon, authenticated, service_role;
grant execute on function public.vendas_nfe_guarda_numero_v1(text,int,text,uuid,int) to authenticated;
commit;
