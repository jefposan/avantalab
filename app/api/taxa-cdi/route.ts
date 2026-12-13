import { NextResponse } from 'next/server';

// Consulta pública simples, próxima à origem brasileira; não depende de APIs Node.js.
export const runtime = 'edge';
export const preferredRegion = 'gru1';

type RegistroSgs = { data?: string; valor?: string };

const URL_CDI_DIARIO = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados/ultimos/10?formato=json';
const DIAS_UTEIS_ANO = 252;

export async function GET() {
  let etapa = 'consulta';
  let statusOrigem: number | null = null;
  let tipoConteudo: string | null = null;
  try {
    const resposta = await fetch(URL_CDI_DIARIO, {
      // Cache público somente após validar os dados; não guardar respostas brutas inválidas.
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    statusOrigem = resposta.status;
    tipoConteudo = resposta.headers.get('content-type')?.split(';')[0]?.slice(0, 80) ?? null;
    if (!resposta.ok) throw new Error(`BCB respondeu ${resposta.status}`);

    etapa = 'leitura_json';
    const dados: unknown = await resposta.json();
    etapa = 'validacao';
    if (!Array.isArray(dados) || !dados.length) throw new Error('Série CDI sem registros válidos');
    const registros = dados as RegistroSgs[];
    const ultimo = registros.at(-1);
    const taxaDiaria = Number(String(ultimo?.valor ?? '').replace(',', '.'));
    if (typeof ultimo?.data !== 'string' || !ultimo.data.trim() || !Number.isFinite(taxaDiaria) || taxaDiaria <= 0) throw new Error('Série CDI sem valor válido');

    const taxaAnualPercentual = (Math.pow(1 + taxaDiaria / 100, DIAS_UTEIS_ANO) - 1) * 100;
    if (!Number.isFinite(taxaAnualPercentual)) throw new Error('Taxa CDI anual inválida');
    return NextResponse.json(
      { fonte: 'Banco Central do Brasil — SGS 12', referencia: ultimo.data, taxaDiariaPercentual: taxaDiaria, taxaAnualPercentual, convencao: `${DIAS_UTEIS_ANO} dias úteis` },
      { headers: { 'Cache-Control': 'public, s-maxage=43200, stale-while-revalidate=86400' } },
    );
  } catch (erro) {
    const detalhe = erro as { name?: unknown; code?: unknown; cause?: { code?: unknown } } | null;
    const codigoBruto = detalhe?.cause?.code ?? detalhe?.code;
    const codigosPermitidos = new Set(['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNREFUSED', 'UND_ERR_CONNECT_TIMEOUT']);
    const codigo = detalhe?.name === 'TimeoutError' || detalhe?.name === 'AbortError'
      ? 'TIMEOUT'
      : typeof codigoBruto === 'string' && codigosPermitidos.has(codigoBruto) ? codigoBruto : 'FALHA_CONSULTA';
    console.error('[taxa-cdi] Falha na consulta ao Banco Central.', { etapa, statusOrigem, tipoConteudo, codigo });
    return NextResponse.json({ erro: 'Não foi possível atualizar a Taxa DI agora.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
