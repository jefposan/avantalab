import test from 'node:test';import assert from 'node:assert/strict';
import {donosDoArquivo,planejarArquivos} from '../../scripts/roteamento-publicacao.mjs';
import {validarPlanoPublicacao} from '../../scripts/publicar-modulos.mjs';
test('alteração exclusiva de cada módulo não envia a Gestão por padrão, mesmo com versão e manuais',()=>{
 const samples={anuncios:'app/marketplaces/page.tsx',avantaprecos:'app/marketplaces/consulta/MarketplaceMobileApp.tsx',saldao:'services/saldao-aline/handler.mjs',vendas:'app/vendas/sistema/VendasServicosPrototype.tsx',avantavendas:'app/avantavendas/sistema/app.js',custos:'app/custos/CustosClient.tsx',projetos:'app/projetos/ProjetosClient.tsx',crm:'app/crm/CrmClient.tsx',gestao_mobile:'public/mobile-app.js',ponto:'public/ponto-app.js',campo:'app/recebimentos/ColaboradorApp.tsx',importador:'app/modules/importador-despesas/screens/ImportadorDespesas.tsx'};
 for(const [id,file]of Object.entries(samples)){const p=planejarArquivos([file,'app/lib/version.ts','CHANGELOG.md','docs/ava/gestao-web.md']);assert.deepEqual(p.afetados,[id],file);assert.deepEqual(p.semDono,[])}
});
test('recursos compartilhados incluem consumidores; encaminhamento exige Gestão, não todos os módulos',()=>{
 assert.deepEqual(planejarArquivos(['app/recebimentos/components/ColaboradorTopbar.tsx']).afetados,['avantaprecos','campo']);
 assert.deepEqual(planejarArquivos(['services/campo-web/native-session.mjs']).afetados,['campo','gestao_mobile']);
 assert.deepEqual(planejarArquivos(['services/importador-web/management-routing.mjs']).afetados,['importador','gestao']);
 assert.deepEqual(planejarArquivos(['next.config.ts']).afetados,['gestao']);
 assert.deepEqual(planejarArquivos(['services/marketplace-web/connection-credentials.mjs']).afetados,['gestao']);
 assert.deepEqual(planejarArquivos(['services/marketplace-web/connection-credentials.test.mjs']).afetados,[]);
 assert.deepEqual(planejarArquivos(['services/custos-web/product-bridge.mjs']).afetados,['custos','vendas']);
 assert.ok(planejarArquivos(['app/projetos/components/Icon.tsx']).afetados.includes('custos'));
 assert.deepEqual(planejarArquivos(['services/campo-web/validacao-local-3.4.0.134.json']).afetados,[]);
 assert.ok(planejarArquivos(['app/lib/formatters.ts']).afetados.includes('gestao'));
 assert.deepEqual(planejarArquivos(['scripts/publicar-vercel.mjs','AGENTS.md']).afetados,[]);
});
test('arquivo, rota nova ou segredo desconhecido não tem fallback Gestão; destino errado é bloqueado',()=>{
 const unknown=planejarArquivos(['nova-funcionalidade/arquivo.mjs']);assert.deepEqual(unknown.afetados,[]);assert.throws(()=>validarPlanoPublicacao(unknown),/sem projeto/);
 assert.equal(donosDoArquivo('app/custos/novo/page.tsx'),null);
 const only=planejarArquivos(['app/custos/CustosClient.tsx']);assert.throws(()=>validarPlanoPublicacao(only,{selecionado:'gestao'}),/diverge/);assert.throws(()=>donosDoArquivo('.env.local'),/sensível/);
});
test('configurações públicas alteradas também exigem build do consumidor e lote ainda bloqueia produção',()=>{
 const p=planejarArquivos([],{configuracoesAlteradas:['crm']});assert.deepEqual(p.afetados,['crm']);assert.throws(()=>planejarArquivos([],{configuracoesAlteradas:['inexistente']}),/desconhecido/);
 assert.throws(()=>validarPlanoPublicacao(p,{producao:true,fila:{gestaoPublicacaoConjuntaLiberada:false,modulos:[{id:'crm',ativado:false}]}}),/ativação conjunta/);
 assert.deepEqual(validarPlanoPublicacao(planejarArquivos(['app/recebimentos/ColaboradorApp.tsx'])).afetados,['campo']);
});

test('serviços compartilhados de preços compilam Anúncios e AvantaPreços sem Gestão',()=>{for(const service of ['local-products','local-price-consultation','mercadolivre-price-consultation'])assert.deepEqual(planejarArquivos(['app/modules/marketplaces/services/'+service+'.ts']).afetados,['anuncios','avantaprecos']);});

test('candidato do lote não libera promoção nem destinos fora da preparação',()=>{const plan=planejarArquivos(['app/ponto/PontoTela.tsx']);const fila={validacaoConjuntaAutorizada:true,gestaoPublicacaoConjuntaLiberada:false};assert.doesNotThrow(()=>validarPlanoPublicacao(plan,{candidatoLote:true,fila}));assert.throws(()=>validarPlanoPublicacao(plan,{candidatoLote:true,producao:true,fila}));assert.throws(()=>validarPlanoPublicacao(planejarArquivos(['app/marketplaces/page.tsx']),{candidatoLote:true,fila}));});

test('Conteúdo da equipe usa os projetos da rota e dos hospedeiros cadastrados', () => {
 const plan = planejarArquivos([
  'app/components/ConteudoAvantaVendasRemoto.tsx',
  'app/components/NovidadesVendasModal.tsx',
  'app/conteudo-avantavendas/ConteudoAvantaVendas.tsx',
  'app/conteudo-avantavendas/page.tsx',
 ]);
 assert.deepEqual(plan.afetados, ['avantavendas', 'gestao_mobile', 'gestao']);
 assert.deepEqual(plan.semDono, []);
 assert.deepEqual(planejarArquivos(['app/conteudo-avantavendas/ConteudoAvantaVendas.tsx']).afetados, ['avantavendas']);
});
