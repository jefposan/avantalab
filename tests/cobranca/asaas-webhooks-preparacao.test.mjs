import test from 'node:test';
import assert from 'node:assert/strict';
import { prepararWebhooksAsaas } from '../../app/modules/ofertas/preparar-webhooks-asaas.ts';

const tokens = {
  SALDAO_ASAAS_PIX_WEBHOOK_TOKEN: 'p'.repeat(40),
  SALDAO_ASAAS_CARTAO_WEBHOOK_TOKEN: 'c'.repeat(40),
};
function fixture(initial = []) {
  const lista = [...initial], criados = [];
  const asaas = {
    async consultarWebhooks() { return { ok: true, data: { data: lista } }; },
    async criarWebhookDePagamento(dados) {
      criados.push(dados);
      lista.push({ ...dados, enabled: true, interrupted: true });
      return { ok: true };
    },
  };
  return { asaas, lista, criados };
}
test('prepara os dois avisos no PWA separado e repetir não duplica nem ativa filas', async () => {
  const f = fixture();
  assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'fila_pausada');
  assert.equal(f.criados.length, 2);
  assert.ok(f.criados.every(item => item.url.startsWith('https://avanta-saldao-aline.vercel.app/api/ofertas/pix/asaas/')));
  assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'fila_pausada');
  assert.equal(f.criados.length, 2);
  assert.ok(f.lista.every(item => item.interrupted));
});
test('sem segredos válidos, sem e-mail ou sem capacidade não cria aviso', async () => {
  for (const [email, ambiente] of [[undefined, tokens], ['teste@example.com', {}], ['teste@example.com', { ...tokens, SALDAO_ASAAS_PIX_WEBHOOK_TOKEN: '$aact_' + 'x'.repeat(40) }]]) {
    const f = fixture();
    assert.equal(await prepararWebhooksAsaas(f.asaas, email, ambiente), 'faltam_configuracoes');
    assert.equal(f.criados.length, 0);
  }
  const f = fixture(Array.from({ length: 10 }, (_, i) => ({ url: 'https://example.com/' + i })));
  assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'limite_atingido');
  assert.equal(f.criados.length, 0);
});
test('paginação ou consulta falha não permite provisionar; falha parcial permite retomada', async () => {
  for (const resposta of [{ ok: false, data: null }, { ok: true, data: { data: [], hasMore: true } }]) {
    const f = fixture(); f.asaas.consultarWebhooks = async () => resposta;
    assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'consulta_indisponivel');
    assert.equal(f.criados.length, 0);
  }
  const f = fixture();
  f.asaas.criarWebhookDePagamento = async () => ({ ok: false });
  assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'faltam_configuracoes');
});
test('aviso duplicado ou sem eventos não é considerado pronto nem reconfigurado', async () => {
  const f = fixture(); await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens);
  f.lista.forEach(item => { item.interrupted = false; });
  assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'configurados');
  f.lista.push({ ...f.lista[0] });
  assert.equal(await prepararWebhooksAsaas(f.asaas, 'teste@example.com', tokens), 'faltam_configuracoes');
  assert.equal(f.criados.length, 2);
});
