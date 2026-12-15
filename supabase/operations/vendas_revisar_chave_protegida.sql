-- Aplicar exclusivamente no projeto Supabase da cópia fiscal.
begin;
set local lock_timeout = '3s';

create table if not exists fiscal_history_backup.nfe_number_key_revisions (
  issuer text not null,
  series int not null,
  number int not null,
  rejection_sequence int not null check (rejection_sequence > 0),
  rejection_code text not null check (rejection_code ~ '^[0-9]{3,4}$'),
  previous_key_digest text not null check (previous_key_digest ~ '^[a-f0-9]{64}$'),
  access_key_digest text not null check (access_key_digest ~ '^[a-f0-9]{64}$'),
  recorded_at timestamptz not null default now(),
  primary key (issuer,series,number,rejection_sequence),
  unique (issuer,series,number,access_key_digest),
  foreign key (issuer,series,number) references fiscal_history_backup.nfe_numbers
);
alter table fiscal_history_backup.nfe_number_key_revisions enable row level security;
revoke all on fiscal_history_backup.nfe_number_key_revisions from public, anon, authenticated, service_role;
drop trigger if exists nfe_number_key_revisions_immutable on fiscal_history_backup.nfe_number_key_revisions;
create trigger nfe_number_key_revisions_immutable before update or delete on fiscal_history_backup.nfe_number_key_revisions
  for each row execute function fiscal_history_backup.reject_change();

create or replace function public.vendas_nfe_guarda_numero_v2(
  fiscal_issuer text, fiscal_series int, fiscal_key text, fiscal_emission_id uuid, fiscal_attempt int,
  fiscal_previous_key_digest text, fiscal_rejection_code text, fiscal_rejection_sequence int
) returns integer language plpgsql security definer set search_path = '' as $$
declare
  protected_number int;
  protected_digest text;
  active_digest text;
  active_sequence int;
  anchor fiscal_history_backup.nfe_numbers%rowtype;
begin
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
  if fiscal_emission_id is null or fiscal_attempt is null or fiscal_attempt < 1 or fiscal_key is null
      or fiscal_key !~ '^[0-9]{6}[A-Z0-9]{12}[0-9]{2}55[0-9]{22}$'
      or substring(fiscal_key,7,14) <> fiscal_issuer or substring(fiscal_key,23,3)::int <> fiscal_series then
    raise exception 'Chave fiscal incompatível.' using errcode = '22023';
  end if;
  protected_number := substring(fiscal_key,26,9)::int;
  protected_digest := encode(sha256(convert_to(fiscal_key,'UTF8')),'hex');

  insert into fiscal_history_backup.nfe_numbers (issuer, series, number, emission_id, access_key_digest)
  values (fiscal_issuer, fiscal_series, protected_number, fiscal_emission_id, protected_digest)
  on conflict do nothing;
  select * into strict anchor from fiscal_history_backup.nfe_numbers n
  where (n.issuer,n.series,n.number) = (fiscal_issuer,fiscal_series,protected_number)
  for update;
  if anchor.emission_id <> fiscal_emission_id then
    raise exception 'O número pertence a outra emissão.' using errcode = '23505';
  end if;

  select r.access_key_digest,r.rejection_sequence into active_digest,active_sequence
  from fiscal_history_backup.nfe_number_key_revisions r
  where (r.issuer,r.series,r.number) = (fiscal_issuer,fiscal_series,protected_number)
  order by r.rejection_sequence desc limit 1;
  active_digest := coalesce(active_digest, anchor.access_key_digest);
  if active_digest <> protected_digest then
    -- A aplicação autenticada comprova no histórico primário a rejeição da
    -- chave protegida. Nem a chave original nem revisões antigas voltam a enviar.
    if fiscal_previous_key_digest is distinct from active_digest
        or fiscal_rejection_sequence is null
        or fiscal_rejection_sequence <= coalesce(active_sequence, 0)
        or fiscal_rejection_code is null or fiscal_rejection_code !~ '^(?:[2-9][0-9]{2}|[0-9]{4})$'
        or fiscal_rejection_code in ('204','205','206','217','218','301','302','303','539','562')
        or protected_digest = anchor.access_key_digest then
      raise exception 'A chave protegida não tem revisão comprovada.' using errcode = '23505';
    end if;
    insert into fiscal_history_backup.nfe_number_key_revisions (
      issuer,series,number,rejection_sequence,rejection_code,previous_key_digest,access_key_digest
    ) values (
      fiscal_issuer,fiscal_series,protected_number,fiscal_rejection_sequence,
      fiscal_rejection_code,active_digest,protected_digest
    );
  end if;

  insert into fiscal_history_backup.nfe_number_attempts (issuer,series,number,attempt)
  values (fiscal_issuer,fiscal_series,protected_number,fiscal_attempt)
  on conflict do nothing;
  if not found then raise exception 'Esta tentativa já está protegida no histórico fiscal.' using errcode = '23505'; end if;
  return protected_number;
end;
$$;
revoke all on function public.vendas_nfe_guarda_numero_v2(text,int,text,uuid,int,text,text,int) from public, anon, authenticated, service_role;
grant execute on function public.vendas_nfe_guarda_numero_v2(text,int,text,uuid,int,text,text,int) to authenticated;

-- O runtime anterior continua operando, mas nunca revive uma chave já revisada.
create or replace function public.vendas_nfe_guarda_numero_v1(
  fiscal_issuer text, fiscal_series int, fiscal_key text, fiscal_emission_id uuid, fiscal_attempt int
) returns integer language sql security definer set search_path = '' as $$
  select public.vendas_nfe_guarda_numero_v2(fiscal_issuer,fiscal_series,fiscal_key,fiscal_emission_id,fiscal_attempt,null,null,null);
$$;
revoke all on function public.vendas_nfe_guarda_numero_v1(text,int,text,uuid,int) from public, anon, authenticated, service_role;
grant execute on function public.vendas_nfe_guarda_numero_v1(text,int,text,uuid,int) to authenticated;

commit;
