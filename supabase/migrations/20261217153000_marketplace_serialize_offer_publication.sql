-- Reserve the product and seller account until the remote result is recorded.
-- Existing successful publications and their listings are preserved.
create unique index marketplace_ml_product_publication_in_progress_idx
on public.marketplace_publications (empresa_id, connection_id, (response_summary->>'local_product_id'))
where provider = 'mercado_livre' and status = 'publishing' and response_summary ? 'local_product_id';
