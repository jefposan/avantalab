import type { CatalogPreparation, PublicationForm } from '../../modules/marketplaces/services/catalog-publication';
import type { marketplaceClientRequest } from '../Anunciados';

export type SimulationScenario = 'success' | 'rejected' | 'uncertain';
export const SIMULATION_COMPANY = 'simulacao-empresa';
export const SIMULATION_ACCOUNT = 'simulacao-conta';
export const SIMULATION_SECOND_ACCOUNT = 'simulacao-conta-frete-obrigatorio';

export function preparationFixture(): { result: CatalogPreparation; form: PublicationForm; sourceTitle: string } {
  const name = 'Ventilador Avanta Teste 40 cm — produto fictício';
  return {
    sourceTitle: name,
    result: {
      status: 'found', ean: '7891129598607', categoryId: 'MLB1234',
      product: { id: 'SIMULACAO-PRODUTO', source: 'mercadolivre_catalog', name, domainId: 'SIMULACAO', picture: '/images/simulacao-ventilador.svg', pictures: [],
        attributes: [{ id: 'BRAND', name: 'Marca', value: 'Avanta Teste (fictícia)' }, { id: 'MODEL', name: 'Modelo', value: 'Demo 40' }],
        description: 'Produto fictício para testar o preparo do anúncio. Ventilador de mesa, 40 cm, três velocidades. Nenhum anúncio será enviado ao marketplace.' },
      categories: [{ id: 'MLB1234', name: 'Ventiladores · categoria de teste' }],
      listingTypes: [{ id: 'gold_special', name: 'Clássico' }, { id: 'gold_pro', name: 'Premium' }],
      shippingModes: [{ id: 'me2', name: 'Mercado Envios' }, { id: 'custom', name: 'Envio a combinar' }],
      conditions: [{ id: 'new', name: 'Novo' }, { id: 'used', name: 'Usado' }],
      requiredAttributes: [{ id: 'VOLTAGE', name: 'Voltagem', values: [{ id: '127', name: '127 V' }, { id: '220', name: '220 V' }] }],
      optionalAttributes:[{id:'LINE',name:'Linha',values:[{id:'A',name:'Linha A'},{id:'B',name:'Linha B'}]},{id:'CAPACITY',name:'Capacidade',values:[],units:['L'],maxLength:30}],
      notice: 'Ficha fictícia. As buscas e revalidações desta página sempre retornam este exemplo; não consultam o Mercado Livre.',
    },
    form: { ean: '7891129598607', productId: 'SIMULACAO-PRODUTO', categoryId: 'MLB1234', price: 198.90, stock: 5,
      listingType: 'gold_special', shippingMode: 'me2', condition: 'new', warrantyType: 'factory', warrantyTime: '12 meses',
      attributes: { VOLTAGE: '127' }, description: 'Produto fictício para testes de interface. Nenhum envio real será realizado.' },
  };
}

/** Adaptador fechado: não importa fetch, sessão, banco ou cliente real em runtime. */
export function createSimulationRequest(scenario: SimulationScenario, multiAccount = false): typeof marketplaceClientRequest {
  const completed = new Map<string, object>();
  return async (path, body, signal, method) => {
    if (process.env.NODE_ENV === 'production') throw new Error('Simulação indisponível em produção.');
    signal?.throwIfAborted();
    const input = body as { action?: string; batchKey?: string; productId?: string; empresaId?: string; connectionId?: string; targetConnectionId?: string; requestKey?: string; form?: PublicationForm } | undefined;
    const destination = input?.connectionId || input?.targetConnectionId;
    const batchAction = path === 'publicacao-multiconta' && (input?.action === 'context' || input?.action === 'begin_review');
    const allowedAccount = destination === SIMULATION_ACCOUNT || (multiAccount && destination === SIMULATION_SECOND_ACCOUNT)
      || (multiAccount && batchAction && input?.productId === 'simulacao-produto');
    if (input?.empresaId !== SIMULATION_COMPANY || !allowedAccount || (method && method !== 'POST')) {
      throw new Error('Simulação bloqueada: somente a empresa e a conta fictícias são permitidas.');
    }
    if (!(multiAccount && path === 'publicacao-multiconta') && !['preparar', 'produtos/preparar', 'preparar-copia', 'publicar/frete', 'publicar'].includes(path)) {
      throw new Error('Operação não prevista na simulação. Nenhuma chamada real foi feita.');
    }
    await new Promise(resolve => setTimeout(resolve, 350));
    signal?.throwIfAborted();
    const example = preparationFixture();
    if (multiAccount) {
      example.result.localProductId = 'simulacao-produto';
      example.form.localProductId = 'simulacao-produto';
    }
    if (['preparar', 'produtos/preparar', 'preparar-copia'].includes(path)) return example;
    const mandatory = destination === SIMULATION_SECOND_ACCOUNT;
    if (path === 'publicacao-multiconta') {
      if (input.action === 'context') return { links: [] };
      if (input.action === 'review') return { form: input.form, prepared: example.result, errors: {} };
      if (input.action === 'begin_review') return { status: 'reviewed' };
      if (input.action !== 'publish') throw new Error('Ação multiconta indisponível na simulação.');
    }
    if (path === 'publicar/frete') return { quote: {
      policy: mandatory ? 'mandatory' : 'optional', freeShipping: mandatory || input.form?.freeShipping === true,
      sellerCost: mandatory ? 31.70 : input.form?.freeShipping ? 24.90 : 0, dimensionsSource: input.form?.packageDimensions?.weightKg ? 'manual' : 'category',
      notice: 'Estimativa fictícia para teste; não representa preço ou regra do Mercado Livre.',
      checkedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(), token: 'simulacao-frete-sem-validade-real',
    } };
    const attempt = input.requestKey || (multiAccount && path === 'publicacao-multiconta' && input.batchKey ? `${input.batchKey}:${destination}` : '');
    if (!attempt) throw new Error('A simulação precisa de uma chave de tentativa.');
    if (scenario === 'rejected') throw Object.assign(new Error('Recusa simulada: revise o prazo da garantia. Seus dados foram mantidos.'), {
      code: 'invalid_fields', fields: { warrantyTime: 'Erro fictício da garantia para testar destaque e foco no campo.' },
    });
    if (scenario === 'uncertain') throw Object.assign(new Error('Resposta incerta simulada. Seus dados e a chave da tentativa foram mantidos. Nenhum anúncio real foi enviado.'), { code: 'publication_uncertain' });
    if (!completed.has(attempt)) completed.set(attempt, {
      status: 'published', listing: { id: mandatory ? 'MLB9999999999998' : 'MLB9999999999999', title: preparationFixture().sourceTitle }, localProductId: 'simulacao-produto',
    });
    return completed.get(attempt);
  };
}
