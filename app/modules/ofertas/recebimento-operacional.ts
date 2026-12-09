import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import {guardarCredencialIntegracao,lerCredencialIntegracao} from '@/app/lib/cofre-integracoes';
import {prepararWebhooksAsaas} from './preparar-webhooks-asaas';
import {criarConexaoPagamentoOfertasAsaas} from '@/app/lib/asaas';
import {MarketplaceError} from '@/app/modules/marketplaces/services/management-access';
import {finalidadeRecebedorAsaas,integracaoRecebedorAsaas} from './recebedor-pix-asaas';
export const finalidadeCheckoutDesativado='checkout-desativado';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const origem='https://avanta-saldao-aline.vercel.app';
type Acesso={db:SupabaseClient;empresaId:string;usuario:{id:string;email?:string}};
const falha=(code:string,message:string)=>new MarketplaceError(409,code,message);
export async function operarRecebimentoAPP({db,empresaId,usuario}:Acesso,dados:Record<string,unknown>){
 const carteira=dados.carteira;
 if(typeof carteira!=='string'||!uuid.test(carteira))throw falha('wallet_required','Confira a conta vinculada ao APP.');
 const escopo={empresaId,ambiente:'producao' as const,integracao:integracaoRecebedorAsaas};
 const query=(finalidade:string)=>db.from('cofre_integracoes').select('credencial,identificador_publico,atualizado_em').eq('empresa_id',empresaId).eq('ambiente','producao').eq('integracao',integracaoRecebedorAsaas).eq('finalidade',finalidade);
 const ativa=await query(finalidadeRecebedorAsaas).maybeSingle();if(ativa.error)throw ativa.error;
 if(dados.acao==='excluir-conta'){
  if(!ativa.data||ativa.data.identificador_publico!==carteira)throw falha('issuer_changed','A conta vinculada mudou. Atualize a tela antes de excluir.');
  const credencial=await lerCredencialIntegracao(db,{...escopo,finalidade:finalidadeRecebedorAsaas});
  if(!credencial||credencial.identificadorPublico!==carteira||credencial.atualizadoEm!==ativa.data.atualizado_em)throw falha('issuer_changed','A conta mudou durante a conferência.');
  await guardarCredencialIntegracao(db,{...escopo,finalidade:'carteira-'+carteira.toLowerCase(),valor:credencial.valor,usuarioId:usuario.id,identificadorPublico:carteira});
  await guardarCredencialIntegracao(db,{...escopo,finalidade:finalidadeCheckoutDesativado,valor:'desativado',usuarioId:usuario.id,identificadorPublico:carteira});
  const removida=await db.from('cofre_integracoes').delete().eq('empresa_id',empresaId).eq('ambiente','producao').eq('integracao',integracaoRecebedorAsaas).eq('finalidade',finalidadeRecebedorAsaas).eq('identificador_publico',carteira).eq('atualizado_em',ativa.data.atualizado_em).select('finalidade').maybeSingle();
  if(removida.error||!removida.data)throw falha('issuer_changed','Não foi possível confirmar a remoção do vínculo. Atualize a tela.');
  const preparada=await db.from('cofre_integracoes').delete().eq('empresa_id',empresaId).eq('ambiente','producao').eq('integracao',integracaoRecebedorAsaas).eq('finalidade','chave-api-em-preparacao').eq('identificador_publico',carteira);
  if(preparada.error)throw preparada.error;
  return Response.json({excluida:true,conta:null},{headers:{'Cache-Control':'no-store'}});
 }
 if(dados.acao!=='ativar-conta')throw new MarketplaceError(400,'invalid_action','Operação inválida.');
 if((ativa.data?.identificador_publico??null)!==(dados.carteiraAtual??null))throw falha('issuer_changed','A conta ativa mudou. Reabra a confirmação da troca.');
 const preparada=await lerCredencialIntegracao(db,{...escopo,finalidade:'chave-api-em-preparacao'});
 if(!preparada||preparada.identificadorPublico!==carteira)throw falha('wallet_changed','A conta preparada mudou. Valide a chave novamente.');
 const asaas=criarConexaoPagamentoOfertasAsaas('producao',preparada.valor);
 if((await asaas.identificarContaRecebedora(carteira)).estado!=='validada')throw falha('account_pending','A conta ainda não está aprovada no Asaas.');
 const estadoAvisos=await prepararWebhooksAsaas(asaas,usuario.email,process.env);
 if(!['configurados','fila_pausada'].includes(estadoAvisos))throw falha('webhooks_missing','Os avisos de pagamento ainda não foram configurados corretamente.');
 const caminhos=['/api/ofertas/pix/asaas/webhook','/api/ofertas/pix/asaas/webhook-cartao'];
 const lista=await asaas.consultarWebhooks();
 const avisos=caminhos.map(path=>lista.data?.data.filter(w=>w.url===origem+path));
 if(!lista.ok||lista.data?.hasMore||!avisos.every(a=>a?.length===1&&a[0].id&&a[0].enabled&&a[0].sendType==='SEQUENTIALLY'))throw falha('webhooks_missing','Os avisos de pagamento não foram confirmados.');
 for(const a of avisos)if(a![0].interrupted!==false){const r=await asaas.ativarWebhookDePagamento(a![0].id!);if(!r.ok)throw falha('webhooks_pending','Não foi possível ativar os avisos de pagamento.');}
 const verificados=await asaas.consultarWebhooks();
 if(!verificados.ok||verificados.data?.hasMore||!caminhos.every(path=>{const a=verificados.data?.data.filter(w=>w.url===origem+path);return a?.length===1&&a[0].enabled&&a[0].interrupted===false;}))throw falha('webhooks_pending','Os avisos ainda não estão disponíveis.');
 const original=await query('chave-api-em-preparacao').maybeSingle();
 if(original.error||!original.data||original.data.atualizado_em!==preparada.atualizadoEm||original.data.identificador_publico!==carteira)throw falha('wallet_changed','A conta preparada mudou. Valide novamente.');
 if(ativa.data){
  const anterior=await lerCredencialIntegracao(db,{...escopo,finalidade:finalidadeRecebedorAsaas});
  if(!anterior||anterior.atualizadoEm!==ativa.data.atualizado_em||!anterior.identificadorPublico)throw falha('issuer_changed','A conta ativa mudou. Atualize a tela.');
  await guardarCredencialIntegracao(db,{...escopo,finalidade:'carteira-'+anterior.identificadorPublico.toLowerCase(),valor:anterior.valor,usuarioId:usuario.id,identificadorPublico:anterior.identificadorPublico});
 }
 const row={credencial:original.data.credencial,identificador_publico:carteira,atualizado_em:new Date().toISOString(),atualizado_por:usuario.id};
 const resultado=ativa.data?await db.from('cofre_integracoes').update(row).eq('empresa_id',empresaId).eq('ambiente','producao').eq('integracao',integracaoRecebedorAsaas).eq('finalidade',finalidadeRecebedorAsaas).eq('atualizado_em',ativa.data.atualizado_em).eq('identificador_publico',ativa.data.identificador_publico).select('identificador_publico').maybeSingle():await db.from('cofre_integracoes').insert({...row,empresa_id:empresaId,ambiente:'producao',integracao:integracaoRecebedorAsaas,finalidade:finalidadeRecebedorAsaas}).select('identificador_publico').single();
 if(resultado.error||resultado.data?.identificador_publico!==carteira)throw falha('activation_conflict','A conta não foi ativada. Atualize a tela antes de repetir.');
 const limpeza=await db.from('cofre_integracoes').delete().eq('empresa_id',empresaId).eq('ambiente','producao').eq('integracao',integracaoRecebedorAsaas).eq('finalidade',finalidadeCheckoutDesativado).eq('identificador_publico',carteira);
 if(limpeza.error)throw limpeza.error;
 return Response.json({conta:{carteira_id:carteira},validada:true},{headers:{'Cache-Control':'no-store'}});
}
