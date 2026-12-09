import { confirmarFaturaCartaoAsaas, parcelasCorrespondemAFatura } from './confirmar-fatura-cartao-asaas';
import { reconciliarCartaoAsaas } from './reconciliar-cartao-asaas';
import { OFFERS_COMPANY } from './catalog';
import type { AmbientePagamentoOfertasAsaas } from '../../lib/asaas';
import type { SupabaseClient } from '@supabase/supabase-js';
import { conciliarCobrancaPixAsaas, correspondeAoPedido } from './confirmar-pix-asaas';
import { dependenciasConciliacaoPixAsaas } from './pix-asaas-sandbox';
import { carregarRecebedorPagamentoAsaas } from './recebedor-pix-asaas';

type Conta = NonNullable<Awaited<ReturnType<typeof carregarRecebedorPagamentoAsaas>>>;
type Registro = {
  id: string;
  referencia: string;
  clienteId: string;
  valorCentavos: number;
  pagamento_id: string | null;
};

export async function reconciliarPedidoPixAsaas(db: SupabaseClient, conta: Conta, registro: Registro, ambiente: AmbientePagamentoOfertasAsaas = 'sandbox') {
  if (ambiente === 'producao' && registro.clienteId === 'cliente_pix_pendente') {
    const liberada = await db.rpc('ofertas_liberar_pix_sem_cliente', {
      p_empresa: OFFERS_COMPANY, p_pedido: registro.id,
    });
    if (liberada.error) return 'indisponivel';
    return liberada.data === true ? 'cancelado' : 'aguardando_vinculo';
  }

  const { asaas, chave } = conta;
  let pagamento = registro.pagamento_id;
  if (!pagamento) {
    const cobrancas = await asaas.listarPorReferencia(registro.referencia);
    if (!cobrancas.ok || !Array.isArray(cobrancas.data?.data)) return 'indisponivel';
    if (cobrancas.data.hasMore || cobrancas.data.data.length > 1) return 'divergente';
    const encontrada = cobrancas.data.data[0];
    if (!encontrada) return 'aguardando_vinculo';
    if (!/^pay_[a-z0-9_]{1,80}$/i.test(encontrada.id) ||
        !correspondeAoPedido(encontrada, registro, encontrada.id)) return 'divergente';

    const vinculo = await db.rpc('ofertas_vincular_pix_asaas', { p_pedido: registro.id, p_pagamento: encontrada.id });
    if (vinculo.error) return 'indisponivel';
    pagamento = encontrada.id;
  }

  return conciliarCobrancaPixAsaas(pagamento, {
    ...dependenciasConciliacaoPixAsaas(db, chave, ambiente),
    removerPixVencido: asaas.removerPixVencido,
  });
}

export async function reconciliarLotePixAsaas(db: SupabaseClient, ambiente: AmbientePagamentoOfertasAsaas) {
  const conta = await carregarRecebedorPagamentoAsaas(db, ambiente);
  if (!conta) throw new Error('Carteira recebedora indisponível');
  const lote = await db.rpc('ofertas_retirar_lote_pix_asaas', {
    p_empresa: OFFERS_COMPANY, p_ambiente: ambiente, p_limite: 10,
  });
  if (lote.error || !Array.isArray(lote.data)) throw new Error('Fila Pix indisponível');
  const resultados = await Promise.allSettled(lote.data.map(async row => {
    const pedido = await db.from('ofertas_pix_asaas').select('carteira_id').eq('id', row.id).eq('empresa_id', OFFERS_COMPANY).eq('ambiente', ambiente).single();
    if (pedido.error) throw pedido.error;
    const emissora = await carregarRecebedorPagamentoAsaas(db, ambiente, pedido.data.carteira_id);
    if (!emissora) return 'indisponivel';
    return reconciliarPedidoPixAsaas(db, emissora, {
    id: row.id, referencia: row.referencia, clienteId: row.cliente_id,
    valorCentavos: row.valor_centavos, pagamento_id: row.pagamento_id,
  }, ambiente);
  }));
  const falhas = resultados.filter(r => r.status === 'rejected' ||
    r.value === 'indisponivel' || r.value === 'divergente').length;
  return { consultados: resultados.length, falhas };
}

export async function reconciliarLoteCartaoOficial(db: SupabaseClient) {
  const conta = await carregarRecebedorPagamentoAsaas(db, 'producao');
  if (!conta) throw new Error('Carteira recebedora indisponível');
  const lote = await db.rpc('ofertas_retirar_lote_cartao_asaas', {
    p_empresa: OFFERS_COMPANY, p_ambiente: 'producao', p_limite: 5,
  });
  if (lote.error || !Array.isArray(lote.data)) throw new Error('Fila de cartão indisponível');
  const filaFaturas = await db.rpc('ofertas_retirar_lote_faturas_cartao', { p_empresa: OFFERS_COMPANY });
  if (filaFaturas.error || !Array.isArray(filaFaturas.data)) throw new Error('Fila de faturas indisponível');
  const semVinculo = await db.rpc('ofertas_retirar_faturas_sem_vinculo', { p_empresa: OFFERS_COMPANY });
  if (semVinculo.error || !Array.isArray(semVinculo.data)) throw new Error('Fila de faturas sem vínculo indisponível');
  const resultados = await Promise.allSettled([...lote.data.map(async row => {
    const conta = await carregarRecebedorPagamentoAsaas(db, 'producao', row.carteira_id);
    if (!conta) return 'indisponivel';
    const base = { p_pedido: row.id, p_checkout: row.checkout_id };
    return reconciliarCartaoAsaas({
      id: row.id, checkoutId: row.checkout_id, referencia: row.referencia,
      valorCentavos: row.valor_centavos, podeEncerrar: row.pode_encerrar,
    }, {
      listar: conta.asaas.listarPagamentosDoCheckout,
      cancelar: conta.asaas.cancelarCheckoutCartao,
      async confirmarVenda(pagamento) {
        const { error } = await db.rpc('ofertas_confirmar_cartao_asaas', {
          ...base, p_pagamento: pagamento, p_valor_centavos: row.valor_centavos,
        });
        if (error) throw error;
      },
      async liberarReserva() {
        const { error } = await db.rpc('ofertas_cancelar_cartao_asaas', base);
        if (error) throw error;
      },
    });
  }), ...filaFaturas.data.map(async row => {
      const emissora = await carregarRecebedorPagamentoAsaas(db, 'producao', row.carteira_id);
      return emissora ? reconciliarFatura(db, emissora, row) : 'indisponivel';
    }),
    ...semVinculo.data.map(async row => {
      const emissora = await carregarRecebedorPagamentoAsaas(db, 'producao', row.carteira_id);
      return emissora ? recuperarFatura(db, emissora, row) : 'indisponivel';
    })]);
  const falhas = resultados.filter(r => r.status === 'rejected' || r.value === 'indisponivel' || r.value === 'divergente').length;
  return { consultados: resultados.length, falhas };
}

type FaturaPendente = {
  id: string; carteira_id: string; pagamento_id: string; parcelamento_id: string | null;
  parcelas: number; cliente_id: string; valor_centavos: number; pode_encerrar: boolean;
};

async function reconciliarFatura(db: SupabaseClient, conta: Conta, row: FaturaPendente) {
  if (row.carteira_id !== conta.carteira) return 'divergente';
  const { asaas } = conta;
  const parcela = Math.floor(row.valor_centavos / row.parcelas);
  const plano = { quantidade: row.parcelas, total: row.valor_centavos, parcela,
    ultima: row.valor_centavos - parcela * (row.parcelas - 1), acrescimo: 0 };
  const parcelamentoId = row.parcelamento_id ?? undefined;
  const lista = parcelamentoId ? await asaas.listarParcelasCartao(parcelamentoId) : null;
  const avulsa = parcelamentoId ? null : await asaas.consultarCobranca(row.pagamento_id);
  const pagamentos = lista?.ok && !lista.data?.hasMore ? lista.data?.data : avulsa?.ok && avulsa.data ? [avulsa.data] : null;
  async function concluirCancelamento() {
    const { error } = await db.rpc('ofertas_cancelar_fatura_cartao_asaas', {
      p_pedido: row.id, p_pagamento: row.pagamento_id,
    });
    if (error) throw error;
    return 'cancelado';
  }
  if (!pagamentos || pagamentos.length !== row.parcelas) {
    const anterior = await db.from('ofertas_fatura_cartao_asaas').select('parcelas_cancelamento')
      .eq('pedido_id', row.id).maybeSingle();
    if (anterior.error) throw anterior.error;
    const ids = anterior.data?.parcelas_cancelamento;
    if (!Array.isArray(ids) || ids.length !== row.parcelas) return 'indisponivel';
    const consultas = await Promise.all(ids.map(id => asaas.consultarCobranca(id)));
    const removidas = consultas.every((r, i) => r.ok && r.data !== null && r.data.id === ids[i] &&
      r.data.deleted === true && r.data.externalReference === row.id && r.data.customer === row.cliente_id &&
      r.data.billingType === 'CREDIT_CARD' && (r.data.installment ?? undefined) === parcelamentoId &&
      ['PENDING','OVERDUE'].includes(r.data.status ?? ''));
    return removidas ? concluirCancelamento() : 'indisponivel';
  }
  const pedido = { id: row.id, clienteId: row.cliente_id, pagamentoId: row.pagamento_id, parcelamentoId, plano };
  const confirmado = await confirmarFaturaCartaoAsaas(pedido, pagamentos, async (id, pagamento, total) => {
    const { error } = await db.rpc('ofertas_confirmar_fatura_cartao_asaas', {
      p_pedido: id, p_empresa: OFFERS_COMPANY, p_ambiente: 'producao', p_carteira: conta.carteira,
      p_pagamento: pagamento, p_valor: total,
    });
    if (error) throw error;
  });
  if (confirmado) return 'confirmado';
  if (!row.pode_encerrar || pagamentos.length !== row.parcelas ||
      !pagamentos.some(p => p.id === row.pagamento_id) ||
      pagamentos.some(p => p.externalReference !== row.id || p.customer !== row.cliente_id ||
        p.billingType !== 'CREDIT_CARD' || (p.installment ?? undefined) !== parcelamentoId ||
        !['PENDING','OVERDUE'].includes(p.status ?? ''))) return 'pendente';

  if (!parcelasCorrespondemAFatura(pedido, pagamentos.map(p => ({ ...p, deleted: false })))) return 'divergente';
  const ids = pagamentos.map(p => p.id).sort();
  const registro = await db.rpc('ofertas_registrar_cancelamento_fatura', { p_pedido: row.id, p_ids: ids });
  if (registro.error) throw registro.error;
  if (pagamentos.every(p => p.deleted === true)) return concluirCancelamento();

  let removido: boolean;
  if (parcelamentoId) {
    const r = await asaas.encerrarParcelamentoCartao(parcelamentoId);
    removido = r.ok && r.data?.id === parcelamentoId && r.data.deleted === true;
  } else {
    removido = pagamentos[0].deleted === true || await asaas.removerPixVencido(row.pagamento_id);
  }
  return removido ? concluirCancelamento() : 'pendente';
}

async function recuperarFatura(db: SupabaseClient, conta: Conta, row: Pick<FaturaPendente,
  'id' | 'carteira_id' | 'cliente_id' | 'valor_centavos' | 'parcelas'> & { requer_atencao?: boolean }) {
  if (row.carteira_id !== conta.carteira) return 'divergente';
  if (row.cliente_id === 'fatura_cartao_pendente') {
    const r = await db.rpc('ofertas_liberar_fatura_sem_emissao', { p_empresa: OFFERS_COMPANY, p_pedido: row.id });
    if (r.error) return 'indisponivel';
    return r.data ? 'cancelado' : 'aguardando_vinculo';
  }
  const consulta = await conta.asaas.listarPorReferencia(row.id, 11);
  if (!consulta.ok || !Array.isArray(consulta.data?.data)) return 'indisponivel';
  if (consulta.data.hasMore) return 'divergente';
  const pagamentos = consulta.data.data;
  if (!pagamentos.length) {
    if (!row.requer_atencao) return 'aguardando_vinculo';
    console.warn('Revisão de emissão Asaas: fatura ainda ausente por referência.', { pedidoId: row.id });
    return 'divergente';
  }
  const primeira = pagamentos.find(p => (p.installmentNumber ?? 1) === 1);
  if (!primeira) return 'divergente';
  const parcela = Math.floor(row.valor_centavos / row.parcelas);
  const pedido = { id: row.id, clienteId: row.cliente_id, pagamentoId: primeira.id,
    parcelamentoId: primeira.installment ?? undefined,
    plano: { quantidade: row.parcelas, total: row.valor_centavos, parcela,
      ultima: row.valor_centavos - parcela * (row.parcelas - 1), acrescimo: 0 } };
  if (!parcelasCorrespondemAFatura(pedido, pagamentos)) return 'divergente';
  const { error } = await db.rpc('ofertas_vincular_fatura_cartao_asaas', {
    p_pedido: row.id, p_cliente: row.cliente_id, p_pagamento: primeira.id,
    p_parcelamento: pedido.parcelamentoId ?? null, p_parcelas: row.parcelas,
  });
  if (error) throw error;
  return 'vinculado';
}
