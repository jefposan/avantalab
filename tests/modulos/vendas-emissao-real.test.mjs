import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {PGlite} from '@electric-sql/pglite';
import {newFiscalNoteFields} from '../../app/vendas/lib/fiscal-note-editor.mjs';
import {normalizeFiscalNoteFields,fiscalFormForXml} from '../../app/vendas/lib/server/fiscal-note-fields.mjs';
import {buildUnsignedNfeSpXml} from '../../app/vendas/lib/nfe-sp-xml.mjs';
import {validateNfeXmlAgainstXsd} from '../../app/vendas/lib/server/nfe-xsd-validator.mjs';
import {createFiscalEditorSettingsRepository,handleFiscalEditorSettings} from '../../app/vendas/lib/server/fiscal-editor-settings.mjs';
import {runFiscalCheckout} from '../../app/vendas/lib/server/fiscal-checkout.mjs';
import {fiscalValidationIssue,fiscalValidationTarget} from '../../app/vendas/lib/fiscal-validation.mjs';
const company='ec9604fd-38f2-429b-9c00-c4bc6c642b0e',other='20000000-0000-4000-8000-000000000001',actor='30000000-0000-4000-8000-000000000001';
function input(form){return{documentStage:'signature',issuedAt:'2026-11-06T12:00:00-03:00',operationNature:'Venda de mercadoria',series:'1',number:'7',numericCode:'12345678',consumerFinal:false,presence:'Não presencial',issuer:{document:'12345678000195',legalName:'Empresa Sintetica Ltda',stateRegistration:'110042490114',taxRegime:'Simples Nacional',address:{street:'Rua do Comercio',number:'100',district:'Centro',cityCode:'3550308',city:'São Paulo',uf:'SP',cep:'01001000'}},recipient:{document:'17552694000130',name:'Cliente Sintetico',stateRegistrationIndicator:'1',stateRegistration:'669327441110',address:{street:'Rua da Penha',number:'388',district:'Centro',cityCode:'3552205',city:'Sorocaba',uf:'SP',cep:'18010160'}},items:[{code:'A',description:'Produto Sintetico',gtin:'SEM GTIN',ncm:'33049990',cfop:'5102',commercialUnit:'UN',quantity:1,unitValue:10,totalValue:10,origin:'0',icmsCode:'102',pisCst:'49',cofinsCst:'49'}],totals:{products:10,freight:0,insurance:0,discount:0,other:0,invoice:10},payment:{method:'PIX estático',amount:10},additionalInfo:'Observação ao cliente & conferência',matrixReviewConfirmed:true,fiscalReviewConfirmed:true,taxReformReviewConfirmed:true,fiscalForm:form};}
test('Salvar e emitir aponta o traço inválido na descrição do segundo item da NF-e', async () => {
  const source = input(newFiscalNoteFields());
  const description = 'Silhouette Cameo 5 Alpha Preta Bivolt – Plotter de Recorte';
  source.items.push({ ...source.items[0], code: '08', description });
  source.totals = { products: 20, invoice: 20 };
  source.payment.amount = 20;

  const built = buildUnsignedNfeSpXml(source);
  assert.equal(built.valid, false);
  assert.equal(built.xml, '');
  assert.equal(built.errors.length, 1, JSON.stringify(built.errors));

  const draftId = '10000000-0000-4000-8000-000000000001';
  const runtime = {
    fiscalExecution: { environment: 'producao', transmissionAllowed: true, productionTransmissionAllowed: true },
    fiscalDraftRepository: { get: async () => ({ companyId: company, documentType: 'nfe', emission: { state: 'draft', version: 1 } }) },
    nfePreparationService: { prepare: async () => ({ ok: false, errors: built.errors }) },
  };
  const context = { active: true, moduleActive: true, moduleId: 'vendas', companyId: company, actorId: actor,
    effectivePermissions: { 'fiscal.prepare': true, 'fiscal.issue': true } };
  const result = await runFiscalCheckout({ runtime, context, input: { action: 'issue', draftId, idempotencyKey: 'nota-traco-invalido' } });
  const notice = fiscalValidationIssue(result);
  assert.equal(notice.ok, false);
  assert.equal(notice.code, 'NFE-ITEM-CARACTERE');
  assert.equal(notice.field, 'items.1.description');
  assert.equal(fiscalValidationTarget(notice), 'items');
  assert.match(notice.message, /Item 2.*Descrição nesta nota.*“–”.*hífen comum “-”/);
  assert.equal(source.items[1].description, description);

  source.items[0].description = 'Máquina & acessórios';
  source.items[1].description = description.replace('–', '-');
  const corrected = buildUnsignedNfeSpXml(source);
  assert.equal(corrected.valid, true, JSON.stringify(corrected.errors));
  assert.match(corrected.xml, /<xProd>Máquina &amp; acessórios<\/xProd>/);
  assert.match(corrected.xml, /<xProd>Silhouette Cameo 5 Alpha Preta Bivolt - Plotter de Recorte<\/xProd>/);
});

test('emissão identifica caracteres inválidos no código e nas unidades do item', () => {
  const source = input(newFiscalNoteFields());
  Object.assign(source.items[0], { code: 'A😀', commercialUnit: 'U\u200BN', taxableUnit: 'U—N' });
  const result = buildUnsignedNfeSpXml(source);
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map(issue => issue.field), ['items.0.code', 'items.0.commercialUnit', 'items.0.taxableUnit']);
  assert.match(result.errors[0].message, /Código do produto.*😀/u);
  assert.match(result.errors[1].message, /Unidade comercial.*U\+200B/);
  assert.doesNotMatch(result.errors[1].message, /\u200B/);
  assert.match(result.errors[2].message, /Unidade tributável.*“—”.*hífen comum “-”/);
});

test('DANFE imprime inscrição real, isenção ou vazio, nunca o código indIEDest como inscrição',async()=>{
 const {createEphemeralLabSignedNfeXml}=await import('../../app/vendas/lib/server/nfe-signature-lab.mjs');
 const {buildProcessedNfeArtifact}=await import('../../app/vendas/lib/server/nfe-processed-artifact.mjs');
 const {buildNfeDanfe}=await import('../../app/vendas/lib/server/nfe-danfe.mjs');
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 for(const [indicator,registration,expected] of [['9','','-'],['2','','ISENTO'],['1','669327441110','669327441110']]){
  const source=input(newFiscalNoteFields());source.recipient.stateRegistrationIndicator=indicator;source.recipient.stateRegistration=registration;
  if (indicator === '9') source.consumerFinal = true;
  if (indicator === '2') source.items[0].icmsCode = '103';
  const built=buildUnsignedNfeSpXml(source);assert.equal(built.valid,true,JSON.stringify(built.errors));
  const signed=await createEphemeralLabSignedNfeXml(built.xml);
  const protocol=`<protNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><infProt><tpAmb>2</tpAmb><verAplic>TESTE</verAplic><chNFe>${built.accessKey}</chNFe><dhRecbto>2026-11-06T12:00:01-03:00</dhRecbto><nProt>135260000000001</nProt><digVal>SINTETICO</digVal><cStat>100</cStat><xMotivo>Autorizado sintético sem transmissão</xMotivo></infProt></protNFe>`;
  const processed=buildProcessedNfeArtifact({signedXml:signed.signedXml,protocolXml:protocol});assert.equal(processed.valid,true,JSON.stringify(processed.errors));
  const result=buildNfeDanfe({processedXml:processed.processedXml,sampleMode:true});assert.equal(result.valid,true,JSON.stringify(result.errors));
  const document=await getDocument({data:new Uint8Array(result.pdf),useSystemFonts:true,isEvalSupported:false}).promise;
  try{const page=await document.getPage(1);const {items}=await page.getTextContent();const label=items.filter(item=>item.str==='INSCRICAO ESTADUAL').at(-1);assert.ok(label);
   const value=items.filter(item=>item.str&&Math.abs(item.transform[4]-label.transform[4])<1&&item.transform[5]<label.transform[5]).sort((a,b)=>b.transform[5]-a.transform[5])[0];assert.equal(value?.str,expected);
  }finally{await document.destroy();}
 }
});
test('campos reais são serializados na ordem oficial e passam pelo XSD; mensagem interna nunca entra no XML',async()=>{const fields={...newFiscalNoteFields(),freightMode:'0',carrierName:'Transportadora Sintetica',carrierDocument:'11222333000181',carrierRegistration:'ISENTO',carrierAddress:'Rua de Teste, 10',carrierCity:'São Paulo',carrierState:'SP',vehiclePlate:'ABC1D23',vehicleState:'SP',rntc:'12345678',volumeCount:'2',volumeSpecies:'Caixas',volumeBrand:'Marca',volumeNumber:'1-2',grossWeight:'10,250',netWeight:'9,500',fiscalNotes:'Mensagem ao fisco & válida',internalNotes:'SEGREDO_INTERNO_NAO_PUBLICAR',exitDate:'2026-11-06',exitTime:'13:00',deliveryForecast:'2026-11-09',purchaseOrder:'OC-123',intermediary:'1',intermediaryDocument:'11222333000181',intermediaryId:'LOJA-123',retainedPis:'1,00',retainedCofins:'2,00',retainedCsll:'3,00',incomeTaxBase:'10,00',incomeTax:'1,00',socialSecurityBase:'10,00',socialSecurityTax:'1,00'};const normalized=normalizeFiscalNoteFields(fields);assert.equal(normalized.valid,true,normalized.errors.join(';'));const built=buildUnsignedNfeSpXml(input(fiscalFormForXml(normalized.fields)));assert.equal(built.valid,true,JSON.stringify(built.errors));assert.match(built.xml,/<infAdFisco>Mensagem ao fisco &amp; válida<\/infAdFisco>/);assert.match(built.xml,/<modFrete>0<\/modFrete>/);assert.match(built.xml,/<pesoL>9.500<\/pesoL><pesoB>10.250<\/pesoB>/);assert.match(built.xml,/<idCadIntTran>LOJA-123/);assert.doesNotMatch(built.xml,/SEGREDO_INTERNO|internalNotes|priceTableId/);const xsd=await validateNfeXmlAgainstXsd(built.xml);assert.equal(xsd.valid,true,JSON.stringify(xsd.errors));});
test('referência e finalidade de devolução usam Sem pagamento, sem inventar recebimento',async()=>{const form={...newFiscalNoteFields(),purpose:'4',referenceKey:'1'.repeat(44)};const normal=input(form);normal.payment.method='Sem pagamento';const built=buildUnsignedNfeSpXml(normal);assert.equal(built.valid,true,JSON.stringify(built.errors));assert.match(built.xml,/<finNFe>4<\/finNFe>/);assert.match(built.xml,/<NFref><refNFe>1{44}<\/refNFe><\/NFref>/);assert.match(built.xml,/<tPag>90<\/tPag><vPag>0.00<\/vPag>/);const xsd=await validateNfeXmlAgainstXsd(built.xml);assert.equal(xsd.valid,true,JSON.stringify(xsd.errors));});
test('normalização recusa transporte, enumeração, CPF/CNPJ e datas inválidos sem descartar o erro',()=>{for(const patch of [{carrierDocument:'123'},{intermediary:'1',intermediaryDocument:'12345678000196',intermediaryId:'a'},{direction:'9'},{exitDate:'2026-02-31'},{vehiclePlate:'ERRADO'},{fiscalNotes:'a'.repeat(2001)},{presence:'4'},{retainedPis:'NaN'}])assert.equal(normalizeFiscalNoteFields({...newFiscalNoteFields(),...patch}).valid,false,JSON.stringify(patch));});
test('migração protege mensagens e preferência de preços por perfil; criação é idempotente',async()=>{const db=new PGlite();try{await db.exec('create schema auth;create schema fiscal_private;create role anon;create role authenticated;create role service_role;create role avanta_vendas_runtime;create table auth.users(id uuid primary key);create table empresas(id uuid primary key);create table custos_tabelas_preco(id uuid primary key,empresa_id uuid,nome text,padrao boolean,ativo boolean);create table vendas_clientes(id uuid primary key,empresa_id uuid);create table vendas_mobile_catalogos(id uuid primary key,empresa_id uuid,ativo boolean);create table vendas_mobile_catalogo_produtos(id uuid primary key,catalogo_id uuid,sku text,preco_venda numeric,ativo boolean,excluido_em timestamptz);create table custos_tabela_preco_itens(tabela_preco_id uuid,produto_id uuid,preco numeric);create table fiscal_private.number_sequences(company_id uuid,establishment_id text,document_type text,active boolean,series text,updated_at timestamptz,environment text default \'homologacao\');');await db.exec(readFileSync('supabase/migrations/20261106123000_vendas_emissao_campos.sql','utf8'));await db.query('insert into empresas values($1),($2)',[company,other]);await db.query('insert into auth.users values($1)',[actor]);await db.query('insert into custos_tabelas_preco values($1,$2,\'Lista\',true,true)',[actor,other]);await assert.rejects(db.query('insert into vendas_clientes(id,empresa_id,tabela_preco_id) values($1,$2,$1)',[actor,company]));const repo=createFiscalEditorSettingsRepository({pool:db,issuerResolver:async()=>({})});const message={id:actor,title:'Padrão',target:'internal',text:'Somente interno'};await repo.create(company,actor,message);await repo.create(company,actor,message);assert.equal((await db.query('select count(*)::int n from vendas_fiscal_mensagens')).rows[0].n,1);await assert.rejects(repo.create(other,actor,message));await db.exec('set role avanta_vendas_runtime');assert.equal((await db.query('select count(*)::int n from vendas_fiscal_mensagens')).rows[0].n,1);await assert.rejects(db.query('insert into vendas_fiscal_mensagens(id,empresa_id,titulo,destino,mensagem) values($1,$2,\'Outro\',\'internal\',\'Texto\')',[other,other]));}finally{await db.close();}});
test('API de opções não aceita perfil externo nem escrita sem permissão de configuração',async()=>{const access={authenticated:true,boundary:{companyId:company,userId:actor,moduleId:'vendas',userActive:true,membershipActive:true,companyActive:true,moduleActive:true},effectivePermissions:{'fiscal.prepare':true}};const runtime={configured:true,accessResolver:{resolve:async()=>access},fiscalEditorRepository:{load:async()=>{throw Error('Não deve ler');},create:async()=>{throw Error('Não deve gravar');}}};assert.equal((await handleFiscalEditorSettings({request:new Request('https://example.test/api',{method:'POST',body:'{}'}),runtime,companyId:company})).status,403);assert.equal((await handleFiscalEditorSettings({request:new Request('https://example.test/api'),runtime,companyId:other})).status,403);});
test('XML completo assina com certificado sintético, conserva parcelamento e gera DANFE sem mensagem interna',async()=>{
 const {createEphemeralLabSignedNfeXml,verifyLabSignedNfeXml}=await import('../../app/vendas/lib/server/nfe-signature-lab.mjs');const {buildProcessedNfeArtifact}=await import('../../app/vendas/lib/server/nfe-processed-artifact.mjs');const {buildNfeDanfe}=await import('../../app/vendas/lib/server/nfe-danfe.mjs');const {mkdirSync,writeFileSync}=await import('node:fs');
 const form={...newFiscalNoteFields(),freightMode:'0',carrierName:'Transportadora Sintetica',carrierDocument:'11222333000181',carrierRegistration:'ISENTO',carrierAddress:'Rua de Teste, 10',carrierCity:'São Paulo',carrierState:'SP',volumeCount:'2',volumeSpecies:'Caixas',grossWeight:'10,250',netWeight:'9,500',fiscalNotes:'Informação fiscal de teste',internalNotes:'SEGREDO_INTERNO_NAO_PUBLICAR',purchaseOrder:'OC-123'};
 const source=input(fiscalFormForXml(form));source.payment.installments=2;source.additionalInfo='Observações sintéticas ao destinatário. '.repeat(30);const built=buildUnsignedNfeSpXml(source);assert.equal(built.valid,true,JSON.stringify(built.errors));assert.match(built.xml,/<indPag>1<\/indPag>/);const signed=await createEphemeralLabSignedNfeXml(built.xml);assert.ok(signed.signedXml);const verified=await verifyLabSignedNfeXml(signed.signedXml,source.issuer.document);assert.equal(verified.valid,true,JSON.stringify(verified.errors));assert.equal((await validateNfeXmlAgainstXsd(signed.signedXml,{allowSignature:true})).valid,true);const key=built.accessKey;const protocol=`<protNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><infProt><tpAmb>2</tpAmb><verAplic>TESTE</verAplic><chNFe>${key}</chNFe><dhRecbto>2026-11-06T12:00:01-03:00</dhRecbto><nProt>135260000000001</nProt><digVal>SINTETICO</digVal><cStat>100</cStat><xMotivo>Autorizado sintético sem transmissão</xMotivo></infProt></protNFe>`;const processed=buildProcessedNfeArtifact({signedXml:signed.signedXml,protocolXml:protocol});assert.equal(processed.valid,true,JSON.stringify(processed.errors));const danfe=buildNfeDanfe({processedXml:processed.processedXml,sampleMode:true});assert.equal(danfe.valid,true,JSON.stringify(danfe.errors));assert.ok(danfe.pageCount>=2);assert.doesNotMatch(Buffer.from(danfe.pdf).toString('latin1'),/SEGREDO_INTERNO/);assert.match(Buffer.from(danfe.pdf).toString('latin1'),/Informacoes ao fisco/);mkdirSync('output/validacao-fiscal-361',{recursive:true});writeFileSync('output/validacao-fiscal-361/danfe-sintetico.pdf',danfe.pdf);writeFileSync('output/validacao-fiscal-361/xml-sintetico.xml',processed.processedXml);
});
test('API real devolve opções do perfil e salva mensagem no destino escolhido com permissão explícita',async()=>{const calls=[];const access={authenticated:true,boundary:{companyId:company,userId:actor,moduleId:'vendas',userActive:true,membershipActive:true,companyActive:true,moduleActive:true},effectivePermissions:{'fiscal.prepare':true,'fiscal.configure':true}};const editor={series:'1',priceTables:[{id:actor,name:'Lista padrão',prices:{A:10}}],clientPriceTables:{},messages:[]};const runtime={configured:true,accessResolver:{resolve:async()=>access},fiscalEditorRepository:{load:async(id)=>{assert.equal(id,company);return editor;},create:async(...args)=>{calls.push(args);return args[2];}}};const loaded=await handleFiscalEditorSettings({request:new Request('https://example.test/editor'),runtime,companyId:company});assert.equal(loaded.status,200);assert.deepEqual((await loaded.json()).editor,editor);const message={id:actor,title:' Padrão ',target:'internal',text:' Mensagem interna '};const saved=await handleFiscalEditorSettings({request:new Request('https://example.test/editor',{method:'POST',body:JSON.stringify({message})}),runtime,companyId:company});assert.equal(saved.status,200);assert.equal(calls[0][0],company);assert.equal(calls[0][1],actor);assert.equal(calls[0][2].target,'internal');assert.equal(calls[0][2].text,'Mensagem interna');});
test('revisão conserva todos os campos aprovados ao reabrir e não modifica o retrato original',async()=>{const {applyFiscalNoteEdit}=await import('../../app/vendas/lib/server/fiscal-note-edit.mjs');const form={...newFiscalNoteFields(),series:'1',number:'7',internalNotes:'Privado',fiscalNotes:'Ao fisco',purchaseOrder:'OC-123',priceTableId:actor};const original={issuerSnapshot:{document:'12345678000195'},customerSnapshot:{document:'11144477735',displayName:'Cliente'},itemsSnapshot:[{sku:'A',quantity:1,unitPrice:10,unitDiscount:0,fiscal:{ncm:'33049990',cfop:'5102'}}],totalsSnapshot:{total:10},paymentSnapshot:{method:'Dinheiro',amount:10}};const before=structuredClone(original);const result=applyFiscalNoteEdit(original,{customerName:'Cliente',customerDocument:'11144477735',paymentMethod:'Boleto',items:[{sku:'A',quantity:2,unitPrice:10,unitDiscount:0,ncm:'33049990',cfop:'5102'}],freight:0,insurance:0,otherExpenses:0,generalDiscount:0,installments:2,firstDueDate:'2026-11-06',operationNature:'Venda de mercadoria',additionalInfo:'Ao cliente',fiscalForm:form});assert.ok(result.source,JSON.stringify(result.error));assert.deepEqual(result.source.totalsSnapshot.fiscalForm,form);assert.equal(result.source.paymentSnapshot.installments,2);assert.equal(result.source.paymentSnapshot.amount,20);assert.deepEqual(original,before);assert.doesNotMatch(JSON.stringify(fiscalFormForXml(result.source.totalsSnapshot.fiscalForm)),/Privado|priceTableId/);});
test('natureza selecionada usa regra publicada correspondente e recusa destino incompatível',async()=>{const {createDefaultFiscalMatrix}=await import('../../app/vendas/lib/fiscal-matrix.mjs');const {createCommercialFiscalRuleResolver}=await import('../../app/vendas/lib/server/commercial-fiscal-rules.mjs');const matrix=createDefaultFiscalMatrix();matrix.reviewedBy='Revisor sintético';matrix.reviewedAt='2026-11-05';const rule=matrix.rules.find(r=>r.id==='nfe-venda-consumidor-final');matrix.rules=[{...rule,active:true,reviewed:true,cfopOverride:'5102'}];const resolver=createCommercialFiscalRuleResolver({repository:{getPublished:async()=>({status:'publicada',taxReviewConfirmed:true,taxReformReviewConfirmed:true,matrix})}});const args={companyId:company,documentType:'nfe',issuer:{state:'SP',taxRegime:'simples_nacional',fiscalConfiguration:{originCode:'0',csosn:'102',pisCst:'49',cofinsCst:'49'}},customer:{consumerFinal:true,address:{state:'SP'},stateRegistrationIndicator:'nao_contribuinte'},items:[{sku:'A',name:'Produto',unit:'UN',fiscal:{useCompanyFiscal:true,ncm:'33049990'}}],operationNature:rule.operationNature,fiscalForm:newFiscalNoteFields()};const valid=await resolver(args);assert.equal(valid.valid,true,JSON.stringify(valid.errors));assert.equal(valid.items.A.cfop,'5102');assert.equal((await resolver({...args,operationNature:'Natureza inexistente'})).valid,false);assert.equal((await resolver({...args,fiscalForm:{...args.fiscalForm,destination:'2'}})).valid,false);assert.equal((await resolver({...args,fiscalForm:{...args.fiscalForm,purpose:'4'}})).valid,false);});
test('MOC YA02-04: ajuste e devolução exigem Sem pagamento; complementar não recebe restrição inventada',()=>{for(const purpose of ['3','4']){const source=input({...newFiscalNoteFields(),purpose,referenceKey:'1'.repeat(44)});assert.ok(buildUnsignedNfeSpXml(source).errors.some(error=>error.code==='NFE-YA02'));source.payment.method='Sem pagamento';assert.equal(buildUnsignedNfeSpXml(source).valid,true);}const complement=input({...newFiscalNoteFields(),purpose:'2',referenceKey:'1'.repeat(44)});assert.equal(buildUnsignedNfeSpXml(complement).valid,true);});
test('MOC B25c-20: atendimento presencial/não aplicável não informa indicador de intermediador',()=>{for(const presence of ['0','1','5']){const source=input({...newFiscalNoteFields(),presence});const built=buildUnsignedNfeSpXml(source);assert.equal(built.valid,true,JSON.stringify(built.errors));assert.doesNotMatch(built.xml,/<indIntermed>/);const bad=normalizeFiscalNoteFields({...newFiscalNoteFields(),presence,intermediary:'1',intermediaryDocument:'11222333000181',intermediaryId:'Loja'});assert.equal(bad.valid,false);}for(const presence of ['2','3','9']){const built=buildUnsignedNfeSpXml(input({...newFiscalNoteFields(),presence}));assert.equal(built.valid,true);assert.match(built.xml,/<indIntermed>0<\/indIntermed>/);}});


test('saída sem hora informada conserva segundos e fuso da emissão, inclusive no mesmo dia',async()=>{
 for(const time of ['00:00:01-03:00','14:30:45-03:00','23:59:59-03:00']){
 const data={...input({...newFiscalNoteFields(),exitDate:'2026-11-06'}),issuedAt:`2026-11-06T${time}`};
 const built=buildUnsignedNfeSpXml(data);assert.equal(built.valid,true,JSON.stringify(built.errors));
 const emission=built.xml.match(/<dhEmi>([^<]+)<\/dhEmi>/)[1],exit=built.xml.match(/<dhSaiEnt>([^<]+)<\/dhSaiEnt>/)[1];
 assert.equal(exit,emission);assert.equal(Date.parse(exit),Date.parse(emission));
 }
 const data={...input({...newFiscalNoteFields(),exitDate:'2026-11-07'}),issuedAt:'2026-11-06T14:30:45-03:00'};
 const next=buildUnsignedNfeSpXml(data);assert.match(next.xml,/<dhSaiEnt>2026-11-07T14:30:45-03:00<\/dhSaiEnt>/);
 const xsd=await validateNfeXmlAgainstXsd(next.xml);assert.equal(xsd.valid,true,JSON.stringify(xsd.errors));
 assert.doesNotMatch(buildUnsignedNfeSpXml(input(newFiscalNoteFields())).xml,/<dhSaiEnt>/);
 const manual=buildUnsignedNfeSpXml(input({...newFiscalNoteFields(),exitDate:'2026-11-06',exitTime:'13:05'}));assert.match(manual.xml,/<dhSaiEnt>2026-11-06T13:05:00-03:00<\/dhSaiEnt>/);
});


test('horário manual anterior aponta a hora; dia anterior aponta a data e não transmite',async()=>{
 const {fiscalValidationTarget,fiscalValidationIssue}=await import('../../app/vendas/lib/fiscal-validation.mjs');
 for(const [exitDate,exitTime,expected] of [['2026-11-06','11:59','exitTime'],['2026-11-06','12:00','exitTime'],['2026-11-05','13:00','exitDate']]){
 const data={...input({...newFiscalNoteFields(),exitDate,exitTime}),issuedAt:'2026-11-06T12:00:45-03:00'};const before=structuredClone(data);const built=buildUnsignedNfeSpXml(data);assert.equal(built.valid,false);assert.equal(built.xml,'');const error=built.errors.find(e=>e.code==='NFE-B10');assert.ok(error);assert.equal(fiscalValidationTarget(error),expected);assert.deepEqual(data,before);
 }
 const original={ok:false,code:'AV-FISCAL-CHECKOUT-REJECTED',message:'Rejeição: Data de Saída menor que a Data de Emissão'};
 const explained=fiscalValidationIssue(original,{issueDate:'2026-11-06',exitDate:'2026-11-06'});assert.equal(fiscalValidationTarget(explained),'exitTime');assert.match(explained.message,/hora de saída.*hora de emissão/i);assert.match(original.message,/Data de Saída/);
 assert.equal(fiscalValidationIssue(original,{issueDate:'2026-11-06',exitDate:'2026-11-05'}),original);
 assert.equal(fiscalValidationIssue({...original,message:'Rejeição de NCM'},{issueDate:'2026-11-06',exitDate:'2026-11-06'}).message,'Rejeição de NCM');
});

test('servidor recusa previsão de entrega em frete 1, 4 e 9 antes de gerar XML',()=>{
 for(const freightMode of ['1','4','9']){const built=buildUnsignedNfeSpXml(input({...newFiscalNoteFields(),freightMode,deliveryForecast:'2026-11-10'}));assert.equal(built.valid,false);assert.equal(built.xml,'');assert.ok(built.errors.some(e=>e.code==='NFE-B10A-50'&&e.field==='fiscalForm.freightMode'));assert.equal(buildUnsignedNfeSpXml(input({...newFiscalNoteFields(),freightMode})).valid,true);}
 for(const freightMode of ['0','2','3']){const built=buildUnsignedNfeSpXml(input({...newFiscalNoteFields(),freightMode,deliveryForecast:'2026-11-10'}));assert.equal(built.valid,true,JSON.stringify(built.errors));assert.match(built.xml,/<dPrevEntrega>2026-11-10<\/dPrevEntrega>/);}
});

test('protocolo simulado de produção gera procNFe e DANFE e recusa cruzamento de ambientes', async () => {
  const { createEphemeralLabSignedNfeXml } = await import('../../app/vendas/lib/server/nfe-signature-lab.mjs');
  const { buildProcessedNfeArtifact } = await import('../../app/vendas/lib/server/nfe-processed-artifact.mjs');
  const { buildNfeDanfe } = await import('../../app/vendas/lib/server/nfe-danfe.mjs');
  const built = buildUnsignedNfeSpXml({ ...input(newFiscalNoteFields()), series: '2', number: '1' }, { environment: 'producao' });
  assert.equal(built.valid, true, JSON.stringify(built.errors));
  const { signedXml } = await createEphemeralLabSignedNfeXml(built.xml);
  const protocolXml = `<protNFe versao="4.00"><infProt><tpAmb>1</tpAmb><chNFe>${built.accessKey}</chNFe><dhRecbto>2026-11-06T12:00:01-03:00</dhRecbto><nProt>135260000000001</nProt><cStat>100</cStat></infProt></protNFe>`;
  const { createNfeAuthorizationAdapter } = await import('../../app/vendas/lib/server/nfe-authorization-service.mjs');
  let serviceOperational = true;
  let submissions = 0;
  let response = `<retEnviNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><tpAmb>1</tpAmb><cUF>35</cUF><cStat>104</cStat>${protocolXml}</retEnviNFe>`;
  const adapter = createNfeAuthorizationAdapter({
    environment: 'producao',
    certificateAdapter: { inspectBinding: async () => ({ valid: true, readyForMutualTls: true, readyForXmlSignature: true }) },
    statusAdapter: { checkAvailability: async ({ environment }) => ({
      valid: environment === 'producao' && serviceOperational, serviceOperational,
      errors: serviceOperational ? [] : [{ message: 'A SEFAZ demorou para responder à consulta de status.' }],
    }) },
    transport: { configured: true, async postSoap(request) {
      submissions++;
      assert.equal(request.environment, 'producao');
      assert.match(request.body, /<tpAmb>1<\/tpAmb>/);
      if (!response) throw new Error('simulated timeout');
      return { body: `<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Body>${response}</soap:Body></soap:Envelope>` };
    } },
  });
  const send = () => adapter.authorizeProtected({ signedXml, lotId: '1', expectedAccessKey: built.accessKey, beforeTransmission: async () => ({ ok: true }) });
  serviceOperational = false;
  const blocked = await adapter.authorizeProtected({ signedXml, lotId: '1', expectedAccessKey: built.accessKey, beforeTransmission: () => assert.fail('Consulta de status falhou antes do registro de envio.') });
  assert.equal(blocked.errors[0].code, 'AV-NFE-AUTH-STATUS');
  assert.equal(blocked.errors[0].message, 'A SEFAZ demorou para responder à consulta de status. Nenhuma NF-e foi enviada nesta tentativa.');
  assert.equal(blocked.transmissionAttempted, false);
  assert.equal(submissions, 0);
  serviceOperational = true;
  const authorization = await send();
  assert.equal(authorization.authorized, true, JSON.stringify(authorization.errors));
  response = response.replace('<cStat>100</cStat>', '<cStat>225</cStat>');
  assert.equal((await send()).protocolStatus, '225');
  response = '';
  assert.equal((await send()).errors[0].code, 'AV-NFE-AUTH-NETWORK');
  const source = { signedXml, protocolXml: authorization.protocolXml, expectedEnvironment: 'producao' };
  const processed = buildProcessedNfeArtifact(source);
  assert.equal(processed.valid, true, JSON.stringify(processed.errors));
  assert.equal(processed.environment, 'producao');
  assert.equal(buildProcessedNfeArtifact({ ...source, expectedEnvironment: 'homologacao' }).valid, false);
  assert.equal(buildProcessedNfeArtifact({ ...source, protocolXml: protocolXml.replace('<tpAmb>1', '<tpAmb>2') }).valid, false);
  const danfe = buildNfeDanfe({ processedXml: processed.processedXml, expectedEnvironment: 'producao' });
  assert.equal(danfe.valid, true, JSON.stringify(danfe.errors));
  assert.equal(danfe.environment, 'producao');
  assert.equal(buildNfeDanfe({ processedXml: processed.processedXml, expectedEnvironment: 'homologacao' }).valid, false);
});

test('cartão externo com ou sem CNPJ produz XML válido sem campos vazios',async()=>{
 const {normalizeElectronicPayment}=await import('../../app/vendas/lib/server/fiscal-payment.mjs');
 for (const [method, code] of [['Cartão de crédito','03'], ['Cartão de débito','04']]) {
  for (const institutionDocument of ['', '10573521000191']) {
   const source=input(newFiscalNoteFields());
   source.payment={method,amount:10,details:normalizeElectronicPayment(method,{integrationType:'2',institutionDocument,authorizationCode:''}).details};
   const built=buildUnsignedNfeSpXml(source);
   assert.equal(built.valid,true,JSON.stringify(built.errors));
   assert.ok(built.xml.includes('<tPag>' + code + '</tPag>'));
   const institutionTag=institutionDocument ? '<CNPJ>' + institutionDocument + '</CNPJ>' : '';
   assert.equal(built.xml.match(/<card>.*?<\/card>/)?.[0], '<card><tpIntegra>2</tpIntegra>' + institutionTag + '</card>');
   const checked=await validateNfeXmlAgainstXsd(built.xml);
   assert.equal(checked.executed,true);assert.equal(checked.valid,true,JSON.stringify(checked.errors));
  }
 }
});

test('classificações do item geram PISNT/COFINSNT e IPI não tributado válidos no XSD',async()=>{
 const source=input(newFiscalNoteFields());source.items[0]={...source.items[0],pisCst:'08',cofinsCst:'08',ipiCst:'53',ipiLegalCode:'999'};
 const built=buildUnsignedNfeSpXml(source);assert.equal(built.valid,true,JSON.stringify(built.errors));assert.match(built.xml,/<PISNT><CST>08<\/CST><\/PISNT>/);assert.match(built.xml,/<COFINSNT><CST>08<\/CST><\/COFINSNT>/);assert.match(built.xml,/<IPI><cEnq>999<\/cEnq><IPINT><CST>53<\/CST><\/IPINT><\/IPI>/);
 const xsd=await validateNfeXmlAgainstXsd(built.xml);assert.equal(xsd.valid,true,JSON.stringify(xsd));
 source.items[0].ipiCst='50';assert.equal(buildUnsignedNfeSpXml(source).valid,false);
});

test('produção preserva destinatário entre mapeamento, normalização repetida, XML e assinatura',async()=>{
 const {normalizeNfeSpXmlInput}=await import('../../app/vendas/lib/nfe-sp-xml.mjs');
 const {createEphemeralLabSignedNfeXml}=await import('../../app/vendas/lib/server/nfe-signature-lab.mjs');
 const source=input(newFiscalNoteFields());const before=structuredClone(source);
 const options={environment:'producao'};const normalized=normalizeNfeSpXmlInput(source,options);assert.equal(normalized.recipient.originalName,'Cliente Sintetico');assert.deepEqual(normalizeNfeSpXmlInput(normalized,options),normalized);
 const built=buildUnsignedNfeSpXml(normalized,options);assert.equal(built.valid,true,JSON.stringify(built.errors));assert.match(built.xml,/<tpAmb>1<\/tpAmb>/);assert.match(built.xml,/<xNome>Cliente Sintetico<\/xNome>/);assert.doesNotMatch(built.xml,/SEM VALOR FISCAL/);
 const {prototypeDraftToNfeSpXmlInput}=await import('../../app/vendas/lib/nfe-sp-xml.mjs');
 const mapped=prototypeDraftToNfeSpXmlInput({issuedAt:source.issuedAt,config:{documentStage:'signature',testDocumentNumber:'7',testNumericCode:'12345678',matrixReviewConfirmed:true,taxReviewConfirmed:true,taxReformReviewConfirmed:true},client:{...source.recipient,legalName:source.recipient.name,fiscal:'Contribuinte ICMS',street:source.recipient.address.street,number:source.recipient.address.number,district:source.recipient.address.district,cityName:source.recipient.address.city,cityCode:source.recipient.address.cityCode,state:source.recipient.address.uf,cep:source.recipient.address.cep},draft:{id:'nota-sintetica',operationNature:source.operationNature,series:'1',total:10,paymentMethod:'PIX estático',fiscalForm:source.fiscalForm,issuer:{...source.issuer,...source.issuer.address},items:source.items.map(item=>({sku:item.code,name:item.description,unit:item.commercialUnit,quantity:item.quantity,unitPrice:item.unitValue,ncm:item.ncm,cfopInternal:item.cfop,fiscalOriginCode:item.origin,icmsCode:item.icmsCode,pisCst:item.pisCst,cofinsCst:item.cofinsCst}))}});
 const mappedBuilt=buildUnsignedNfeSpXml(mapped,options);assert.equal(mappedBuilt.valid,true,JSON.stringify(mappedBuilt.errors));assert.match(mappedBuilt.xml,/<xNome>Cliente Sintetico<\/xNome>/);
 const signed=await createEphemeralLabSignedNfeXml(mappedBuilt.xml);assert.ok(signed.signedXml);const checked=await validateNfeXmlAgainstXsd(signed.signedXml,{allowSignature:true});assert.equal(checked.valid,true,JSON.stringify(checked));assert.deepEqual(source,before);
 const {buildProcessedNfeArtifact}=await import('../../app/vendas/lib/server/nfe-processed-artifact.mjs');const {buildNfeDanfe}=await import('../../app/vendas/lib/server/nfe-danfe.mjs');
 const protocolXml=`<protNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><infProt><tpAmb>1</tpAmb><verAplic>TESTE</verAplic><chNFe>${mappedBuilt.accessKey}</chNFe><dhRecbto>2026-11-06T12:00:01-03:00</dhRecbto><nProt>135260000000001</nProt><digVal>SINTETICO</digVal><cStat>100</cStat><xMotivo>Autorização sintética sem transmissão</xMotivo></infProt></protNFe>`;
 const processed=buildProcessedNfeArtifact({signedXml:signed.signedXml,protocolXml,expectedEnvironment:'producao'});assert.equal(processed.valid,true,JSON.stringify(processed.errors));const danfe=buildNfeDanfe({processedXml:processed.processedXml,expectedEnvironment:'producao'});assert.equal(danfe.valid,true,JSON.stringify(danfe.errors));
 const missing=buildUnsignedNfeSpXml({...source,recipient:{...source.recipient,name:''}},options);assert.equal(missing.valid,false);assert.ok(missing.errors.some(e=>e.code==='NFE-E04'));
 const homolog=buildUnsignedNfeSpXml(normalizeNfeSpXmlInput(source));assert.equal(homolog.valid,true);assert.match(homolog.xml,/SEM VALOR FISCAL/);
});

test('NF-e nacional preserva o perfil declarado e aponta o motivo fiscal antes de transmitir', async () => {
  const { fiscalRecipientCorrectionField, fiscalValidationTarget } = await import('../../app/vendas/lib/fiscal-validation.mjs');
  const source = input(newFiscalNoteFields());
  source.recipient.stateRegistrationIndicator = '9';
  source.recipient.stateRegistration = '';
  const rejeicao696 = buildUnsignedNfeSpXml(source).errors.find((erro) => erro.code === 'NFE-E16a-40');
  assert.ok(rejeicao696);
  assert.equal(fiscalRecipientCorrectionField(rejeicao696), 'consumerFinal');
  assert.equal(fiscalValidationTarget(rejeicao696), 'customerId');
  source.consumerFinal = true;
  assert.match(buildUnsignedNfeSpXml(source).xml, /<indFinal>1<\/indFinal>.*<indIEDest>9<\/indIEDest>/);

  source.recipient.stateRegistrationIndicator = '2';
  assert.ok(buildUnsignedNfeSpXml(source).errors.some((erro) => erro.code === 'NFE-E16a-30' && erro.message.includes('SP')));
  Object.assign(source.recipient.address, { uf: 'CE', city: 'Fortaleza', cityCode: '2304400', cep: '60000000' });
  source.items[0].cfop = '6102';
  assert.ok(buildUnsignedNfeSpXml(source).errors.some((erro) => erro.code === 'NFE-E16a-30' && erro.message.includes('CE')));
  for (const codigo of ['103', '300', '400']) {
    source.items[0].icmsCode = codigo;
    const xml = buildUnsignedNfeSpXml(source);
    assert.equal(xml.valid, true, JSON.stringify(xml.errors));
    assert.match(xml.xml, /<indIEDest>2<\/indIEDest>/);
    assert.doesNotMatch(xml.xml.match(/<dest>.*?<\/dest>/)?.[0] || '', /<IE>/);
    assert.equal((await validateNfeXmlAgainstXsd(xml.xml)).valid, true);
  }
  Object.assign(source.recipient.address, { uf: 'PR', city: 'Curitiba', cityCode: '4106902', cep: '80010000' });
  source.items[0].icmsCode = '102';
  assert.equal(buildUnsignedNfeSpXml(source).valid, true);
});

test('805 cobre as UFs da NT vigente e respeita os marcos de operações internas, ES e RJ', async () => {
  const { validarIsentoNoXmlNfe, situacaoIeDestinatario } = await import('../../app/vendas/lib/nfe-recipient-ie.mjs');
  const contexto = { indicador: '2', destino: '2', dataEmissao: '2026-12-17', ambiente: 'producao', itens: [{icmsCode:'102'}], simplesNacional: true };
  for (const uf of 'AL AM BA CE DF ES GO MG MS MT PB PE RJ RN RS SE SP'.split(' ')) {
    assert.equal(validarIsentoNoXmlNfe({...contexto,uf})?.code, 'NFE-E16a-30', uf);
    assert.equal(validarIsentoNoXmlNfe({...contexto,uf,destino:'1'})?.code, 'NFE-E16a-30', uf);
  }
  for (const uf of 'AC AP MA PA PR PI RO RR SC TO'.split(' ')) assert.equal(validarIsentoNoXmlNfe({...contexto,uf}), null, uf);
  assert.equal(validarIsentoNoXmlNfe({...contexto,uf:'CE',destino:'1',dataEmissao:'2025-10-12'}), null);
  assert.equal(validarIsentoNoXmlNfe({...contexto,uf:'CE',destino:'1',dataEmissao:'2025-10-13'})?.code,'NFE-E16a-30');
  assert.equal(validarIsentoNoXmlNfe({...contexto,uf:'RJ',dataEmissao:'2025-11-02'}), null);
  assert.equal(validarIsentoNoXmlNfe({...contexto,uf:'RJ',dataEmissao:'2025-11-03'})?.code,'NFE-E16a-30');
  assert.equal(situacaoIeDestinatario('Não contribuinte','Isento'),'9');
  assert.equal(situacaoIeDestinatario('Contribuinte isento',''),'2');
});
