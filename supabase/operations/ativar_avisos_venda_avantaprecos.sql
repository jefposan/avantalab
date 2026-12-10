-- Executar somente após publicar a função processar-avisos-venda-avantaprecos.
-- O segredo específico no Vault deve corresponder a AVANTAPRECOS_SALE_PUSH_CRON_SECRET na função.
begin;
do $$
begin
  if not exists (
    select 1 from vault.decrypted_secrets
    where name = 'avantaprecos_sale_push_cron' and length(decrypted_secret) >= 32
  ) then
    raise exception 'Configure primeiro o segredo avantaprecos_sale_push_cron no Vault.';
  end if;
  if not exists (
    select 1 from vault.decrypted_secrets
    where name = 'avantaprecos_sale_push_anon_jwt' and decrypted_secret like 'eyJ%.%.%'
  ) then
    raise exception 'Configure o JWT público legado no Vault.';
  end if;
end;
$$;
select cron.schedule(
  'processar-avisos-venda-avantaprecos',
  '* * * * *',
  $job$
    select net.http_post(
      url := 'https://qzewxhdkwettnlmkjoqd.supabase.co/functions/v1/processar-avisos-venda-avantaprecos',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'avantaprecos_sale_push_anon_jwt'),
        'x-avanta-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'avantaprecos_sale_push_cron')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 25000
    );
  $job$
);
commit;
