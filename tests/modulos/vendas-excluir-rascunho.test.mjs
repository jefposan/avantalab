import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {createFiscalDraftDeleteService,handleFiscalDraftDelete} from '../../app/vendas/lib/server/fiscal-draft-delete.mjs';
import {createPostgresFiscalRepository} from '../../app/vendas/lib/server/fiscal-postgres-repository.mjs';
import {createFiscalEmissionLifecycleService} from '../../app/vendas/lib/server/fiscal-emission-lifecycle.mjs';
import {createCommercialNfeCancellationService,NFE_CANCELLATION_CONFIRMATION} from '../../app/vendas/lib/server/commercial-nfe-cancellation.mjs';
import {runFiscalCheckout} from '../../app/vendas/lib/server/fiscal-checkout.mjs';
import {createCommercialNfePreparationService} from '../../app/vendas/lib/server/commercial-nfe-preparation.mjs';
import {listReleasedFiscalGaps} from '../../app/vendas/lib/server/fiscal-number-availability.mjs';
const companyId='ec9604fd-38f2-429b-9c00-c4bc6c642b0e',actorId='20000000-0000-4000-8000-000000000001',draftId='30000000-0000-4000-8000-000000000001',otherId='30000000-0000-4000-8000-000000000002';
const context={companyId,actorId,moduleId:'vendas',active:true,moduleActive:true,effectivePermissions:{'fiscal.cancel':true}};
async function fixture({legacySequence=false}={}){
 const db=new PGlite();await db.exec(`create schema auth;create role anon;create role authenticated;create role service_role;create role avanta_vendas_runtime;create table auth.users(id uuid primary key);create table empresas(id uuid primary key);create table vendas_fiscal_rascunhos(empresa_id uuid,id uuid,documento_tipo text,operacao_id uuid,primary key(empresa_id,id));`);
 await db.exec(readFileSync('supabase/migrations/20260905153000_vendas_fiscal_privado.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20260905154000_vendas_fiscal_recuperacao.sql','utf8'));
 await db.exec(`create function public.vendas_rejeitar_alteracao_imutavel() returns trigger language plpgsql as $$begin raise exception 'imutável';end$$;`);
 await db.exec(readFileSync('supabase/migrations/20261106031000_vendas_exclusao_rascunho.sql','utf8'));

 await db.query('insert into empresas values($1)',[companyId]);await db.query('insert into auth.users values($1)',[actorId]);await db.query("insert into vendas_fiscal_rascunhos(empresa_id,id,documento_tipo) values($1,$2,'nfe'),($1,$3,'nfe')",[companyId,draftId,otherId]);
 if(legacySequence) await db.query("insert into fiscal_private.number_sequences(company_id,establishment_id,document_type,series,next_number) values($1,$1,'nfe','1',1)",[companyId]);
 await db.exec(readFileSync('supabase/migrations/20261110180000_vendas_numeracao_ambiente.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20261110180100_vendas_numeracao_remover_chave_legada.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20261110180200_vendas_emissao_ambiente.sql','utf8'));

 await db.exec(`create function public.vendas_runtime_empresa_liberada(uuid) returns boolean language sql as $$select $1='ec9604fd-38f2-429b-9c00-c4bc6c642b0e'::uuid$$;`);
 await db.exec(readFileSync('supabase/migrations/20261106203000_vendas_trava_rascunho.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20261201163000_vendas_trava_exclusao_rascunho.sql','utf8'));

 await db.exec(readFileSync('supabase/migrations/20260905162000_vendas_artefatos_revisoes.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20260905164000_vendas_cancelamento_evento.sql','utf8'));
 await db.exec(readFileSync('supabase/migrations/20261201174500_vendas_nf_e_reserva_ao_emitir.sql','utf8'));
 const pool={query:async(...args)=>{const result=await db.query(...args);return {...result,rowCount:result.affectedRows};}};return {db,pool,service:createFiscalDraftDeleteService({pool})};
}
test('rascunho sem emissão sai da operação sem consumir número; confirmação e acesso são obrigatórios',async()=>{
 const f=await fixture();try{
  const input={context,draftId,expectedVersion:0,confirmation:'EXCLUIR_RASCUNHO_NFE'};
  assert.equal((await f.service.remove({...input,context:{...context,effectivePermissions:{}}})).ok,false);
  assert.equal((await f.service.remove({...input,confirmation:''})).ok,false);
  assert.equal((await f.service.remove(input)).ok,true);assert.equal((await f.service.remove(input)).ok,true);
  assert.equal((await f.db.query('select count(*)::int n from fiscal_private.number_reservations')).rows[0].n,0);
  assert.equal((await f.db.query('select count(*)::int n from fiscal_private.draft_deletions')).rows[0].n,1);
 }finally{await f.db.close();}
});
test('rejeição confirmada libera número e próximo rascunho reutiliza; auditoria preservada e duplicidade protegida',async()=>{
 const f=await fixture({legacySequence:true});try{
  await f.db.query("insert into fiscal_private.emissions(id,company_id,establishment_id,draft_id,origin_id,document_type,model,environment,state) values($1::uuid,$2::uuid,$2::uuid,$1::text,$1::text,'nfe','55','homologacao','draft'),($3::uuid,$2::uuid,$2::uuid,$3::text,$3::text,'nfe','55','homologacao','draft')",[draftId,companyId,otherId]);
  assert.deepEqual((await f.db.query('select environment,series,next_number from fiscal_private.number_sequences')).rows,[{environment:'homologacao',series:'1',next_number:1}]);
  await f.db.query("insert into fiscal_private.number_sequences(company_id,establishment_id,document_type,environment,series,next_number) values($1,$1,'nfe','producao','1',800)",[companyId]);
  await f.db.query("insert into fiscal_private.number_voids(company_id,establishment_id,document_type,environment,series,start_number,end_number,status,reason) values($1,$1,'nfe','producao','1',1,10,'confirmed','Inutilização sintética de produção')",[companyId]);
  const repo=createPostgresFiscalRepository({pool:f.pool});const reserve=id=>repo.runInTransaction(tx=>tx.reserveNextFiscalNumber({companyId,establishmentId:companyId,emissionId:id,documentType:'nfe',idempotencyKey:`reserve:${id}`,at:new Date().toISOString()}));
  const first=await reserve(draftId);assert.equal(first.reservation.number,1);
  await f.db.query("update fiscal_private.emissions set state='rejected',series='1',number=1,reservation_id=$2,status_code='391',submitted_at=now(),batch_id='1',version=2 where id=$1",[draftId,first.reservation.id]);
  assert.equal((await f.service.remove({context,draftId,expectedVersion:1,confirmation:'EXCLUIR_RASCUNHO_NFE'})).ok,false);
  const deleted=await f.service.remove({context,draftId,expectedVersion:2,confirmation:'EXCLUIR_RASCUNHO_NFE'});assert.equal(deleted.ok,true);assert.equal(deleted.numberReleased,true);
  const second=await reserve(otherId);assert.equal(second.reservation.number,1);
  const ledger=(await f.db.query('select status,number from fiscal_private.number_reservations order by reserved_at')).rows;assert.equal(ledger.length,2);assert.equal(ledger[0].status,'released');assert.equal(ledger[1].status,'reserved');
  assert.equal((await f.db.query('select number,previous_state from fiscal_private.draft_deletions')).rows[0].number,1);
  assert.deepEqual((await f.db.query('select environment,next_number from fiscal_private.number_sequences order by environment')).rows,[{environment:'homologacao',next_number:2},{environment:'producao',next_number:800}]);
 }finally{await f.db.close();}
});
test('envio sem resultado e autorização nunca são apagados; falha HTTP não divulga dados internos',async()=>{
 const f=await fixture();try{
  await f.db.query("insert into fiscal_private.emissions(id,company_id,establishment_id,draft_id,document_type,model,environment,state,series,number,reservation_id,access_key) values($1::uuid,$2::uuid,$2::uuid,$1::text,'nfe','55','homologacao','submitted','1',1,$3,$4)",[draftId,companyId,otherId,'1'.repeat(44)]);
  assert.equal((await f.service.remove({context,draftId,expectedVersion:1,confirmation:'EXCLUIR_RASCUNHO_NFE'})).ok,false);
  assert.equal((await f.db.query('select count(*)::int n from fiscal_private.draft_deletions')).rows[0].n,0);
  const request=new Request('https://example.test',{method:'POST',body:'{}'});const response=await handleFiscalDraftDelete({request,companyId,draftId,runtime:{configured:true,pendingDraftService:f.service,accessResolver:{resolve:async()=>({authenticated:false})}}});assert.equal(response.status,401);
 }finally{await f.db.close();}
});

test('série 2 tem reservas independentes em produção e homologação', async () => {
  const { db, pool } = await fixture();
  try {
    await db.query(`insert into fiscal_private.number_sequences
      (company_id,establishment_id,document_type,environment,series,next_number)
      values ($1,$1,'nfe','producao','2',1),($1,$1,'nfe','homologacao','2',7)`, [companyId]);
    await db.query(`insert into fiscal_private.emissions
      (id,company_id,establishment_id,draft_id,document_type,model,environment,state)
      values ($1::uuid,$3::uuid,$3::uuid,$1::text,'nfe','55','producao','draft'),
             ($2::uuid,$3::uuid,$3::uuid,$2::text,'nfe','55','homologacao','draft')`, [draftId, otherId, companyId]);
    const repository = createPostgresFiscalRepository({ pool });
    const reserve = (emissionId, environment) => repository.runInTransaction((tx) => tx.reserveNextFiscalNumber({
      companyId, establishmentId: companyId, emissionId, documentType: 'nfe',
      environment, idempotencyKey: `reserve:${emissionId}`, at: new Date().toISOString(),
    }));
    assert.equal((await reserve(draftId, 'producao')).reservation.number, 1);
    assert.equal((await reserve(draftId, 'producao')).reused, true);
    assert.equal((await reserve(otherId, 'homologacao')).reservation.number, 7);
    assert.deepEqual((await db.query('select environment,next_number from fiscal_private.number_sequences order by environment')).rows, [
      { environment: 'homologacao', next_number: 8 },
      { environment: 'producao', next_number: 2 },
    ]);
  } finally {
    await db.close();
  }
});

test('runtime consegue excluir NF-e preparada sem UPDATE no rascunho, com a trava usada pelo gatilho',async()=>{
 const {db,service}=await fixture();
 try {
  await db.query("insert into fiscal_private.emissions(id,company_id,establishment_id,draft_id,document_type,model,environment,state,version) values($1::uuid,$2::uuid,$2::uuid,$1::text,'nfe','55','producao','prepared',2)",[draftId,companyId]);
  await db.exec(`grant usage on schema fiscal_private to avanta_vendas_runtime;
    grant select on public.vendas_fiscal_rascunhos to avanta_vendas_runtime;
    grant select,update on fiscal_private.emissions,fiscal_private.recovery_jobs to avanta_vendas_runtime;
    create policy test_emission on fiscal_private.emissions for all to avanta_vendas_runtime using(true) with check(true);
    create policy test_recovery on fiscal_private.recovery_jobs for all to avanta_vendas_runtime using(true) with check(true);
    set role avanta_vendas_runtime;`);
  await assert.rejects(db.query('select id from public.vendas_fiscal_rascunhos for update'),{code:'42501'});
  const result=await service.remove({context,draftId,expectedVersion:2,confirmation:'EXCLUIR_RASCUNHO_NFE'});
  assert.equal(result.ok,true,JSON.stringify(result));
  assert.equal(result.numberReleased,false);
  await db.exec('reset role');
  assert.equal((await db.query('select state,failure_code from fiscal_private.emissions where id=$1',[draftId])).rows[0].failure_code,'AV-DRAFT-DELETED');
  assert.equal((await db.query("select count(*)::int n from fiscal_private.number_reservations")).rows[0].n,0);
  assert.equal((await db.query("select count(*)::int n from public.vendas_fiscal_rascunhos where id=$1",[draftId])).rows[0].n,1);
  await assert.rejects(db.query("insert into fiscal_private.emissions(id,company_id,establishment_id,draft_id,document_type,model,environment,state) values($1::uuid,$2::uuid,$2::uuid,$3,'nfe','55','producao','draft')",[otherId,companyId,draftId]),{code:'23514'});
 }finally{await db.close();}
});


const syntheticNow = '2026-12-01T15:00:00.000Z';
const sibling = '30000000-0000-4000-8000-000000000003';

async function startSeries(db, environment, ids) {
  await db.query(`insert into fiscal_private.number_sequences
    (company_id,establishment_id,document_type,environment,series,next_number)
    values ($1,$1,'nfe',$2,'2',1)`, [companyId, environment]);
  for (const id of ids) await db.query(`insert into fiscal_private.emissions
    (id,company_id,establishment_id,draft_id,document_type,model,environment,state)
    values ($1::uuid,$2::uuid,$2::uuid,$1::text,'nfe','55',$3,'draft')`, [id, companyId, environment]);
}

function numbering(repo, environment) {
  return (id, key) => repo.runInTransaction(tx => tx.reserveNextFiscalNumber({
    companyId, establishmentId: companyId, emissionId: id, documentType: 'nfe',
    environment, idempotencyKey: `test-number:${key ?? id}`, at: syntheticNow,
  }));
}

test('excluir o nº 1 após autorização do nº 2 mantém o salto e a próxima emissão recebe o nº 3', async () => {
  const { db, pool, service } = await fixture();
  try {
    await db.query("insert into public.vendas_fiscal_rascunhos(empresa_id,id,documento_tipo) values($1,$2,'nfe')", [companyId,sibling]);
    await startSeries(db, 'producao', [draftId,otherId,sibling]);
    const reserve = numbering(createPostgresFiscalRepository({ pool }), 'producao');
    const one = (await reserve(draftId)).reservation;
    const two = (await reserve(otherId)).reservation;
    await db.query("update fiscal_private.emissions set state='number_reserved',series='2',number=1,reservation_id=$2 where id=$1", [draftId,one.id]);
    await db.query(`update fiscal_private.emissions set state='authorized',series='2',number=2,
      reservation_id=$2,access_key=$3,authorized_at=$4,protocol_number='351000000000001' where id=$1`,
      [otherId,two.id,'2'.repeat(44),syntheticNow]);
    assert.equal((await service.remove({ context,draftId,expectedVersion:1,confirmation:'EXCLUIR_RASCUNHO_NFE' })).ok,true);
    assert.equal((await reserve(sibling)).reservation.number,3);

    const gaps = issuerUf => listReleasedFiscalGaps(pool,{ companyId, establishmentId:companyId, issuerUf });
    for (const uf of ['AC','BA','SP']) assert.equal((await gaps(uf))[0].status,'exempt');
    const [pending] = await gaps('MG');
    assert.deepEqual(pending,{series:'2',number:1,gapDate:'2026-12-01',dueDate:'2027-01-10',status:'pending',protocol:''});
    await db.query(`insert into fiscal_private.number_voids
      (company_id,establishment_id,document_type,environment,series,start_number,end_number,status,reason,protocol_number)
      values($1,$1,'nfe','producao','2',1,1,'confirmed','Inutilização sintética para teste','135260000000001')`,[companyId]);
    assert.equal((await gaps('MG'))[0].protocol,'135260000000001');
    assert.equal((await gaps('MG'))[0].status,'confirmed');
  } finally { await db.close(); }
});

test('falha antes do transporte devolve o número, revalida o mesmo rascunho e conserva as reservas antigas', async () => {
  const { db, pool } = await fixture();
  try {
    await startSeries(db, 'producao', [draftId,otherId]);
    const repo = createPostgresFiscalRepository({ pool });
    const lifecycle = createFiscalEmissionLifecycleService({repository:repo,environment:'producao',clock:()=>syntheticNow});
    const read = () => repo.runInTransaction(tx => tx.getEmission(draftId));
    const fullContext = {...context,effectivePermissions:{'fiscal.issue':true,'fiscal.prepare':true}};
    const input = {action:'issue',draftId,idempotencyKey:'retry-after-unsent'};
    await db.query('update fiscal_private.emissions set origin_id=draft_id where id=$1', [draftId]);
    const issuer = {establishmentId:companyId};
    const digest = createHash('sha256').update(JSON.stringify({
      companyId, customer:{}, documentType:'nfe', issuer, items:[], orderId:draftId, payment:{}, totals:{},
    })).digest('hex');
    const draft = {id:draftId, companyId, operationId:draftId, originType:'avulsa', documentType:'nfe',
      status:'pronto', issuerSnapshot:issuer, customerSnapshot:{}, itemsSnapshot:[], totalsSnapshot:{},
      paymentSnapshot:{}, contentDigest:digest};
    const blocked = await lifecycle.transition({
      companyId, emissionId:draftId, expectedVersion:1, operationKey:'block-private-material', toState:'prepared',
      publicPayload:{xml:'<NFe/>', nested:{certificate:'certificado-sintetico', password:'senha-sintetica'}},
    });
    assert.equal(blocked.ok,false);
    assert.equal(blocked.errors.length,3);
    assert.ok(blocked.errors.every(error=>error.code==='AV-FISCAL-LIFECYCLE-SENSITIVE'));
    let signingCalls=0;
    const runtime = {
      fiscalExecution:{environment:'producao',transmissionAllowed:true,productionTransmissionAllowed:true},
      fiscalLifecycle:lifecycle,
      fiscalDraftRepository:{get:async()=>({companyId,documentType:'nfe',emission:await read()})},
      nfePreparationService:createCommercialNfePreparationService({
        repository:{load:async()=>({draft,emission:await read()}),findPreparedOperation:async()=>null},
        emissionLifecycle:lifecycle, environment:'producao', clock:()=>syntheticNow,
        fiscalRuleResolver:async()=>({valid:true,items:{}}),
        preparationBuilder:async()=>({valid:true,schemaValid:true,preparationId:'synthetic-checkout',series:'2',
          candidateNumber:1,accessKeyPreview:'1'.repeat(44),technicalNumericCode:'12345678'}),
      }),
      nfeNumberReservationService:{reserve:({emissionId,expectedVersion,idempotencyKey})=>lifecycle.reserveNumber({
        companyId,emissionId,expectedVersion,operationKey:idempotencyKey,
      })},
      nfeAutomaticIssuanceService:{continue:async()=>{
        signingCalls++;
        if(signingCalls===2)throw new Error('Interrupção sintética antes do transporte.');
        return {ok:false,pendingRecovery:false,errors:[{code:'AV-NFE-SIGN-CERTIFICATE',message:'Falha sintética antes do transporte.'}]};
      }},
    };
    const saved=await runFiscalCheckout({context:fullContext,input:{...input,action:'save'},runtime});
    assert.equal(saved.ok,true);
    assert.equal((await db.query('select count(*)::int n from fiscal_private.number_reservations')).rows[0].n,0);
    const first=await runFiscalCheckout({context:fullContext,input,runtime});
    assert.equal(first.code,'AV-NFE-SIGN-CERTIFICATE',JSON.stringify(first));
    const {rows:[{public_payload:prepared}]} = await db.query(
      "select public_payload from fiscal_private.events where emission_id=$1 and event_type='emission.prepared'", [draftId],
    );
    assert.equal(prepared.draftDigest,digest);
    assert.equal(Object.hasOwn(prepared,'draftContentDigest'),false);
    assert.equal(Object.hasOwn(prepared,'xml'),false);
    assert.equal((await read()).state,'draft');
    assert.equal((await numbering(repo,'producao')(otherId)).reservation.number,1);
    const repeated=await runFiscalCheckout({context:fullContext,input,runtime});
    assert.equal(repeated.code,'AV-FISCAL-CHECKOUT-UNAVAILABLE');
    assert.equal(signingCalls,2);
    assert.deepEqual((await db.query("select number,status from fiscal_private.number_reservations where emission_id=$1 order by number",[draftId])).rows,
      [{number:1,status:'released'},{number:2,status:'released'}]);
    assert.equal((await db.query('select count(*)::int n from fiscal_private.transmission_attempts')).rows[0].n,0);
  } finally { await db.close(); }
});

test('cancelamento fiscal com retorno simulado conserva a autorização original e o número usado', async () => {
  const { db, pool } = await fixture();
  try {
    await startSeries(db,'homologacao',[draftId,otherId]);
    const repo=createPostgresFiscalRepository({pool});
    const reserve=numbering(repo,'homologacao');
    const original=(await reserve(draftId)).reservation;
    const key='352612'+'48210380000142'+'550020000000011234567812';
    await db.query(`update fiscal_private.emissions set state='authorized',series='2',number=1,
      reservation_id=$2,access_key=$3,authorized_at=$4,protocol_number='135260000000001',status_code='100'
      where id=$1`,[draftId,original.id,key,syntheticNow]);
    const later='2026-12-01T15:01:00.000Z';
    let calls=0;
    const cancel=createCommercialNfeCancellationService({
      repository:{load:async()=>({issuerDocument:'48210380000142',emission:await repo.runInTransaction(tx=>tx.getEmission(draftId))})},
      certificateBindingResolver:async()=>({secureReference:'certificado-sintetico'}),
      cancellationAdapter:{configured:true,cancelProtected:async({accessKey})=>{
        assert.equal(accessKey,key);calls++;
        return {valid:true,canceled:true,processedEventXml:`<procEventoNFe><chNFe>${key}</chNFe>
          <tpEvento>110111</tpEvento><cStat>135</cStat><nProt>135260000000002</nProt><dhRegEvento>${later}</dhRegEvento></procEventoNFe>`};
      }},
      artifactStorage:{configured:true,putImmutable:async()=>({storageReference:'avantalab-fiscal://fixture/event.xml',storedAt:later})},
      lifecycle:createFiscalEmissionLifecycleService({repository:repo,clock:()=>later}),
      clock:()=>later,
      internalErrorReporter:({cause})=>console.error(cause),
    });
    const result=await cancel.cancel({context,emissionId:draftId,expectedVersion:1,
      idempotencyKey:'cancelamento-sintetico',confirmation:NFE_CANCELLATION_CONFIRMATION,justification:'Cancelamento exclusivo para teste local'});
    assert.equal(result.ok,true,JSON.stringify(result));
    assert.equal(calls,1);
    assert.equal(result.result.number,1);
    assert.equal((await db.query('select protocol_number,state from fiscal_private.emissions where id=$1',[draftId])).rows[0].protocol_number,'135260000000001');
    assert.equal((await reserve(otherId)).reservation.number,2);
  } finally { await db.close(); }
});

test('XML assinado é preservado na liberação, e tentativa de envio bloqueia qualquer liberação', async () => {
  const {db,pool}=await fixture();
  try {
    await startSeries(db,'producao',[draftId,otherId]);
    const repository=createPostgresFiscalRepository({pool});
    const lifecycle=createFiscalEmissionLifecycleService({repository,environment:'producao',clock:()=>syntheticNow});
    const reserve=numbering(repository,'producao');
    const one=(await reserve(draftId)).reservation;
    const two=(await reserve(otherId)).reservation;
    const key='1'.repeat(44), checksum='a'.repeat(64);
    await db.query(`update fiscal_private.emissions set state='signed',series='2',number=1,reservation_id=$2,
      access_key=$3,signed_checksum=$4 where id=$1`,[draftId,one.id,key,checksum]);
    await db.query(`insert into fiscal_private.artifacts(company_id,emission_id,artifact_type,storage_reference,
      checksum_sha256,byte_length,content_type) values($1,$2,'signed_xml','avantalab-fiscal://fixture/assinado.xml',$3,120,'application/xml')`,
      [companyId,draftId,checksum]);
    assert.equal(await lifecycle.releaseUnsentNumber({companyId,emissionId:draftId,expectedVersion:1,actorId}),true);
    assert.equal((await db.query('select count(*)::int n from fiscal_private.artifacts where emission_id=$1',[draftId])).rows[0].n,1);

    await db.query(`update fiscal_private.emissions set state='signed',series='2',number=2,reservation_id=$2,
      access_key=$3,signed_checksum=$4 where id=$1`,[otherId,two.id,'2'.repeat(44),checksum]);
    await db.query(`insert into fiscal_private.transmission_attempts(company_id,emission_id,attempt_number,operation_key,
      access_key,signed_checksum) values($1,$2,1,'tentativa-incerta',$3,$4)`,[companyId,otherId,'2'.repeat(44),checksum]);
    assert.equal(await lifecycle.releaseUnsentNumber({companyId,emissionId:otherId,expectedVersion:1,actorId}),false);
    assert.equal((await db.query('select status from fiscal_private.number_reservations where id=$1',[two.id])).rows[0].status,'reserved');
  } finally {await db.close();}
});
