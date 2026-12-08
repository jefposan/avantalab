export type TaxaCartao = { pontosBase: number; fixaCentavos: number };

export function calcularParcelamento(valor: number, quantidade: number, taxa?: TaxaCartao) {
  if (!Number.isSafeInteger(valor) || valor < 500 || valor > 999999999 ||
      !Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10) return null;

  let total = valor;
  if (quantidade > 3) {
    if (!taxa || !Number.isInteger(taxa.pontosBase) || taxa.pontosBase < 0 || taxa.pontosBase >= 10000 ||
        !Number.isSafeInteger(taxa.fixaCentavos) || taxa.fixaCentavos < 0) return null;
    total = Math.ceil((valor + taxa.fixaCentavos) * 10000 / (10000 - taxa.pontosBase));
    if (total > 999999999) return null;
  }

  const parcela = Math.floor(total / quantidade);
  if (parcela < 500) return null;
  return { quantidade, total, acrescimo: total - valor, parcela, ultima: total - parcela * (quantidade - 1) };
}

export const taxaCartaoSimulada: TaxaCartao = { pontosBase: 400, fixaCentavos: 0 };
