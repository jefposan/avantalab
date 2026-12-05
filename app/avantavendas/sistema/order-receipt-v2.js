/* Comprovante de pedido V2: composição visual, sem cálculos ou acesso a dados. */
(function registrarComprovantePedidoV2() {
  'use strict';

  const LARGURA = 1080;
  const MARGEM_INFERIOR_RODAPE = 78;
  const COR_BORDA_CARD = '#C7D8E8';
  const PALETA_PEDIDO = Object.freeze({ borda: COR_BORDA_CARD, fundo: '#F4F8FC', cabecalho: '#063B72', circulo: '#0B5EAA', icone: '#3FE3E8', forte: '#0A2F6B', principal: '#1674D1', suave: '#F3F7FC', detalhe: '#126ED1', apoio: '#46B7FF', divisor: '#DCE6F0', legenda: '#D9F0FF', sucessoFundo: '#F1FBF5', sucessoBorda: '#BDEBD3', sucesso: '#16773F', sucessoIcone: '#168448' });
  const PALETA_CONSIGNADO = Object.freeze({ borda: '#DCCFEA', fundo: '#F8F5FC', cabecalho: '#48206D', circulo: '#653292', icone: '#E2C7FF', forte: '#48206D', principal: '#8550B5', suave: '#F3EDF9', detalhe: '#74409F', apoio: '#CFACF2', divisor: '#E6DBEF', legenda: '#EFE2FB', sucessoFundo: '#F4EDFB', sucessoBorda: '#DAC4EF', sucesso: '#683893', sucessoIcone: '#75449F' });
  const DESCONTO_PEDIDO = Object.freeze({ fundo: '#DDF6E8', texto: '#125B3D' });
  const FONTE = 'Inter, Arial, sans-serif';
  const FUNDO_URL = './assets/receipts/avantalab-receipt-bg.webp';
  let carregamentoFundo;

  function carregarFundo() {
    if (carregamentoFundo) return carregamentoFundo;
    carregamentoFundo = new Promise((resolve) => {
      const imagem = new Image();
      imagem.decoding = 'async';
      imagem.onload = () => resolve(imagem);
      imagem.onerror = () => resolve(null);
      imagem.src = `${FUNDO_URL}?v=${encodeURIComponent(window.__VENDAS_MOBILE_VERSION__ || '')}`;
    });
    return carregamentoFundo;
  }

  function desenharFundoAncoradoNoRodape(ctx, fundo, altura) {
    const larguraFonte = Number(fundo.naturalWidth || fundo.width) || LARGURA;
    const alturaFonte = Number(fundo.naturalHeight || fundo.height) || 1920;
    const alturaVisivel = Math.min(alturaFonte, altura);
    // Quando o comprovante é menor, o corte vem do topo. Em listas longas,
    // a arte mantém o rodapé e a área nova nasce acima dela.
    ctx.drawImage(fundo, 0, alturaFonte - alturaVisivel, larguraFonte, alturaVisivel, 0, altura - alturaVisivel, LARGURA, alturaVisivel);
  }

  function caminhoArredondado(ctx, x, y, largura, altura, raio) {
    const r = Math.min(raio, largura / 2, altura / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + largura, y, x + largura, y + altura, r); ctx.arcTo(x + largura, y + altura, x, y + altura, r);
    ctx.arcTo(x, y + altura, x, y, r); ctx.arcTo(x, y, x + largura, y, r); ctx.closePath();
  }

  function retangulo(ctx, x, y, largura, altura, raio, cor, borda = '') {
    caminhoArredondado(ctx, x, y, largura, altura, raio); ctx.fillStyle = cor; ctx.fill();
    if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function textoLimitado(ctx, texto, largura) {
    const valor = String(texto || '');
    if (ctx.measureText(valor).width <= largura) return valor;
    let reduzido = valor;
    while (reduzido.length > 1 && ctx.measureText(`${reduzido}…`).width > largura) reduzido = reduzido.slice(0, -1);
    return `${reduzido}…`;
  }

  function texto(ctx, valor, x, y, { tamanho = 28, peso = 600, cor = '#0A1F44', alinhamento = 'left', largura = 0, linhaBase = 'alphabetic' } = {}) {
    ctx.fillStyle = cor; ctx.font = `${peso} ${tamanho}px ${FONTE}`; ctx.textAlign = alinhamento; ctx.textBaseline = linhaBase;
    ctx.fillText(largura ? textoLimitado(ctx, valor, largura) : String(valor || ''), x, y); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  function linha(ctx, x1, y1, x2, y2, cor, largura = 4) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = cor; ctx.lineWidth = largura; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }

  function icone(ctx, nome, x, y, tamanho, cor) {
    const s = tamanho / 24; const p = (valor) => valor * s;
    ctx.save(); ctx.translate(x - tamanho / 2, y - tamanho / 2); ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = Math.max(2.6, p(2)); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (nome === 'documento') {
      ctx.strokeRect(p(4), p(2), p(13), p(20)); linha(ctx, p(8), p(7), p(14), p(7), cor, p(2)); linha(ctx, p(8), p(11), p(14), p(11), cor, p(2)); linha(ctx, p(8), p(15), p(12), p(15), cor, p(2));
      ctx.beginPath(); ctx.arc(p(18), p(17), p(4), 0, Math.PI * 2); ctx.stroke(); linha(ctx, p(16.2), p(17), p(17.5), p(18.3), cor, p(2)); linha(ctx, p(17.5), p(18.3), p(20.1), p(15.6), cor, p(2));
    } else if (nome === 'usuario') {
      ctx.beginPath(); ctx.arc(p(12), p(7), p(4), 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(p(12), p(20), p(7), Math.PI, 0); ctx.stroke();
    } else if (nome === 'calendario') {
      ctx.strokeRect(p(3), p(5), p(18), p(16)); linha(ctx, p(3), p(10), p(21), p(10), cor, p(2)); linha(ctx, p(8), p(2), p(8), p(7), cor, p(2)); linha(ctx, p(16), p(2), p(16), p(7), cor, p(2)); ctx.fillRect(p(7), p(13), p(3), p(3)); ctx.fillRect(p(14), p(13), p(3), p(3));
    } else if (nome === 'carteira') {
      ctx.strokeRect(p(3), p(6), p(18), p(14)); ctx.beginPath(); ctx.arc(p(17), p(13), p(1.5), 0, Math.PI * 2); ctx.fill(); linha(ctx, p(3), p(9), p(15), p(9), cor, p(2));
    } else if (nome === 'confirmado') {
      ctx.beginPath(); ctx.arc(p(12), p(12), p(9), 0, Math.PI * 2); ctx.stroke(); linha(ctx, p(7), p(12), p(10.5), p(15.5), cor, p(2.4)); linha(ctx, p(10.5), p(15.5), p(17.5), p(8.5), cor, p(2.4));
    } else if (nome === 'grafico') {
      linha(ctx, p(4), p(20), p(4), p(15), cor, p(2)); linha(ctx, p(10), p(20), p(10), p(10), cor, p(2)); linha(ctx, p(16), p(20), p(16), p(5), cor, p(2)); linha(ctx, p(2), p(20), p(21), p(20), cor, p(2)); linha(ctx, p(4), p(9), p(10), p(6), cor, p(2)); linha(ctx, p(10), p(6), p(16), p(2), cor, p(2)); linha(ctx, p(16), p(2), p(20), p(2), cor, p(2)); linha(ctx, p(20), p(2), p(20), p(6), cor, p(2));
    } else if (nome === 'itens') {
      ctx.strokeRect(p(4), p(3), p(16), p(18)); ctx.fillRect(p(7), p(7), p(3), p(3)); linha(ctx, p(13), p(8.5), p(17), p(8.5), cor, p(2)); ctx.fillRect(p(7), p(13), p(3), p(3)); linha(ctx, p(13), p(14.5), p(17), p(14.5), cor, p(2));
    }
    ctx.restore();
  }

  function blocoIcone(ctx, nome, x, y, cor = '#126ED1') { ctx.beginPath(); ctx.arc(x, y, 42, 0, Math.PI * 2); ctx.fillStyle = '#EDF5FF'; ctx.fill(); icone(ctx, nome, x, y, 43, cor); }
  function card(ctx, y, altura, nomeIcone, titulo, paleta = PALETA_PEDIDO) {
    retangulo(ctx, 44, y, 992, altura, 34, '#FFFFFF', paleta.borda);
    if (nomeIcone) {
      blocoIcone(ctx, nomeIcone, 105, y + 64);
      texto(ctx, titulo, 172, y + 76, { tamanho: 28, peso: 800, cor: paleta.forte });
      return;
    }
    texto(ctx, titulo, LARGURA / 2, y + 43, { tamanho: 28, peso: 800, cor: paleta.forte, alinhamento: 'center', largura: 880, linhaBase: 'middle' });
  }
  function fundoDeValor(ctx, y, altura, cor) { retangulo(ctx, 146, y, 810, altura, 26, cor); }
  function primeiroNomeClienteComprovante(nome) { return String(nome || '').trim().split(/\s+/)[0] || 'Cliente'; }
  function desenharRodapeEmPilula(ctx, conteudo, y, paleta = PALETA_PEDIDO) {
    ctx.font = `700 28px ${FONTE}`;
    const conteudoLimitado = textoLimitado(ctx, conteudo, 820);
    const larguraPilula = Math.min(936, Math.max(360, Math.ceil(ctx.measureText(conteudoLimitado).width) + 88));
    const xPilula = (LARGURA - larguraPilula) / 2;
    retangulo(ctx, xPilula, y - 47, larguraPilula, 72, 36, '#FFFFFF', paleta.divisor);
    texto(ctx, conteudoLimitado, LARGURA / 2, y, { tamanho: 28, peso: 700, cor: paleta.forte, alinhamento: 'center' });
  }

  async function criarCanvas({ empresa = 'AvantaLab', cliente = 'Cliente não informado', data = 'Data não informada', saldoAnterior = 'R$ 0,00', saldoAnteriorCredito = false, valorPedido = 'R$ 0,00', saldoAtual = 'R$ 0,00', desconto = '', tipo = 'pedido', titulo = 'Comprovante de pedido', itens = [] } = {}) {
    // Aceitar também o rótulo anterior durante a transição de cache do PWA.
    const consignado = tipo === 'consignado' || titulo === 'Pedido consignado' || titulo === 'Comprovante de consignado';
    const paleta = consignado ? PALETA_CONSIGNADO : PALETA_PEDIDO;
    if (consignado) titulo = 'Comprovante de consignado';
    const clienteExibido = primeiroNomeClienteComprovante(cliente);
    const itensExibidos = Array.isArray(itens) ? itens : [];
    const temDesconto = Boolean(desconto);
    // O resumo mostra somente o contexto do saldo. O desconto é parte do
    // pedido registrado e deve aparecer no próprio bloco do lançamento.
    const alturaResumo = 184;
    const yResumo = 440;
    const alturaCardPedido = temDesconto ? 280 : 218;
    const alturaCardValor = 218;
    const espacoEntreCards = 24;
    // Consignação não é cobrança. Mesmo recebendo saldos de uma chamada
    // antiga, seu comprovante exibe apenas a mercadoria em consignação.
    const yPedido = consignado ? yResumo : yResumo + alturaResumo + espacoEntreCards;
    const ySaldo = yPedido + alturaCardPedido + espacoEntreCards;
    const yDetalhes = consignado ? ySaldo : ySaldo + alturaCardValor + espacoEntreCards;
    const alturaItens = Math.max(82, 26 + itensExibidos.length * 82);
    const alturaDetalhes = 88 + alturaItens;
    const yRodape = yDetalhes + alturaDetalhes + 70;
    // O rodapé mantém a mesma distância da base; listas maiores estendem a
    // imagem somente no trecho acima dele, sem deixar área vazia ao final.
    const altura = yRodape + MARGEM_INFERIOR_RODAPE;
    const canvas = document.createElement('canvas'); canvas.width = LARGURA; canvas.height = altura;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Não foi possível gerar o comprovante.');
    ctx.fillStyle = paleta.fundo; ctx.fillRect(0, 0, LARGURA, altura);
    const fundo = await carregarFundo();
    if (fundo) {
      ctx.save();
      desenharFundoAncoradoNoRodape(ctx, fundo, altura);
      if (consignado) {
        // Composição nativa funciona também no Safari, sem depender de Canvas.filter.
        ctx.globalCompositeOperation = 'hue';
        ctx.fillStyle = paleta.principal;
        ctx.fillRect(0, 0, LARGURA, altura);
      }
      ctx.restore();
    }

    retangulo(ctx, 44, 42, 992, 260, 36, paleta.cabecalho);
    ctx.beginPath(); ctx.arc(132, 122, 54, 0, Math.PI * 2); ctx.fillStyle = paleta.circulo; ctx.fill(); icone(ctx, 'documento', 132, 122, 60, '#FFFFFF');
    const nomeEmpresa = String(empresa || 'AvantaLab').toUpperCase(); texto(ctx, nomeEmpresa, 575, 145, { tamanho: nomeEmpresa.length > 31 ? 38 : nomeEmpresa.length > 23 ? 44 : 51, peso: 800, cor: '#FFFFFF', alinhamento: 'center', largura: 730 });
    icone(ctx, 'usuario', 93, 235, 38, paleta.icone); texto(ctx, `Cliente: ${clienteExibido}`, 125, 248, { tamanho: 29, peso: 700, cor: '#FFFFFF', largura: 510 }); linha(ctx, 654, 194, 654, 266, 'rgba(255,255,255,.68)', 2); icone(ctx, 'calendario', 714, 235, 38, paleta.icone); texto(ctx, data, 1000, 248, { tamanho: 29, peso: 700, cor: '#FFFFFF', alinhamento: 'right', largura: 275 });

    retangulo(ctx, 236, 326, 608, 82, 26, paleta.sucessoFundo, paleta.sucessoBorda); icone(ctx, 'confirmado', 288, 367, 44, paleta.sucessoIcone); texto(ctx, consignado ? 'Consignado registrado com sucesso!' : 'Pedido registrado com sucesso!', 570, 367, { tamanho: 24, peso: 800, cor: paleta.sucesso, alinhamento: 'center', largura: 460, linhaBase: 'middle' });

    if (!consignado) {
      card(ctx, yResumo, alturaResumo, '', 'RESUMO FINANCEIRO', paleta); fundoDeValor(ctx, yResumo + 72, 86, paleta.suave); texto(ctx, 'Saldo anterior', 180, yResumo + 125, { tamanho: 26, peso: 600, cor: '#425675' });
      if (saldoAnteriorCredito) {
        // Reservar espaço à esquerda do valor, inclusive para moedas longas.
        ctx.font = '800 31px Arial, sans-serif';
        const larguraValor = Math.min(280, ctx.measureText(saldoAnterior).width);
        const xCredito = 928 - larguraValor - 150;
        retangulo(ctx, xCredito, yResumo + 98, 130, 36, 18, '#DCFCE7', '#BBF7D0');
        texto(ctx, 'CRÉDITO', xCredito + 65, yResumo + 122, { tamanho: 18, peso: 800, cor: '#166534', alinhamento: 'center' });
      }
      texto(ctx, saldoAnterior, 928, yResumo + 125, { tamanho: 31, peso: 800, cor: paleta.forte, alinhamento: 'right', largura: saldoAnteriorCredito ? 280 : 340 });
    }

    card(ctx, yPedido, alturaCardPedido, '', consignado ? 'CONSIGNADO REGISTRADO' : 'PEDIDO REGISTRADO', paleta); fundoDeValor(ctx, yPedido + 72, temDesconto ? 174 : 112, paleta.principal); icone(ctx, 'confirmado', 208, yPedido + 128, 58, '#FFFFFF'); texto(ctx, consignado ? 'Valor do consignado' : 'Valor do pedido', 276, yPedido + 137, { tamanho: 26, peso: 700, cor: '#FFFFFF', largura: 370 }); texto(ctx, valorPedido, 922, yPedido + 141, { tamanho: 43, peso: 800, cor: '#FFFFFF', alinhamento: 'right', largura: 355 });
    if (temDesconto) {
      if (consignado) {
        linha(ctx, 180, yPedido + 154, 922, yPedido + 154, 'rgba(255,255,255,.42)', 2);
        texto(ctx, 'Desconto concedido', 276, yPedido + 208, { tamanho: 24, peso: 600, cor: paleta.legenda, largura: 390 });
        texto(ctx, desconto, 922, yPedido + 208, { tamanho: 31, peso: 800, cor: '#FFFFFF', alinhamento: 'right', largura: 330 });
      } else {
        retangulo(ctx, 162, yPedido + 176, 778, 52, 26, DESCONTO_PEDIDO.fundo);
        texto(ctx, 'Desconto concedido', 186, yPedido + 202, { tamanho: 24, peso: 700, cor: DESCONTO_PEDIDO.texto, largura: 390, linhaBase: 'middle' });
        texto(ctx, desconto, 922, yPedido + 202, { tamanho: 31, peso: 800, cor: DESCONTO_PEDIDO.texto, alinhamento: 'right', largura: 330, linhaBase: 'middle' });
      }
    }

    if (!consignado) {
      card(ctx, ySaldo, alturaCardValor, '', 'SITUAÇÃO APÓS O LANÇAMENTO', paleta); fundoDeValor(ctx, ySaldo + 72, 112, paleta.forte); icone(ctx, 'grafico', 208, ySaldo + 128, 56, paleta.apoio); texto(ctx, 'Saldo atual', 276, ySaldo + 137, { tamanho: 26, peso: 700, cor: '#FFFFFF', largura: 370 }); texto(ctx, saldoAtual, 922, ySaldo + 141, { tamanho: 43, peso: 800, cor: '#FFFFFF', alinhamento: 'right', largura: 355 });
    }

    card(ctx, yDetalhes, alturaDetalhes, '', consignado ? 'DETALHES DO CONSIGNADO' : 'DETALHES DO PEDIDO', paleta); fundoDeValor(ctx, yDetalhes + 70, alturaItens, paleta.suave);
    let yItem = yDetalhes + 110;
    itensExibidos.forEach((item, indice) => {
      if (indice) linha(ctx, 180, yItem - 30, 922, yItem - 30, paleta.divisor, 2);
      texto(ctx, item.principal || 'Produto', 180, yItem, { tamanho: 24, peso: 700, cor: '#223858', largura: item.bonificado ? 365 : 500 });
      if (item.bonificado) { retangulo(ctx, 555, yItem - 27, 156, 31, 15, '#FFF1DE'); texto(ctx, 'BONIFICADO', 633, yItem - 5, { tamanho: 15, peso: 800, cor: '#9A5315', alinhamento: 'center' }); }
      if (item.secundario) texto(ctx, item.secundario, 180, yItem + 34, { tamanho: 19, peso: 500, cor: '#60738D', largura: 470 });
      texto(ctx, item.valor || '', 922, yItem + 8, { tamanho: 25, peso: 800, cor: paleta.detalhe, alinhamento: 'right', largura: 260 });
      yItem += 82;
    });
    desenharRodapeEmPilula(ctx, `${titulo} • ${clienteExibido}`, yRodape, paleta);
    return canvas;
  }

  window.OrderReceiptV2 = Object.freeze({ criarCanvas });
}());
