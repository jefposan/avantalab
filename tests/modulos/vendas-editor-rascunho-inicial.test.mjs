import test from 'node:test';
import assert from 'node:assert/strict';
import {createCommercialNfeRejectionCorrectionService,NFE_REJECTION_CORRECTION_CONFIRMATION} from '../../app/vendas/lib/server/commercial-nfe-rejection-correction.mjs';
import {parseFiscalCorrectionResponse,FISCAL_CORRECTION_RESPONSE_TYPE} from '../../app/vendas/lib/fiscal-status-bridge.mjs';
import {fiscalDraftReadyForIssue} from '../../app/vendas/lib/server/fiscal-draft-origin.mjs';
import {newFiscalNoteFields} from '../../app/vendas/lib/fiscal-note-editor.mjs';
import {runFiscalCheckout} from '../../app/vendas/lib/server/fiscal-checkout.mjs';
const id='11111111-1111-4111-8111-111111111111',companyId='22222222-2222-4222-8222-222222222222',actorId='33333333-3333-4333-8333-333333333333';
const context={companyId,actorId,moduleId:'vendas',active:true,moduleActive:true,effectivePermissions:{'fiscal.prepare':true}};
function fixture(environment){
 const draft={id,companyId,operationId:id,originType:'avulsa',documentType:'nfe',status:'pronto',issuerSnapshot:{establishmentId:companyId,document:'10573521000191',state:'SP'},customerSnapshot:{displayName:'Cliente',document:'11144477735',address:{state:'RJ'}},itemsSnapshot:[{sku:'A',name:'Produto',quantity:1,unitPrice:10,unitDiscount:0,fiscal:{ncm:'33059000',cfop:'5102'}}],totalsSnapshot:{total:10},paymentSnapshot:{method:'Dinheiro',amount:10}};
 const data={draft,baseIssuerDocument:'10573521000191',correctionRevision:0,emission:{id,companyId,establishmentId:companyId,draftId:id,originId:id,state:'draft',documentType:'nfe',model:'55',environment,version:1,series:'',number:0,reservationId:''},reservation:null};
 const saves=[];
 const repository={load:async()=>structuredClone(data),findByOperation:async()=>null,save:async args=>{saves.push(args);return {version:args.expectedVersion+1,revision:saves.length,state:'draft'};}};
 const service=createCommercialNfeRejectionCorrectionService({repository,environment,emissionLifecycle:{transition:()=>{throw Error('Não pode reservar ou transmitir.');}},fiscalRuleResolver:()=>{throw Error('Conferência completa ocorre no checkout, após gravar revisão.');}});
 const note={customerName:'Cliente',customerDocument:'11144477735',paymentMethod:'Dinheiro',items:[{sku:'A',quantity:1,unitPrice:10,unitDiscount:0,ncm:'33059000',cfop:'6102'}],freight:0,insurance:0,otherExpenses:0,generalDiscount:0,operationNature:'Venda interestadual',fiscalForm:newFiscalNoteFields()};
 return {service,data,saves,note,repository,run:(saveOnly, expectedCorrectionRevision)=>service.prepare({context,emissionId:id,expectedVersion:1,expectedCorrectionRevision,idempotencyKey:'edit-initial-draft-test',rejectedStatusCode:'000',confirmation:NFE_REJECTION_CORRECTION_CONFIRMATION,changes:{note},saveOnly})};
}
for(const environment of ['homologacao','producao'])test(`rascunho ${environment} sem número permite revisão e devolve o vínculo para continuar emissão`,async()=>{
 for(const saveOnly of [true,false]){
  const f=fixture(environment),before=structuredClone(f.data);const result=await f.run(saveOnly);
  assert.equal(result.ok,true,JSON.stringify(result.errors));assert.equal(result.result.state,'draft');assert.equal(result.result.number,0);assert.equal(result.result.version,2);assert.equal(result.result.transmitted,false);assert.equal(f.saves.length,1);
  assert.equal(f.saves[0].draft.totalsSnapshot.operationNature,'Venda interestadual');assert.equal(f.saves[0].draft.itemsSnapshot[0].fiscal.cfop,'6102');assert.deepEqual(f.data,before);
  const parsed=parseFiscalCorrectionResponse({type:FISCAL_CORRECTION_RESPONSE_TYPE,requestId:'edit-initial-draft-response',ok:true,emission:result.result});assert.equal(parsed.ok,true);assert.equal(parsed.emission.state,'draft');
 }
});
test('preparada sem reserva é revisada como rascunho no mesmo vínculo', async () => {
 for (const saveOnly of [true, false]) {
  const f = fixture('producao');
  f.data.emission.state = 'prepared';
  f.note.fiscalForm = { ...f.note.fiscalForm, series: '2', number: '1' };
  const result = await f.run(saveOnly);
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.equal(result.result.emissionId, id);
  assert.equal(result.result.state, 'draft');
  assert.equal(result.result.number, 0);
  assert.equal(result.result.reservationId, '');
  assert.equal(result.result.sameNumberPreserved, false);
  assert.equal(f.saves[0].preparationPayload.source, 'saved_pending_revision');
  assert.equal(parseFiscalCorrectionResponse({type:FISCAL_CORRECTION_RESPONSE_TYPE,requestId:'prepared-draft-response',ok:true,emission:result.result})?.ok,true);
 }
});

test('falha após preparar remessa manual devolve a versão que permite revisar novamente na mesma sessão', async () => {
 const f = fixture('producao');
 f.note.operationNature = 'Remessa em bonificação, doação ou brinde';
 f.note.fiscalForm = { ...f.note.fiscalForm, cfopMode:'manual', manualCfop:'6910' };
 f.note.items[0].cfop = '6910';
 const saved = await f.run(false);
 assert.equal(saved.ok, true);
 assert.equal(f.saves[0].draft.totalsSnapshot.fiscalForm.manualCfop, '6910');
 f.data.draft = f.saves[0].draft;
 f.data.correctionRevision = saved.result.correctionRevision;
 f.data.emission.version = saved.result.version;
 const result = await runFiscalCheckout({
  context: { ...context, effectivePermissions: { 'fiscal.prepare':true, 'fiscal.issue':true } },
  input: { action:'issue', draftId:id, expectedCorrectionRevision:saved.result.correctionRevision, idempotencyKey:'remessa-manual-revisao' },
  runtime: {
   fiscalExecution: { environment:'producao', transmissionAllowed:true, productionTransmissionAllowed:true },
   fiscalDraftRepository: { get:async () => ({ ...f.data.draft, correctionRevision:f.data.correctionRevision, emission:structuredClone(f.data.emission) }) },
   nfePreparationService: { prepare:async () => {
    f.data.emission = { ...f.data.emission, state:'prepared', version:saved.result.version + 1 };
    return { ok:true };
   } },
   remittanceStock: { checkBeforeIssue:async () => 'Confira o saldo de estoque.' },
   nfeNumberReservationService: { reserve:async () => assert.fail('Uma remessa bloqueada não pode reservar número') },
   nfeAutomaticIssuanceService: { continue:async () => assert.fail('Nenhuma nota deve ser transmitida neste teste') },
  },
 });
 assert.equal(result.code, 'AV-FISCAL-REMITTANCE-STOCK');
 assert.equal(result.emission?.state, 'prepared');
 assert.equal(result.emission?.version, f.data.emission.version);
 const reviewAgain = (expectedVersion, expectedCorrectionRevision) => f.service.prepare({
  context, emissionId:id, expectedVersion, expectedCorrectionRevision, idempotencyKey:'remessa-manual-segunda-revisao', rejectedStatusCode:'000',
  confirmation:NFE_REJECTION_CORRECTION_CONFIRMATION, changes:{ note:f.note },
 });
 const stale = await reviewAgain(saved.result.version);
 assert.equal(stale.ok, false);
 assert.equal(stale.errors[0].code, 'AV-NFE-CORRECTION-CONFLICT');
 assert.equal(f.saves.length, 1);
 const otherSession = await reviewAgain(result.emission.version, 0);
 assert.equal(otherSession.errors[0].code, 'AV-NFE-CORRECTION-CONFLICT');
 assert.equal(f.saves.length, 1);
 const updated = await reviewAgain(saved.result.version, saved.result.correctionRevision);
 assert.equal(updated.ok, true, JSON.stringify(updated.errors));
 assert.equal(updated.result.version, result.emission.version + 1);
 assert.equal(f.saves.length, 2);
});

test('uma mudança de etapa durante o salvamento é retomada, mas uma nova revisão concorrente impede a gravação', async () => {
 for (const competingEdit of [false, true]) {
  const f = fixture('producao');
  const save = f.repository.save;
  let saveAttempts = 0;
  f.repository.save = async args => {
   if (++saveAttempts === 1) {
    f.data.emission = { ...f.data.emission, state:'prepared', version:2 };
    if (competingEdit) f.data.correctionRevision = 1;
    throw Object.assign(new Error('Escrita concorrente simulada'), { code:'AV-NFE-CORRECTION-CONFLICT' });
   }
   return save(args);
  };
  const result = await f.run(false, 0);
  assert.equal(result.ok, !competingEdit, JSON.stringify(result.errors));
  if (competingEdit) {
   assert.equal(result.errors[0].code, 'AV-NFE-CORRECTION-CONFLICT');
   assert.equal(f.saves.length, 0);
  } else {
   assert.equal(f.saves[0].expectedVersion, 2);
   assert.equal(result.result.version, 3);
  }
 }
});

test('preparada com evidência fiscal incompleta nunca é reaberta como livre', async () => {
 for (const evidence of [{number: 1, series:'2'}, {reservationId: 'missing'}, {accessKey:'1'.repeat(44)}, {signedChecksum:'a'.repeat(64)}]) {
  const f = fixture('producao');
  Object.assign(f.data.emission,{state:'prepared',...evidence});
  assert.equal((await f.run(false)).ok,false);
  assert.equal(f.saves.length,0);
 }
});

test('rascunho com sinais de transmissão, reserva ou ambiente divergente não ganha liberação de edição',async()=>{
 for(const change of [{submittedAt:'2026-11-17T12:00:00Z'},{signedChecksum:'a'.repeat(64)},{number:1,reservationId:'reservation'},{environment:'homologacao'}]){
  const f=fixture('producao');Object.assign(f.data.emission,change);const result=await f.run(false);assert.equal(result.ok,false);assert.equal(f.saves.length,0);
 }
});

test('documento em produção conserva o ambiente ao atravessar a ponte e montar a tela',async()=>{
 const {parseFiscalDocumentsMessage,FISCAL_DOCUMENTS_MESSAGE_TYPE}=await import('../../app/vendas/lib/fiscal-documents-bridge.mjs');
 const {readFileSync}=await import('node:fs');const vm=await import('node:vm');const {default:ts}=await import('typescript');
 const source=readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx','utf8'),ast=ts.createSourceFile('view.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const mapper=ast.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='mapPersistedFiscalDocument');
 const scope={exports:{},persistedFiscalItem:value=>value,Date};vm.runInNewContext(ts.transpileModule(mapper.getText(ast)+'\nexports.map=mapPersistedFiscalDocument;',{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,scope);
 for(const [environment,label]of [['producao','Produção'],['homologacao','Homologação']]){
  const parsed=parseFiscalDocumentsMessage({type:FISCAL_DOCUMENTS_MESSAGE_TYPE,companyId,documents:[{draftId:id,originId:id,originType:'avulsa',documentType:'nfe',draftStatus:'pronto',emissionId:id,emission:{id,environment,state:'draft',version:1}}]});
  assert.equal(parsed.documents[0].emission.environment,environment);assert.equal(scope.exports.map(parsed.documents[0]).environment,label);
 }
});

test('pedido com pendências precisa de revisão concluída antes da preparação e assinatura', async () => {
 for (const saveOnly of [true,false]) {
  const f=fixture('producao');
  f.data.draft.originType='pedido';
  f.data.draft.status='pendencia_cadastral';
  f.data.draft.operationStatus='faturado';
  f.data.draft.operationFiscalStatus='rascunho_criado';
  assert.equal(fiscalDraftReadyForIssue(f.data.draft),false);
  const result=await f.run(saveOnly);
  assert.equal(result.ok,true,JSON.stringify(result.errors));
  assert.equal(result.result.number,0);
  assert.equal(result.result.transmitted,false);
  const revision=f.saves[0];
  assert.equal(fiscalDraftReadyForIssue({...revision.draft,fiscalEditComplete:revision.preparationPayload.fiscalEditComplete}),!saveOnly);
 }
});
