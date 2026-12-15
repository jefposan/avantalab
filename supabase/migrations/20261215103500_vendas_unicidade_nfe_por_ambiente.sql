begin;
set local lock_timeout = '3s';
set local statement_timeout = '20s';

-- A emissão deve usar a mesma chave de numeração da reserva e da série.
create unique index emissions_company_environment_number_uq
  on fiscal_private.emissions (company_id, establishment_id, document_type, environment, series, number)
  where number is not null;

drop index fiscal_private.emissions_company_number_uq;
commit;
