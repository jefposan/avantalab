import {isForwardedRoute,isAvantaprecosRoute} from '../services/marketplace-web/management-routing.mjs';
import {isVendasRoute} from '../services/vendas-web/management-routing.mjs';
import {isAvantavendasRoute} from '../services/avantavendas/management-routing.mjs';
import {isSaldaoRoute} from '../services/saldao-aline/management-routing.mjs';
import {isCustosRoute} from '../services/custos-web/management-routing.mjs';
import {isProjetosRoute} from '../services/projetos-web/management-routing.mjs';
import {isCrmRoute} from '../services/crm-web/management-routing.mjs';
import {isMobileRoute,isMobileAsset} from '../services/gestao-mobile/management-routing.mjs';
import {isPontoRoute,isPontoAsset} from '../services/ponto-web/management-routing.mjs';
import {isCampoRoute,isCampoAsset} from '../services/campo-web/management-routing.mjs';
import {isImportadorRoute,isImportadorAsset} from '../services/importador-web/management-routing.mjs';
export const destinos={
 anuncios:{nome:'Anúncios Marketplace',flag:'--anuncios-marketplace',option:'moduloAnuncios'},avantaprecos:{nome:'AvantaPreços',flag:'--avantaprecos',option:'moduloPrecos'},saldao:{nome:'Saldão Ofertas',flag:'--saldao-aline',option:'saldao'},vendas:{nome:'Vendas e Serviços',flag:'--vendas',option:'moduloVendas'},avantavendas:{nome:'AvantaVendas',flag:'--avantavendas',option:'moduloAvantaVendas'},custos:{nome:'Custos e Precificação',flag:'--custos',option:'moduloCustos'},projetos:{nome:'Projetos',flag:'--projetos',option:'moduloProjetos'},crm:{nome:'CRM',flag:'--crm',option:'moduloCrm'},gestao_mobile:{nome:'Gestão Mobile',flag:'--gestao-mobile',option:'moduloMobile'},ponto:{nome:'Controle de Ponto',flag:'--ponto',option:'moduloPonto'},campo:{nome:'Operações de Campo',flag:'--campo',option:'moduloCampo'},importador:{nome:'Importador de Despesas',flag:'--importador',option:'moduloImportador'},gestao:{nome:'Gestão',flag:'--gestao'}
};
const todos=Object.keys(destinos);
const ownership=[['importador',isImportadorRoute,isImportadorAsset],['ponto',isPontoRoute,isPontoAsset],['campo',isCampoRoute,isCampoAsset],['gestao_mobile',isMobileRoute,isMobileAsset],['custos',isCustosRoute],['projetos',isProjetosRoute],['crm',isCrmRoute],['avantavendas',isAvantavendasRoute],['vendas',isVendasRoute],['avantaprecos',isAvantaprecosRoute],['saldao',isSaldaoRoute],['anuncios',isForwardedRoute]];
const serviceIds={'marketplace-web':['anuncios','avantaprecos'],'saldao-aline':['saldao'],'vendas-web':['vendas'],avantavendas:['avantavendas'],'custos-web':['custos'],'projetos-web':['projetos'],'crm-web':['crm'],'gestao-mobile':['gestao_mobile'],'ponto-web':['ponto'],'campo-web':['campo'],'importador-web':['importador']};
/** Sem dono conhecido não há fallback para a Gestão. */
export function donosDoArquivo(file){
 if(typeof file!=='string'||file.startsWith('/')||file.split('/').some(p=>p==='..')||file.includes('\\'))throw Error('Caminho de alteração inválido.');
 if(/(^|\/)\.env(?:\.|$)|\.(?:p12|pfx|pem|key|p8|jks|keystore)$/.test(file))throw Error('Configuração sensível não pode entrar no escopo Git.');
 if(/\.test\.[cm]?[jt]sx?$/.test(file))return [];
 if(/^(?:docs\/|tests\/|planejamento\/|output\/|\.github\/)/.test(file)||/^(?:AGENTS\.md|CHANGELOG\.md|avanta-(?:escopo-entrega|entrega).*\.json|app\/lib\/(?:version|ava-conhecimento)\.ts)$/.test(file)||/\.md$/.test(file))return [];
 if(file==='supabase/migrations/20261217153000_marketplace_serialize_offer_publication.sql')return ['anuncios'];
 if(file==='supabase/migrations/20261222200000_ofertas_contas_compradores.sql'||file==='app/components/BotoesSociaisAcesso.tsx')return ['saldao'];
 if(['app/components/ModalCadastroFornecedor.tsx','app/components/ModalCadastroFornecedor.module.css','app/vendas/lib/server/commercial-supplier-service.mjs','supabase/migrations/20261218161500_vendas_cadastro_fornecedor_compartilhado.sql'].includes(file))return ['custos','vendas'];
 if(['app/lib/categorias-catalogo.ts','supabase/migrations/20261218150000_categorias_catalogo_empresa.sql','scripts/importar-catalogo-tridium.mjs'].includes(file))return ['custos','vendas'];
 // O reconciliador roda no Supabase. O mesmo pacote de cobrança afeta as APIs da Gestão.
 if(['supabase/functions/conciliar-cobrancas/index.ts','supabase/functions/_shared/faturas-vigencia.ts'].includes(file))return ['gestao'];
 if(file==='supabase/operations/vendas_revisar_chave_protegida.sql')return ['vendas'];
 if(file==='scripts/preparar-validacao-lote.mjs')return [];
 if(file==='app/lib/lote-preview-routing.mjs')return ['gestao'];
 if(file==='scripts/compilar-gestao.mjs')return ['gestao'];
 if(['services/marketplace-web/transfer-connections.mjs','services/marketplace-web/connection-credentials.mjs'].includes(file))return ['gestao'];
 if(/^scripts\//.test(file)){
  if(/^(?:scripts\/gerar-mobile-otimizado\.mjs)$/.test(file))return ['gestao_mobile','avantavendas'];
  if(file==='scripts/gerar-vendas-otimizado.mjs')return ['avantavendas'];
  if(/public|entrega|test|verificar|auditar|validar|origem/.test(file))return [];
  return null;
 }
 if(file==='next.config.ts'||file==='vercel.json')return ['gestao'];
 // Páginas institucionais são servidas pelo projeto Gestão.
 if(file.startsWith('public/images/landing/modulos/')||/^app\/components\/LandingImageCarousel\.(?:tsx|module\.css)$/.test(file)||file==='app/sitemap.ts'||/^app\/components\/(?:AvantaLandingPage\.tsx|AvaPlansPreview\.tsx|LandingAppsSection\.tsx|PublicSeoPage\.(?:tsx|module\.css))$/.test(file))return ['gestao'];
 if(file==='proxy.ts')return todos.filter(id=>!['saldao','gestao_mobile'].includes(id));
 if(/^public\/avanta-aparencia\.css$/.test(file))return todos;
 if(/^public\/(?:manifest\.json|sw\.js)$/.test(file))return ['gestao'];
 if(/^app\/padrao-avanta\/acoes-por-voz\//.test(file))return ['gestao','avantavendas'];
 if(/\/(?:validacao-(?:local|preview)-[\d.]+|avanta-entrega)\.json$/.test(file))return [];
 if(['app/projetos/components/Icon.tsx','app/projetos/components/Modal.tsx'].includes(file))return todos;
 if(file==='services/custos-web/product-bridge.mjs')return ['custos','vendas'];
 if(['services/avantavendas/preview-cookie.mjs','services/avantavendas/management-routing.mjs','app/vendas/lib/server/local-commercial-read-proxy.mjs'].includes(file))return todos.filter(id=>!['saldao','gestao_mobile'].includes(id));
 if(file==='app/components/CustosProdutoRemoto.tsx')return ['vendas'];
 if(file==='app/components/ConteudoAvantaVendasRemoto.tsx')return ['gestao','gestao_mobile'];
 if(file==='app/components/NovidadesVendasModal.tsx')return ['gestao','gestao_mobile','avantavendas'];
 if(file==='app/conteudo-avantavendas/ConteudoAvantaVendas.tsx')return ['avantavendas'];
 if(['app/modules/marketplaces/direct-sales.ts','app/modules/marketplaces/services/direct-sales.ts','app/modules/marketplaces/pedidos-vitrine.ts','app/modules/marketplaces/services/pedidos-vitrine.ts'].includes(file))return ['anuncios','avantaprecos'];
 if(file==='app/api/modulos/marketplaces/vendas-diretas/route.ts')return ['anuncios','avantaprecos'];
 if(/^app\/marketplaces\/(?:SalesReport\.tsx|MonthlySalesList\.tsx|sales-report\.module\.css)$/.test(file)
  || /^app\/modules\/marketplaces\/(?:services\/)?(?:sales-report(?:-api|-list)?|sales-financial)\.ts$/.test(file))return ['anuncios','avantaprecos'];
 if(/^supabase\/functions\/processar-avisos-venda-avantaprecos\//.test(file))return ['avantaprecos'];
 if(/^app\/modules\/marketplaces\/services\/(?:local-products|local-price-consultation|mercadolivre-price-consultation)\.ts$/.test(file))return ['anuncios','avantaprecos'];
 if(/^app\/modules\/ofertas\//.test(file))return ['saldao','anuncios'];
 if(file==='app/components/ImportadorDespesasRemoto.tsx')return ['gestao'];
 if(/^app\/modules\/importador-despesas\/lib\/(?:rascunho|modelo-excel|host-contract)\.ts$/.test(file))return ['importador','gestao'];
 if(file==='app/components/PontoAdminRemoto.tsx')return ['gestao'];
 if(/^app\/components\/Ponto(?:AdminModal|Facial)/.test(file)||/^app\/lib\/ponto-/.test(file)||file==='app/lib/reconhecimento-facial-servidor.ts')return ['ponto'];
 if(/^app\/lib\/rep-p-/.test(file))return ['ponto','gestao'];
 if(file==='app/mobile/OperacoesCampoNativoRemotoBridge.tsx')return ['gestao_mobile'];
 if(file==='app/recebimentos/acesso-colaborador.ts')return ['campo','ponto'];
 if(file==='app/recebimentos/recebimentos.module.css')return ['campo','anuncios','avantaprecos'];
 if(file==='app/recebimentos/components/ColaboradorTopbar.tsx')return ['campo','avantaprecos'];
 if(file==='app/recebimentos/components/FiltroCompetencia.tsx')return ['campo','anuncios'];
 const service=file.match(/^services\/([^/]+)\//)?.[1];if(serviceIds[service])return file.endsWith('/management-routing.mjs')?[...serviceIds[service],'gestao']:file==='services/campo-web/native-session.mjs'?['campo','gestao_mobile']:serviceIds[service];
 for(const [id,...checks]of ownership)if(checks.some(check=>check(file)))return [id];
 const prefixes=[['importador',/^app\/modules\/importador-despesas\//],['campo',/^app\/recebimentos\/|^app\/api\/recebimentos\//],['ponto',/^app\/ponto\/|^app\/api\/ponto\//],['gestao_mobile',/^app\/mobile\//],['avantavendas',/^app\/avantavendas\/|^app\/modules\/vendas-mobile\//],['avantaprecos',/^app\/marketplaces\/consulta\//],['saldao',/^app\/ofertas\/saldao-aline\//],['vendas',/^app\/vendas\/|^app\/modules\/vendas\//],['custos',/^app\/custos\//],['projetos',/^app\/projetos\//],['crm',/^app\/crm\/|^app\/modules\/crm\/|^public\/crm-board\//]];
 for(const [id,re]of prefixes)if(re.test(file))return /\/(?:page|route|layout|template|loading|error|not-found)\.[jt]sx?$/.test(file)?null:[id];
 // APIs restantes do Marketplace incluem conexões compartilhadas mantidas no núcleo.
 if(/^app\/api\/modulos\/marketplaces\//.test(file))return ['gestao'];
 if(/^app\/marketplaces\/|^app\/modules\/marketplaces\//.test(file))return ['anuncios'];
 if(/^app\/(?:gestao|modulos|admin|api)\//.test(file))return ['gestao'];
 if(/^(?:app\/(?:lib|components|hooks|types)\/|lib\/|types\/|public\/images\/)/.test(file)||/^(?:package(?:-lock)?\.json|tsconfig\.json|postcss\.config\.mjs|app\/(?:layout\.tsx|globals\.css))$/.test(file))return todos;
 if(/^app\/.+\/(?:page|route)\.[jt]sx?$/.test(file)||file==='app/page.tsx')return ['gestao'];
 return null;
}
export function planejarArquivos(files,{configuracoesAlteradas=[]}={}){
 const motivos={},semDono=[];for(const file of [...new Set(files)]){const owners=donosDoArquivo(file);if(owners===null){semDono.push(file);continue}for(const id of owners)(motivos[id]??=[]).push(file)}
 for(const id of configuracoesAlteradas){if(!destinos[id])throw Error('Módulo de configuração desconhecido: '+id);(motivos[id]??=[]).push('[configuração de build alterada]')}
 const afetados=Object.keys(motivos).sort((a,b)=>a==='gestao'?1:b==='gestao'?-1:a.localeCompare(b));return {afetados,motivos,semDono,semAlteracaoExecutavel:afetados.length===0&&semDono.length===0};
}
