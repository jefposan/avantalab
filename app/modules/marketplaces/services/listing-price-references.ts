import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import {uuidIsValid} from './listing-model';

/** Uma leitura por página, restrita aos cadastros vinculados da empresa autorizada. */
export async function withListingPriceReferences<T extends {productId:string|null}>(db:SupabaseClient,companyId:string,groups:T[],signal?:AbortSignal,includeCost=false):Promise<(T&{referencePriceCents:number|null;unitCostCents?:number|null})[]>{
 const empty=groups.map(group=>({...group,referencePriceCents:null}));
 const ids=[...new Set(groups.map(group=>group.productId).filter((id):id is string=>uuidIsValid(id)))];
 if(!ids.length)return empty;
 try{
  const read = (columns: string) => {
    const query = db.from('marketplace_products').select(columns).eq('empresa_id',companyId).in('id',ids).is('archived_at',null);
    return signal ? query.abortSignal(signal) : query;
  };
  const selected = await read(includeCost ? 'id,price_cents,unit_cost_cents' : 'id,price_cents');
  const { data, error } = includeCost && selected.error?.code === '42703' && selected.error.message.includes('unit_cost_cents')
    ? await read('id,price_cents') : selected;
  if (error) return empty;
  const byId = new Map(((data ?? []) as unknown as Array<{ id: string; price_cents: number | null; unit_cost_cents?: number | null }>).map(row => [row.id, row]));
  return groups.map(group => {
    const product = group.productId ? byId.get(group.productId) : undefined;
    const price = product?.price_cents;
    const cost = product?.unit_cost_cents;
    return {
      ...group,
      referencePriceCents: typeof price === 'number' && Number.isSafeInteger(price) && price > 0 ? price : null,
      ...(includeCost ? { unitCostCents: typeof cost === 'number' && Number.isSafeInteger(cost) && cost >= 0 ? cost : null } : {}),
    };
  });
 }catch{return empty;}
}
