import 'server-only';

/** Expõe o CRM ainda oculto apenas na Gestão local e no perfil de teste autorizado. */
export function crmDisponivelEmTesteLocal(empresaId: string) {
  return process.env.NODE_ENV === 'development'
    && Boolean(empresaId)
    && process.env.AVANTA_CRM_TESTE_EMPRESA_ID === empresaId;
}
