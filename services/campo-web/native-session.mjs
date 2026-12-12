/** Só compartilha a sessão do hospedeiro conhecido, dentro da mesma origem. */
export function campoSessionOwner(win){
 try{const parent=win.parent;if(win.location.pathname==='/recebimentos/admin-incorporado'&&parent&&parent!==win&&parent.location.origin===win.location.origin&&parent.location.pathname==='/mobile'&&parent.__AVANTALAB_MOBILE_SUPABASE_CLIENT__)return parent;}catch{/* Acesso entre origens é recusado pelo navegador. */}
 return win;
}
export function campoAdminAccessAllowed(data,empresaId){return data?.ok===true&&data?.empresa?.id===empresaId&&['gestor_master','administrador'].includes(data?.perfil)&&data?.podeGerenciarModulo===true;}
export function readCampoBridge(event,{origin,source,empresaId,ponte}){
 const d=event?.data;if(!source||event.source!==source||event.origin!==origin||d?.type!=='avanta:campo:nativo:v1'||d.empresaId!==empresaId||d.ponte!==ponte||!['ready','close'].includes(d.action))return null;return {action:d.action};
}
