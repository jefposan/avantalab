export const avantavendasOrigin='https://avanta-avantavendas.vercel.app';
export const avantavendasAssets='/avantavendas-assets';
export const avantavendasPreviewCookie='avanta-avantavendas-preview';
export const avantavendasPreviewValue='separacao-20261212';
const pages=['/avantavendas','/avantavendas/manifest.webmanifest','/avantavendas/sw.js','/avantavendas/versao','/conteudo-avantavendas'];
const ownApis=['/api/vendas/backup','/api/vendas/pontos-restauracao','/api/vendas/conta','/api/admin-conteudos-vendas','/api/conteudo-vendas/produtos/indexar-voz'];
export const sharedManagementPaths=['/avantavendas/gestao','/api/acessos-usuario','/api/cobranca/:path*','/api/sms/:path*','/api/vendas/senha/:path*','/api/vendas/telefone/:path*','/api/broadcast','/api/ava/:path*','/api/notificacoes/:path*','/recursos/padrao-avanta/:path*'];
export function isAvantavendasRoute(file){
 if(!/\/(?:page\.tsx|route\.tsx?)$/.test(file))return false;
 const route=file.replace(/^app\//,'/').replace(/\/(?:page\.tsx|route\.tsx?)$/,'');
 return pages.includes(route)||ownApis.includes(route)||route.startsWith('/api/vendas/solicitacao-voz/')||route==='/avantavendas/recursos/[...arquivo]';
}
export function validateOrigin(value=avantavendasOrigin){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Origem AvantaVendas deve ser HTTPS, sem caminho ou credenciais.');return u.origin;}
export function avantavendasRoutes(value=avantavendasOrigin){const origin=validateOrigin(value);return [...pages,...ownApis,'/api/vendas/solicitacao-voz/:path*','/avantavendas/recursos/:path*',avantavendasAssets+'/_next/:path*'].map(source=>({source,destination:origin+source}));}
export function avantavendasPreviewDestination(pathname,host){
 if(pathname==='/'&&host==='vendas.avantalab.com.br')return '/avantavendas';
 if(avantavendasRoutes().some(r=>r.source.endsWith('/:path*')?(pathname===r.source.slice(0,-7)||pathname.startsWith(r.source.slice(0,-7)+'/')):pathname===r.source))return pathname;
 return null;
}
