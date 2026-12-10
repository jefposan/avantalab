alter table public.marketplace_products
  add column clearance_price_cents integer
  check (clearance_price_cents between 1 and 999999999);
