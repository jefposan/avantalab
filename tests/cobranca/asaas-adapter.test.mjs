import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const loadModule = createRequire(import.meta.url);
const originalFetch = global.fetch;
const originalKey = process.env.ASAAS_API_KEY;
const originalBase = process.env.ASAAS_BASE_URL;
let compiledDir;
let adapter;
let calls;

before(() => {
  compiledDir = mkdtempSync(path.join(tmpdir(), 'avanta-asaas-adapter-'));
  execFileSync(path.join(process.cwd(), 'node_modules/.bin/tsc'), [
    'app/lib/asaas.ts',
    '--outDir', compiledDir,
    '--module', 'commonjs',
    '--target', 'ES2022',
    '--moduleResolution', 'node',
    '--esModuleInterop',
    '--skipLibCheck',
    '--strict',
  ], { cwd: process.cwd(), stdio: 'pipe' });
  process.env.ASAAS_API_KEY = '$aact_hmlg_teste_automatizado';
  delete process.env.ASAAS_BASE_URL;
  calls = [];
  global.fetch = async (url, init = {}) => {
    calls.push({ url: String(url), init, body: init.body ? JSON.parse(String(init.body)) : null });
    const pathname = new URL(String(url)).pathname;
    if (pathname.endsWith('/payments')) {
      return new Response(JSON.stringify({ data: [{ id: 'pay_1', status: 'PENDING', value: 34.9 }] }), { status: 200 });
    }
    return new Response(JSON.stringify({ id: pathname.includes('/customers') ? 'cus_1' : 'sub_1', value: 99.9, cycle: 'MONTHLY' }), { status: 200 });
  };
  adapter = loadModule(path.join(compiledDir, 'asaas.js'));
});

after(() => {
  global.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.ASAAS_API_KEY;
  else process.env.ASAAS_API_KEY = originalKey;
  if (originalBase === undefined) delete process.env.ASAAS_BASE_URL;
  else process.env.ASAAS_BASE_URL = originalBase;
  if (compiledDir) rmSync(compiledDir, { recursive: true, force: true });
});

test('adaptador usa somente o Sandbox com chave de homologação', async () => {
  const response = await adapter.criarClienteAsaas({ name: 'Teste', cpfCnpj: '12345678909' });
  assert.equal(response.ok, true);
  assert.match(calls[0].url, /^https:\/\/api-sandbox\.asaas\.com\/v3\/customers$/);
  assert.equal(calls[0].init.headers.access_token, '$aact_hmlg_teste_automatizado');
});

test('contratação envia ciclo, preço e referência comercial', async () => {
  await adapter.criarAssinaturaAsaas({
    customer: 'cus_1',
    billingType: 'PIX',
    value: 34.9,
    nextDueDate: '2026-09-19',
    cycle: 'MONTHLY',
    externalReference: 'assinatura:11111111-1111-4111-8111-111111111111:business:mensal',
  });
  const call = calls.at(-1);
  assert.equal(call.body.value, 34.9);
  assert.equal(call.body.cycle, 'MONTHLY');
  assert.match(call.body.externalReference, /:business:mensal$/);
});

test('upgrade/downgrade atualiza pendências e cancelamento remove recorrência', async () => {
  await adapter.atualizarAssinaturaAsaas('sub_1', {
    value: 99.9,
    cycle: 'MONTHLY',
    updatePendingPayments: true,
    externalReference: 'assinatura:11111111-1111-4111-8111-111111111111:business_premium:mensal',
  });
  const update = calls.at(-1);
  assert.equal(update.init.method, 'PUT');
  assert.equal(update.body.updatePendingPayments, true);
  assert.equal(update.body.value, 99.9);

  const payments = await adapter.listarCobrancasAssinaturaAsaas('sub_1');
  assert.equal(payments.data.data[0].id, 'pay_1');

  await adapter.removerAssinaturaAsaas('sub_1');
  const remove = calls.at(-1);
  assert.equal(remove.init.method, 'DELETE');
  assert.match(remove.url, /\/subscriptions\/sub_1$/);
});

test('o Pix de homologação usa apenas a chave e o host dedicados ao Saldão', async () => {
  assert.throws(() => adapter.criarConexaoPixAsaasSandbox('$aact_prod_example'), /homologação/);
  const pix = adapter.criarConexaoPixAsaasSandbox('$aact_hmlg_saldao_teste');
  const ref = 'saldao-aline-piloto:pedido-1';
  const inicio = calls.length;
  await pix.criarCobranca({ customer: 'cus_1', value: 1, dueDate: '2026-12-08', externalReference: ref });
  await pix.listarPorReferencia(ref);
  await pix.obterQrCode('pay_1');
  await pix.simularConfirmacao('pay_1');
  await pix.consultarCobranca('pay_1');

  const pixCalls = calls.slice(inicio);
  assert.deepEqual(pixCalls.map(call => [call.init.method, new URL(call.url).pathname]), [
    ['POST', '/v3/payments'],
    ['GET', '/v3/payments'],
    ['GET', '/v3/payments/pay_1/pixQrCode'],
    ['POST', '/v3/sandbox/payment/pay_1/confirm'],
    ['GET', '/v3/payments/pay_1'],
  ]);
  assert.equal(new URL(pixCalls[1].url).searchParams.get('externalReference'), ref);
  for (const call of pixCalls) {
    assert.equal(new URL(call.url).host, 'api-sandbox.asaas.com');
    assert.equal(call.init.headers.access_token, '$aact_hmlg_saldao_teste');
  }
  assert.equal(pixCalls[0].body.billingType, 'PIX');
  assert.equal(pixCalls[0].body.externalReference, ref);
  assert.equal('split' in pixCalls[0].body, false);
});

test('identifica pela chave uma carteira única e rejeita um resultado ambíguo', async (t) => {
  const carteira = 'a1876203-97f8-4584-8405-deeef0f84bb3';
  const conta = adapter.criarConexaoPagamentoOfertasAsaas('producao', '$aact_prod_chave_loja');
  let carteiras = [{ id: carteira.toUpperCase() }];
  t.mock.method(global, 'fetch', async url => Response.json(
    new URL(url).pathname.endsWith('/wallets/') ? { data: carteiras } : { general: 'APPROVED' },
  ));
  assert.deepEqual(await conta.identificarContaRecebedora(), { estado: 'validada', carteira });
  carteiras = [{ id: carteira }, { id: 'a1876203-97f8-4584-8405-deeef0f84bb4' }];
  assert.deepEqual(await conta.identificarContaRecebedora(), { estado: 'carteira_invalida' });
});

test('a chave do lojista precisa identificar a carteira selecionada e estar aprovada', async (t) => {
  const walletId = 'a1876203-97f8-4584-8405-deeef0f84bb3';
  const outroWalletId = 'a1876203-97f8-4584-8405-deeef0f84bb4';
  const pix = adapter.criarConexaoPixAsaasSandbox('$aact_hmlg_somente_loja');
  let aprovacao = 'PENDING';
  const chamadas = [];
  t.mock.method(global, 'fetch', async (url, init) => {
    const caminho = new URL(url).pathname;
    chamadas.push(caminho);
    assert.equal(init.headers.access_token, '$aact_hmlg_somente_loja');
    return Response.json(caminho.endsWith('/wallets/') ? { data: [{ id: walletId }] } : { general: aprovacao });
  });

  assert.equal(await pix.validarContaRecebedora(outroWalletId), 'conta_divergente');
  assert.deepEqual(chamadas, ['/v3/wallets/']);
  assert.equal(await pix.validarContaRecebedora(walletId), 'cadastro_pendente');
  aprovacao = 'APPROVED';
  assert.equal(await pix.validarContaRecebedora(walletId), 'validada');
});

test('o recebedor de produção usa exclusivamente o host oficial e rejeita a chave Sandbox', async () => {
  assert.throws(() => adapter.criarConexaoPagamentoOfertasAsaas('producao', '$aact_hmlg_fake'), /produção/);
  const asaas = adapter.criarConexaoPagamentoOfertasAsaas('producao', '$aact_prod_fake');
  assert.throws(() => asaas.simularConfirmacao('pay_teste'), /Sandbox/);
  await asaas.consultarCobranca('pay_teste');
  assert.equal(calls.at(-1).url, 'https://api.asaas.com/v3/payments/pay_teste');
  assert.equal(calls.at(-1).init.headers.access_token, '$aact_prod_fake');
});


test('webhook usa a conta conectada e nasce com a fila interrompida', async (t) => {
  const conta = adapter.criarConexaoPagamentoOfertasAsaas('producao', '$aact_prod_chave_loja');
  t.mock.method(global, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.asaas.com/v3/webhooks');
    assert.equal(init.method, 'POST'); assert.equal(init.redirect, 'error');
    assert.equal(init.headers.access_token, '$aact_prod_chave_loja');
    const dados = JSON.parse(init.body);
    assert.equal(dados.interrupted, true); assert.equal(dados.enabled, true);
    assert.equal(dados.sendType, 'SEQUENTIALLY'); assert.equal(dados.apiVersion, 3);
    return Response.json({ id: 'web_teste' });
  });
  assert.equal((await conta.criarWebhookDePagamento({ name: 'Pix', url: 'https://example.com/webhook',
    email: 'teste@example.com', authToken: 'p'.repeat(40), events: ['PAYMENT_RECEIVED'] })).ok, true);
});

test('validação técnica pode emitir Pix sem cliente e fatura de cartão retorna ao PWA sem capturar cartão',async(t)=>{
 const conta=adapter.criarConexaoPagamentoOfertasAsaas('producao','$aact_prod_chave_loja');
 const id='11111111-1111-4111-8111-111111111111',retorno='https://avantalab.com.br/ofertas/saldao-aline?pagamento='+id;
 let etapa=0;
 t.mock.method(global,'fetch',async(url,init)=>{
  const body=JSON.parse(init.body);assert.equal(init.method,'POST');
  if(etapa++===0){assert.equal(url,'https://api.asaas.com/v3/checkouts');assert.deepEqual(body.billingTypes,['PIX']);assert.equal(body.customer,undefined);assert.equal(body.customerData,undefined);return Response.json({id});}
  assert.equal(url,'https://api.asaas.com/v3/payments');assert.equal(body.billingType,'CREDIT_CARD');assert.deepEqual(body.callback,{successUrl:retorno,autoRedirect:true});assert.equal(body.creditCard,undefined);assert.equal(body.creditCardHolderInfo,undefined);return Response.json({id:'pay_ficticio'});
 });
 assert.equal((await conta.criarCheckoutCartao({referencia:id,nome:'Teste técnico',valorCentavos:500,metodo:'PIX',callback:{successUrl:retorno,cancelUrl:retorno,expiredUrl:retorno}})).ok,true);
 assert.equal((await conta.criarFaturaCartao({customer:'cus_teste',totalCentavos:5000,parcelas:1,dueDate:'2026-12-09',externalReference:id,callback:{successUrl:retorno,autoRedirect:true}})).ok,true);
});
