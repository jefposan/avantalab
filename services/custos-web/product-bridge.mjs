const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export function readProductBridgeMessage(event,{origin,source,companyId,bridgeId}){
 const data=event?.data;
 if(!source||event.origin!==origin||event.source!==source||data?.empresaId!==companyId)return null;
 if(data.type==='AVANTALAB_MODULO_PRONTO_V1'&&data.destino==='custos')return {action:'ready'};
 if(data.type!=='AVANTALAB_CUSTOS_PRODUTO_V1'||data.ponte!==bridgeId)return null;
 if(['alterado','ocupado'].includes(data.acao)&&typeof data.valor==='boolean')return {action:data.acao,value:data.valor};
 if(data.acao==='cancelar')return {action:'cancelar'};
 if(data.acao==='salvo'&&data.valor&&uuid.test(data.valor.id)&&typeof data.valor.nome==='string')return {action:'salvo',value:data.valor};
 return null;
}
