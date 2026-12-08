export type VendedorPublico = {
  nome: string;
  documento: string;
  endereco: string;
  email: string;
};

export function lerVendedorPublico(): VendedorPublico | null {
  const { SALDAO_VENDEDOR_PUBLICO_NOME: nome, SALDAO_VENDEDOR_PUBLICO_DOCUMENTO: documento,
    SALDAO_VENDEDOR_PUBLICO_ENDERECO: endereco, SALDAO_VENDEDOR_PUBLICO_EMAIL: email } = process.env;
  return nome && documento && endereco && email ? { nome, documento, endereco, email } : null;
}
