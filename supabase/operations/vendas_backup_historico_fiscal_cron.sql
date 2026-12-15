-- Aplicar somente no projeto principal Avantalab. Primeiro, confirmar uma
-- entrega manual da fila no projeto independente e comparar o checksum.
begin;
do $$
begin
  if not exists (select 1 from fiscal_private.history_backup_control where last_confirmed_at is not null) then
    raise exception 'Confirme a primeira entrega ao projeto de cópia antes de agendar a guarda.';
  end if;
end;
$$;
select cron.schedule('vendas-copia-historico-fiscal', '* * * * *', 'select fiscal_private.flush_history_backup()');
commit;
