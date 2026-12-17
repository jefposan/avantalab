import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import sharp from 'sharp';
import {buildPresentedNfeDanfe,loadDanfeLogo} from '../../app/vendas/lib/server/nfe-danfe-presentation.mjs';
import {createDanfePresentationRenderer} from '../../app/vendas/lib/server/fiscal-danfe-presentation-service.mjs';
import {createFiscalArtifactDownloadService} from '../../app/vendas/lib/server/fiscal-artifact-download-service.mjs';
import {normalizeCompanyFiscalDefaults} from '../../app/vendas/lib/fiscal-tax-options.mjs';import {validateCompanyFiscalDefaults} from '../../app/vendas/lib/fiscal-defaults-validation.mjs';
async function synthetic(freightMode, issuerOverrides){
 const {buildUnsignedNfeSpXml}=await import('../../app/vendas/lib/nfe-sp-xml.mjs');const {createEphemeralLabSignedNfeXml}=await import('../../app/vendas/lib/server/nfe-signature-lab.mjs');const {buildProcessedNfeArtifact}=await import('../../app/vendas/lib/server/nfe-processed-artifact.mjs');
 const source={documentStage:'signature',issuedAt:'2026-11-06T12:00:00-03:00',operationNature:'Venda de mercadoria adquirida ou recebida de terceiros',series:'1',number:'7',numericCode:'12345678',consumerFinal:true,presence:'Não presencial',issuer:{document:'12345678000195',legalName:'EMPRESA SINTETICA DE COMERCIO VAREJISTA LTDA',stateRegistration:'110042490114',taxRegime:'Simples Nacional',address:{street:'Rua do Comercio',number:'100',district:'Centro',cityCode:'3550308',city:'São Paulo',uf:'SP',cep:'01001000',phone:'1133334444'}},recipient:{document:'11144477735',name:'Cliente Sintetico',stateRegistrationIndicator:'9',address:{street:'Rua da Penha',number:'388',district:'Centro',cityCode:'3552205',city:'Sorocaba',uf:'SP',cep:'18010160'}},items:Array.from({length:12},(_,i)=>({code:`ITEM${i}`,description:`Produto Sintetico ${i}`,gtin:'SEM GTIN',ncm:'33049990',cfop:'5102',commercialUnit:'UN',quantity:1,unitValue:10,totalValue:10,origin:'0',icmsCode:'102',pisCst:'49',cofinsCst:'49'})),totals:{products:120,freight:0,insurance:0,discount:0,other:0,invoice:120},payment:{method:'Dinheiro',amount:120},matrixReviewConfirmed:true,fiscalReviewConfirmed:true,taxReformReviewConfirmed:true};
 if (freightMode !== undefined) source.fiscalForm = { freightMode };
 if (issuerOverrides) {
  source.issuer = { ...source.issuer, ...issuerOverrides, address: { ...source.issuer.address, ...issuerOverrides.address } };
 }
 const built=buildUnsignedNfeSpXml(source);assert.equal(built.valid,true,JSON.stringify(built.errors));const signed=await createEphemeralLabSignedNfeXml(built.xml);const processed=buildProcessedNfeArtifact({signedXml:signed.signedXml,protocolXml:`<protNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><infProt><tpAmb>2</tpAmb><verAplic>TESTE</verAplic><chNFe>${built.accessKey}</chNFe><dhRecbto>2026-11-06T12:00:01-03:00</dhRecbto><nProt>135260000000001</nProt><digVal>SINTETICO</digVal><cStat>100</cStat><xMotivo>Autorizado sintético sem transmissão</xMotivo></infProt></protNFe>`});assert.equal(processed.valid,true);return {processedXml:processed.processedXml,key:built.accessKey};
}
test('layout real mantém XML, chave, protocolo e itens; logo proporcional não altera identidade e PDF é determinístico',async()=>{
 const {processedXml,key}=await synthetic();const hash=createHash('sha256').update(processedXml).digest('hex');const logo=await sharp({create:{width:200,height:80,channels:4,background:'#cc0000'}}).png().toBuffer();const result=await buildPresentedNfeDanfe({processedXml,expectedAccessKey:key,expectedEnvironment:'homologacao',logoBytes:logo});assert.equal(result.valid,true);assert.ok(result.pageCount>1);assert.equal(result.protocolNumber,'135260000000001');assert.equal(createHash('sha256').update(processedXml).digest('hex'),hash);assert.deepEqual(result.pdf,(await buildPresentedNfeDanfe({processedXml,logoBytes:logo})).pdf);
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');const doc=await getDocument({data:result.pdf.slice(),useSystemFonts:true,isEvalSupported:false}).promise;let all='';try{for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i);const content=await p.getTextContent();all+=content.items.map(x=>x.str).join(' ');const images=(await p.getOperatorList()).fnArray;assert.ok(images.length);for(const item of content.items.filter(x=>x.str)){assert.ok(item.transform[4]>=14&&item.transform[4]+item.width<=582,`${item.str}: fora da margem`);}}assert.match(all,/135260000000001/);assert.match(all,/1133334444/);for(let i=0;i<12;i++)assert.ok(all.includes(`ITEM${i}`));assert.ok(!all.includes('...'));}finally{await doc.destroy();}
 assert.equal((await buildPresentedNfeDanfe({processedXml,expectedAccessKey:'1'.repeat(44)})).valid,false);assert.equal((await buildPresentedNfeDanfe({processedXml,expectedEnvironment:'producao'})).valid,false);
});
test('Frete por conta imprime código e descrição das seis modalidades do XML', async () => {
 const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
 for (const [code, label] of [
  ['0', 'Remetente (CIF)'],
  ['1', 'Destinatario (FOB)'],
  ['2', 'Terceiros'],
  ['3', 'Remetente (transporte proprio)'],
  ['4', 'Destinatario (transporte proprio)'],
  ['9', 'Sem transporte'],
 ]) {
  const { processedXml, key } = await synthetic(code);
  assert.ok(processedXml.includes(`<modFrete>${code}</modFrete>`));
  const result = await buildPresentedNfeDanfe({ processedXml, expectedAccessKey: key, expectedEnvironment: 'homologacao' });
  assert.equal(result.valid, true);
  const doc = await getDocument({ data: result.pdf.slice(), useSystemFonts: true, isEvalSupported: false }).promise;
  try {
   const { items } = await (await doc.getPage(1)).getTextContent();
   const field = items.find(item => item.str === 'FRETE POR CONTA');
   const value = items.find(item => item.str === `${code} - ${label}`);
   assert.ok(field && value, `Frete por conta: ${code} - ${label}`);
   assert.equal(value.transform[4], field.transform[4], 'valor começa na coluna de frete');
   assert.ok(value.transform[5] < field.transform[5], 'valor aparece abaixo do título');
   assert.ok(value.transform[4] + value.width < 140 * 72 / 25.4, 'descrição cabe antes da coluna da placa');
  } finally {
   await doc.destroy();
  }
 }
});
test('cabeçalho alinha o nome pela base do logo e compacta os dados do emitente', async () => {
 const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
 const { processedXml, key } = await synthetic('0', {
  tradeName: 'VERTICE PROFISSIONAL',
  legalName: 'VERTICE COSMETICOS LTDA',
 });
 const mm = 72 / 25.4;
 for (const dimensions of [[460, 340], [320, 60], [60, 320], null]) {
  const logoBytes = dimensions
   ? await sharp({ create: { width: dimensions[0], height: dimensions[1], channels: 3, background: '#07565b' } }).png().toBuffer()
   : null;
  const result = await buildPresentedNfeDanfe({ processedXml, expectedAccessKey: key, logoBytes });
  const doc = await getDocument({ data: result.pdf.slice(), useSystemFonts: true, isEvalSupported: false }).promise;
  try {
   for (const pageNumber of [1, 2]) {
    const page = await doc.getPage(pageNumber);
    const { items } = await page.getTextContent();
    const baseline = (str) => {
     const item = items.find(item => item.str?.startsWith(str));
     assert.ok(item, str);
     return (page.view[3] - item.transform[5]) / mm + (pageNumber === 1 ? 0 : 17);
    };
    const name = baseline('VERTICE PROFISSIONAL');
    const legal = baseline('VERTICE COSMETICOS LTDA');
    const address = baseline('Rua do Comercio');
    const city = baseline('Sao Paulo/SP');
    const registration = baseline('CNPJ 12.345.678');
    const height = dimensions ? Math.min(17, 23 * dimensions[1] / dimensions[0]) : 0;
    const expectedLegal = dimensions ? 46 - (17 - height) / 2 : 43;
    assert.ok(Math.abs(legal - expectedLegal) < 0.01, 'base do nome corresponde ao logo em todas as páginas');
    assert.ok(name < legal, 'nome fantasia aparece acima da razão social');
    assert.ok(address >= 51.99 && address - legal >= 5.99, 'endereço mantém folga abaixo do logo e do nome');
    assert.ok(Math.abs(city - address - 4.5) < 0.01);
    assert.ok(Math.abs(registration - city - 4.5) < 0.01);
   }
  } finally {
   await doc.destroy();
  }
 }
});

test('endereço longo mantém cidade, CEP, CNPJ e IE dentro do quadro do emitente', async () => {
 const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
 const { processedXml } = await synthetic('1', {
  tradeName: 'DISTRIBUIDORA DE COSMETICOS E PRODUTOS PROFISSIONAIS',
  legalName: 'DISTRIBUIDORA VERTICE DE COSMETICOS PROFISSIONAIS LTDA',
  address: {
   street: 'Avenida de Ligacao do Parque Comercial dos Trabalhadores',
   number: '100',
   complement: 'BLOCO LOGISTICO CENTRAL COM SALA DE EXPEDICAO',
   district: 'PARQUE INDUSTRIAL E COMERCIAL DOS TRABALHADORES',
  },
 });
 const logoBytes = await sharp({ create: { width: 400, height: 85, channels: 3, background: '#07565b' } }).png().toBuffer();
 const result = await buildPresentedNfeDanfe({ processedXml, logoBytes });
 const doc = await getDocument({ data: result.pdf.slice(), useSystemFonts: true, isEvalSupported: false }).promise;
 try {
  const page = await doc.getPage(1);
  const { items } = await page.getTextContent();
  const mm = 72 / 25.4;
  const issuer = items.filter(item => item.str
   && Math.abs(item.transform[4] - 8 * mm) < 0.1
   && item.transform[5] > page.view[3] - 65 * mm);
  assert.ok(issuer.length > 3, 'logradouro requer mais de uma linha');
  assert.match(issuer.map(item => item.str).join(' '), /BLOCO LOGISTICO.+SAO PAULO\/SP - CEP 01001-000.+CNPJ 12.345.678\/0001-95 - IE 110042490114/i);
  for (const [index, item] of issuer.entries()) {
   if (index) assert.ok(issuer[index - 1].transform[5] - item.transform[5] > item.height, 'linhas distintas sem sobreposição');
   assert.ok(item.transform[4] + item.width < 85 * mm, 'dados dentro da largura do quadro');
  }
 } finally {
  await doc.destroy();
 }
});

test('logo aceita somente bytes de imagem e origens conhecidas; sem URL arbitrária nem redirecionamento',async()=>{
 let fetched=0;const fetcher=async()=>{fetched++;throw Error('não esperado');};await assert.rejects(()=>loadDanfeLogo('http://127.0.0.1/private',{fetcher}));await assert.rejects(()=>loadDanfeLogo('https://evil.example/logo.png',{fetcher}));await assert.rejects(()=>loadDanfeLogo('https://avantalab.com.br/api/private',{fetcher}));assert.equal(fetched,0);assert.equal(await loadDanfeLogo('__blank__'),null);
 assert.equal(validateCompanyFiscalDefaults(normalizeCompanyFiscalDefaults({danfe_logo:'javascript:alert(1)'})).length>0,true);assert.equal(validateCompanyFiscalDefaults(normalizeCompanyFiscalDefaults({danfe_logo:'__blank__'})),'');
});
test('nova apresentação grava somente versão por hash e não substitui artefato original; cruza empresa bloqueado',async()=>{
 const {processedXml,key}=await synthetic();const original={companyId:'a',emissionId:'e',accessKey:key,storageReference:'original',storageVersion:'old',checksum:'old'};const before=structuredClone(original);let written;const xml={companyId:'a',emissionId:'e',accessKey:key,environment:'homologacao',artifactType:'processed_xml',storageReference:'xml',storageVersion:'xml-version',checksum:'xml-hash'};
 const renderer=createDanfePresentationRenderer({repository:{findProcessedXmlForPresentation:async()=>xml},storageProvider:{environment:'production',readByReference:async input=>{assert.equal(input.storageReference,'xml');return{content:new TextEncoder().encode(processedXml)};},putImmutable:async input=>{written=input;return{storageReference:'version',versionId:input.checksum};}},appearanceReader:async company=>{assert.equal(company,'a');return{logo:'',systemLogo:''};}});
 const result=await renderer({artifact:original,companyId:'a'});assert.match(written.storageKey,/\/versions\/[a-f0-9]{64}-danfe.pdf$/);assert.equal(result.storageReference,'version');assert.deepEqual(original,before);await assert.rejects(()=>renderer({artifact:original,companyId:'b'}));xml.environment='producao';await assert.rejects(()=>renderer({artifact:original,companyId:'a'}));
});
test('permissão negada não gera apresentação nem acesso a XML',async()=>{
 let generated=0;const service=createFiscalArtifactDownloadService({auditWriter:{configured:true,appendArtifactAccessEvent:async()=>{}},presentationRenderer:async()=>{generated++;throw Error('não deve gerar');}});const result=await service.authorize({artifactId:'a',artifactType:'danfe_pdf',boundary:{authenticated:false},effectivePermissions:{}});assert.equal(result.ok,false);assert.equal(generated,0);
});
test('recuperação conserva o PDF original mesmo depois de mudar a versão do layout',async()=>{
 const {createFiscalArtifactRecoveryHandlers}=await import('../../app/vendas/lib/server/fiscal-artifact-recovery.mjs');const accessKey='35261112345678000195550010000000071123456780';let reads=0;
 const emission={id:'e',companyId:'a',state:'danfe_ready',accessKey,danfeStorageReference:'original-ref',danfeChecksum:'original-hash'};
 const repository={configured:true,runInTransaction:async callback=>callback({getEmission:async()=>emission,findArtifact:async(company,id,type)=>type==='processed_xml'?{checksum:'xml'}:{storageReference:'original-ref',checksum:'original-hash'}})};
 const handlers=createFiscalArtifactRecoveryHandlers({repository,storageProvider:{configured:true,readVerified:async input=>{reads++;assert.equal(input.contentType,'application/pdf');assert.equal(input.expectedChecksum,'original-hash');return{};},putImmutable:async()=>{throw Error('Nunca sobrescrever');}}});
 const result=await handlers.danfe_generation({companyId:'a',emissionId:'e',id:'j'});assert.equal(result.ok,true);assert.equal(result.reused,true);assert.equal(reads,1);assert.equal(emission.danfeChecksum,'original-hash');
});
test('link gerado após demora no DANFE conserva TTL de 60s; links expirados ou excessivos seguem bloqueados',async()=>{
 const boundary={source:'authenticated',authenticated:true,userId:'actor',companyId:'a',userActive:true,membershipActive:true,companyActive:true,moduleActive:true};
 for(const [remaining,expected]of [[60000,true],[-1000,false],[120000,false]]){
  let now=Date.parse('2026-11-18T13:00:00Z');const artifact={id:'d',companyId:'a',emissionId:'e',accessKey:'1'.repeat(44),artifactType:'danfe_pdf',contentType:'application/pdf',storageReference:'original',storageVersion:'v',checksum:'h'};
  const service=createFiscalArtifactDownloadService({clock:()=>new Date(now).toISOString(),repository:{configured:true,findArtifactForDownload:async()=>artifact},auditWriter:{configured:true,appendArtifactAccessEvent:async()=>{}},storageProvider:{configured:true,environment:'production',productionReady:true,createReadGrant:async()=>({url:'https://storage.example/private.pdf',expiresAt:new Date(now+remaining).toISOString()})},presentationRenderer:async({artifact})=>{now+=2500;return{...artifact,storageReference:'new-presentation'};},maxTtlSeconds:60});
  const result=await service.authorize({boundary,effectivePermissions:{'fiscal.documents.danfe.download':true},artifactId:'d',artifactType:'danfe_pdf',ttlSeconds:60});assert.equal(result.ok,expected,`prazo restante ${remaining}: ${result.reason}`);
 }
});
