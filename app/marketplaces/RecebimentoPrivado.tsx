'use client';
import { useState, type FormEvent } from 'react';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import ModalConfirmacao from '@/app/components/ModalConfirmacao';
import type { PriceSettingsRequest } from './usePriceSettings';
import styles from './marketplaces.module.css';
type Oferta = { id: string; nome: string; canal: string; valorCentavos: number };
type Pagamento = { payload?: string; encodedImage?: string; url?: string; status?: string };
export default function RecebimentoPrivado({ companyId, carteira, atual, request, aoAtivar }: {
  companyId: string; carteira: string; atual: string; request: PriceSettingsRequest; aoAtivar: (carteira: string) => void;
}) {
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [ofertas, setOfertas] = useState<Oferta[]>([]);
  const [oferta, setOferta] = useState('');
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [metodo, setMetodo] = useState('PIX');
  const [pedidos, setPedidos] = useState<Record<string, string>>({});
  const [pedido, setPedido] = useState('');
  const [pagamento, setPagamento] = useState<Pagamento | null>(null);
  async function operar(acao: string, dados: Record<string, unknown> = {}) {
    return await request('/api/modulos/marketplaces/recebimento-pix', { method: 'PATCH', body: JSON.stringify({ empresaId: companyId, acao, ...dados }) }) as Record<string, unknown>;
  }
  async function executar(acao: () => Promise<void>) {
    if (ocupado) return;
    setOcupado(true); setErro('');
    try { await acao(); } catch (e) { setErro(e instanceof Error ? e.message : 'Não foi possível concluir. Tente novamente.'); }
    finally { setOcupado(false); }
  }
  async function ativar() { await executar(async () => {
    const resultado = await operar('ativar', { carteira });
    const conta = resultado.conta as { carteira_id?: string };
    if (conta?.carteira_id !== carteira) throw new Error('O servidor não confirmou a emissora.');
    aoAtivar(carteira); setMensagem(String(resultado.mensagem)); setConfirmar(false);
  }); }
  async function preparar() { await executar(async () => {
    const resultado = await operar('ofertas'); const lista = resultado.ofertas as Oferta[];
    setPedidos(resultado.pedidos as Record<string, string>); setOfertas(lista); setOferta(lista.length ? lista[0].id + ':' + lista[0].canal : '');
    if (!lista.length) setErro('Não há produto elegível com preço e saldo para testar.');
  }); }
  async function emitir(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); await executar(async () => {
      const id = pedido || pedidos[metodo];
      if (!id) throw new Error('Pedido privado indisponível. Prepare o teste novamente.'); setPedido(id);
      const [produto, canal] = oferta.split(':');
      const resultado = await operar('testar', { pedido: id, oferta: produto, canal, nome, cpf, metodo });
      setPagamento(resultado); setCpf('');
    });
  }
  async function consultar() { await executar(async () => {
    const resultado = await operar('consultar', { pedido });
    setPagamento(anterior => ({ ...anterior, status: String(resultado.status) }));
  }); }
  return <div>
    <div className={styles.userFormActions}>
      <BotaoAcaoCompacto type="button" variante="primario" disabled={ocupado} onClick={() => setConfirmar(true)}>{carteira === atual ? 'Conferir emissora e avisos' : 'Ativar conta preparada'}</BotaoAcaoCompacto>
      {carteira === atual && <BotaoAcaoCompacto type="button" disabled={ocupado} onClick={preparar}>Preparar teste privado</BotaoAcaoCompacto>}
    </div>
    <ModalConfirmacao aberto={confirmar} titulo="Ativar emissora do PWA" mensagem={'Ativar a carteira final ' + carteira.slice(-8) + ' e seus avisos de pagamento. A conta anterior será preservada para pedidos antigos e reversão. O checkout público continuará fechado.'} textoConfirmar="Ativar emissora" carregando={ocupado} variante="primaria" aoConfirmar={ativar} aoCancelar={() => setConfirmar(false)} />
    {mensagem && <p role="status">{mensagem}</p>}
    {ofertas.length > 0 && !pagamento && <form className={styles.userForm} onSubmit={emitir}>
      <p>Teste privado com cobrança real. Você efetua o pagamento no banco ou no Asaas. A confirmação registra a venda e baixa o estoque do produto escolhido.</p>
      <label>Produto <select value={oferta} onChange={e => setOferta(e.target.value)} disabled={ocupado || !!pedido}>{ofertas.map(item => <option key={item.id + ':' + item.canal} value={item.id + ':' + item.canal}>{item.nome} — {item.canal} — {(item.valorCentavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</option>)}</select></label>
      <label>Nome completo do pagador <input required value={nome} onChange={e => setNome(e.target.value)} disabled={ocupado || !!pedido} autoComplete="name" /></label>
      <label>CPF do pagador <input required value={cpf} onChange={e => setCpf(e.target.value)} disabled={ocupado} inputMode="numeric" autoComplete="off" /></label>
      <label>Forma de pagamento <select value={metodo} onChange={e => setMetodo(e.target.value)} disabled={ocupado || !!pedido}><option value="PIX">Pix</option><option value="CREDIT_CARD">Cartão no Asaas</option></select></label>
      <BotaoAcaoCompacto type="submit" variante="primario" disabled={ocupado}>{ocupado ? 'Preparando…' : pedido ? 'Retomar mesma cobrança privada' : 'Emitir cobrança privada'}</BotaoAcaoCompacto>
    </form>}
    {pagamento && <div>
      <p role="status">Pedido privado: {pedido}. Situação: {pagamento.status === 'confirmado' ? 'Pagamento confirmado' : pagamento.status}.</p>
      {pagamento.status !== 'confirmado' && pagamento.encodedImage && <img src={'data:image/png;base64,' + pagamento.encodedImage} alt="QR Code do pagamento privado" width={220} height={220} />}
      {pagamento.status !== 'confirmado' && pagamento.payload && <label>Pix copia e cola <textarea readOnly value={pagamento.payload} /></label>}
      {pagamento.status !== 'confirmado' && pagamento.url && <p><a href={pagamento.url} target="_blank" rel="noreferrer">Abrir pagamento privado no Asaas</a></p>}
      <BotaoAcaoCompacto type="button" disabled={ocupado} onClick={consultar}>{ocupado ? 'Consultando…' : 'Conferir pagamento'}</BotaoAcaoCompacto>
      <p>O checkout público continua fechado.</p>
    </div>}
    {erro && <p role="alert">{erro}</p>}
  </div>;
}
