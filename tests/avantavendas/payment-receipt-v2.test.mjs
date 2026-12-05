import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

function contextoDeCanvas() {
  const textos = [];
  const cores = [];
  const posicoes = [];
  const ctx = {
    arc() {}, arcTo() {}, beginPath() {}, closePath() {}, drawImage() {}, fill() { cores.push(this.fillStyle); }, fillRect() {}, lineTo() {}, moveTo() {}, quadraticCurveTo() {}, restore() {}, save() {}, stroke() {}, strokeRect() {}, translate() {},
    fillText(texto, x, y) { textos.push(String(texto)); posicoes.push({ texto: String(texto), x, y, cor: this.fillStyle }); },
    measureText(texto) { return { width: String(texto).length * 13 }; },
  };
  return { ctx, textos, cores, posicoes };
}

test('PaymentReceiptV2 compõe o comprovante com os valores formatados sem cálculo próprio', async () => {
  const codigo = await readFile(
    new URL('../../app/avantavendas/sistema/payment-receipt-v2.js', import.meta.url),
    'utf8',
  );
  const { ctx, textos, cores, posicoes } = contextoDeCanvas();
  const canvas = { width: 0, height: 0, getContext: () => ctx };
  class ImagemFalsa {
    set src(valor) { this.url = valor; queueMicrotask(() => this.onload?.()); }
  }
  const janela = { __VENDAS_MOBILE_VERSION__: '1.7.0.28.07-av29' };
  vm.runInNewContext(codigo, {
    Image: ImagemFalsa,
    Object,
    Promise,
    encodeURIComponent,
    queueMicrotask,
    window: janela,
    document: { createElement: (nome) => { assert.equal(nome, 'canvas'); return canvas; } },
  });

  const resultado = await janela.PaymentReceiptV2.criarCanvas({
    empresa: 'Tridium Cosméticos',
    cliente: 'Isa (mitsutani)',
    data: '06/08/2026',
    saldoAnterior: 'R$ 1.283,50',
    valorPago: 'R$ 100,00',
    saldoAtual: 'R$ 1.183,50',
    formaPagamento: 'Pix',
  });

  assert.equal(resultado, canvas);
  assert.equal(canvas.width, 1080);
  assert.equal(canvas.height, 1242, 'a altura deve terminar logo após a margem fixa do rodapé');
  assert.ok(!textos.includes('Desconto concedido'));
  assert.ok(!cores.includes('#DCEFFF'));
  for (const valor of ['TRIDIUM COSMÉTICOS', 'Cliente: Isa', '06/08/2026', 'Saldo anterior', 'R$ 1.283,50', 'R$ 100,00', 'Forma de pagamento', 'Pix', 'R$ 1.183,50', 'Comprovante de pagamento • Isa']) {
    assert.ok(textos.some((texto) => texto.includes(valor)), `deveria manter ${valor}`);
  }
  assert.ok(textos.every((texto) => !texto.includes('(mitsutani)')), 'observações posteriores ao primeiro nome não devem aparecer no comprovante');
  for (const textoRemovido of ['Seu pagamento foi confirmado no sistema.', 'Pagamento confirmado', 'Valor que permanece em aberto']) assert.ok(!textos.includes(textoRemovido), `não deveria exibir ${textoRemovido}`);
  assert.match(codigo, /retangulo\(ctx, 236, 326, 608, 82, 26/);
  assert.match(codigo, /'Pagamento registrado com sucesso!', 570, 367/);
  assert.match(codigo, /card\(ctx, yPagamento, alturaCardPagamento, '', 'PAGAMENTO REGISTRADO'\)/);
  assert.match(codigo, /card\(ctx, ySaldo, alturaCardSaldo, '', 'SITUAÇÃO APÓS O LANÇAMENTO'\)/);
  assert.match(codigo, /const alturaSaldoAnterior = 112/);
  assert.match(codigo, /function iconeFormaPagamento\(formaPagamento\)/);
  assert.match(codigo, /Símbolo Pix em três áreas preenchidas/);
  assert.match(codigo, /ctx\.fillStyle = cor;/);
  assert.match(codigo, /forma\.includes\('boleto'\).*return 'boleto'/s);
  assert.match(codigo, /forma\.includes\('cartao'\).*return 'cartao'/s);
  assert.doesNotMatch(codigo, /RESUMO FINANCEIRO/);
  assert.doesNotMatch(codigo, /DETALHES DO PAGAMENTO/);
  assert.match(codigo, /const altura = yRodape \+ MARGEM_INFERIOR_RODAPE/);
  assert.doesNotMatch(codigo, /const ALTURA = 1680/);
  assert.match(codigo, /function desenharFundoAncoradoNoRodape/);
  assert.match(codigo, /alturaFonte - alturaVisivel/);
  assert.match(codigo, /const COR_BORDA_CARD = '#BFDED1'/);
  assert.match(codigo, /'#FFFFFF', COR_BORDA_CARD/);
  assert.match(codigo, /cabecalho: '#078F63'/);
  assert.match(codigo, /valor: '#24C978'/);
  assert.match(codigo, /saldo: '#0B7A58'/);
  assert.match(codigo, /PALETA_PAGAMENTO\.valor/);
  assert.match(codigo, /PALETA_PAGAMENTO\.saldo/);
  assert.match(codigo, /function desenharRodapeEmPilula/);
  assert.doesNotMatch(codigo, /icone\(ctx, 'detalhes',/);
  assert.doesNotMatch(codigo, /card\(ctx, yResumo, 205, 'carteira'/);
  assert.ok(!codigo.includes('atesta o registro do pagamento'));
  assert.match(codigo, /assets\/receipts\/avantalab-payment-receipt-bg\.webp/);
  assert.doesNotMatch(codigo, /https?:\/\//);

  textos.length = 0;
  await janela.PaymentReceiptV2.criarCanvas({
    valorPago: 'R$ 90,00',
    desconto: 'R$ 10,00',
    formaPagamento: 'Pix',
  });
  assert.equal(canvas.height, 1300, 'o desconto amplia somente o bloco de pagamento registrado');
  for (const valor of ['PAGAMENTO REGISTRADO', 'Valor pago', 'R$ 90,00', 'Desconto concedido', 'R$ 10,00']) {
    assert.ok(textos.some((texto) => texto.includes(valor)), `deveria exibir ${valor} no pagamento registrado`);
  }
  assert.equal(cores.filter(cor => cor === '#DCEFFF').length, 1, 'pagamento com desconto recebe uma pílula azul-clara');
  const rotuloDesconto = posicoes.find(({ texto }) => texto === 'Desconto concedido');
  const valorDesconto = posicoes.find(({ texto }) => texto === 'R$ 10,00');
  assert.equal(rotuloDesconto.cor, '#0A2F6B');
  assert.equal(valorDesconto.cor, rotuloDesconto.cor);
  assert.equal(valorDesconto.y, rotuloDesconto.y);
  assert.ok(valorDesconto.x > rotuloDesconto.x);
});

test('o PWA carrega e coloca em cache o renderizador e o fundo fixo', async () => {
  const [bootstrap, serviceWorker] = await Promise.all([
    readFile(new URL('../../app/avantavendas/AvantaVendasBootstrap.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../../app/avantavendas/sw.js/route.ts', import.meta.url), 'utf8'),
  ]);
  assert.match(bootstrap, /payment-receipt-v2\.js/);
  assert.match(serviceWorker, /payment-receipt-v2\.js\?v=/);
  assert.match(serviceWorker, /assets\/receipts\/avantalab-payment-receipt-bg\.webp\?v=/);
  assert.match(serviceWorker, /assets\/receipts\/avantalab-receipt-bg\.webp\?v=/);
});
