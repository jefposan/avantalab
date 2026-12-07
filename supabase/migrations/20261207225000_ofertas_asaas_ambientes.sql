begin;
alter table public.ofertas_pix_asaas_contas drop constraint ofertas_pix_asaas_contas_ambiente_check;
alter table public.ofertas_pix_asaas_contas add constraint ofertas_pix_asaas_contas_ambiente_check
  check (ambiente in ('sandbox','producao'));
commit;
