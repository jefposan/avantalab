type FaturaVigencia = {
  id?: string | null;
  dueDate?: string | null;
  status?: string | null;
};

// A Asaas pode deixar de listar cobranças pela recorrência quando ela é encerrada.
// A fatura local continua comprovando o pagamento. Para IDs presentes nas duas
// fontes, o estado atual da Asaas prevalece, inclusive estorno ou contestação.
export function reunirFaturasDeVigencia(
  remotas: FaturaVigencia[],
  registradas: FaturaVigencia[],
): FaturaVigencia[] {
  const idsRemotos = new Set(remotas.map(fatura => fatura.id).filter(Boolean));
  return [...remotas, ...registradas.filter(fatura => fatura.id && !idsRemotos.has(fatura.id))];
}
