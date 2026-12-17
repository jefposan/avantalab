import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { inventoryNoticeDismissAction, inventoryNoticeDismissCode, inventoryNoticeDismissKey, type InventoryNotice } from '../live-feed';
import { MarketplaceError } from './management-access';

const table = 'marketplace_inventory_notice_dismissals';

export async function visibleInventoryNotices(db: SupabaseClient, empresaId: string, notices: InventoryNotice[]) {
  const ids = [...new Set(notices.filter(inventoryNoticeDismissAction).map(notice => notice.id))];
  const dismissed = new Set<string>();
  const signal = AbortSignal.timeout(4000);
  for (let offset = 0; offset < ids.length; offset += 50) {
    const batch = ids.slice(offset, offset + 50);
    const pageSize = 500;
    for (let start = 0; ; start += pageSize) {
      const { data, error } = await db.from(table)
        .select('notice_id,issue_code').eq('empresa_id', empresaId)
        .in('notice_id', batch).order('notice_id').order('issue_code').order('user_id')
        .range(start, start + pageSize - 1).abortSignal(signal);
      if (error || !data) {
        return { notices: notices.filter(notice => !inventoryNoticeDismissAction(notice)), noticeDismissalsUnavailable: true };
      }
      for (const row of data) dismissed.add(inventoryNoticeDismissKey({ id: row.notice_id, code: row.issue_code }));
      if (data.length < pageSize) break;
    }
  }
  return { notices: notices.filter(notice => !inventoryNoticeDismissAction(notice) || !dismissed.has(inventoryNoticeDismissKey(notice))), noticeDismissalsUnavailable: false };
}

export async function saveInventoryNoticeDismissal(
  db: SupabaseClient, empresaId: string, userId: string, notice: InventoryNotice,
) {
  const { error } = await db.from(table).upsert({
    empresa_id: empresaId, user_id: userId, notice_id: notice.id, issue_code: inventoryNoticeDismissCode(notice.code),
  }, { onConflict: 'empresa_id,user_id,notice_id,issue_code', ignoreDuplicates: true }).abortSignal(AbortSignal.timeout(4000));
  if (error) throw new MarketplaceError(503, 'dismissal_unavailable', 'Não foi possível dispensar o aviso. Tente novamente.');
}
