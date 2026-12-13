export const crmOrigin='https://avanta-crm-one.vercel.app';
export const crmAssets='/crm-assets';
export const sharedManagementPaths=['/api/modulos/acesso','/api/modulos/permissoes','/api/acessos-usuario','/api/cobranca/sessoes','/api/perfil-aparencia','/recursos/padrao-avanta/:path*'];
export function isCrmRoute(file){return ['app/crm/page.tsx','app/api/modulos/crm/route.ts'].includes(file);}
export function isCrmAsset(file){return /^public\/crm-board\/.+/.test(file);}
export function crmRoutes(value=crmOrigin){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('CRM_WEB_ORIGIN deve ser origem HTTPS sem caminho ou credenciais.');return ['/crm','/api/modulos/crm','/crm-board/:path*',crmAssets+'/_next/:path*'].map(source=>({source,destination:u.origin+source}));}
