/** Valores oficiais de ITEM_CONDITION; disponibilidade sempre vem da categoria. */
export const mercadoLivreConditionNames:Record<string,string>={new:'Novo',used:'Usado',refurbished:'Recondicionado',open_box:'Caixa aberta'};
export const mercadoLivreConditionValueIds:Record<string,string>={new:'2230284',used:'2230581',refurbished:'2230582',open_box:'46759135'};
/** ITEM_CONDITION é mais específico que o campo legado condition. */
export function mercadoLivreItemCondition(item:Record<string,unknown>):string{
 const attribute=(Array.isArray(item.attributes)?item.attributes:[]).find(raw=>raw&&typeof raw==='object'&&(raw as Record<string,unknown>).id==='ITEM_CONDITION') as Record<string,unknown>|undefined;
 const match=Object.entries(mercadoLivreConditionValueIds).find(([,id])=>id===attribute?.value_id);
 if(match)return match[0];
 if(attribute?.value_id)return ''; // condição específica desconhecida exige revisão, nunca vira Novo.
 return typeof item.condition==='string'?item.condition.slice(0,20):'';
}
