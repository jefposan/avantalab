import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';

const hooks = registerHooks({resolve(specifier, context, next) {
  if (specifier === 'server-only') return {url:'data:text/javascript,export{}',shortCircuit:true};
  const mock = source => ({url:'data:text/javascript,' + encodeURIComponent(source),shortCircuit:true});
  if (specifier.endsWith('/confirmar-fatura-cartao-asaas')) return next(new URL('../../app/modules/ofertas/confirmar-fatura-cartao-asaas.ts',import.meta.url).href, context);
  if (specifier.endsWith('/conta-comprador-servidor')) return mock('export const pedidoPertenceAoComprador=async()=>false;');
  if (specifier.endsWith('/emitir-fatura-cartao-asaas')) return mock("export const cotarFaturaCartaoAsaas=()=>null;export const urlFaturaCartaoAsaas=url=>url??null;");
  const names = {'/cadastro-perfil':'validarCpf','/catalog':'OFFERS_COMPANY','/checkout-publico-asaas':'bancoCheckoutPublicoAsaas','/checkout-publico-prontidao':'conferirCheckoutPublico','/cotacao-checkout':'cotarCheckoutOferta','/recebedor-pix-asaas':'carregarRecebedorPagamentoAsaas','/server':'readPublicOffers'};
  const name = Object.entries(names).find(([suffix])=>specifier.endsWith(suffix))?.[1];
  if (name) return mock('export const '+name+'=()=>null;');
  return next(specifier, context);
}});
const {emitirFaturaCartaoAsaas, recuperarFaturaEmitidaAsaas} = await import('../../services/saldao-aline/fatura-cartao-oficial.ts');
hooks.deregister();

function fixture(primeiraResposta) {
  const chamadas = [];
  const vinculos = [];
  const url = 'https://www.asaas.com/i/fatura-teste';
  const dados = {pedido:'pedido-teste', comprador:{nome:'Cliente Teste',cpf:'cpf-simulado'},
    plano:{quantidade:3,total:11990},retorno:'https://avantalab.com.br/ofertas/saldao-aline'};
  const asaas = {
    obterClienteDoPedido: async () => 'cus_teste',
    async criarFaturaCartao(parametros) {
      chamadas.push(parametros);
      if (chamadas.length === 1) return primeiraResposta;
      return {ok:true,data:{id:'pay_teste',customer:'cus_teste',externalReference:dados.pedido,
        invoiceUrl:url,billingType:'CREDIT_CARD',installment:'parcelamento-teste',installmentNumber:1}};
    },
  };
  const preparo = {update(){return this;},eq(){return this;},is(){return this;},select(){return this;},
    async maybeSingle(){return {data:{id:dados.pedido}};}};
  const db = {from:()=>preparo,async rpc(nome,parametros){vinculos.push({nome,parametros});return {};}};
  return {chamadas,vinculos,url,emitir:()=>emitirFaturaCartaoAsaas(db,asaas,dados)};
}

test('a emissão não depende do domínio de retorno', async () => {
  const f = fixture({ok:false,status:400,erro:'Conta indisponível'});
  assert.equal(await f.emitir(),null);
  assert.equal(f.chamadas.length,1);
  assert.equal('callback' in f.chamadas[0],false);
});

test('a nova consulta recupera a fatura original após conferir as três parcelas', async () => {
  const pedido = {id:'pedido-teste',clienteId:'cus_teste',parcelas:3,total:11990};
  const url = 'https://asaas.com/i/fatura-teste';
  const pagamentos = [39.96,39.96,39.98].map((value,i)=>({
    id:'pay_test_'+i,value,externalReference:pedido.id,customer:pedido.clienteId,
    installment:'parcelamento-teste',installmentNumber:i+1,billingType:'CREDIT_CARD',invoiceUrl:url,
  }));
  const consultas = [];
  const vinculos = [];
  const asaas = {async listarPorReferencia(id){consultas.push(id);return {ok:true,data:{data:pagamentos}};}};
  const db = {async rpc(nome,params){vinculos.push({nome,params});return {};}};
  assert.deepEqual(await recuperarFaturaEmitidaAsaas(db,asaas,pedido),{status:'vinculado',url});
  assert.deepEqual(consultas,[pedido.id]);
  assert.equal(vinculos[0].params.p_pagamento,pagamentos[0].id);
  pagamentos[1].value = 39;
  assert.deepEqual(await recuperarFaturaEmitidaAsaas(db,asaas,pedido),{status:'divergente'});
  assert.equal(vinculos.length,1);
});

test('timeout e erro genérico não disparam uma segunda emissão', async () => {
  for (const erro of [{status:0,erro:'Timeout'},{status:400,erro:'Conta indisponível'},{status:500,erro:'Servidor indisponível'}]) {
    const f = fixture({ok:false,...erro});
    assert.equal(await f.emitir(),null);
    assert.equal(f.chamadas.length,1);
    assert.equal(f.vinculos.length,0);
  }
});
