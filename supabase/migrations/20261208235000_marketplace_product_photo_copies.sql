-- Product images are intentionally public so that marketplaces can read the saved files.
-- Writes use the service role through the authenticated marketplace API.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('marketplace-product-photos', 'marketplace-product-photos', true, 2621440, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;
