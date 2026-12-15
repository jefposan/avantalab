-- Captura mudanças fiscais na mesma transação. O transporte roda em segundo plano.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '30s';

create table fiscal_private.history_backup_pending (
  id bigint generated always as identity primary key,
  relation_name text not null,
  captured_at timestamptz not null default clock_timestamp(),
  row_data jsonb not null
);

create table fiscal_private.history_backup_control (
  singleton boolean primary key default true check (singleton),
  request_id bigint,
  entry_ids bigint[],
  encrypted_body text,
  checksum text,
  sent_at timestamptz,
  last_confirmed_at timestamptz,
  last_error text,
  quota_month date,
  bytes_sent bigint not null default 0
);

alter table fiscal_private.history_backup_pending enable row level security;
alter table fiscal_private.history_backup_control enable row level security;
revoke all on fiscal_private.history_backup_pending, fiscal_private.history_backup_control from public, anon, authenticated, service_role, avanta_vendas_runtime;
insert into fiscal_private.history_backup_control default values;

create function fiscal_private.enqueue_history_backup()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  data jsonb := to_jsonb(new);
begin
  if (data->>'environment' = 'producao' and data->>'document_type' = 'nfe')
    or (not data ? 'environment' and exists (
      select 1 from fiscal_private.emissions e
      where e.id = (data->>'emission_id')::uuid and e.company_id = (data->>'company_id')::uuid
        and e.environment = 'producao' and e.document_type = 'nfe'
    )) then
    insert into fiscal_private.history_backup_pending (relation_name, row_data)
      values (tg_table_name, data);
  end if;
  return new;
end;
$$;
revoke all on function fiscal_private.enqueue_history_backup() from public, anon, authenticated, service_role, avanta_vendas_runtime;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['number_sequences','number_reservations','number_voids','emissions','transmission_attempts','events','artifacts'] loop
    execute format(
      'create trigger fiscal_history_backup after insert or update on fiscal_private.%I for each row execute function fiscal_private.enqueue_history_backup()',
      table_name
    );
    if table_name in ('transmission_attempts','events','artifacts') then
      execute format(
        'insert into fiscal_private.history_backup_pending (relation_name,row_data)
          select %L,to_jsonb(r) from fiscal_private.%I r join fiscal_private.emissions e on e.id = r.emission_id and e.company_id = r.company_id
          where e.environment = %L and e.document_type = %L',
        table_name, table_name, 'producao', 'nfe'
      );
    else
      execute format(
        'insert into fiscal_private.history_backup_pending (relation_name,row_data)
          select %L,to_jsonb(r) from fiscal_private.%I r where r.environment = %L and r.document_type = %L',
        table_name, table_name, 'producao', 'nfe'
      );
    end if;
  end loop;
end;
$$;

create function fiscal_private.flush_history_backup()
returns text language plpgsql security definer set search_path = '' as $$
declare
  state fiscal_private.history_backup_control%rowtype;
  reply net._http_response%rowtype;
  secret text;
  gateway_key text;
  batch jsonb;
  ids bigint[];
  current_month date := date_trunc('month', clock_timestamp() at time zone 'UTC')::date;
  payload_bytes integer;
begin
  select * into state from fiscal_private.history_backup_control for update;

  if state.request_id is not null then
    select * into reply from net._http_response where id = state.request_id;
    if not found and state.sent_at > clock_timestamp() - interval '3 minutes' then
      return 'aguardando';
    end if;
    if reply.status_code between 200 and 299 and reply.error_msg is null
      and substring(reply.content from '^\s*\{\s*"checksum"\s*:\s*"([a-f0-9]{64})"\s*\}\s*$') = state.checksum then
      delete from fiscal_private.history_backup_pending where id = any(state.entry_ids);
      update fiscal_private.history_backup_control set request_id=null, entry_ids=null, checksum=null, encrypted_body=null,
        last_confirmed_at=now(), last_error=null;
      state.encrypted_body := null;
    else
      update fiscal_private.history_backup_control set request_id=null, last_error='recebimento-nao-confirmado';
      if state.sent_at > clock_timestamp() - interval '3 minutes' then return 'aguardando-repeticao'; end if;
    end if;
  end if;

  if state.encrypted_body is null and not exists (select 1 from fiscal_private.history_backup_pending) then
    return 'em-dia';
  end if;
  if state.encrypted_body is not null and state.sent_at > clock_timestamp() - interval '3 minutes' then
    return 'aguardando-repeticao';
  end if;

  select decrypted_secret into secret from vault.decrypted_secrets where name='avanta_fiscal_history_v1';
  select decrypted_secret into gateway_key from vault.decrypted_secrets where name='avanta_fiscal_history_backup_gateway';
  if secret is null or gateway_key is null then
    update fiscal_private.history_backup_control set last_error='credencial-ausente';
    return 'pendente';
  end if;

  if state.encrypted_body is null then
    select array_agg(p.id order by p.id), jsonb_agg(to_jsonb(p) order by p.id) into ids, batch
    from (
      select id, relation_name, captured_at, row_data
      from fiscal_private.history_backup_pending order by id limit 20
    ) p;
    state.entry_ids := ids;
    state.encrypted_body := replace(encode(extensions.pgp_sym_encrypt(
      jsonb_build_object('version', 1, 'origin', 'qzewxhdkwettnlmkjoqd', 'entries', batch)::text,
      encode(extensions.hmac('encrypt:avanta-fiscal-history-v1', secret, 'sha256'), 'hex'),
      'cipher-algo=aes256,compress-algo=1'
    ), 'base64'), chr(10), '');
    state.checksum := encode(sha256(convert_to(state.encrypted_body, 'UTF8')), 'hex');
  end if;

  payload_bytes := octet_length(state.encrypted_body) + 1024;
  if state.quota_month is distinct from current_month then state.bytes_sent := 0; end if;
  if payload_bytes > 1048576 or state.bytes_sent + payload_bytes > 16777216 then
    update fiscal_private.history_backup_control set last_error='limite-de-transferencia';
    return 'pendente';
  end if;

  select net.http_post(
    url := 'https://dgwpajldwyvxufdaflbb.supabase.co/rest/v1/rpc/vendas_receber_historico_fiscal_v1',
    body := jsonb_build_object('encrypted_body', state.encrypted_body,
      'signature', encode(extensions.hmac('avanta-fiscal-history-v1:' || state.encrypted_body, secret, 'sha256'), 'hex')),
    headers := jsonb_build_object('Content-Type','application/json','apikey',gateway_key),
    timeout_milliseconds := 8000
  ) into state.request_id;

  update fiscal_private.history_backup_control set request_id=state.request_id, entry_ids=state.entry_ids,
    encrypted_body=state.encrypted_body, checksum=state.checksum, sent_at=clock_timestamp(),
    quota_month=current_month, bytes_sent=state.bytes_sent+payload_bytes;
  return 'enviado';
end;
$$;
revoke all on function fiscal_private.flush_history_backup() from public, anon, authenticated, service_role, avanta_vendas_runtime;

-- O cron só é habilitado depois de provisionar as credenciais e testar uma entrega.
commit;
