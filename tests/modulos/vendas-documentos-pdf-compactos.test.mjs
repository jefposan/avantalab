import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFArray, PDFDocument, PDFRawStream, decodePDFRawStream} from 'pdf-lib';
import {buildQuotePdf} from '../../app/vendas/lib/quote-pdf.mjs';
import {buildServiceOrderPdf} from '../../app/vendas/lib/service-order-pdf.mjs';

const company = {name:'Perfil de teste',legalName:'Razão social exclusiva',document:'12.345.678/0001-00',city:'São Paulo/SP'};
const logo = {format:'png',bytes:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwAFgAI/ScLbtAAAAABJRU5ErkJggg==','base64')};
const items = Array.from({length:60},(_,index)=>({
  sku:`SKU-${index+1}`,name:`Descrição integral do item ${index+1}`,quantity:1,unit:'UN',unitPrice:17.50,
}));

function pages(pdf) {
  return pdf.getPages().map(page=>{
    const contents=page.node.Contents();
    const streams=contents instanceof PDFArray ? contents.asArray().map(reference=>pdf.context.lookup(reference)) : [contents];
    return streams.filter(stream=>stream instanceof PDFRawStream).flatMap(stream=>{
      const decoded=Buffer.from(decodePDFRawStream(stream).decode()).toString('latin1');
      return [...decoded.matchAll(/<([0-9a-f]+)>\s*Tj/gi)].map(match=>Buffer.from(match[1],'hex').toString('latin1'));
    });
  });
}

test('orçamento longo preserva todos os itens, condições e total, com identificação só na primeira folha',async()=>{
  const pdf=await PDFDocument.load(await buildQuotePdf({
    number:'2026/3',company,client:'Cliente de teste',validUntil:'12/12/2026',items,
    subtotal:1050,discount:25,freight:0,total:1025,notes:'Condições comerciais. '.repeat(150)+'Condição final preservada.',
  },logo));
  const content=pages(pdf);
  assert.ok(content.length>=2);
  assert.ok(content[0].includes(company.legalName));
  assert.ok(content[1].includes('DESCRIÇÃO'));
  assert.ok(content.slice(1).every(page=>!page.includes(company.legalName)&&!page.includes('ORÇAMENTO COMERCIAL')));
  content.forEach((page,index)=>assert.ok(page.includes(`${index+1}/${content.length}`)));
  const all=content.flat();
  assert.deepEqual(all.filter(line=>/^SKU-\d+$/.test(line)),items.map(item=>item.sku));
  assert.ok(all.indexOf('TOTAL DO ORÇAMENTO')>all.indexOf('SKU-60'));
  assert.ok(all.includes('R$ 1.025,00'));
  assert.match(all.join(' '),/Condição final preservada/);
});

test('ordem de serviço preserva itens, total confirmado, materiais, anexos e aceite ao paginar',async()=>{
  const pdf=await PDFDocument.load(await buildServiceOrderPdf({
    number:'2026/8',company,status:'Concluído',client:'Cliente de teste',scheduled:'03/12/2026 às 09:00',
    technician:'Responsável de teste',location:'São Paulo/SP',services:items,total:1030,
    actualDuration:'90 min',completionNotes:'Relato de execução concluída',
    materials:[{name:'Material preservado',quantity:1,unit:'UN'}],
    attachments:[{name:'registro-de-serviço.pdf'}],checklist:[{label:'Conferência feita',complete:true}],
    acceptanceStatus:'Aceito',acceptedBy:'Responsável pelo aceite',acceptanceNotes:'Observação do aceite',
  }));
  const content=pages(pdf);
  assert.ok(content[0].includes(company.name));
  assert.ok(!content[0].includes(company.legalName));
  assert.ok(content.slice(1).every(page=>!page.includes(company.name)&&!page.includes('ORDEM DE SERVIÇO')));
  const all=content.flat();
  assert.deepEqual(all.filter(line=>/^SKU-\d+$/.test(line)),items.map(item=>item.sku));
  assert.ok(all.indexOf('TOTAL DOS SERVIÇOS')>all.indexOf('SKU-60'));
  assert.ok(all.includes('R$ 1.030,00'));
  const text=all.join(' ');
  for (const field of ['Material preservado','registro-de-serviço.pdf','Conferência feita','Responsável pelo aceite','Observação do aceite']) assert.ok(text.includes(field),field);
});
