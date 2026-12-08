'use client';
import {useEffect} from 'react';
import {supabase} from '@/app/lib/supabase';
import {invalidateListingPricing,invalidateProductPricing,notifyProductStockChanged} from './product-stock-events';
/** Eventos só invalidam a leitura autenticada. Recuperação cobre desconexão e aba suspensa. */
export default function useLiveProductStock(companyId:string|undefined){
 useEffect(()=>{
  if(!companyId)return;
  let timer:ReturnType<typeof setTimeout>|undefined,active=true;
  const refresh=()=>{if(timer||!active)return;timer=setTimeout(()=>{timer=undefined;if(active&&document.visibilityState==='visible')notifyProductStockChanged(companyId,{passive:true});},100);};
  const channel=supabase.channel(`stock:${companyId}:${crypto.randomUUID()}`).on('postgres_changes',{event:'*',schema:'public',table:'marketplace_warehouse_balances',filter:`empresa_id=eq.${companyId}`},refresh).subscribe(status=>{if(status==='SUBSCRIBED')refresh();});
  const pricing = supabase.channel(`marketplace-pricing:${companyId}`, { config: { private: true } })
    .on('broadcast', { event: 'pricing_changed' }, ({ payload }) => {
      if (active && typeof payload?.productId === 'string') invalidateProductPricing(companyId, payload.productId);
    }).on('broadcast', { event: 'listing_pricing_changed' }, ({ payload }) => {
      if (active && typeof payload?.connectionId === 'string' && typeof payload?.listingId === 'string') {
        invalidateListingPricing({ companyId, connectionId: payload.connectionId, listingId: payload.listingId });
      }
    }).subscribe();
  const recovery=setInterval(refresh,15_000);
  window.addEventListener('focus',refresh);window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{active=false;if(timer)clearTimeout(timer);clearInterval(recovery);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh);void supabase.removeChannel(channel);void supabase.removeChannel(pricing);};
 },[companyId]);
}
