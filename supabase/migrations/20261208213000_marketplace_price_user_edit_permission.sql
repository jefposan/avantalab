alter table public.marketplace_price_users
  add column can_edit_prices boolean not null default false;
