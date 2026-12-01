begin;
set local lock_timeout = '5s';

-- Reservas liberadas permanecem como histórico, inclusive da mesma emissão.
create unique index number_reservations_active_emission_uq
  on fiscal_private.number_reservations (emission_id) where status <> 'released';

create index number_reservations_released_lookup_idx
  on fiscal_private.number_reservations (company_id, establishment_id, document_type, environment, series, number)
  where status = 'released';

alter table fiscal_private.number_reservations drop constraint number_reservations_emission_id_key;
commit;
