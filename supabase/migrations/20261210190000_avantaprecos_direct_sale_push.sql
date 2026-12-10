begin;
alter table public.marketplace_price_sale_push_jobs
  drop constraint marketplace_price_sale_push_jobs_pkey,
  alter column sale_id drop not null,
  add column direct_sale_id uuid references public.marketplace_direct_sales(id) on delete cascade,
  add constraint marketplace_price_sale_push_one_sale check (num_nonnulls(sale_id, direct_sale_id) = 1),
  add unique (sale_id, subscription_id),
  add unique (direct_sale_id, subscription_id);

create or replace function public.claim_marketplace_price_sale_push()
returns setof public.marketplace_price_sale_push_jobs language sql security definer set search_path = '' as $$
  with batch as (
    select ctid from public.marketplace_price_sale_push_jobs
    where sent_at is null and attempts < 5 and available_at <= now()
    order by available_at, coalesce(sale_id, direct_sale_id), subscription_id limit 20 for update skip locked
  )
  update public.marketplace_price_sale_push_jobs j
    set attempts = j.attempts + 1, available_at = now() + interval '5 minutes'
    from batch b where j.ctid = b.ctid
    returning j.*;
$$;

create function public.enqueue_marketplace_price_direct_sale_push()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'confirmed' then
    insert into public.marketplace_price_sale_push_jobs(direct_sale_id, subscription_id)
      select new.id, s.id from public.marketplace_price_sale_push_subscriptions s
      where s.empresa_id = new.empresa_id
    on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.enqueue_marketplace_price_direct_sale_push() from public, anon, authenticated;
create trigger marketplace_price_direct_sale_push after insert on public.marketplace_direct_sales
for each row execute function public.enqueue_marketplace_price_direct_sale_push();
commit;
