import {randomUUID} from 'node:crypto';
import {bancoCheckoutPublicoAsaas} from '../../app/modules/ofertas/checkout-publico-asaas.ts';
import {conferirCheckoutPublico} from '../../app/modules/ofertas/checkout-publico-prontidao.ts';

// Gate de produção: sem exportar chaves ou dados pessoais para o runner local.
if(process.env.VERCEL_ENV==='production'&&process.env.SALDAO_ASAAS_CHECKOUT_PUBLICO==='1') {
 const db=bancoCheckoutPublicoAsaas();
 if(!db)throw Error('Banco de checkout indisponível.');
 const ativa=await db.from('cofre_integracoes').select('identificador_publico').eq('empresa_id','baa8c115-634a-41d3-9e2a-8666dce11454').eq('ambiente','producao').eq('integracao','asaas-saldao-aline').eq('finalidade','chave-api-emissora').maybeSingle();
 const removida=await db.from('cofre_integracoes').select('identificador_publico').eq('empresa_id','baa8c115-634a-41d3-9e2a-8666dce11454').eq('ambiente','producao').eq('integracao','asaas-saldao-aline').eq('finalidade','checkout-desativado').maybeSingle();
 if(!ativa.error&&!removida.error&&!ativa.data&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(removida.data?.identificador_publico??'')){console.log('[checkout] Conta removida do APP: novas compras desativadas.');}else{
 const pronto=await conferirCheckoutPublico(db);
 if(!pronto)throw Error('Checkout público bloqueado: confira carteira, ator autorizado, aprovação e webhooks.');
 console.log('[checkout] Carteira configurada, responsável autorizado e avisos ativos conferidos.');
 for(const metodo of ['PIX','CREDIT_CARD']) {
  const referencia=randomUUID();
  let id;
  try {
   const retorno='https://avantalab.com.br/ofertas/saldao-aline';
   const criado=await pronto.conta.asaas.criarCheckoutCartao({referencia,nome:'Validação técnica - não pagar',valorCentavos:500,metodo,
    callback:{successUrl:retorno,cancelUrl:retorno,expiredUrl:retorno}});
   if(!criado.ok||!criado.data?.id||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(criado.data.id))throw Error('Emissão técnica '+metodo+' não confirmada pelo Asaas.');
   id=criado.data.id;
   const cancelado=await pronto.conta.asaas.cancelarCheckoutCartao(id);
   if(!cancelado.ok||(cancelado.data?.id!==undefined&&cancelado.data.id!==id)||(cancelado.data?.status!==undefined&&cancelado.data.status!=='CANCELED'))throw Error('Cancelamento técnico '+metodo+' não confirmado.');
   const pagamentos=await pronto.conta.asaas.listarPagamentosDoCheckout(id);
   if(!pagamentos.ok||pagamentos.data?.hasMore||!Array.isArray(pagamentos.data?.data)||pagamentos.data.data.length)throw Error('Conferência financeira do checkout técnico '+metodo+' indisponível.');
   console.log('[checkout] '+metodo+': emissão e cancelamento confirmados; zero pagamentos e nenhuma reserva de estoque.');
   id=undefined;
  } finally {
   if(id) {
    const limpeza=await pronto.conta.asaas.cancelarCheckoutCartao(id).catch(()=>null);
    console.log('[checkout] Limpeza técnica: '+(limpeza?.ok?'cancelamento solicitado':'revisar cancelamento no Asaas')+'.');
   }
  }
 }
 console.log('[checkout] Gate público aprovado. Nenhum pagamento foi efetuado.');
 }
}
