export const custosOrigin='https://avanta-custos.vercel.app';
export const custosAssets='/custos-assets';
export const custosPages=['/custos','/custos/produto'];
export const custosApis=['/api/modulos/custos/ajustes','/api/modulos/custos/fornecedores'];
export const sharedManagementPaths=['/api/modulos/acesso','/api/modulos/permissoes','/api/acessos-usuario','/api/cobranca/sessoes','/api/perfil-aparencia','/api/cep','/api/consultas/cnpj','/recursos/padrao-avanta/:path*'];
export function isCustosRoute(file){const route=file.match(/^app(\/.*)\/(?:page\.tsx|route\.[jt]s)$/)?.[1];return Boolean(route&&[...custosPages,...custosApis].includes(route));}
export function custosRoutes(value=custosOrigin){const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('CUSTOS_WEB_ORIGIN deve ser origem HTTPS sem caminho ou credenciais.');return [...custosPages,...custosApis,custosAssets+'/_next/:path*'].map(source=>({source,destination:url.origin+source}));}
