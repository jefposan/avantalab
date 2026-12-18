import assert from 'node:assert/strict';
import { buildUnsignedNfeSpXml } from '../../../app/vendas/lib/nfe-sp-xml.mjs';
import { buildProcessedNfeArtifact } from '../../../app/vendas/lib/server/nfe-processed-artifact.mjs';
import { createEphemeralLabSignedNfeXml } from '../../../app/vendas/lib/server/nfe-signature-lab.mjs';

const address = { street: 'Rua Exemplo', number: '100', district: 'Centro', cityCode: '3550308', city: 'São Paulo', uf: 'SP', cep: '01001000' };
export const protocolNumber = '135269000000001';
export const withoutValues = { format: '100x100', showTotal: false, showItems: false, showItemValues: false };
export const withValues = { format: '100x150', showTotal: true, showItems: true, showItemValues: true };

export async function danfeLabelFixture({ kind = 'venda', alpha = false, corporate = false, exempt = false, longNames = false, environment = 'homologacao', count = 2 } = {}) {
  const entry = kind === 'devolucao';
  const gift = kind === 'brinde';
  const product = { gtin: 'SEM GTIN', ncm: '33049990', cfop: entry ? '1202' : gift ? '5910' : exempt ? '6102' : '5102',
    commercialUnit: 'UN', quantity: 2, unitValue: 39.45, totalValue: 78.90, origin: '0', icmsCode: '102', pisCst: '49', cofinsCst: '49' };
  const invoice = Math.round(count * product.totalValue * 100) / 100;
  const source = {
    documentStage: 'signature', issuedAt: '2026-12-17T12:00:00-03:00',
    operationNature: entry ? 'Devolução' : gift ? 'Remessa de brinde' : 'Venda de mercadoria',
    series: '1', number: '7', numericCode: '12345678', consumerFinal: !corporate, presence: 'Não presencial',
    fiscalForm: { direction: entry ? '0' : '1', purpose: entry ? '4' : '1' },
    issuer: { document: alpha ? '12ABC34501DE35' : '12345678000195',
      legalName: longNames ? 'Companhia Sintética de Comércio Atacadista de Cosméticos Ltda' : 'Comércio Exemplo Ltda',
      stateRegistration: '110042490114', taxRegime: 'Simples Nacional', address },
    recipient: { document: corporate ? '41883671000108' : '11144477735',
      name: longNames ? 'Destinatário Sintético de Comércio de Produtos Variados Ltda' : 'Destinatário Exemplo',
      stateRegistrationIndicator: exempt ? '2' : corporate ? '1' : '9', stateRegistration: corporate && !exempt ? '110042490115' : '',
      address: exempt ? { ...address, cityCode: '4205407', city: 'Florianópolis', uf: 'SC', cep: '88010000' } : address },
    items: Array.from({ length: count }, (_, i) => ({ ...product, code: 'ITEM' + i, description: 'Produto Exemplo ' + (i + 1) })),
    totals: { products: invoice, invoice }, payment: { method: entry || gift ? 'Sem pagamento' : 'Dinheiro', amount: invoice },
    matrixReviewConfirmed: true, fiscalReviewConfirmed: true, taxReformReviewConfirmed: true,
  };
  const built = buildUnsignedNfeSpXml(source, { environment });
  assert.ok(built.valid, JSON.stringify(built.errors));
  const signed = await createEphemeralLabSignedNfeXml(built.xml);
  const processed = buildProcessedNfeArtifact({ signedXml: signed.signedXml, expectedEnvironment: environment,
    protocolXml: `<protNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><infProt><tpAmb>${environment === 'producao' ? 1 : 2}</tpAmb><verAplic>TESTE</verAplic><chNFe>${built.accessKey}</chNFe><dhRecbto>2026-12-17T12:00:01-03:00</dhRecbto><nProt>${protocolNumber}</nProt><digVal>SINTETICO</digVal><cStat>100</cStat><xMotivo>Autorização sintética de teste</xMotivo></infProt></protNFe>` });
  assert.ok(processed.valid, JSON.stringify(processed.errors));
  return { processedXml: processed.processedXml, expectedAccessKey: built.accessKey, expectedEnvironment: environment, expectedProtocol: protocolNumber, invoice, checksum: processed.checksum };
}
