'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import CardExpandidoModal from '@/app/components/CardExpandidoModal';
import styles from './catalog.module.css';
import { offerMoney } from '@/app/modules/ofertas/catalog';
import { whatsappAgendamentoPedido } from './whatsapp-agendamento';
import { enderecoCheckoutCartao } from './link-checkout-cartao';
import { calcularParcelamento, taxaCartaoSimulada, type TaxaCartao } from '@/app/modules/ofertas/parcelamento-cartao';

type Status = 'PENDING' | 'confirmado' | 'cancelado' | 'em_conferencia';
type Pix = { pedido: string; payload: string; encodedImage: string };
type Props = {
  acessoToken?: string;
  onVerPedidos?: () => void;
  nomeVerificado?: string;
  oferta: string;
  nome: string;
  imagem?: string | null;
  valorCentavos?: number;
  faturaCartao?: boolean;
  taxasCartao?: {ateSeis: TaxaCartao; ateDez: TaxaCartao};
  canal: 'online' | 'saldao';
  onFechar: () => void;
  oficial?: boolean;
  pedidoRetorno?: string;
  teste?: boolean;
  metodo?: 'PIX' | 'CREDIT_CARD';
};

const endpoint = '/api/ofertas/saldao-aline/pix';

export default function PixModal({ onVerPedidos, acessoToken, nomeVerificado, oferta, nome, imagem, valorCentavos, faturaCartao = false, taxasCartao, canal, onFechar, oficial = false, pedidoRetorno, teste = false, metodo = 'PIX' }: Props) {
  const [pix, setPix] = useState<Pix | null>(null);
  const [status, setStatus] = useState<Status>('PENDING');
  const [erro, setErro] = useState('');
  const [limitePedidos, setLimitePedidos] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [pedidoCopiado, setPedidoCopiado] = useState(false);
  const numeroPedido = useRef<HTMLTextAreaElement>(null);
  const [tentativa, setTentativa] = useState(0);
  const [comprador, setComprador] = useState<{ nome: string; cpf: string } | null>(null);
  const [linkCartao, setLinkCartao] = useState('');
  const [pedidoConfirmado, setPedidoConfirmado] = useState(pedidoRetorno ?? '');
  const [parcelas, setParcelas] = useState(1);
  const acompanharParcelas = (teste || faturaCartao) && metodo === 'CREDIT_CARD' && !pedidoRetorno && valorCentavos !== undefined;
  const opcoes = acompanharParcelas ? Array.from({length: 10}, (_, i) =>
    calcularParcelamento(valorCentavos, i + 1, (i < 6 ? taxasCartao?.ateSeis : taxasCartao?.ateDez) ?? (teste ? taxaCartaoSimulada : undefined))).flatMap(opcao => opcao ? [opcao] : []) : [];
  const opcaoAtual = opcoes.find(opcao => opcao.quantidade === parcelas);
  const titulo = status === 'confirmado' ? 'Compra confirmada' : metodo === 'PIX' ? 'Pagar por Pix' : 'Pagar com cartão';
  const input = useRef<HTMLTextAreaElement>(null);
  const listaParcelas = useRef<HTMLDetailsElement>(null);
  const resumoParcelas = useRef<HTMLElement>(null);

  function selecionarParcelaComAcrescimo(quantidade: number) {
    setParcelas(quantidade);
    if (listaParcelas.current) listaParcelas.current.open = false;
    resumoParcelas.current?.focus();
  }

  useEffect(() => {
    if (oficial && !comprador && !pedidoRetorno) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let pedidoEmConsulta = '';
    let consultando = false;
    const consultarAoVoltar = () => {
      if (document.visibilityState === 'visible' && pedidoEmConsulta && !consultando) {
        void consultar(pedidoEmConsulta);
      }
    };
    const limparConsulta = () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener('focus', consultarAoVoltar);
      document.removeEventListener('visibilitychange', consultarAoVoltar);
    };
    if (metodo === 'CREDIT_CARD') {
      window.addEventListener('focus', consultarAoVoltar);
      document.addEventListener('visibilitychange', consultarAoVoltar);
    }
    const signal = () => AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]);
    const chave = 'saldao-aline:pagamento:v1:' + oferta + ':' + canal + ':' + metodo + (acompanharParcelas ? ':' + parcelas : '');
    async function consultar(pedido: string) {
      if (consultando || controller.signal.aborted) return;
      clearTimeout(timer);
      consultando = true;
      pedidoEmConsulta = pedido;
      let encerrar = false;
      try {
        const resposta = await fetch(endpoint + '?' + new URLSearchParams({ pedido }), { cache: 'no-store', signal: signal(), headers: acessoToken ? { Authorization: 'Bearer ' + acessoToken } : undefined });
        if ([401, 403, 404].includes(resposta.status)) {
          encerrar = true;
          if (!controller.signal.aborted) setErro('Não foi possível acessar este pedido. Entre na conta usada na compra e abra Minhas compras.');
          return;
        }
        if (!resposta.ok) throw new Error();
        const estado = (await resposta.json()).status as Status;
        if (!['PENDING', 'confirmado', 'cancelado', 'em_conferencia'].includes(estado)) throw new Error();
        if (controller.signal.aborted) return;
        setErro('');
        setStatus(estado);
        if (estado === 'confirmado') setPedidoConfirmado(pedido);
        encerrar = estado !== 'PENDING';
        if (encerrar) {
          setPix(null);
          setLinkCartao('');
          if (estado === 'cancelado') sessionStorage.removeItem(chave);
        }
      } catch {
        if (!controller.signal.aborted) setErro('A consulta falhou. Vamos tentar novamente em instantes.');
      } finally {
        consultando = false;
        if (encerrar) pedidoEmConsulta = '';
        if (!controller.signal.aborted && !encerrar) timer = setTimeout(() => void consultar(pedido), 2000);
      }
    }

    if (pedidoRetorno) {
      void consultar(pedidoRetorno);
      return limparConsulta;
    }

    const prazoCartao = metodo === 'CREDIT_CARD' ? AbortSignal.timeout(35_000) : undefined;
    async function gerar(id: string, restam: number) {
      try {
        const resposta = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json', ...(acessoToken ? { Authorization: 'Bearer ' + acessoToken } : {}) },
          body: JSON.stringify({ oferta, canal, tentativa: id, metodo, precoExibidoCentavos: valorCentavos, ...(acompanharParcelas ? { parcelas, totalCentavos: opcaoAtual?.total } : {}), ...comprador }), signal: prazoCartao ? AbortSignal.any([controller.signal, prazoCartao]) : signal(),
        });
        if (resposta.status === 202 && restam > 0 && !controller.signal.aborted) {
          timer = setTimeout(() => void gerar(id, restam - 1), 1500);
          return;
        }
        if (resposta.status === 202) {
          throw new Error('O Asaas ainda não confirmou a emissão da cobrança. Consulte o pedido novamente.');
        }
        const dados = await resposta.json().catch(() => null);
        if (!controller.signal.aborted) setLimitePedidos(dados?.codigo === 'limite_pedidos_pendentes');
        if (!resposta.ok) throw new Error(dados?.mensagem || 'Não foi possível iniciar o pagamento. Tente novamente.');
        if (controller.signal.aborted) return;
        if (['confirmado', 'cancelado', 'em_conferencia'].includes(dados?.status)) {
          setStatus(dados.status);
          if (dados.status === 'confirmado') setPedidoConfirmado(dados.pedido ?? '');
          if (dados.status === 'cancelado') sessionStorage.removeItem(chave);
          return;
        }
        if (!dados?.pedido || dados.status !== 'PENDING') throw new Error('O pagamento ainda está sendo preparado. Tente novamente.');
        if (metodo === 'CREDIT_CARD') {
          const url = new URL(dados.url);
          const simulacao = process.env.NODE_ENV === 'development' && teste &&
            ['localhost','127.0.0.1'].includes(location.hostname) && url.origin === location.origin &&
            url.pathname === '/ofertas/saldao-aline/cartao-teste';
          const checkout = !!enderecoCheckoutCartao(url.href);
          const fatura = faturaCartao && ['https://asaas.com','https://www.asaas.com'].includes(url.origin) &&
            /^\/i\/[a-z0-9_-]+$/i.test(url.pathname) && !url.username && !url.password;
          if (!simulacao && !checkout && !fatura) throw new Error();
          setLinkCartao(url.href);
        } else {
          if (!dados.payload || !/^[a-z0-9+/=]+$/i.test(dados.encodedImage)) throw new Error();
          setPix(dados as Pix);
        }
        await consultar(dados.pedido);

      } catch (falha) {
        if (!controller.signal.aborted) setErro(prazoCartao?.aborted
          ? 'O Asaas ainda não confirmou a emissão da cobrança. Consulte o pedido novamente.'
          : falha instanceof Error && falha.message ? falha.message : 'Não foi possível iniciar o pagamento. Tente novamente.');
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

    return limparConsulta;
  }, [acessoToken, oferta, canal, tentativa, comprador, oficial, metodo, pedidoRetorno, teste, acompanharParcelas, parcelas, opcaoAtual?.total, faturaCartao, valorCentavos]);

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

  async function copiarPedido() {
    if (!pedidoConfirmado) return;
    try { await navigator.clipboard.writeText(pedidoConfirmado); setPedidoCopiado(true); }
    catch { numeroPedido.current?.focus(); numeroPedido.current?.select(); }
  }

  function informarComprador(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setErro('');
    setComprador({ nome: nomeVerificado ?? String(form.get('nome') ?? ''), cpf: String(form.get('cpf') ?? '') });
  }

  return <CardExpandidoModal aberto rotulo={titulo} onFechar={onFechar} variante="compacto">
    <section className={styles.dialog} style={{ '--brand': '#cf0201' } as React.CSSProperties}>
      <header><h2>{titulo}</h2><button type="button" aria-label="Fechar pagamento" onClick={onFechar}>×</button></header>
      {!pedidoRetorno && status !== 'confirmado' && (linkCartao && imagem
        ? <div className={styles.produtoRedirecionamento}>
            <img src={imagem} width={72} height={72} alt="" referrerPolicy="no-referrer" />
            <p>{nome}</p>
          </div>
        : <p>{nome}</p>)}
      {teste && <p className={styles.simulationNote} role="note">Simulação — nenhuma cobrança real.</p>}
      {status === 'confirmado' && <>
        <p className={styles.purchaseSuccess} role="status"><strong>Parabéns pela sua compra!</strong><span>Seu pagamento foi confirmado.</span></p>
        {pedidoConfirmado && <div className={styles.orderNumber}>
          <label>Número do pedido<textarea ref={numeroPedido} readOnly rows={2} value={pedidoConfirmado} aria-label="Número do pedido"/></label>
          <BotaoAcaoCompacto variante="secundario" aria-label="Copiar número do pedido" onClick={()=>void copiarPedido()}>{pedidoCopiado?'Copiado':'Copiar'}</BotaoAcaoCompacto>
          {pedidoCopiado&&<span className={styles.copyFeedback} role="status">Número do pedido copiado.</span>}
        </div>}
        {pedidoConfirmado && <a className={styles.whatsapp} href={whatsappAgendamentoPedido(pedidoConfirmado)}
          target="_blank" rel="noopener noreferrer">Agendar o envio ou retirada</a>}
      </>}
      {status === 'cancelado' && <p role="status"><strong>{metodo === 'PIX' ? 'Pix expirado.' : 'Pagamento encerrado.'}</strong> A reserva foi liberada.</p>}
      {status === 'em_conferencia' && <p role="status">Pagamento em conferência. Entre em contato para acompanhar seu pedido.</p>}
      {pix && <div className={styles.pixDados}>
        <p role="status">Aguardando pagamento</p>
        <img width="164" height="164" src={'data:image/png;base64,' + pix.encodedImage} alt="QR Code Pix" />
        <label htmlFor="pix-copia-cola">Pix Copia e Cola</label>
        <textarea ref={input} id="pix-copia-cola" className={styles.shareLink} readOnly value={pix.payload} rows={2} />
        <BotaoAcaoCompacto variante="primario" onClick={() => void copiar()}>{copiado ? 'Código copiado' : 'Copiar código Pix'}</BotaoAcaoCompacto>
      </div>}
      {linkCartao && <a className={styles.buy} href={linkCartao} target="_blank" rel="noopener noreferrer">{teste ? 'Abrir simulação do cartão ↗' : 'Continuar para pagamento seguro ↗'}</a>}
      {linkCartao && !teste && <p>Ao continuar, você será direcionado para a página segura do Banco Asaas.</p>}
      {oficial && !comprador && !pedidoRetorno && <form className={styles.pagamentoComprador} onSubmit={informarComprador}>
        {acompanharParcelas&&<div className={styles.parcelamentoCartao}>
          <fieldset className={styles.opcoesParcelamento}>
            <legend>Escolha as parcelas</legend>
            <div className={styles.linhasParcelamento}>
              {opcoes.filter(opcao => opcao.quantidade <= 3).map(opcao =>
                <OpcaoParcela key={opcao.quantidade} opcao={opcao} selecionada={parcelas} onSelecionar={setParcelas}/>
              )}
            </div>
            {opcoes.some(opcao => opcao.quantidade > 3) && <details ref={listaParcelas} className={styles.maisParcelas}>
              <summary ref={resumoParcelas}>
                <span><strong>{opcaoAtual && opcaoAtual.quantidade > 3
                  ? `${opcaoAtual.quantidade}x de ${offerMoney(opcaoAtual.parcela)} com acréscimo`
                  : 'De 4x a 10x com acréscimo'}</strong>
                 <small className={styles.mostrarParcelas}>Mostrar opções</small>
                 <small className={styles.recolherParcelas}>Recolher opções</small>
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
              </summary>
              <div className={styles.linhasParcelamento}>
                {opcoes.filter(opcao => opcao.quantidade > 3).map(opcao =>
                  <OpcaoParcela key={opcao.quantidade} opcao={opcao} selecionada={parcelas} onSelecionar={selecionarParcelaComAcrescimo}/>
                )}
              </div>
            </details>}
          </fieldset>
          {opcaoAtual&&<div className={styles.resumoParcelamento} aria-live="polite">
            {opcaoAtual.quantidade > 1 && <div>
              <span>Parcelamento</span>
              <strong>{opcaoAtual.quantidade}x de {offerMoney(opcaoAtual.parcela)}</strong>
            </div>}
            {opcaoAtual.ultima !== opcaoAtual.parcela && <small>Última parcela de {offerMoney(opcaoAtual.ultima)}</small>}
            <div><span>Total</span><strong>{offerMoney(opcaoAtual.total)}</strong></div>
            <small>{opcaoAtual.acrescimo ? `Inclui ${offerMoney(opcaoAtual.acrescimo)} de acréscimo${teste ? ' simulado' : ''}` : 'Sem acréscimo'}</small>
          </div>}
        </div>}
        {!nomeVerificado && <label>Nome completo <input name="nome" required minLength={5} maxLength={120} autoComplete="name" /></label>}
        <label>CPF para emitir a cobrança pelo Asaas <input name="cpf" required inputMode="numeric" maxLength={14} autoComplete="off" /></label>
        <BotaoAcaoCompacto variante="primario" type="submit">{metodo === 'PIX' ? 'Gerar Pix' : 'Emitir pagamento no cartão'}</BotaoAcaoCompacto>
      </form>}
      {status === 'PENDING' && !pix && !linkCartao && (!oficial || comprador || pedidoRetorno) && !erro &&
        <p role="status">{pedidoRetorno ? 'Aguardando confirmação do pagamento…' : metodo === 'PIX' ? 'Gerando Pix…' : 'Preparando pagamento…'}</p>}
      {erro && <p role="alert">{erro}</p>}
      {erro && limitePedidos && onVerPedidos && <BotaoAcaoCompacto variante="primario" onClick={onVerPedidos}>Ver meus pedidos</BotaoAcaoCompacto>}
      {erro && !limitePedidos && !pix && !linkCartao && <BotaoAcaoCompacto variante="secundario" onClick={() => { setErro(''); setTentativa(n => n + 1); }}>Tentar novamente</BotaoAcaoCompacto>}
      {erro && !limitePedidos && comprador && !pix && !linkCartao && <BotaoAcaoCompacto variante="discreto" onClick={() => { setErro(''); setComprador(null); }}>Corrigir dados</BotaoAcaoCompacto>}
    </section>
  </CardExpandidoModal>;
}

function OpcaoParcela({ opcao, selecionada, onSelecionar }: {
  opcao: NonNullable<ReturnType<typeof calcularParcelamento>>;
  selecionada: number;
  onSelecionar: (quantidade: number) => void;
}) {
  const { quantidade, parcela, ultima, total, acrescimo } = opcao;
  return <label className={styles.opcaoParcela}>
    <input type="radio" name="parcelas" value={quantidade} checked={selecionada === quantidade}
      onChange={() => onSelecionar(quantidade)}/>
    <span><strong>{quantidade === 1 ? 'À vista' : `${quantidade}x de ${offerMoney(parcela)}`}</strong>
      {quantidade > 1 && <small>{ultima !== parcela ? `Última de ${offerMoney(ultima)}` : acrescimo ? 'Com acréscimo' : 'Sem juros'}</small>}
    </span>
    <span className={styles.totalOpcaoParcela}>{offerMoney(total)}</span>
  </label>;
}
