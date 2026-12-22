import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { formatarE164 } from '@/app/lib/telefone';
import { OFFERS_COMPANY } from '@/app/modules/ofertas/catalog';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const versaoAceite = 'saldao-aline-2026-12';
export const contaCompradorAtiva = () => process.env.SALDAO_CONTA_COMPRADOR === '1';

export function ambienteComCompradores() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!contaCompradorAtiva() || !url || !chave) return null;
  if (process.env.VERCEL_ENV !== 'production' &&
      !(process.env.NODE_ENV === 'development' && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname))) return null;
  return createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: init?.signal
      ? AbortSignal.any([init.signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000) }) },
  });
}

export async function usuarioComprador(request: Request, db: SupabaseClient) {
  const match = request.headers.get('authorization')?.match(/^Bearer ([\w.-]{30,})$/i);
  if (!match) return null;
  const { data, error } = await db.auth.getUser(match[1]);
  if (error || !data.user || data.user.is_anonymous || !data.user.email_confirmed_at) return null;
  return data.user;
}

export async function perfilComprador(db: SupabaseClient, usuario: string) {
  const { data, error } = await db.from('ofertas_compradores').select('nome,celular,celular_confirmado_em')
    .eq('usuario_id', usuario).maybeSingle();
  if (error) throw error;
  return data as { nome: string; celular: string; celular_confirmado_em: string } | null;
}

export async function pedidoPertenceAoComprador(db: SupabaseClient, pedido: string, usuario: string) {
  const { data, error } = await db.from('ofertas_pedido_comprador').select('pedido_id')
    .eq('pedido_id', pedido).eq('usuario_id', usuario).maybeSingle();
  if (error) throw error;
  return !!data;
}

function resposta(dados: unknown, status = 200) {
  return Response.json(dados, { status, headers });
}
const falha = (mensagem: string, status: number) => resposta({ mensagem }, status);

function origemPermitida(request: Request) {
  const origem = request.headers.get('origin');
  if (origem === 'https://avantalab.com.br' || origem === 'https://avanta-saldao-aline.vercel.app') return true;
  return process.env.NODE_ENV === 'development' && !!origem && /^http:\/\/(127\.0\.0\.1|localhost):\d{1,5}$/.test(origem)
    && new URL(origem).host === request.headers.get('host');
}

async function twilio(etapa: 'Verifications' | 'VerificationCheck', dados: Record<string, string>) {
  const { TWILIO_ACCOUNT_SID: conta, TWILIO_AUTH_TOKEN: senha, TWILIO_VERIFY_SERVICE_SID: servico } = process.env;
  if (!conta || !senha || !servico || !/^VA[a-f0-9]{32}$/i.test(servico)) throw new Error('Twilio indisponível');
  const response = await fetch(`https://verify.twilio.com/v2/Services/${servico}/${etapa}`, {
    method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { Authorization: 'Basic ' + Buffer.from(conta + ':' + senha).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(dados),
  });
  const body = await response.json().catch(() => null);
  return { ok: response.ok, status: body?.status, sid: body?.sid };
}

export async function consultarContaComprador(request: Request) {
  try {
    const db = ambienteComCompradores();
    if (!db) return falha('A área de compras está indisponível.', 404);
    const usuario = await usuarioComprador(request, db);
    if (!usuario) return falha('Entre para acessar suas compras.', 401);
    const perfil = await perfilComprador(db, usuario.id);
    return resposta({ nome: perfil?.nome ?? '', verificado: !!perfil });
  } catch {
    return falha('Não foi possível consultar sua conta agora.', 503);
  }
}

export async function verificarCelularComprador(request: Request) {
  try {
    if (!origemPermitida(request)) return falha('Origem inválida.', 403);
    const db = ambienteComCompradores();
    if (!db) return falha('A verificação está indisponível.', 404);
    const usuario = await usuarioComprador(request, db);
    if (!usuario) return falha('Entre para confirmar seu celular.', 401);
    const raw = await request.text();
    if (raw.length > 2048) return falha('Dados de verificação inválidos.', 413);
    const dados = JSON.parse(raw);
    if (await perfilComprador(db, usuario.id)) return resposta({ verificado: true });

    if (dados.acao === 'enviar') {
      const nome = typeof dados.nome === 'string' ? dados.nome.trim().replace(/\s+/g, ' ') : '';
      const celular = formatarE164(typeof dados.celular === 'string' ? dados.celular : '');
      if (nome.length < 5 || nome.length > 120 || !nome.includes(' ') || !/^\+55[1-9]\d9\d{8}$/.test(celular) || dados.aceite !== true) {
        return falha('Confira o nome, o celular com DDD e o aceite dos termos e da política de privacidade.', 422);
      }
      const reserva = await db.rpc('ofertas_iniciar_sms_comprador', { p_usuario: usuario.id, p_celular: celular, p_nome: nome });
      if (reserva.error) throw reserva.error;
      if (!reserva.data) return falha('Não foi possível enviar para esse número agora. Aguarde um minuto e tente novamente.', 429);
      const envio = await twilio('Verifications', { To: celular, Channel: 'sms' });
      if (!envio.ok || envio.status !== 'pending' || !/^VE[a-f0-9]{32}$/i.test(envio.sid ?? '')) {
        return falha('Não foi possível enviar o SMS. Confira o número e tente novamente.', 503);
      }
      const gravacao = await db.from('ofertas_comprador_sms').update({ verificador: envio.sid })
        .eq('usuario_id', usuario.id).eq('celular', celular).is('verificador', null).select('usuario_id').single();
      if (gravacao.error || !gravacao.data) throw new Error('Não foi possível salvar o desafio.');
      return resposta({ enviado: true });
    }

    if (dados.acao !== 'confirmar' || typeof dados.codigo !== 'string' || !/^\d{4,10}$/.test(dados.codigo.trim())) {
      return falha('Informe o código recebido por SMS.', 422);
    }
    const tentativa = await db.rpc('ofertas_tentar_sms_comprador', { p_usuario: usuario.id }).maybeSingle();
    if (tentativa.error) throw tentativa.error;
    const desafio = tentativa.data as { celular: string; verificador: string } | null;
    if (!desafio) return falha('O código expirou ou atingiu o limite de tentativas. Solicite outro.', 429);
    const verificacao = await twilio('VerificationCheck', { VerificationSid: desafio.verificador, Code: dados.codigo.trim() });
    if (!verificacao.ok || verificacao.status !== 'approved' || verificacao.sid !== desafio.verificador) return falha('Código inválido ou expirado.', 422);
    const gravacao = await db.rpc('ofertas_confirmar_sms_comprador', {
      p_usuario: usuario.id, p_verificador: desafio.verificador, p_aceite_versao: versaoAceite,
    });
    if (gravacao.error) throw gravacao.error;
    if (!gravacao.data && !await perfilComprador(db, usuario.id)) return falha('Não foi possível concluir este cadastro.', 409);
    return resposta({ verificado: true });
  } catch {
    return falha('Não foi possível confirmar o celular agora. Tente novamente.', 503);
  }
}

export async function consultarMinhasCompras(request: Request) {
  try {
    const db = ambienteComCompradores();
    if (!db) return falha('A área de compras está indisponível.', 404);
    const usuario = await usuarioComprador(request, db);
    if (!usuario) return falha('Entre para consultar suas compras.', 401);
    if (!await perfilComprador(db, usuario.id)) return falha('Confirme seu celular para ver suas compras.', 403);

    const consulta = new URL(request.url).searchParams;
    const pagina = Number(consulta.get('pagina') ?? 1);
    if (!Number.isSafeInteger(pagina) || pagina < 1 || pagina > 10000) return falha('Página inválida.', 400);
    const inicio = (pagina - 1) * 20;
    type Pedido = { id: string; metodo: string; valor_centavos: number; revisao_necessaria_em: string | null;
      cancelado_em: string | null; confirmado_em: string | null; venda_id: string | null };
    type Vinculo = { produto_nome: string; criado_em: string; ofertas_pix_asaas: Pedido };
    const { data, error } = await db.from('ofertas_pedido_comprador')
      .select('produto_nome,criado_em,ofertas_pix_asaas!inner(id,metodo,valor_centavos,revisao_necessaria_em,cancelado_em,confirmado_em,venda_id)')
      .eq('usuario_id', usuario.id).eq('ofertas_pix_asaas.empresa_id', OFFERS_COMPANY)
      .order('criado_em', { ascending: false }).order('pedido_id', { ascending: false }).range(inicio, inicio + 20).overrideTypes<Vinculo[], { merge: false }>();
    if (error || !data) throw error;

    const vendas = data.flatMap(vinculo => vinculo.ofertas_pix_asaas?.venda_id ? [vinculo.ofertas_pix_asaas.venda_id] : []);
    const statusVendas = new Map<string, { status: string; devolvido: number; quantidade: number }>();
    if (vendas.length) {
      const resultado = await db.from('marketplace_direct_sales').select('id,status,returned_quantity,quantity').eq('empresa_id', OFFERS_COMPANY).in('id', vendas);
      if (resultado.error) throw resultado.error;
      for (const venda of resultado.data ?? []) statusVendas.set(venda.id, {status:venda.status,devolvido:venda.returned_quantity,quantidade:venda.quantity});
    }

    return resposta({
      compras: data.slice(0, 20).map(vinculo => {
        const p = vinculo.ofertas_pix_asaas;
        return { id: p.id, produto: vinculo.produto_nome, criadaEm: vinculo.criado_em, metodo: p.metodo, valorCentavos: p.valor_centavos,
          status: situacaoCompra(p, statusVendas.get(p.venda_id ?? '')) };
      }),
      mais: data.length > 20,
    });
  } catch {
    return falha('Não foi possível carregar suas compras agora.', 503);
  }
}

export function situacaoCompra(p: {
  revisao_necessaria_em?: unknown; cancelado_em?: unknown; confirmado_em?: unknown;
}, venda?: { status: string; devolvido: number; quantidade: number }) {
  if (p.revisao_necessaria_em) return 'em_conferencia';
  if (p.cancelado_em || venda?.status === 'cancelled') return 'cancelado';
  if (venda && venda.devolvido > 0) return venda.devolvido >= venda.quantidade ? 'devolvido' : 'devolucao_parcial';
  return p.confirmado_em ? 'confirmado' : 'PENDING';
}
