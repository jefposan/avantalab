-- Exclui os posts com o cadastro e registra os arquivos para limpeza pelo backend.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';

create table public.marketplace_deleted_product_post_files (
  empresa_id uuid not null,
  product_id uuid not null,
  path text not null,
  primary key (empresa_id, product_id, path),
  foreign key (empresa_id, product_id) references public.marketplace_product_history_keys(empresa_id, id)
);
alter table public.marketplace_deleted_product_post_files enable row level security;
revoke all on public.marketplace_deleted_product_post_files from public, anon, authenticated;
grant select, delete on public.marketplace_deleted_product_post_files to service_role;

create function public.marketplace_queue_deleted_product_post_files() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into marketplace_deleted_product_post_files(empresa_id, product_id, path)
  values (old.empresa_id, old.product_id, old.image_path),
         (old.empresa_id, old.product_id, old.source_path)
  on conflict do nothing;
  return old;
end $$;
revoke all on function public.marketplace_queue_deleted_product_post_files() from public, anon, authenticated;

do $$
declare
  existing_constraint name;
begin
  if to_regclass('public.marketplace_product_posts') is null then return; end if;

  select conname into strict existing_constraint
  from pg_constraint
  where conrelid = 'public.marketplace_product_posts'::regclass
    and confrelid = 'public.marketplace_products'::regclass
    and contype = 'f';

  execute format('alter table public.marketplace_product_posts drop constraint %I', existing_constraint);
  alter table public.marketplace_product_posts
    add constraint marketplace_product_posts_product_fk
    foreign key (empresa_id, product_id)
    references public.marketplace_products (empresa_id, id) on delete cascade;
  create trigger marketplace_queue_deleted_product_post_files
    after delete on public.marketplace_product_posts
    for each row execute function public.marketplace_queue_deleted_product_post_files();
end $$;
commit;
