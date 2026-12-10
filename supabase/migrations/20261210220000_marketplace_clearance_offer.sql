alter table public.marketplace_products
  add column clearance_offer jsonb
  check (clearance_offer is null or jsonb_typeof(clearance_offer) = 'object');
