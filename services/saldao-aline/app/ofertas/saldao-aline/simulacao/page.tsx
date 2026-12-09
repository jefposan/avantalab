import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { pagamentoLocalAtivo, estoqueSimulacao, ofertaLocal } from '../../../../pagamento-local';
import styles from '@/app/ofertas/saldao-aline/catalog.module.css';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const host = (await headers()).get('host') ?? '';
  if (!/^(localhost|127\.0\.0\.1)(:[0-9]+)?$/.test(host) || !pagamentoLocalAtivo(new URL('http://' + host))) notFound();
  return <main className={styles.page}><div className={styles.container}>
    <section className={styles.intro}><h1>Simulação de compra — estoque de teste</h1><p>Sem cobrança, sem Asaas e sem movimentação no estoque real. Os registros existem somente durante esta sessão local.</p></section>
    <section className={styles.empty}><h2>{ofertaLocal.name}</h2><p>Estoque inicial Saldão: <strong>2 unidades</strong>.</p><p>Estoque atual Saldão: <strong>{estoqueSimulacao.saldao} unidade(s)</strong>.</p><p>Estoque Online: <strong>{estoqueSimulacao.online} unidade(s)</strong>.</p><p>Vendas simuladas confirmadas: <strong>{estoqueSimulacao.vendas.length}</strong>.</p></section>
    <section className={styles.empty}><h2>Comprovantes da baixa</h2>{!estoqueSimulacao.vendas.length && <p>Nenhuma venda simulada confirmada.</p>}{estoqueSimulacao.vendas.map(venda => <article key={venda.pedido}><h3>Compra confirmada</h3><p>Pedido: {venda.pedido}</p><p>Canal: {venda.canal}. Quantidade: {venda.quantidade}.</p><p>Estoque: {venda.antes} → {venda.depois} unidade(s). Baixa única registrada.</p></article>)}</section>
    <a className={styles.buy} href={'/ofertas/saldao-aline?oferta=' + ofertaLocal.id}>Abrir compra simulada</a>
    <a className={styles.more} href="/ofertas/saldao-aline/simulacao">Atualizar estoque de teste</a>
  </div></main>;
}
