import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import {warehouseContext} from './warehouses';
import {MarketplaceError} from './management-access';
import type {WarehouseBalance} from '../warehouses';
export function saldaoWarehouse(rows:WarehouseBalance[]){
 const matches=rows.filter(w=>!w.is_online&&w.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()==='saldao');
 return matches.length===1?matches[0]:null;
}
export async function saldaoPublicationStock(db:SupabaseClient,company:string,product:string){
 const context=await warehouseContext(db,company,product),warehouse=context.warehousesReady?saldaoWarehouse(context.warehouses):null;
 if(!warehouse||warehouse.quantity==null||warehouse.quantity<1||!warehouse.confirmed_at)throw new MarketplaceError(409,'saldao_stock_unavailable','Estoque indisponível para esse tipo de anúncio. Confira o saldo disponível do produto no Saldão.',{stock:'Estoque Saldão indisponível para esse tipo de anúncio.'});
 return warehouse;
}
/** Saldo específico do vínculo, nunca o Online como fallback de um Saldão indisponível. */
export async function linkedStockState(db:SupabaseClient,company:string,product:string,warehouseId:string,online:{stock_quantity:number|null;revision:number;listing_stock_review_at?:string|null}){
 const context=await warehouseContext(db,company,product),w=context.warehousesReady?context.warehouses.find(w=>w.id===warehouseId&&!w.is_online):null;
 if(!w||w.quantity==null||!w.confirmed_at)throw new MarketplaceError(409,'saldao_stock_unavailable','Não foi possível conferir o saldo do estoque vinculado.');
 return {...online,stock_quantity:w.quantity,revision:w.revision,listing_stock_review_at:null};
}
