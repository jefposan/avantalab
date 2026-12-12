export const importadorBridgeKey='__AVANTA_IMPORTADOR_BRIDGES_V1__';
/** Não aceita host externo, outra moldura ou outra empresa. O arquivo permanece só na memória da mesma origem. */
export function importadorBridgeFor(win){
 try{if(win.location.pathname!=='/importador-despesas/incorporado'||win.parent===win||win.parent.location.origin!==win.location.origin)return null;const p=new URLSearchParams(win.location.search),id=p.get('ponte'),empresaId=p.get('empresaId');if(!/^[0-9a-f-]{36}$/i.test(id||''))return null;const entry=win.parent[importadorBridgeKey]?.get(id);if(entry?.empresaId!==empresaId||entry.frameWindow()!==win)return null;return entry;}catch{return null;}
}
export function importadorAccessAllowed(v){return v?.status==='ativo'&&['gestor_master','administrador','operador_completo'].includes(v?.perfil)&&(v.perfil==='gestor_master'||v.dashboard_liberada!==false);}
