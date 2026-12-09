// ─────────────────────────────────────────────────────────────
// Adaptador da Asaas (SÓ servidor — nunca importar no cliente).
//
// A chave da API vem de variável de ambiente (ASAAS_API_KEY), igual à
// chave de service role do Supabase. Nunca fica no código.
//
// O endereço da API é escolhido pelo prefixo da chave:
//   $aact_prod_...  → produção
//   $aact_hmlg_...  → sandbox (testes)
// ─────────────────────────────────────────────────────────────

function apiKey(): string {
  // Resolvida no momento da requisição para não congelar uma credencial vazia
  // em processos locais e para aceitar rotação segura no runtime servidor.
  return normalizarSecret(process.env.ASAAS_API_KEY);
}

function baseUrl(chave: string): string {
  if (process.env.ASAAS_BASE_URL) return process.env.ASAAS_BASE_URL.replace(/\/$/, '');
  return chave.startsWith('$aact_prod_')
    ? 'https://api.asaas.com/v3'
    : 'https://api-sandbox.asaas.com/v3';
}

type AsaasResposta<T> = { ok: boolean; status: number; data: T | null; erro?: string };

type DadosClienteAsaas = {
  name: string;
  cpfCnpj?: string;
  email?: string;
  phone?: string;
  mobilePhone?: string;
  address?: string;
  addressNumber?: string;
  complement?: string;
  province?: string;
  postalCode?: string;
  stateInscription?: string;
  municipalInscription?: string;
  externalReference?: string;
  deleted?: boolean;
};

function normalizarSecret(valor: string | undefined) {
  return (valor || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\s/g, '')
    .replace(/[^\x21-\x7E]/g, '');
}

async function asaasFetch<T = unknown>(
  caminho: string,
  init?: RequestInit,
  conexao?: { chave: string; url: string },
): Promise<AsaasResposta<T>> {
  const chave = conexao?.chave ?? apiKey();
  if (!chave) return { ok: false, status: 0, data: null, erro: 'ASAAS_API_KEY não configurada' };
  try {
    const resp = await fetch(`${conexao?.url ?? baseUrl(chave)}${caminho}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        // User-Agent é obrigatório para contas novas da Asaas.
        'User-Agent': 'AvantaLab',
        access_token: chave,
        ...(init?.headers || {}),
      },
    });
    const texto = await resp.text();
    const data = texto ? JSON.parse(texto) : null;
    const erro = resp.ok
      ? undefined
      : ((data as { errors?: { description?: string }[] })?.errors?.[0]?.description || `erro Asaas ${resp.status}`);
    return { ok: resp.ok, status: resp.status, data: data as T, erro };
  } catch (e) {
    return { ok: false, status: 0, data: null, erro: e instanceof Error ? e.message : 'falha de rede' };
  }
}

// Cria um cliente na Asaas (guardamos o empresa_id em externalReference).
export function criarClienteAsaas(dados: DadosClienteAsaas) {
  return asaasFetch<{ id: string }>('/customers', { method: 'POST', body: JSON.stringify(dados) });
}

export function listarClientesAsaasPorReferencia(referencia: string) {
  const query = new URLSearchParams({ externalReference: referencia, limit: '2' });
  return asaasFetch<{ data: Array<{ id: string; externalReference?: string }>; hasMore?: boolean }>(`/customers?${query}`);
}

export function atualizarClienteAsaas(id: string, dados: Partial<DadosClienteAsaas>) {
  return asaasFetch<{ id: string }>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(dados) });
}

// Cria uma assinatura recorrente (mensal/anual).
export function criarAssinaturaAsaas(dados: {
  customer: string;                                  // id do cliente na Asaas
  billingType: 'PIX' | 'CREDIT_CARD' | 'BOLETO' | 'UNDEFINED';
  value: number;                                     // valor por ciclo (R$)
  nextDueDate: string;                               // 'AAAA-MM-DD'
  cycle: 'MONTHLY' | 'YEARLY';
  description?: string;
  externalReference?: string;                        // referência interna da contratação
}) {
  return asaasFetch<{ id: string }>('/subscriptions', { method: 'POST', body: JSON.stringify(dados) });
}

// Consulta uma assinatura na Asaas.
export type AssinaturaAsaas = {
  id: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'EXPIRED';
  value?: number;
  cycle?: string;
  nextDueDate?: string;
  billingType?: string;
  description?: string;
  externalReference?: string;
  deleted?: boolean;
};

export type CobrancaAssinaturaAsaas = {
  id: string;
  invoiceUrl?: string;
  status?: string;
  dueDate?: string;
  value?: number;
  billingType?: string;
  paymentDate?: string;
  confirmedDate?: string;
  description?: string;
};

export function obterAssinaturaAsaas(id: string) {
  return asaasFetch<AssinaturaAsaas>(`/subscriptions/${id}`, { method: 'GET' });
}

export function atualizarAssinaturaAsaas(id: string, dados: {
  value?: number;
  cycle?: 'MONTHLY' | 'YEARLY';
  status?: 'ACTIVE' | 'INACTIVE';
  nextDueDate?: string;
  description?: string;
  externalReference?: string;
  updatePendingPayments?: boolean;
}) {
  return asaasFetch<AssinaturaAsaas>(`/subscriptions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados),
  });
}

export function removerAssinaturaAsaas(id: string) {
  return asaasFetch(`/subscriptions/${id}`, { method: 'DELETE' });
}

// Lista as cobranças de uma assinatura (a 1ª traz o link de pagamento: invoiceUrl).
export function listarCobrancasAssinaturaAsaas(id: string) {
  return asaasFetch<{ data: CobrancaAssinaturaAsaas[] }>(
    `/subscriptions/${id}/payments`,
    { method: 'GET' }
  );
}

// Consulta o saldo disponível da conta vinculada à chave da integração.
export function obterSaldoAsaas() {
  return asaasFetch<{ balance: number }>('/finance/balance', {
    method: 'GET',
    cache: 'no-store',
  });
}

export type CobrancaAvulsaAsaas = {
  id: string;
  customer?: string;
  status?: string;
  invoiceUrl?: string;
  dueDate?: string;
  value?: number;
  billingType?: string;
  externalReference?: string;
  deleted?: boolean;
  checkoutSession?: string;
  installment?: string;
  installmentNumber?: number;
};

// Cobrança única usada por produtos pré-pagos, sem criar assinatura recorrente.
export function criarCobrancaAvulsaAsaas(dados: {
  customer: string;
  billingType: 'UNDEFINED' | 'PIX' | 'CREDIT_CARD' | 'BOLETO';
  value: number;
  dueDate: string;
  description: string;
  externalReference: string;
}) {
  return asaasFetch<CobrancaAvulsaAsaas>('/payments', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export function removerCobrancaAsaas(id: string) {
  return asaasFetch(`/payments/${id}`, { method: 'DELETE' });
}


export type AmbientePagamentoOfertasAsaas = 'sandbox' | 'producao';

/** Credencial e endereço são sempre pareados. Não herda o Asaas das assinaturas. */
export function criarConexaoPagamentoOfertasAsaas(ambiente: AmbientePagamentoOfertasAsaas, chaveConfigurada: string | undefined) {
  const chave = normalizarSecret(chaveConfigurada);
  const sandbox = ambiente === 'sandbox';
  const prefixo = sandbox ? '$aact_hmlg_' : '$aact_prod_';
  if (!chave.startsWith(prefixo)) {
    throw new Error(sandbox ? 'Configure uma chave Asaas de homologação.' : 'Configure uma chave Asaas de produção.');
  }

  const conexao = { chave, url: sandbox ? 'https://api-sandbox.asaas.com/v3' : 'https://api.asaas.com/v3' };
  const consulta = () => ({ method: 'GET', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000) } as const);
  function caminhoPagamento(id: string) {
    if (!/^pay_[a-zA-Z0-9_]+$/.test(id)) throw new Error('Identificador Asaas inválido.');
    return `/payments/${id}`;
  }

  const formatoCarteira = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
  async function identificarContaRecebedora(walletIdEsperado?: string) {
    const esperado = walletIdEsperado?.trim().toLowerCase();
    if (esperado !== undefined && !formatoCarteira.test(esperado)) return { estado: 'carteira_invalida' } as const;

    const carteiras = await asaasFetch<{ data: Array<{ id: string }>; hasMore?: boolean }>('/wallets/', consulta(), conexao);
    if (!carteiras.ok || !Array.isArray(carteiras.data?.data) || carteiras.data.hasMore) return { estado: 'credencial_nao_validada' } as const;
    const ids = carteiras.data.data.flatMap(carteira => {
      if (typeof carteira?.id !== 'string') return [];
      const id = carteira.id.toLowerCase();
      return formatoCarteira.test(id) ? [id] : [];
    });
    const carteira = esperado ?? (ids.length === 1 ? ids[0] : undefined);
    if (!carteira) return { estado: 'carteira_invalida' } as const;
    if (!ids.includes(carteira)) return { estado: 'conta_divergente' } as const;

    const cadastro = await asaasFetch<{ general: string }>('/myAccount/status/', consulta(), conexao);
    if (!cadastro.ok || !cadastro.data?.general) return { estado: 'credencial_nao_validada' } as const;
    return cadastro.data.general === 'APPROVED' ? { estado: 'validada', carteira } as const : { estado: 'cadastro_pendente' } as const;
  }

  return {
    identificarContaRecebedora,
    consultarWebhooks() {
      return asaasFetch<{ hasMore?: boolean; data: Array<{ id?: string; url?: string; enabled?: boolean; interrupted?: boolean; sendType?: string; events?: string[] }> }>(
        '/webhooks?limit=100', consulta(), conexao,
      );
    },
    ativarWebhookDePagamento(id: string) {
      if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id)) throw new Error('Webhook inválido');
      return asaasFetch('/webhooks/' + id, { ...consulta(), method: 'PUT',
        body: JSON.stringify({ enabled: true, interrupted: false }) }, conexao);
    },
    criarWebhookDePagamento(dados: { name: string; url: string; email: string; authToken: string; events: readonly string[] }) {
      return asaasFetch('/webhooks', {
        ...consulta(), method: 'POST',
        body: JSON.stringify({ ...dados, apiVersion: 3, enabled: true, interrupted: true, sendType: 'SEQUENTIALLY' }),
      }, conexao);
    },
    async validarContaRecebedora(walletIdEsperado: string) {
      return (await identificarContaRecebedora(walletIdEsperado)).estado;
    },
    async obterClienteDoPedido(referencia: string, cliente: { name: string; cpfCnpj: string }) {
      const filtros = new URLSearchParams({ externalReference: referencia, limit: '2' });
      const encontrado = await asaasFetch<{ data: Array<{ id: string; cpfCnpj?: string }>; hasMore?: boolean }>(
        `/customers?${filtros}`, consulta(), conexao,
      );
      if (!encontrado.ok || !Array.isArray(encontrado.data?.data) || encontrado.data.hasMore ||
          encontrado.data.data.length > 1) throw new Error('Cliente Asaas não identificado.');
      const anterior = encontrado.data.data[0];
      if (anterior) {
        if (anterior.cpfCnpj !== cliente.cpfCnpj) throw new Error('Cliente Asaas divergente.');
        return anterior.id;
      }
      const criado = await asaasFetch<{ id: string }>('/customers', {
        ...consulta(), method: 'POST',
        body: JSON.stringify({ ...cliente, externalReference: referencia, notificationDisabled: true }),
      }, conexao);
      if (!criado.ok || !criado.data?.id) throw new Error('Cliente Asaas indisponível.');
      return criado.data.id;
    },
    criarCobranca(dados: { customer: string; value: number; dueDate: string; externalReference: string }) {
      if (!/^cus_[a-zA-Z0-9_]+$/.test(dados.customer) || !Number.isFinite(dados.value) || dados.value <= 0) {
        throw new Error('Cliente ou valor do Pix inválido.');
      }
      return asaasFetch<CobrancaAvulsaAsaas>('/payments', {
        ...consulta(),
        method: 'POST',
        body: JSON.stringify({ ...dados, billingType: 'PIX', description: sandbox ? 'Saldão Aline — piloto de homologação' : 'Saldão Aline — pedido do catálogo' }),
      }, conexao);
    },
    listarPorReferencia(referencia: string, limite = 2) {
      const query = new URLSearchParams({ externalReference: referencia, limit: String(limite) });
      return asaasFetch<{ data: CobrancaAvulsaAsaas[]; hasMore?: boolean }>(`/payments?${query}`, consulta(), conexao);
    },
    consultarCobranca(id: string) {
      return asaasFetch<CobrancaAvulsaAsaas>(caminhoPagamento(id), consulta(), conexao);
    },
    consultarTaxasCartao() {
      return asaasFetch<{ payment?: { creditCard?: {
        operationValue?: number; hasValidDiscount?: boolean;
        upToSixInstallmentsPercentage?: number; upToTwelveInstallmentsPercentage?: number;
        discountUpToSixInstallmentsPercentage?: number; discountUpToTwelveInstallmentsPercentage?: number;
      } } }>('/myAccount/fees/', consulta(), conexao);
    },
    criarFaturaCartao(dados: { customer: string; totalCentavos: number; parcelas: number; dueDate: string; externalReference: string; callback?: { successUrl: string; autoRedirect: boolean } }) {
      const { customer, totalCentavos, parcelas, dueDate, externalReference } = dados;
      if (!/^cus_[a-zA-Z0-9_]+$/.test(customer) || !Number.isSafeInteger(totalCentavos) ||
          totalCentavos > 999999999 || !Number.isInteger(parcelas) || parcelas < 1 || parcelas > 10 ||
          Math.floor(totalCentavos / parcelas) < 500) throw new Error('Parcelamento inválido.');
      const total = totalCentavos / 100;
      return asaasFetch<CobrancaAvulsaAsaas>('/payments', {
        ...consulta(), method: 'POST', body: JSON.stringify({
          customer, billingType: 'CREDIT_CARD', dueDate, externalReference,
          description: 'Saldão Aline — pedido do catálogo',
          ...(dados.callback ? { callback: dados.callback } : {}),
          ...(parcelas === 1 ? { value: total } : { installmentCount: parcelas, totalValue: total }),
        }),
      }, conexao);
    },
    listarParcelasCartao(id: string) {
      if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) throw new Error('Parcelamento Asaas inválido.');
      return asaasFetch<{ data: CobrancaAvulsaAsaas[]; hasMore?: boolean }>(`/installments/${id}/payments?limit=20`, consulta(), conexao);
    },
    criarCheckoutCartao(dados: {
      referencia: string; nome: string; valorCentavos: number; metodo?: 'PIX' | 'CREDIT_CARD';
      callback: { successUrl: string; cancelUrl: string; expiredUrl: string };
    }) {
      if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(dados.referencia) ||
          !dados.nome.trim() || !Number.isSafeInteger(dados.valorCentavos) || dados.valorCentavos <= 0 ||
          dados.valorCentavos > 999999999) throw new Error('Pedido inválido para checkout de cartão');
      return asaasFetch<{ id: string; link?: string }>('/checkouts', {
        ...consulta(),
        method: 'POST',
        body: JSON.stringify({
          billingTypes: [dados.metodo ?? 'CREDIT_CARD'], chargeTypes: ['DETACHED'], minutesToExpire: 15,
          externalReference: dados.referencia, callback: dados.callback,
          items: [{ name: dados.nome.trim().slice(0, 30), quantity: 1, value: dados.valorCentavos / 100 }],
        }),
      }, conexao);
    },
    listarPagamentosDoCheckout(id: string) {
      if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) throw new Error('Checkout inválido');
      const query = new URLSearchParams({ checkoutSession: id, limit: '2' });
      return asaasFetch<{ data: CobrancaAvulsaAsaas[]; hasMore?: boolean }>(`/payments?${query}`, consulta(), conexao);
    },
    encerrarParcelamentoCartao(id: string) {
      if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) throw new Error('Parcelamento Asaas inválido.');
      return asaasFetch<{ id: string; deleted: boolean }>(`/installments/${id}`, {
        ...consulta(), method: 'DELETE', signal: AbortSignal.timeout(60_000),
      }, conexao);
    },
    cancelarCheckoutCartao(id: string) {
      if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) throw new Error('Checkout inválido');
      return asaasFetch<{ id: string; status: string }>(`/checkouts/${id}/cancel`, {
        ...consulta(), method: 'POST',
      }, conexao);
    },
    async removerPixVencido(id: string) {
      const resultado = await asaasFetch<{ deleted?: boolean; id?: string }>(caminhoPagamento(id), {
        ...consulta(),
        method: 'DELETE',
      }, conexao);
      return resultado.ok && resultado.data?.deleted === true && resultado.data.id === id;
    },
    simularConfirmacao(id: string) {
      if (!sandbox) throw new Error('A simulação só pode ser usada no Sandbox.');
      const pagamento = caminhoPagamento(id).slice('/payments/'.length);
      return asaasFetch<CobrancaAvulsaAsaas>(
        `/sandbox/payment/${pagamento}/confirm`, { ...consulta(), method: 'POST' }, conexao,
      );
    },
    obterQrCode(id: string) {
      return asaasFetch<{ encodedImage: string; payload: string; expirationDate: string }>(
        `${caminhoPagamento(id)}/pixQrCode`, consulta(), conexao,
      );
    },
  };
}

export function criarConexaoPixAsaasSandbox(chave: string | undefined) {
  return criarConexaoPagamentoOfertasAsaas('sandbox', chave);
}
