import { obterRegistroModulo } from '@/app/lib/modulos-registro';

export const CRM_MODULE_ID = 'crm';
export const MANIFESTO_CRM = {
  registro: obterRegistroModulo(CRM_MODULE_ID)!,
  versaoContrato: 1,
  integracoes: { financeiro: false, ava: 'orientacao' },
} as const;
