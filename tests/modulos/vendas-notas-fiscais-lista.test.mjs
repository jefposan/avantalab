import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
import {canResumeFiscalDraft} from '../../app/vendas/lib/fiscal-checkout.mjs';
import {fiscalNoteResult,nfeOpeningAction,nfeStandardCancellationAvailability} from '../../app/vendas/lib/fiscal-note-result.mjs';

const source = readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx', 'utf8');
const start = source.indexOf('function FiscalDraftRecordActions(');
const end = source.indexOf('\nfunction homologationTone', start);
const labelEligibility = source.slice(source.indexOf('const DANFE_LABEL_ACTION'), source.indexOf('function FiscalDraftDetailsDialog('));
const sandbox = { fiscalNoteResult, nfeOpeningAction, canResumeFiscalDraft, nfeStandardCancellationAvailability, exports: {}, require: () => ({ jsx: (_component, props) => props }), RecordActionsDialog: () => null, documentLabel: () => 'NF-e' };
vm.runInNewContext(ts.transpileModule(`${labelEligibility}\n${source.slice(start, end)}\nexports.actions = FiscalDraftRecordActions; exports.category = fiscalDraftListCategory;`, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } }).outputText, sandbox);
const draft = { id: 'nota-1', originId: '2026/1', sourceLabel: 'Pedido', client: 'Cliente', documentType: 'nfe', status: 'Pronto para homologação', emissionId: 'emissao-1', number: '123', series: '1' };

test('nota autorizada no retrato não oferece cancelamento de rascunho enquanto consulta a situação', () => {
  const result = sandbox.exports.actions({ draft: { ...draft, remoteState: 'authorized' }, canEdit:true, onOpen() {}, onCancel() {}, onRevalidate() {} });
  assert.ok(!result.actions.some(action => action.label === 'Cancelar rascunho'));
  assert.ok(!result.actions.some(action => action.label === 'Revisar para emissão'));
  assert.equal(result.actions.find(action => action.label === 'Cancelar NF-e').disabled, true);
  assert.ok(result.title.includes('123'));
});

test('nota autorizada oferece XML e DANFE corretos; cancelada preserva arquivos sem oferecer novo cancelamento', () => {
  const calls = [];
  const artifacts = [{ id: 'xml-1', artifactType: 'processed_xml', available: true }, { id: 'danfe-1', artifactType: 'danfe_pdf', available: true }, { id: 'xml-privado', artifactType: 'processed_xml', available: false }];
  const props = { draft, remoteStatus: { state: 'danfe_ready', authorized: true, number: 123, series: '1', artifacts }, onDownload: (...args) => calls.push(args), onPrint: id => calls.push(['print', id]), canEdit:true, onOpen() {}, onCancel() {}, onRevalidate() {} };
  const live = sandbox.exports.actions(props);
  live.actions.find(action => action.label === 'Baixar XML autorizado').onSelect();
  live.actions.find(action => action.label === 'Baixar DANFE').onSelect();
  live.actions.find(action => action.label === 'Imprimir DANFE').onSelect();
  assert.deepEqual(calls, [['xml-1', 'processed_xml'], ['danfe-1', 'danfe_pdf'], ['print', 'danfe-1']]);
  const unavailable = sandbox.exports.actions({ ...props, remoteStatus: { ...props.remoteStatus, artifacts: [artifacts[2]] } });
  assert.ok(!unavailable.actions.some(action => /Baixar XML|DANFE/.test(action.label)));
  assert.ok(live.actions.some(action => action.label === 'Cancelar NF-e'));
  const canceled = sandbox.exports.actions({ ...props, remoteStatus: { ...props.remoteStatus, state: 'canceled' } });
  assert.ok(!canceled.actions.some(action => action.label.includes('Cancelar')));
  assert.ok(canceled.actions.some(action => action.label === 'Baixar XML autorizado'));
});

test('lista oferece etiqueta somente para NF-e modelo 55 autorizada, vigente e com XML', () => {
  let opened = 0;
  const labelAction = 'Imprimir DANFE Simplificado – Etiqueta';
  const remoteStatus = {
    state: 'authorized', documentType: 'nfe', model: '55', protocolNumber: '1'.repeat(15), accessKey: '1'.repeat(44),
    artifacts: [{ id: 'xml', artifactType: 'processed_xml', available: true }],
  };
  const props = { draft, remoteStatus, onLabel: () => { opened += 1; }, onOpen() {}, onCancel() {} };
  const actionFor = (status) => sandbox.exports.actions({ ...props, remoteStatus: status }).actions.find(action => action.label === labelAction);
  const action = actionFor(remoteStatus);
  assert.equal(action.permission, 'fiscal.documents.danfe.download');
  assert.equal(action.keepsMenu, true);
  action.onSelect();
  assert.equal(opened, 1);
  for (const change of [{state:'canceled'}, {canceledAt:'2026-12-17'}, {model:'65'}, {protocolNumber:''}, {artifacts:[]}]) {
    assert.equal(actionFor({ ...remoteStatus, ...change }), undefined);
  }
});

test('nota em processamento não oferece nova emissão nem cancelamento de rascunho', () => {
  const result = sandbox.exports.actions({ draft: { ...draft, remoteState: 'processing' }, canEdit:true, onOpen() {}, onCancel() {}, onRevalidate() {} });
  assert.ok(!result.actions.some(action => /Emitir|Continuar emissão|Cancelar rascunho|Revisar para emissão/.test(action.label)));
});

test('filtros e contadores usam a situação fiscal atual sem contar autorizada como preparação', () => {
  for (const [state, expected] of [['authorized', 'autorizados'], ['artifacts_stored', 'autorizados'], ['danfe_ready', 'autorizados'], ['rejected', 'rejeitados'], ['failed', 'rejeitados'], ['processing', 'processando'], ['signed', 'preparados'], ['prepared', 'preparados'], ['canceled', 'cancelados']]) {
    assert.equal(sandbox.exports.category({ ...draft, remoteState: state }), expected);
  }
  assert.equal(sandbox.exports.category({ ...draft, remoteState: 'prepared' }, { state: 'canceled', authorized: true }), 'cancelados');
  assert.equal(sandbox.exports.category({ ...draft, status: 'Com pendências' }), 'revisar');
});


test('a ação principal abre pelo mesmo caminho, inclusive para o rascunho sem emissão',()=>{
 for (const [state, label] of [['','Preparar NF'],['draft','Editar rascunho da NF'],['prepared','Editar rascunho da NF'],['rejected','Corrigir NF'],['signed','Acompanhar envio da NF'],['submitted','Acompanhar envio da NF'],['processing','Acompanhar envio da NF'],['authorized','Ver NF autorizada'],['canceled','Ver NF cancelada']]) {
  let opened=0;
  const result=sandbox.exports.actions({draft:{...draft,emissionId:state ? draft.emissionId : undefined,remoteState:state},canEdit:true,onOpen:()=>opened++,onCancel(){}});
  const action = result.actions[0];
  assert.equal(action.label,label);
  assert.equal(action.keepsMenu,true);
  assert.ok(!result.actions.some(a=>/Emitir nota|Atualizar situação/.test(a.label)));
  action.onSelect();
  assert.equal(opened,1);
 }
});

test('falta de permissão mantém a consulta e o carregamento impede novo clique',()=>{
 const result=sandbox.exports.actions({draft:{...draft,remoteState:'draft'},canEdit:false,onOpen(){},onCancel(){}});
 assert.equal(result.actions[0].label,'Consultar NF');
 const loading=sandbox.exports.actions({draft:{...draft,emissionId:undefined},canEdit:true,prepareLoading:true,onOpen(){},onCancel(){}});
 assert.equal(loading.actions[0].label,'Preparar NF');
 assert.equal(loading.actions[0].disabled,true);
});

test('avulsa salva retoma a edição e tentativa sem recebimento volta ao rascunho', () => {
  const props = { canEdit: true, onOpen() {}, onCancel() {} };
  const standalone = sandbox.exports.actions({ ...props, draft: { ...draft, sourceLabel: 'Nota avulsa', emissionId: undefined, pendingVersion: 1 } });
  assert.equal(standalone.actions[0].label, 'Editar rascunho da NF');
  const retry = sandbox.exports.actions({ ...props, draft: { ...draft, remoteState: 'signed', remoteStatusCode: '217' } });
  assert.equal(retry.actions[0].label, 'Editar rascunho da NF');
});

test('a NF-e avulsa usa a permissão fiscal, enquanto o pedido exige permissão de vendas', () => {
  const start = source.indexOf('  useEffect(() => {\n    if (!activeUser?.active) return;\n    const required =');
  const end = source.indexOf('\n\n', start);
  assert.ok(start >= 0 && end > start);
  const code = ts.transpileModule(source.slice(start, end), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const viewPermission = { novo_pedido: 'sales.create', painel: 'dashboard.view' };
  for (const [standaloneFiscal, permission, redirect] of [
    [true, 'fiscal.prepare', false],
    [true, 'sales.create', true],
    [false, 'fiscal.prepare', true],
    [false, 'sales.create', false],
  ]) {
    const visited = [];
    vm.runInNewContext(code, {
      activeUser: { active: true }, view: 'novo_pedido', viewPermission, standaloneFiscal,
      effectivePermissions: { 'dashboard.view': true, [permission]: true },
      useEffect: effect => effect(),
      setView: view => visited.push(view),
    });
    assert.deepEqual(visited, redirect ? ['painel'] : []);
  }
});
