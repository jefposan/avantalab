import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { createPostgresFiscalRepository } from '../../app/vendas/lib/server/fiscal-postgres-repository.mjs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { buildDanfeLabel } from '../../app/vendas/lib/server/nfe-danfe-label.mjs';
import { handleFiscalDanfeLabel } from '../../app/vendas/lib/server/fiscal-danfe-label-http.mjs';
import { danfeLabelFixture, withoutValues, withValues } from './fixtures/danfe-etiqueta.mjs';

const MM = 72 / 25.4;
const fixture = danfeLabelFixture();
const label = async (input, options) => buildDanfeLabel({ ...input, options });
const extract = async (pdf, width, height) => {
  const doc = await getDocument({data: pdf.slice(), isEvalSupported: false, useSystemFonts: true}).promise;
  try {
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      assert.ok(Math.abs(page.view[2] - width * MM) < 0.01);
      assert.ok(Math.abs(page.view[3] - height * MM) < 0.01);
      const elements = (await page.getTextContent()).items.filter(item => item.str.trim());
      for (const item of elements) {
        const [scale, , , , x, y] = item.transform;
        assert.ok(scale >= 6 && x >= 4 * MM - 0.01 && x + item.width <= width * MM - 4 * MM + 0.1 && y >= 4 * MM,
          `Texto ultrapassa margem ou fonte mínima: ${item.str} (${scale}, ${x}, ${y}, ${item.width})`);
      }
      pages.push(elements.map(item => item.str).join(' '));
    }
    return pages;
  } finally { await doc.destroy(); }
};

test('preset omite todos os campos monetários e imprime os dados obrigatórios e a indicação de teste', async () => {
  const input = await fixture;
  const [text] = await extract(await label(input, withoutValues), 100, 100);
  for (const value of ['DANFE Simplificado', 'HOMOLOGAÇÃO - SEM VALOR FISCAL', input.expectedProtocol,
    input.expectedAccessKey.match(/.{4}/g).join(' '), 'Comércio Exemplo', '111.444.777-35', '1 - Saída', '17/12/2026', '000000007']) {
    assert.ok(text.includes(value), value);
  }
  assert.doesNotMatch(text, /R\$|Produto Exemplo|157,80|78,90|39,45|VALOR TOTAL/);
  assert.equal(createHash('sha256').update(input.processedXml).digest('hex'), input.checksum);
});

test('total, itens e valores operam de forma independente e a paginação preserva a identificação', async () => {
  const input = await danfeLabelFixture({kind:'brinde', count:40, longNames:true});
  const [totals] = await extract(await label(input, {...withoutValues, showTotal:true}), 100, 100);
  assert.match(totals, /R\$ 3\.156,00/);
  assert.doesNotMatch(totals, /Produto Exemplo|39,45/);
  const items = await extract(await label(input, {...withValues, showItemValues:false, showTotal:false}), 100, 150);
  assert.ok(items.length > 1);
  for (const page of items) {
    assert.ok(page.includes(input.expectedProtocol));
    assert.doesNotMatch(page, /R\$|39,45|78,90|3\.156,00/);
  }
  assert.match(items.join(' '), /Produto Exemplo 40/);
  const compactPages = await extract(await label(await fixture, { ...withValues, format: '100x100' }), 100, 100);
  assert.match(compactPages.join(' '), /Produto Exemplo 2/);
  const text = (await extract(await label(await fixture, withValues), 100, 150)).join(' ');
  assert.match(text, /R\$ 157,80/);
  assert.match(text, /Produto Exemplo 1\s+2\s+UN\s+39,45\s+78,90/);
});

test('devolução de entrada, PJ, chave alfanumérica e margens com nomes longos', async () => {
  const input = await danfeLabelFixture({kind:'devolucao', alpha:true, corporate:true, longNames:true, environment:'producao'});
  await assert.rejects(label(input, withoutValues), {code:'AV-DANFE-LABEL-SIZE'});
  const [text] = await extract(await label(input, {...withoutValues, format:'125x150'}), 125, 150);
  for (const value of ['0 - Entrada', '41.883.671/0001-08', '110042490115', '12.ABC.345/01DE-35', 'Companhia Sintética', input.expectedProtocol]) assert.ok(text.includes(value), value);
  assert.doesNotMatch(text, /HOMOLOGAÇÃO|SEM VALOR FISCAL/);
});

test('exibe isenção informada pelo indicador e mantém o PDF em escala real', async () => {
  const input = await danfeLabelFixture({ corporate: true, exempt: true });
  const [text] = await extract(await label(input, { ...withoutValues, format: '125x150' }), 125, 150);
  assert.match(text, /ISENTO/);
});

test('bloqueia protocolo incompatível, XML incompleto, Tipo 2 e venda identificada fora do estabelecimento', async () => {
  const input = await fixture;
  await assert.rejects(label({...input, expectedProtocol:'100000000000000'}, withoutValues), {code:'AV-DANFE-LABEL-PROTOCOL'});
  await assert.rejects(label({...input, processedXml: input.processedXml.replace('<cStat>100</cStat>', '<cStat>110</cStat>')}, withoutValues), {code:'AV-DANFE-LABEL-PROTOCOL'});
  await assert.rejects(label({...input, processedXml: input.processedXml.replace('<tpImp>1</tpImp>', '<tpImp>6</tpImp>')}, withoutValues), {code:'AV-DANFE-LABEL-PRINT-TYPE'});
  await assert.rejects(label({...input, processedXml: input.processedXml.replace('<CFOP>5102</CFOP>', '<CFOP>5103</CFOP>')}, withoutValues), {code:'AV-DANFE-LABEL-PRINT-TYPE'});
  await assert.rejects(label({...input, processedXml: input.processedXml.replace('<tpEmis>1</tpEmis>', '<tpEmis>4</tpEmis>')}, withoutValues), {code:'AV-DANFE-LABEL-CONTINGENCY'});
  await assert.rejects(label({...input, processedXml: input.processedXml.replace(/<dest>.*?<\/dest>/, '')}, withoutValues), {code:'AV-DANFE-LABEL-FIELDS'});
});

test('endpoint isola empresa e permissão, bloqueia cancelamento e somente lê o XML da guarda', async () => {
  const input = await fixture;
  const companyId = '91cc0589-46e5-47f9-868a-bd91cf916fab';
  const otherCompany = '7da79bc9-9c5d-4dca-8e18-b8f03f585708';
  const emissionId = 'ef28b2f4-8d3b-4130-aa48-0d25cab720ad';
  const artifactId = 'bace391f-0a18-4b25-8231-336670be0b89';
  const boundary = {source:'authenticated', authenticated:true, userId:'actor', companyId,
    userActive:true, membershipActive:true, companyActive:true, moduleActive:true};
  const emission = {id:emissionId, companyId, documentType:'nfe', model:'55', environment:input.expectedEnvironment,
    state:'danfe_ready', version:4, protocolNumber:input.expectedProtocol, accessKey:input.expectedAccessKey};
  const artifact = {id:artifactId, companyId, emissionId, environment:input.expectedEnvironment, accessKey:input.expectedAccessKey,
    artifactType:'processed_xml', contentType:'application/xml', storageReference:'guardado', checksum:input.checksum};
  const original = new TextEncoder().encode(input.processedXml);
  let catalogReads = 0, storageReads = 0, audits = 0;
  let nextEmission = emission;
  let sourceArtifact = artifact;
  let cancelAfterRead = false;
  let auditRecorded = true;
  let storageUnavailable = false;
  const runtime = {configured:true,labelDependencies:{
    accessResolver:{resolve:async () => ({authenticated:true,boundary,effectivePermissions:{'fiscal.documents.danfe.download':true}})},
    repository:{
      findEmissionStatus:async context => { assert.deepEqual(context,{companyId,emissionId}); catalogReads++; return nextEmission; },
      findProcessedXmlForPresentation:async () => sourceArtifact,
      appendArtifactAccessEvent:async event => {
        assert.equal(event.artifactId, artifactId);
        assert.equal(event.reasonCode, 'danfe_label');
        assert.equal(event.grantExpiresAt, event.occurredAt);
        audits++;
        return { recorded: auditRecorded };
      },
    },
    storageProvider:{readByReference:async ({expectedChecksum}) => {
      assert.equal(expectedChecksum, input.checksum);
      storageReads++;
      if (storageUnavailable) throw Error('detalhe privado de teste');
      if (cancelAfterRead) nextEmission = {...emission,state:'canceled',version:5};
      return {content:original};
    }},
  }};
  const call = (company = companyId, options = withoutValues) => handleFiscalDanfeLabel({
    request: new Request('http://localhost/label?companyId='+company, {method:'POST',body:JSON.stringify(options)}), emissionId, runtime,
  });
  assert.equal((await call(otherCompany)).status,403);
  const resolve = runtime.labelDependencies.accessResolver.resolve;
  runtime.labelDependencies.accessResolver.resolve = async () => ({authenticated:true,boundary,effectivePermissions:{'fiscal.documents.xml.download':true}});
  assert.equal((await call()).status,403);
  runtime.labelDependencies.accessResolver.resolve = resolve;
  assert.equal((await call(companyId,{...withoutValues,format:'20x20'})).status,400);
  assert.equal(catalogReads,0);
  nextEmission = {...emission,state:'canceled'};
  assert.equal((await call()).status,409);
  nextEmission = emission;
  sourceArtifact = {...artifact,companyId:otherCompany};
  assert.equal((await call()).status,409);
  assert.equal(storageReads,0);
  sourceArtifact = artifact;
  cancelAfterRead = true;
  assert.equal((await call()).status,409);
  assert.equal(audits,0);
  cancelAfterRead = false;
  nextEmission = emission;
  const response = await call();
  assert.equal(response.status,200,await response.clone().text().then(value=>value.slice(0,200)));
  assert.equal(response.headers.get('content-type'),'application/pdf');
  assert.match(response.headers.get('cache-control'),/private, no-store/);
  assert.equal(audits,1);
  assert.equal(createHash('sha256').update(original).digest('hex'),input.checksum);
  auditRecorded = false;
  const withheld = await call();
  assert.equal(withheld.status, 503);
  const failure = await withheld.json();
  assert.equal(failure.code, 'AV-DANFE-LABEL-AUDIT');
  assert.match(failure.message, /registro de segurança da impressão falhou/);
  storageUnavailable = true;
  const unavailable = await call();
  assert.equal(unavailable.status, 503);
  const storageFailure = await unavailable.json();
  assert.equal(storageFailure.code, 'AV-DANFE-LABEL-STORAGE');
  assert.doesNotMatch(storageFailure.message, /privado/);
});

test('a geração direta da etiqueta registra o acesso no esquema PostgreSQL usado em produção', async () => {
  const input = await fixture;
  const companyId = '9ea7fee0-9cd4-45f7-873d-6b070b937680';
  const userId = 'ed0dfe1d-c1fc-47d2-aaf7-b6e4b7384e28';
  const emissionId = '2e574be6-a5dd-43e4-a44d-e6f453bcbc7c';
  const artifactId = 'e7d5a8b7-ee04-4acf-a5f8-10b78ade74a7';
  const content = new TextEncoder().encode(input.processedXml);
  const db = new PGlite();
  try {
    await db.exec(`create schema auth; create role anon; create role authenticated; create role service_role bypassrls;
      create table auth.users(id uuid primary key); create table public.empresas(id uuid primary key);`);
    for (const file of ['20260905153000_vendas_fiscal_privado', '20260905154000_vendas_fiscal_recuperacao', '20260905155000_vendas_fiscal_governanca']) {
      await db.exec(readFileSync('supabase/migrations/' + file + '.sql', 'utf8'));
    }
    await db.query('insert into public.empresas(id) values ($1)', [companyId]);
    await db.query('insert into auth.users(id) values ($1)', [userId]);
    await db.query(`insert into fiscal_private.emissions (id,company_id,establishment_id,draft_id,document_type,model,
      environment,state,series,number,reservation_id,access_key,status_code,protocol_number,authorized_at)
      values ($1,$2,$2,'rascunho-sintetico','nfe','55','homologacao','authorized','1',7,gen_random_uuid(),$3,'100',$4,now())`,
      [emissionId, companyId, input.expectedAccessKey, input.expectedProtocol]);
    await db.query(`insert into fiscal_private.artifacts (id,company_id,emission_id,artifact_type,storage_reference,
      storage_version,checksum_sha256,byte_length,content_type)
      values ($1,$2,$3,'processed_xml','guardado-local',$4,$4,$5,'application/xml')`,
      [artifactId, companyId, emissionId, input.checksum, content.byteLength]);
    const repository = createPostgresFiscalRepository({ pool: db });
    const runtime = { configured: true, labelDependencies: {
      repository,
      storageProvider: { readByReference: async () => ({ content }) },
      accessResolver: { resolve: async () => ({ authenticated: true,
        boundary: { source: 'authenticated', authenticated: true, userId, companyId,
          userActive: true, membershipActive: true, companyActive: true, moduleActive: true },
        effectivePermissions: { 'fiscal.documents.danfe.download': true } }) },
    } };
    const response = await handleFiscalDanfeLabel({ runtime, emissionId,
      request: new Request('http://localhost/label?companyId=' + companyId, { method: 'POST', body: JSON.stringify(withoutValues) }) });
    assert.equal(response.status, 200, await response.clone().text().then(value => value.slice(0, 180)));
    assert.equal(response.headers.get('content-type'), 'application/pdf');
    const { rows: [entry] } = await db.query(`select actor_id, artifact_id, outcome, reason_code,
      grant_expires_at = occurred_at as single_response from fiscal_private.artifact_access_events`);
    assert.deepEqual(entry, { actor_id: userId, artifact_id: artifactId, outcome: 'granted',
      reason_code: 'danfe_label', single_response: true });
  } finally { await db.close(); }
});
