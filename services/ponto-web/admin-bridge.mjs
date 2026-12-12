const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function readPontoBridge(event,{origin,source,empresaId,ponte}){
 const d=event.data;if(!source||event.source!==source||event.origin!==origin||!d||d.type!=='avanta:ponto:admin:v1'||d.empresaId!==empresaId||d.ponte!==ponte||!uuid.test(empresaId)||!uuid.test(ponte)||!['ready','close'].includes(d.action))return null;return {action:d.action};
}
export function pontoAdminAccessAllowed(data,empresaId){return data?.ok===true&&data?.empresa?.id===empresaId&&['gestor_master','administrador'].includes(data?.perfil)&&data?.podeGerenciarModulo===true;}
