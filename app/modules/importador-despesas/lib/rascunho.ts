export const CHAVE_RASCUNHO='avanta:importador-despesas:inline:v1';
export function existeRascunhoImportador(){if(typeof window==='undefined')return false;return Boolean(window.localStorage.getItem(CHAVE_RASCUNHO));}
