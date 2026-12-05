import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

export async function clearDeletedProductPostFiles(
  db: SupabaseClient,
  scope?: { company: string; product: string },
) {
  const queue = db.from('marketplace_deleted_product_post_files');
  try {
    const query = queue.select('empresa_id, product_id, path').order('path').limit(100);
    if (scope) query.eq('empresa_id', scope.company).eq('product_id', scope.product);
    const { data, error } = await query;
    if (error) throw error;

    const rows = data ?? [];
    const paths = rows.filter(row =>
      row.path.startsWith(`${row.empresa_id}/${row.product_id}/`) &&
      /^[0-9a-f-]{36}\/(post\.png|source\.jpg)$/.test(row.path.split('/').slice(2).join('/')),
    ).map(row => row.path);
    if (paths.length > 0) {
      const result = await db.storage.from('marketplace-product-posts').remove(paths);
      if (result.error) throw result.error;
    }
    for (const row of rows) {
      const cleared = await queue.delete().eq('empresa_id', row.empresa_id)
        .eq('product_id', row.product_id).eq('path', row.path);
      if (cleared.error) throw cleared.error;
    }
  } catch {
    // A rotina periódica tenta novamente se o Storage ou o banco estiver indisponível.
    console.warn('marketplace_deleted_product_post_cleanup_pending', scope);
  }
}
