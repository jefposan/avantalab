import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { FISCAL_CHECKOUT_REQUEST_TYPE, FISCAL_CHECKOUT_RESPONSE_TYPE } from '../../app/vendas/lib/fiscal-checkout.mjs';
import { STANDALONE_FISCAL_SAVE_REQUEST_TYPE, STANDALONE_FISCAL_SAVE_RESPONSE_TYPE } from '../../app/vendas/lib/fiscal-documents-bridge.mjs';
import { fiscalConsultationFeedback, isNfeAuthorizedState, parseFiscalStatusResponse } from '../../app/vendas/lib/fiscal-status-bridge.mjs';

const parse = path => ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const editor = parse('app/vendas/sistema/VendasServicosPrototype.tsx');
const bridge = parse('app/vendas/VendasIntegrado.tsx');
function find(node, predicate) {
  return predicate(node) ? node : ts.forEachChild(node, child => find(child, predicate));
}
const declaration = name => find(editor, node => ts.isVariableStatement(node)
  && node.declarationList.declarations.some(item => item.name.getText(editor) === name)).getText(editor);
const bridgeBranch = type => find(bridge, node => ts.isIfStatement(node)
  && node.expression.getText(bridge) === `event.data?.type === ${type}`).getText(bridge);
const confirmationEffect = find(editor, node => ts.isCallExpression(node)
  && node.expression.getText(editor) === 'useEffect'
  && node.arguments[0]?.getText(editor).includes('confirmed?.draft')).arguments[0].getText(editor);
const compile = code => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const program = compile(`
  const receive = event => {
    ${bridgeBranch('STANDALONE_FISCAL_SAVE_REQUEST_TYPE')}
    ${bridgeBranch('FISCAL_CHECKOUT_REQUEST_TYPE')}
  };
  ${declaration('requestFiscalCheckout')}
  ${declaration('saveStandaloneFiscal')}
  api.save = saveStandaloneFiscal;
  api.open = ${confirmationEffect};
`);

const id = part => `10000000-0000-4000-8000-${String(part).padStart(12, '0')}`;
const companyId = id(1);
const client = { id: id(2), document: '12345678000195', persistence: { integrated: true } };
const record = { customerId: client.id, client: 'Cliente sintético', total: 100, order: { commercialTotals: {}, lines: [] } };
const artifacts = [{ id: id(8), artifactType: 'processed_xml', available: true }, { id: id(9), artifactType: 'danfe_pdf', available: true }];
const waitTurn = () => new Promise(resolve => setImmediate(resolve));
const http = payload => ({ ok: payload.ok, json: async () => payload });

function harness() {
  const stages = [];
  const save = Promise.withResolvers();
  const checkout = Promise.withResolvers();
  const list = Promise.withResolvers();
  const api = {};
  let draftId, counter = 10;
  const scope = {
    api, empresaId: companyId, activeCompanyRef: { current: companyId },
    STANDALONE_FISCAL_SAVE_REQUEST_TYPE, STANDALONE_FISCAL_SAVE_RESPONSE_TYPE,
    FISCAL_CHECKOUT_REQUEST_TYPE, FISCAL_CHECKOUT_RESPONSE_TYPE,
    isNfeAuthorizedState, fiscalConsultationFeedback, parseFiscalStatusResponse,
    can: () => true, managementCatalogBridge: { companyId }, managementBridgeOrigin: 'https://example.test',
    crypto: { randomUUID: () => id(counter++) }, URLSearchParams,
    UUID_PATTERN: /^[0-9a-f-]{36}$/, requestIdValido: () => true,
    supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'simulado' } } }) } },
    fetch: (url, options) => {
      const body = JSON.parse(options.body);
      if (url.includes('/documents?')) {
        draftId = body.document.draftId;
        stages.push('gravação solicitada');
        return save.promise;
      }
      assert.equal(body.draftId, draftId);
      assert.equal(body.action, 'issue');
      stages.push('checkout solicitado');
      return checkout.promise;
    },
    carregarDocumentosFiscais: async () => {
      stages.push('lista solicitada');
      await list.promise;
      stages.push('lista carregada');
    },
    standaloneResumeRef: { current: null }, standaloneSubmissionRef: { current: null },
    mapPersistedFiscalDocument: document => ({ id: document.draftId, emissionId: document.emissionId, remoteState: document.emission.state }),
    setFiscalResultRequest: request => { scope.resultRequest = request; },
    leaveStandaloneFiscal: () => stages.push('editor encerrado'),
    resultOpenedRef: { current: undefined }, fiscalBridgeOrigin: 'https://example.test', drafts: [],
    onOpenRequestHandled() {}, openFiscalDocument: () => assert.fail('A lista ainda está carregando.'),
    openFiscalResult: (draft, status) => {
      assert.equal(draft.id, draftId);
      assert.equal(status.protocolNumber, '135260000000001');
      assert.equal(status.artifacts.length, 2);
      stages.push('card aberto');
    },
    MessageChannel: class {
      port1 = { close() {} };
      port2 = { close() {}, postMessage: data => queueMicrotask(() => this.port1.onmessage({ data })) };
    },
    window: { setTimeout: () => 1, clearTimeout() {}, parent: {} },
  };
  vm.createContext(scope);
  vm.runInContext(program, scope);
  scope.window.parent.postMessage = (data, _origin, ports) => vm.runInContext('receive', scope)({ data, ports });
  return { scope, api, stages, save, checkout, list, get draftId() { return draftId; } };
}

test('Salvar e emitir aguarda a gravação e abre o card com DANFE e XML mesmo com lista pendente', async () => {
  const h = harness();
  const done = h.api.save(record, true, false, () => h.stages.push('gravação confirmada'), client);
  await waitTurn();
  assert.deepEqual(h.stages, ['gravação solicitada']);
  h.save.resolve(http({ ok: true, document: { draftId: h.draftId } }));
  await waitTurn();
  assert.deepEqual(h.stages, ['gravação solicitada', 'gravação confirmada', 'checkout solicitado']);
  const emission = { emissionId: h.draftId, state: 'danfe_ready', version: 9, number: 7, series: '1' };
  h.checkout.resolve(http({
    ok: true, draftId: h.draftId, emission,
    status: { ...emission, id: h.draftId, authorized: true, protocolNumber: '135260000000001', artifacts },
  }));
  assert.equal((await done).ok, true);
  h.api.open();
  h.api.open();
  assert.deepEqual(h.stages.slice(3), ['lista solicitada', 'editor encerrado', 'card aberto']);
  h.list.resolve();
  await waitTurn();
  assert.equal(h.stages.at(-1), 'lista carregada');
});

test('gravação falha ou com identidade diferente conserva o editor e não solicita emissão', async () => {
  for (const payload of [{ ok: false, message: 'Falha de gravação' }, { ok: true }, { ok: true, document: { draftId: id(99) } }]) {
    const h = harness();
    const done = h.api.save(record, true, false, () => assert.fail('Sem confirmação do salvamento.'), client);
    h.save.resolve(http(payload));
    assert.equal((await done).ok, false);
    assert.deepEqual(h.stages, ['gravação solicitada']);
    assert.equal(h.scope.resultRequest, undefined);
  }
});

test('rejeição e retorno pendente ficam na mesma nota, sem abrir os documentos', async () => {
  for (const [state, code] of [['rejected', 'AV-FISCAL-CHECKOUT-REJECTED'], ['processing', 'AV-NFE-SUBMISSION-UNCONFIRMED']]) {
    const h = harness();
    const done = h.api.save(record, true, false, () => {}, client);
    await waitTurn();
    h.save.resolve(http({ ok: true, document: { draftId: h.draftId } }));
    h.checkout.resolve(http({ ok: false, draftId: h.draftId, code, emission: { state } }));
    assert.equal((await done).code, code);
    assert.equal(h.scope.resultRequest, undefined);
    assert.ok(!h.stages.includes('editor encerrado'));
    h.list.resolve();
  }
});
