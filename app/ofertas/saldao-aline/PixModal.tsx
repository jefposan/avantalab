'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import styles from './catalog.module.css';

type Status = 'PENDING' | 'confirmado' | 'cancelado' | 'em_conferencia';
type Pix = { pedido: string; payload: string; encodedImage: string };
type Props = {
  oferta: string;
  nome: string;
  canal: 'online' | 'saldao';
  onFechar: () => void;
  oficial?: boolean;
  metodo?: 'PIX' | 'CREDIT_CARD';
};

const endpoint = '/api/ofertas/saldao-aline/pix';

export default function PixModal({ oferta, nome, canal, onFechar, oficial = false, metodo = 'PIX' }: Props) {
  const [pix, setPix] = useState<Pix | null>(null);
  const [status, setStatus] = useState<Status>('PENDING');
  const [erro, setErro] = useState('');
  const [copiado, setCopiado] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [comprador, setComprador] = useState<{ nome: string; cpf: string } | null>(null);
  const [linkCartao, setLinkCartao] = useState('');
  const titulo = metodo === 'PIX' ? 'Pagar por Pix' : 'Pagar com cartão';
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (oficial && !comprador) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const signal = () => AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]);
    const chave = 'saldao-aline:pagamento:v1:' + oferta + ':' + canal + ':' + metodo;
    async function consultar(pedido: string) {
      let encerrar = false;
      try {
        const resposta = await fetch(endpoint + '?' + new URLSearchParams({ pedido }), { cache: 'no-store', signal: signal() });
        if (!resposta.ok) throw new Error();
        const estado = (await resposta.json()).status as Status;
        if (!['PENDING', 'confirmado', 'cancelado', 'em_conferencia'].includes(estado)) throw new Error();
        if (controller.signal.aborted) return;
        setErro('');
        setStatus(estado);
        encerrar = estado !== 'PENDING';
        if (encerrar) {
          setPix(null);
          setLinkCartao('');
          if (estado === 'cancelado') sessionStorage.removeItem(chave);
        }
      } catch {
        if (!controller.signal.aborted) setErro('A consulta falhou. Vamos tentar novamente em instantes.');
      } finally {
        if (!controller.signal.aborted && !encerrar) timer = setTimeout(() => void consultar(pedido), 2000);
      }
    }

    async function gerar(id: string, restam: number) {
      try {
        const resposta = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ oferta, canal, tentativa: id, metodo, ...comprador }), signal: signal(),
        });
        if (resposta.status === 202 && restam > 0 && !controller.signal.aborted) {
          timer = setTimeout(() => void gerar(id, restam - 1), 1500);
          return;
        }
        const dados = await resposta.json().catch(() => null);
        if (!resposta.ok) throw new Error(dados?.mensagem || 'Não foi possível iniciar o pagamento. Tente novamente.');
        if (controller.signal.aborted) return;
        if (['confirmado', 'cancelado', 'em_conferencia'].includes(dados?.status)) {
          setStatus(dados.status);
          if (dados.status === 'cancelado') sessionStorage.removeItem(chave);
          return;
        }
        if (!dados?.pedido || dados.status !== 'PENDING') throw new Error('O pagamento ainda está sendo preparado. Tente novamente.');
        if (metodo === 'CREDIT_CARD') {
          const url = new URL(dados.url);
          if (url.origin !== 'https://asaas.com' || url.pathname !== '/checkoutSession/show') throw new Error();
          setLinkCartao(url.href);
        } else {
          if (!dados.payload || !/^[a-z0-9+/=]+$/i.test(dados.encodedImage)) throw new Error();
          setPix(dados as Pix);
        }
        await consultar(dados.pedido);

      } catch (falha) {
        if (!controller.signal.aborted) setErro(falha instanceof Error && falha.message ? falha.message : 'Não foi possível iniciar o pagamento. Tente novamente.');
      }
    }

    try {
      let id = sessionStorage.getItem(chave);
      if (!id) {
        id = crypto.randomUUID();
        sessionStorage.setItem(chave, id);
      }
      void gerar(id, 8);
    } catch {
      timer = setTimeout(() => setErro('Não foi possível iniciar a compra neste navegador.'), 0);
    }

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [oferta, canal, tentativa, comprador, oficial, metodo]);

  async function copiar() {
    if (!pix) return;
    try {
      await navigator.clipboard.writeText(pix.payload);
      setCopiado(true);
    } catch {
      input.current?.focus();
      input.current?.select();
    }
  }

  function informarComprador(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setErro('');
    setComprador({ nome: String(form.get('nome') ?? ''), cpf: String(form.get('cpf') ?? '') });
  }

  return <CardExpandidoModal aberto rotulo={titulo} onFechar={onFechar} variante="compacto">
    <section className={styles.dialog} style={{ '--brand': '#cf0201' } as React.CSSProperties}>
      <header><h2>{titulo}</h2><button type="button" aria-label="Fechar pagamento" onClick={onFechar}>×</button></header>
      <p>{nome}</p>
      {status === 'confirmado' && <p role="status"><strong>Pagamento confirmado.</strong> Obrigado pela compra! Entre em contato para combinar a entrega.</p>}
      {status === 'cancelado' && <p role="status"><strong>{metodo === 'PIX' ? 'Pix expirado.' : 'Pagamento encerrado.'}</strong> A reserva foi liberada.</p>}
      {status === 'em_conferencia' && <p role="status">Pagamento em conferência. Entre em contato para acompanhar seu pedido.</p>}
      {pix && <div className={styles.pixDados}>
        <p role="status">Aguardando pagamento</p>
        <img width="164" height="164" src={'data:image/png;base64,' + pix.encodedImage} alt="QR Code Pix" />
        <label htmlFor="pix-copia-cola">Pix Copia e Cola</label>
        <textarea ref={input} id="pix-copia-cola" className={styles.shareLink} readOnly value={pix.payload} rows={2} />
        <BotaoAcaoCompacto variante="primario" onClick={() => void copiar()}>{copiado ? 'Código copiado' : 'Copiar código Pix'}</BotaoAcaoCompacto>
      </div>}
      {linkCartao && <a className={styles.buy} href={linkCartao} target="_blank" rel="noopener noreferrer">Continuar no Asaas ↗</a>}
      {oficial && !comprador && <form className={styles.pagamentoComprador} onSubmit={informarComprador}>
        <label>Nome completo <input name="nome" required minLength={5} maxLength={120} autoComplete="name" /></label>
        <label>CPF <input name="cpf" required inputMode="numeric" maxLength={14} autoComplete="off" /></label>
        <BotaoAcaoCompacto variante="primario" type="submit">Continuar</BotaoAcaoCompacto>
      </form>}
      {status === 'PENDING' && !pix && !linkCartao && (!oficial || comprador) && !erro &&
        <p role="status">{metodo === 'PIX' ? 'Gerando Pix…' : 'Preparando pagamento…'}</p>}
      {erro && <p role="alert">{erro}</p>}
      {erro && !pix && !linkCartao && <BotaoAcaoCompacto variante="secundario" onClick={() => { setErro(''); setTentativa(n => n + 1); }}>Tentar novamente</BotaoAcaoCompacto>}
      {erro && comprador && !pix && !linkCartao && <BotaoAcaoCompacto variante="discreto" onClick={() => { setErro(''); setComprador(null); }}>Corrigir dados</BotaoAcaoCompacto>}
    </section>
  </CardExpandidoModal>;
}
