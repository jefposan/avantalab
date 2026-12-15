import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, PDFRawStream, PrintScaling, decodePDFRawStream } from 'pdf-lib';
import { buildOrderShippingLabel } from '../../app/vendas/lib/order-shipping-label.ts';

const sender = { name: 'Comércio Exemplo Ltda.', document: '12.345.678/0001-95', street: 'Rua do Remetente', number: '110', district: 'Centro', city: 'São Paulo/SP', cep: '01001000' };
const recipient = { name: 'Clínica Exemplo', document: '123.456.789-00', street: 'Rua do Pedido', number: '235', complement: 'Bloco B, sala 12', district: 'Jardim América', city: 'Campinas/SP', cep: '13015-000' };

function pdfLines(pdf) {
  return pdf.context.enumerateIndirectObjects().flatMap(([, obj]) => {
    if (!(obj instanceof PDFRawStream)) return [];
    const stream = Buffer.from(decodePDFRawStream(obj).decode()).toString('latin1');
    return Array.from(stream.matchAll(/<([0-9a-f]+)>\s*Tj/gi), match => Buffer.from(match[1], 'hex').toString('latin1'));
  });
}

const pdfText = (pdf) => pdfLines(pdf).join(' ');

test('etiqueta 100 × 150 mm preserva o endereço do pedido e pede impressão em escala real', async () => {
  const pdf = await PDFDocument.load(await buildOrderShippingLabel('2026/123', sender, recipient, { ...recipient, street: 'Rua do Cadastro' }));
  assert.equal(pdf.getPageCount(), 1);
  assert.ok(Math.abs(pdf.getPage(0).getWidth() * 25.4 / 72 - 100) < 0.001);
  assert.ok(Math.abs(pdf.getPage(0).getHeight() * 25.4 / 72 - 150) < 0.001);
  assert.equal(pdf.catalog.getOrCreateViewerPreferences().getPrintScaling(), PrintScaling.None);
  const content = pdfText(pdf);
  assert.match(content, /Pedido 2026\/123.*DESTINATÁRIO.*Clínica Exemplo.*Rua do Pedido, 235.*CEP: 13015-000.*REMETENTE.*Comércio Exemplo Ltda\..*CEP: 01001-000/);
  assert.doesNotMatch(content, /Rua do Cadastro|123\.456\.789-00/);
});

test('pedido antigo com endereço incompleto usa o endereço inteiro do cadastro vinculado', async () => {
  const pdf = await PDFDocument.load(await buildOrderShippingLabel('2026/123', sender, { ...recipient, cep: '', street: 'Rua Antiga' }, recipient));
  assert.match(pdfText(pdf), /Rua do Pedido/);
  assert.doesNotMatch(pdfText(pdf), /Rua Antiga/);
});

test('explica qual cadastro corrigir e mantém endereço longo em uma página legível', async () => {
  await assert.rejects(buildOrderShippingLabel('2026/123', sender, { ...recipient, cep: '13015' }), /cadastro do cliente/);
  await assert.rejects(buildOrderShippingLabel('2026/123', { ...sender, street: '' }, recipient), /endereço da empresa/);
  const street = 'Avenida Professora Maria da Conceição de Oliveira e Alvarenga';
  const pdf = await PDFDocument.load(await buildOrderShippingLabel('2026/123', sender, { ...recipient, street, complement: 'Edifício Comercial Jardim das Palmeiras, bloco B, segundo andar, sala 124' }));
  assert.equal(pdf.getPageCount(), 1);
  assert.match(pdfText(pdf), /Oliveira e Alvarenga.*segundo andar, sala 124.*CEP: 13015-000/);
});

test('nomes extensos e a combinação bairro, município e UF ocupam uma linha cada', async () => {
  const longSender = 'Distribuidora Exemplo de Produtos Profissionais para Salões de Beleza Ltda.';
  const longRecipient = 'Clínica Integrada Exemplo de Estética e Cuidados Profissionais Ltda.';
  const pdf = await PDFDocument.load(await buildOrderShippingLabel('2026/123',
    { ...sender, name: longSender, document: '12345678000195', city: 'São Paulo / sp' },
    { ...recipient, name: longRecipient, document: '98765432000198', district: 'JARDIM AMÉRICA' }));
  assert.equal(pdf.getPageCount(), 1);
  assert.deepEqual(pdfLines(pdf).slice(2), [
    'DESTINATÁRIO', longRecipient, 'CNPJ: 98.765.432/0001-98', 'Rua do Pedido, 235 · Bloco B, sala 12',
    'jardim américa - Campinas / SP', 'CEP: 13015-000',
    'REMETENTE', longSender, 'CNPJ: 12.345.678/0001-95', 'Rua do Remetente, 110',
    'centro - São Paulo / SP', 'CEP: 01001-000',
  ]);
});
