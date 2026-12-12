export const projetosOrigin='https://avanta-projetos.vercel.app';
export const projetosAssets='/projetos-assets';
export const projetosApis=['/api/modulos/projetos/documento','/api/modulos/projetos/compartilhados','/api/modulos/projetos/compartilhamentos','/api/modulos/projetos/ajustes'];
export const sharedManagementPaths=['/api/modulos/acesso','/api/modulos/permissoes','/api/acessos-usuario','/api/cobranca/sessoes','/api/perfil-aparencia','/recursos/padrao-avanta/:path*'];
export function isProjetosRoute(file){if(file==='app/projetos/error.tsx')return true;const route=file.match(/^app(\/.*)\/(?:page\.tsx|route\.[jt]s)$/)?.[1];return route==='/projetos'||projetosApis.includes(route);}
export function projetosRoutes(value=projetosOrigin){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('PROJETOS_WEB_ORIGIN deve ser uma origem HTTPS sem caminho ou credenciais.');return ['/projetos',...projetosApis,projetosAssets+'/_next/:path*'].map(source=>({source,destination:u.origin+source}));}
