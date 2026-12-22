'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import '@/app/components/CadastroSocial.css';
import BotoesSociaisAcesso from '@/app/components/BotoesSociaisAcesso';
import LoadingPontos from '@/app/components/LoadingPontos';
import { normalizarEmail } from '@/app/lib/email';
import { offerMoney } from '@/app/modules/ofertas/catalog';
import { apiComprador, authComprador } from './comprador-cliente';
import modalStyles from './catalog.module.css';
import styles from './conta-comprador.module.css';

export type PerfilComprador = { nome: string; verificado: boolean };
export const intencaoComprador = 'avanta-saldao-intencao-acesso';
export type RascunhoComprador = { nome: string; celular: string; aceite: boolean };
const dataCompra = new Intl.DateTimeFormat('pt-BR', {dateStyle:'short', timeZone:'America/Sao_Paulo'});
const statusCompra: Record<string,string> = {
  PENDING: 'Aguardando pagamento', confirmado: 'Pagamento confirmado', cancelado: 'Cancelado',
  em_conferencia: 'Pagamento em conferência', devolvido: 'Devolvido', devolucao_parcial: 'Devolução parcial',
};

const situacoesComDetalhes = ['confirmado', 'PENDING', 'em_conferencia', 'cancelado'];

type Compra = { id: string; produto: string; criadaEm: string; metodo: 'PIX' | 'CREDIT_CARD'; valorCentavos: number; status: string };
type Props = {
  sessao: Session | null;
  perfil: PerfilComprador | null;
  inicializando: boolean;
  erroAcesso: string;
  destino: 'comprar' | 'historico' | 'retorno';
  rascunho: React.RefObject<RascunhoComprador | null>;
  aoAtualizar: (perfil: PerfilComprador) => void;
  aoFechar: () => void;
  aoAbrirPedido: (id: string, metodo: Compra['metodo']) => void;
};

export default function ContaComprador({ sessao, perfil, inicializando, erroAcesso, destino, rascunho: cadastro, aoAtualizar, aoFechar, aoAbrirPedido }: Props) {
  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [sms, setSms] = useState(false);
  const [exibirSenha, setExibirSenha] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [social, setSocial] = useState<'google' | 'apple' | null>(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [historico, setHistorico] = useState<{ compras: Compra[]; mais: boolean } | null>(null);
  const [pagina, setPagina] = useState(1);
  const [reenvio, setReenvio] = useState(0);
  const [agora, setAgora] = useState(() => Date.now());
  const [recarregar, setRecarregar] = useState(0);
  const bloqueio = useRef(false);
  const titulo = !sessao ? modo === 'cadastro' ? 'Criar conta' : 'Entrar' :
    !perfil?.verificado ? 'Confirme seu celular' : 'Minhas compras';
  const token = sessao?.access_token;
  const historicoAtivo = !!perfil?.verificado && destino === 'historico';

  useEffect(() => {
    if (!social) return;
    const timer = setTimeout(() => {
      sessionStorage.removeItem(intencaoComprador);
      bloqueio.current = false;
      setSocial(null);
      setErro('O login não abriu. Tente novamente.');
    }, 20000);
    return () => clearTimeout(timer);
  }, [social]);
  useEffect(() => {
    if (reenvio <= Date.now()) return;
    const timer = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [reenvio]);
  useEffect(() => {
    if (!historicoAtivo || !token) return;
    const controller = new AbortController();
    void apiComprador<{ compras: Compra[]; mais: boolean }>('/minhas-compras', token, { signal: controller.signal }, '?pagina=' + pagina)
      .then(dados => { if (!controller.signal.aborted) setHistorico(dados); })
      .catch(e => { if (!controller.signal.aborted) setErro(e.message); });
    return () => controller.abort();
  }, [historicoAtivo, token, pagina, recarregar]);

  async function operar(acao: () => Promise<void>) {
    if (bloqueio.current) return;
    bloqueio.current = true;
    setOcupado(true);
    setErro('');
    try { await acao(); }
    catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível continuar.'); }
    finally { bloqueio.current = false; setOcupado(false); }
  }

  function autenticar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const email = normalizarEmail(String(form.get('email') ?? ''));
    const password = String(form.get('senha') ?? '');
    setAviso('');
    void operar(async () => {
      const auth = authComprador().auth;
      if (modo === 'cadastro') {
        if (password !== form.get('confirmarSenha')) throw new Error('As senhas digitadas precisam ser iguais.');
        const dados = { nome: String(form.get('nome') ?? ''), celular: String(form.get('celular') ?? ''), aceite: form.has('aceite') };
        const retorno = new URL('/ofertas/saldao-aline', window.location.origin);
        retorno.searchParams.set('acesso', 'comprador');
        cadastro.current = dados;
        const { data, error } = await auth.signUp({ email, password, options: { emailRedirectTo: retorno.href } });
        if (error) {
          cadastro.current = null;
          throw new Error('Não foi possível criar a conta. Confira os dados ou entre se já tiver cadastro.');
        }
        if (!data.session) {
          setModo('login');
          setAviso('Conta solicitada. Se receber um e-mail de confirmação, abra o link. Depois entre e valide seu celular por SMS.');
        }
      } else {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw new Error('Confira seu e-mail e sua senha e tente novamente.');
      }
    });
  }

  async function entrarSocial(provedor: 'google' | 'apple') {
    if (bloqueio.current || social) return;
    bloqueio.current = true;
    setSocial(provedor);
    setErro('');
    try {
      const atual = new URL(window.location.href);
      const retorno = new URL('/ofertas/saldao-aline', atual.origin);
      retorno.searchParams.set('acesso', 'comprador');
      sessionStorage.setItem(intencaoComprador, JSON.stringify({
        destino, expiracao: Date.now() + 10 * 60_000,
        oferta: atual.searchParams.get('oferta'), pagamento: atual.searchParams.get('pagamento'),
        compra: atual.searchParams.get('compra'),
        metodo: atual.searchParams.get('metodo'),
      }));
      const { error } = await authComprador().auth.signInWithOAuth({ provider: provedor, options: { redirectTo: retorno.href } });
      if (error) throw error;
    } catch {
      sessionStorage.removeItem(intencaoComprador);
      setErro('Não foi possível abrir o login. Tente novamente.');
      setSocial(null);
      bloqueio.current = false;
    }
  }

  function enviarSms(dados: { nome: string; celular: string; aceite: boolean }) {
    if (!token) return;
    void operar(async () => {
      const r = await apiComprador<{ verificado?: boolean }>('/conta', token, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...dados, acao: 'enviar' }),
      });
      if (r.verificado) return aoAtualizar(await apiComprador<PerfilComprador>('/conta', token));
      cadastro.current = dados;
      setSms(true);
      setAgora(Date.now());
      setReenvio(Date.now() + 60_000);
    });
  }

  function confirmarSms(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!token) return;
    const codigo = String(new FormData(evento.currentTarget).get('codigo') ?? '');
    void operar(async () => {
      await apiComprador('/conta', token, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acao: 'confirmar', codigo }) });
      aoAtualizar(await apiComprador<PerfilComprador>('/conta', token));
    });
  }

  const segundos = Math.max(0, Math.ceil((reenvio - agora) / 1000));
  const termo = <label className={styles.termo}><input type="checkbox" name="aceite" required defaultChecked={cadastro.current?.aceite}/>
    <span>Li e aceito os <a href="/ofertas/saldao-aline/informacoes/termos" target="_blank" rel="noopener noreferrer">termos</a> e a <a href="/ofertas/saldao-aline/informacoes/privacidade" target="_blank" rel="noopener noreferrer">política de privacidade</a>.</span></label>;
  const camposPerfil = <>
    <label>Nome completo<input name="nome" autoComplete="name" minLength={5} maxLength={120} required
      defaultValue={cadastro.current?.nome ?? sessao?.user.user_metadata?.full_name ?? ''}/></label>
    <label>Celular com DDD<input name="celular" type="tel" autoComplete="tel-national" maxLength={17} required
      defaultValue={cadastro.current?.celular ?? ''}/></label>
  </>;

  return <CardExpandidoModal aberto rotulo={titulo} onFechar={aoFechar} variante="compacto">
    <section className={historicoAtivo ? `${modalStyles.dialog} ${styles.painelHistorico}` : modalStyles.dialog}>
      <header className={historicoAtivo ? styles.cabecalhoHistorico : undefined}><h2>{titulo}</h2><button type="button" aria-label="Fechar" onClick={aoFechar}>×</button></header>
      <div className={historicoAtivo ? styles.conteudoHistorico : `${styles.conteudo} ${styles.acesso}`}>
        {(erro || erroAcesso) && <p role="alert">{erro || erroAcesso}</p>}
        {aviso && <p role="status">{aviso}</p>}
        {social || inicializando ? <p role="status"><LoadingPontos/> Preparando acesso…</p> : !sessao ? <>
          <form onSubmit={autenticar} key={modo} aria-busy={ocupado}>
            {modo === 'cadastro' && camposPerfil}
            <label>E-mail<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
            <label>Senha<input name="senha" type={exibirSenha ? 'text' : 'password'}
              autoComplete={modo === 'cadastro' ? 'new-password' : 'current-password'} minLength={modo === 'cadastro' ? 8 : 1} maxLength={128} required/></label>
            {modo === 'cadastro' && <label>Confirmar senha<input name="confirmarSenha" type={exibirSenha ? 'text' : 'password'}
              autoComplete="new-password" minLength={8} maxLength={128} required/></label>}
            <BotaoAcaoCompacto variante="discreto" aria-pressed={exibirSenha} onClick={() => setExibirSenha(x => !x)}>
              {exibirSenha ? 'Ocultar senha' : 'Mostrar senha'}
            </BotaoAcaoCompacto>
            {modo === 'cadastro' && termo}
            <BotaoAcaoCompacto type="submit" variante="primario" disabled={ocupado}>{ocupado ? 'Aguarde…' : titulo}</BotaoAcaoCompacto>
          </form>
          <BotoesSociaisAcesso compacto modo={modo} authLoading={ocupado}
            handleGoogleLogin={() => void entrarSocial('google')} handleAppleLogin={() => void entrarSocial('apple')}/>
          <BotaoAcaoCompacto variante="discreto" disabled={ocupado} onClick={() => { setErro(''); setModo(modo === 'login' ? 'cadastro' : 'login'); }}>
            {modo === 'login' ? 'Criar conta' : 'Já tenho conta'}
          </BotaoAcaoCompacto>
        </> : !perfil?.verificado ? <>
          {sms ? <form onSubmit={confirmarSms}>
            <label>Código do SMS<input name="codigo" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{4,10}" required autoFocus/></label>
            <BotaoAcaoCompacto type="submit" variante="primario" disabled={ocupado}>{ocupado ? 'Validando…' : 'Confirmar celular'}</BotaoAcaoCompacto>
            <BotaoAcaoCompacto disabled={ocupado || segundos > 0} onClick={() => { if (cadastro.current) enviarSms(cadastro.current); }}>
              {segundos ? `Reenviar em ${segundos}s` : 'Reenviar código'}</BotaoAcaoCompacto>
            <BotaoAcaoCompacto variante="discreto" onClick={() => { setErro(''); setSms(false); }}>Corrigir celular</BotaoAcaoCompacto>
          </form> : <form onSubmit={evento => {
            evento.preventDefault();
            const form = new FormData(evento.currentTarget);
            enviarSms({ nome: String(form.get('nome') ?? ''), celular: String(form.get('celular') ?? ''), aceite: form.has('aceite') });
          }}>
            <p>Vamos enviar um código por SMS para proteger sua conta e suas compras.</p>
            {camposPerfil}{termo}
            <BotaoAcaoCompacto type="submit" variante="primario" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar código por SMS'}</BotaoAcaoCompacto>
          </form>}
          <BotaoAcaoCompacto variante="discreto" disabled={ocupado} onClick={() => void authComprador().auth.signOut({ scope: 'local' })}>Sair</BotaoAcaoCompacto>
        </> : historicoAtivo && <>
          {!historico && !erro && <p role="status"><LoadingPontos/> Carregando suas compras…</p>}
          {erro && <BotaoAcaoCompacto onClick={() => {setErro(''); setRecarregar(x => x + 1);}}>Tentar novamente</BotaoAcaoCompacto>}
          {historico?.compras.length === 0 && <p>Você ainda não tem compras nesta conta.</p>}
          {!!historico?.compras.length && <ul key={pagina} className={styles.historico}>
            {historico.compras.map(compra => {
              const abreDetalhes = situacoesComDetalhes.includes(compra.status);
              const Linha = abreDetalhes ? 'button' : 'div';
              return <li key={compra.id}>
                <Linha className={styles.linhaPedido} {...(abreDetalhes ? {
                  type: 'button', onClick: () => aoAbrirPedido(compra.id, compra.metodo),
                } : {})}>
                  <span className={styles.resumoPedido}>
                    <strong>{compra.produto}</strong>
                    <span className={styles.situacaoPedido} data-situacao={compra.status}>{statusCompra[compra.status] ?? 'Em andamento'}</span>
                  </span>
                  <span className={styles.valoresPedido}>
                    <strong>{offerMoney(compra.valorCentavos)}</strong>
                    <time dateTime={compra.criadaEm}>{dataCompra.format(new Date(compra.criadaEm))}</time>
                  </span>
                  {abreDetalhes && <span className={styles.setaPedido} aria-hidden="true" />}
                </Linha>
              </li>;
            })}
          </ul>}
          <footer className={styles.acoesHistorico}>
            {(pagina > 1 || historico?.mais) && <nav className={styles.paginacao} aria-label="Páginas de compras">
              <BotaoAcaoCompacto variante="discreto" disabled={pagina <= 1} onClick={() => {setHistorico(null); setPagina(x => x - 1);}}>Anterior</BotaoAcaoCompacto>
              <span aria-live="polite">Página {pagina}</span>
              <BotaoAcaoCompacto variante="discreto" disabled={!historico?.mais} onClick={() => {setHistorico(null); setPagina(x => x + 1);}}>Próxima</BotaoAcaoCompacto>
            </nav>}
            <BotaoAcaoCompacto variante="discreto" onClick={() => void authComprador().auth.signOut({ scope: 'local' })}>Sair</BotaoAcaoCompacto>
          </footer>
        </>}
      </div>
    </section>
  </CardExpandidoModal>;
}
