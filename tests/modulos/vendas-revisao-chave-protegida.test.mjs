import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {createSyntheticNfeOrchestratorLab} from '../../app/vendas/scripts/verificar-orquestrador-nfe-local.mjs';
import {createPostgresCommercialNfeSubmissionRepository} from '../../app/vendas/lib/server/commercial-nfe-submission.mjs';
import {createSupabaseFiscalBackup} from '../../app/vendas/lib/server/supabase-fiscal-backup.mjs';

const operation = name => readFileSync(new URL('../../supabase/operations/'+name+'.sql', import.meta.url), 'utf8');
const digest = value => createHash('sha256').update(value).digest('hex');

test('210 comprovada libera a chave revisada com a mesma reserva e autoriza via SOAP simulado', async () => {
  const db = new PGlite();
  let lab;
  let proof;
  try {
    await db.exec(`create role anon;create role authenticated;create role service_role;
      create schema extensions;
      create schema vault;
      create table vault.decrypted_secrets(name text,decrypted_secret text);
      create function extensions.hmac(text,text,text) returns bytea
        language sql as 'select sha256(convert_to($1,''UTF8''))';
      create function extensions.pgp_sym_decrypt(bytea,text) returns text
        language sql as 'select convert_from($1,''UTF8'')';
      create schema auth;
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';`);
    await db.exec(operation('vendas_backup_historico_fiscal_destino'));
    await db.exec(operation('vendas_proteger_numeracao_fiscal'));
    await db.exec(operation('vendas_revisar_chave_protegida'));
    await db.query("select set_config('request.jwt.claim.sub','8858b071-cf86-4db8-86df-93f84a6b4a22',false)");
    const backupWriter = {
      storage:{from:()=>({}),getBucket:async()=>({data:null})},
      rpc(name, args) {
        assert.equal(name, 'vendas_nfe_guarda_numero_v2');
        return {async abortSignal() {
          try {
            const {rows} = await db.query('select public.vendas_nfe_guarda_numero_v2($1,$2,$3,$4,$5,$6,$7,$8) as number', Object.values(args));
            return {data:rows[0].number,error:null};
          } catch (error) {
            if (error.code !== '23505') throw error;
            return {data:null,error};
          }
        }};
      },
    };
    const primary = {client:{storage:{from:()=>({}),getBucket:async()=>({data:null})}},bucket:'fiscal-private-local',environment:'homologacao'};
    const guard = createSupabaseFiscalBackup({primary,primaryUrl:'https://source.supabase.co',backupClient:backupWriter,
      backupUrl:'https://backup.supabase.co',backupBucket:'fiscal-private-copy',backupWriter});
    lab = await createSyntheticNfeOrchestratorLab({
      environment:'producao',
      protectProductionNumber: input => guard.protectProductionNumber(input),
      resolveNumberRevision: () => proof,
      returnResponder: ({accessKey}) => [
        '<s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Body>',
        '<retConsSitNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><tpAmb>1</tpAmb>',
        '<cStat>217</cStat><xMotivo>NF-e não consta na base</xMotivo><cUF>35</cUF><chNFe>',accessKey,
        '</chNFe></retConsSitNFe></s:Body></s:Envelope>',
      ].join(''),
    });
    const note = [...lab.repository.state.emissions.values()][0];
    const oldKey = note.accessKey.slice(0, -3) + (note.accessKey.endsWith('001') ? '002' : '001');
    const issuer = oldKey.slice(6,20);
    const previous = {issuer,series:note.series,number:note.number,accessKey:oldKey,emissionId:note.id,attempt:1};
    assert.equal(await guard.protectProductionNumber(previous),true);
    lab.repository.state.attempts.set('tentativa-original', {...previous,id:'original'});
    const conflict = await lab.checkout();
    assert.equal(conflict.code,'AV-NFE-SUBMISSION-NUMBER-BACKUP',JSON.stringify(conflict));
    assert.equal(lab.metrics.syntheticAuthorizationCalls,0);

    // Banco primário de teste, com as provas do envio, rejeição e XML preparado.
    await db.exec(`create schema fiscal_private;
      create table fiscal_private.emissions(id text,company_id text,establishment_id text,draft_id text,document_type text,model text,environment text,state text,version int,series text,number int,reservation_id text,access_key text,signed_checksum text);
      create table public.vendas_fiscal_rascunhos(id text,empresa_id text,emitente_retrato jsonb);
      create table fiscal_private.artifacts(id text,company_id text,emission_id text,artifact_type text,revision int,storage_reference text,storage_version text,checksum_sha256 text,byte_length int,content_type text,created_at timestamptz);
      create table fiscal_private.emission_corrections(company_id text,emission_id text,revision int,issuer_snapshot jsonb);
      create table fiscal_private.events(company_id text,emission_id text,sequence int,from_state text,to_state text,event_type text,public_payload jsonb);
      create table fiscal_private.transmission_attempts(id text,company_id text,emission_id text,access_key text);`);
    await db.query('insert into fiscal_private.emissions values($1,$2,$3,$1,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)',[
      note.id,note.companyId,note.establishmentId,'nfe','55','producao','signed',10,note.series,note.number,note.reservationId,note.accessKey,note.signedChecksum,
    ]);
    await db.query('insert into public.vendas_fiscal_rascunhos values($1,$2,$3)',[note.id,note.companyId,JSON.stringify({establishmentId:note.establishmentId,document:issuer})]);
    await db.query("insert into fiscal_private.artifacts values('signed',$1,$2,'signed_xml',2,'storage','version',$3,1,'application/xml',now())",[note.companyId,note.id,note.signedChecksum]);
    const event = (sequence, from, to, kind, payload) => db.query('insert into fiscal_private.events values($1,$2,$3,$4,$5,$6,$7)',[note.companyId,note.id,sequence,from,to,kind,JSON.stringify(payload)]);
    await db.query("insert into fiscal_private.transmission_attempts values('original',$1,$2,$3)",[note.companyId,note.id,oldKey]);
    await event(7,'signed','submitted','emission.submitted',{attemptId:'original'});
    await event(8,'submitted','rejected','emission.rejected',{statusCode:'210'});
    await event(9,'rejected','prepared','emission.prepared',{candidateAccessKeyDigest:digest(note.accessKey)});
    const repository = createPostgresCommercialNfeSubmissionRepository({pool:db});
    proof = (await repository.load({companyId:note.companyId,emissionId:note.id})).numberRevision;
    assert.deepEqual(proof,{previousKeyDigest:digest(oldKey),rejectionCode:'210',rejectionSequence:8});
    await db.query("update fiscal_private.events set event_type='emission.number_conflict',public_payload='{\"statusCode\":\"539\"}' where sequence=8");
    assert.equal((await repository.load({companyId:note.companyId,emissionId:note.id})).numberRevision,undefined);
    assert.equal(await guard.protectProductionNumber({...previous,accessKey:note.accessKey,attempt:2,revision:{...proof,rejectionCode:'217'}}),false);
    assert.equal(await guard.protectProductionNumber({...previous,accessKey:note.accessKey,attempt:2,emissionId:'10000000-0000-4000-8000-000000000099',revision:proof}),false);

    assert.equal((await lab.consultStatus()).emission.statusCode,'217');
    const result = await lab.checkout({action:'retry',expectedVersion:lab.snapshot().version});
    assert.equal(result.ok,true,JSON.stringify(result));
    assert.equal(result.emission.number,note.number);
    assert.equal(result.emission.series,note.series);
    assert.equal(lab.metrics.syntheticAuthorizationCalls,1);
    assert.equal(lab.metrics.externalNetworkCalls,0);
    assert.equal((await lab.checkout()).ok,true);
    assert.equal(lab.metrics.syntheticAuthorizationCalls,1);
    assert.equal(await guard.protectProductionNumber({...previous,attempt:4}),false);
    assert.equal(await guard.protectProductionNumber({...previous,accessKey:note.accessKey,attempt:3,revision:proof}),false);
    assert.equal(await guard.readProductionNumberFloor({issuer,series:note.series}),note.number);

    const stored = (await db.query('select access_key_digest from fiscal_history_backup.nfe_numbers')).rows;
    const revisions = (await db.query('select previous_key_digest,access_key_digest from fiscal_history_backup.nfe_number_key_revisions')).rows;
    assert.deepEqual(stored,[{access_key_digest:digest(oldKey)}]);
    assert.deepEqual(revisions,[{previous_key_digest:digest(oldKey),access_key_digest:digest(note.accessKey)}]);
  } finally {
    await lab?.cleanup();
    await db.close();
  }
});
