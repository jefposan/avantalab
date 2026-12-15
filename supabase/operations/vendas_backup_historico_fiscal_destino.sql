-- Aplicar somente no projeto AvantaLab-Backup-Fiscal (dgwpajldwyvxufdaflbb).
begin;
set local lock_timeout = '3s';

create schema if not exists fiscal_history_backup;
revoke all on schema fiscal_history_backup from public, anon, authenticated, service_role;

create table if not exists fiscal_history_backup.batches (
  checksum text primary key check (checksum ~ '^[a-f0-9]{64}$'),
  encrypted_body text not null check (octet_length(encrypted_body) between 1 and 1048576),
  received_at timestamptz not null default now()
);
alter table fiscal_history_backup.batches enable row level security;
revoke all on fiscal_history_backup.batches from public, anon, authenticated, service_role;

create or replace function fiscal_history_backup.reject_change()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'A cópia fiscal é imutável.' using errcode = '55000';
end;
$$;
revoke all on function fiscal_history_backup.reject_change() from public, anon, authenticated, service_role;
drop trigger if exists fiscal_backup_batch_immutable on fiscal_history_backup.batches;
create trigger fiscal_backup_batch_immutable before update or delete on fiscal_history_backup.batches
  for each row execute function fiscal_history_backup.reject_change();

create or replace function public.vendas_receber_historico_fiscal_v1(encrypted_body text, signature text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  secret text;
  body_checksum text;
  expected text;
begin
  if encrypted_body is null or octet_length(encrypted_body) not between 1 and 1048576
      or signature is null or signature !~ '^[a-f0-9]{64}$' then
    raise exception 'Pacote fiscal inválido.' using errcode = '22023';
  end if;

  select decrypted_secret into secret from vault.decrypted_secrets where name = 'avanta_fiscal_history_v1';
  if secret is null then
    raise exception 'Guarda fiscal indisponível.' using errcode = '55000';
  end if;
  expected := encode(extensions.hmac('avanta-fiscal-history-v1:' || encrypted_body, secret, 'sha256'), 'hex');
  if extensions.hmac(signature, secret, 'sha256') <> extensions.hmac(expected, secret, 'sha256') then
    raise exception 'Pacote fiscal não autenticado.' using errcode = '42501';
  end if;

  body_checksum := encode(sha256(convert_to(encrypted_body, 'UTF8')), 'hex');
  perform pg_advisory_xact_lock(241215001);
  if not exists (select 1 from fiscal_history_backup.batches b where b.checksum = body_checksum) then
    if pg_total_relation_size('fiscal_history_backup.batches') + octet_length(encrypted_body) > 268435456 then
      raise exception 'Limite de armazenamento da cópia fiscal atingido.' using errcode = '54000';
    end if;
    insert into fiscal_history_backup.batches values (body_checksum, encrypted_body, now());
  end if;
  return jsonb_build_object('checksum', body_checksum);
end;
$$;
revoke all on function public.vendas_receber_historico_fiscal_v1(text,text) from public, anon, authenticated, service_role;
grant execute on function public.vendas_receber_historico_fiscal_v1(text,text) to anon;

-- Uso exclusivo de administradores do projeto de cópia durante uma restauração.
-- Exporte os lotes para um ambiente isolado. Para cada relação e identificador,
-- recupere o registro com maior id da fila e confira as referências dos XMLs.
-- Concilie as tentativas pendentes e o histórico oficial antes de reativar a série.
create or replace function fiscal_history_backup.read_batch(batch_checksum text)
returns jsonb language sql set search_path = '' as $$
  select extensions.pgp_sym_decrypt(
    decode(b.encrypted_body, 'base64'),
    encode(extensions.hmac('encrypt:avanta-fiscal-history-v1', v.decrypted_secret, 'sha256'), 'hex')
  )::jsonb
  from fiscal_history_backup.batches b
  join vault.decrypted_secrets v on v.name = 'avanta_fiscal_history_v1'
  where b.checksum = batch_checksum
    and b.checksum = encode(sha256(convert_to(b.encrypted_body, 'UTF8')), 'hex')
$$;
revoke all on function fiscal_history_backup.read_batch(text) from public, anon, authenticated, service_role;
commit;
