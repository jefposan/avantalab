begin;
alter table public.crm_quadros add column excluido_em timestamptz;

create index crm_quadros_lixeira_idx on public.crm_quadros (excluido_em)
  where excluido_em is not null;

-- O acesso de restauração vence após 720 horas; a limpeza física roda a cada hora.
select cron.schedule('limpar-lixeira-crm', '15 * * * *', $job$
  delete from public.crm_quadros
   where excluido_em <= now() - interval '720 hours'
$job$);
commit;
