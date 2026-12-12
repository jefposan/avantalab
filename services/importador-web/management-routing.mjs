export const importadorOrigin='https://avanta-importador.vercel.app';
export const importadorAssets='/importador-assets';
export const importadorPages=['/importador-despesas','/importador-despesas/incorporado'];
export const importadorApis=['/api/importador-despesas/analisar','/api/importador-despesas/sugestoes','/api/importador-despesas/confirmar'];
export const importadorStatic=['/modelos/modelo-importacao-despesas-avantalab.xlsx'];
export const sharedManagementPaths=['/api/acessos-usuario','/api/cobranca/sessoes','/api/perfil-cadastro','/recursos/padrao-avanta/:path*'];
export function isImportadorRoute(file){const route=file.match(/^app(\/.*)\/(?:page\.tsx|route\.[jt]s)$/)?.[1];return Boolean(route&&[...importadorPages,...importadorApis].includes(route));}
export function isImportadorAsset(file){return importadorStatic.map(p=>'public'+p).includes(file);}
export function importadorRoutes(value=importadorOrigin){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('IMPORTADOR_WEB_ORIGIN deve ser origem HTTPS sem caminho ou credenciais.');return [...importadorPages,...importadorApis,...importadorStatic,importadorAssets+'/_next/:path*'].map(source=>({source,destination:u.origin+source}));}
