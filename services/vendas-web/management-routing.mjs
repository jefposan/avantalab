export const vendasOrigin = 'https://avanta-vendas-web.vercel.app';
export const vendasAssets = '/vendas-assets';
export const vendasPages = ['/vendas', '/vendas/sistema'];
export const vendasApi = '/api/modulos/vendas';
export function isVendasRoute(file) {
  const route=file.match(/^app(\/.*)\/(?:page\.tsx|route\.[jt]s)$/)?.[1];
  return Boolean(route&&(vendasPages.includes(route)||route.startsWith(vendasApi+'/')));
}
export function vendasRoutes(value=vendasOrigin) {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('VENDAS_WEB_ORIGIN deve ser uma origem HTTPS do projeto independente.');
  return [...vendasPages,vendasApi+'/:path*',vendasAssets+'/_next/:path*'].map(source=>({source,destination:url.origin+source}));
}
export const sharedManagementPaths=['/api/modulos/permissoes','/api/modulos','/api/perfil-cadastro','/api/cep','/api/consultas/cnpj'];

// Seleção temporária de destino, nunca concessão de acesso. APIs reconfirmam sessão e perfil.
export const vendasPreviewCookie='avanta-vendas-preview';
export function vendasPreviewRoutes(){return vendasRoutes('https://avanta-vendas-validacao.vercel.app').map(route=>({...route,has:[{type:'cookie',key:vendasPreviewCookie,value:'3.4.0.112'}]}));}
