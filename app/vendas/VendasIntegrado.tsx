'use client';
import { DANFE_LABEL_REQUEST, MAX_DANFE_LABEL_PDF_BYTES } from './lib/nfe-label-bridge';
import { normalizeDanfeLabelOptions } from './lib/nfe-label-options.mjs';
import {CUSTOMER_IMPORT_REQUEST} from '@/app/vendas/lib/customer-excel-contract.mjs';
import type {CommercialOverview} from './lib/server/commercial-overview.mjs';
import {validOverviewPeriod} from './lib/commercial-overview-period.mjs';
import {COMMERCIAL_CUSTOMER_PAGE_SIZE, fetchCommercialPages} from './lib/commercial-pages.mjs';
import { COMPANY_PROFILE_SAVE_REQUEST, COMPANY_PROFILE_SAVE_RESPONSE, saveCompanyProfile } from './lib/company-profile-save.mjs';

import { FISCAL_CHECKOUT_REQUEST_TYPE, FISCAL_CHECKOUT_RESPONSE_TYPE } from './lib/fiscal-checkout.mjs';
import { destinoInicioModulo } from '@/app/lib/retorno-modulos';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import RodapeAvanta from '@/app/components/RodapeAvanta';
import { apagarMarcadoresDePreparacao, PARAMETRO_PREPARACAO_ACESSO } from '@/app/lib/origem-preparacao';
import TransicaoNavegacaoInterna from '@/app/components/TransicaoNavegacaoInterna';
import { consumirNavegacaoModulo, criarRotaTrocaModulo, MENSAGEM_MODULO_PRONTO, MENSAGEM_TROCA_MODULO, MENSAGEM_VENDAS_HERO_PRONTA, solicitarRetornoAoModuloHospedeiro, solicitarTrocaAoHospedeiro, type ContextoNavegacaoModulo, type TrocaModulo } from '@/app/lib/navegacao-modulos';
import type { CatalogoVendasDTO } from '@/app/modules/vendas/types';
import { CODIGOS_PERMISSOES_VENDAS } from '@/app/modules/vendas/permissions';
import { RECEIVABLE_MOVE_REQUEST_TYPE, RECEIVABLE_MOVE_RESPONSE_TYPE, RECEIVABLE_READY_TYPE, RECEIVABLE_SNAPSHOT_TYPE, parseReceivableSnapshot } from '@/app/vendas/lib/commercial-receivable-bridge.mjs';
import { STOCK_MOVE_REQUEST_TYPE, STOCK_MOVE_RESPONSE_TYPE, STOCK_READY_TYPE, STOCK_SNAPSHOT_TYPE } from '@/app/vendas/lib/commercial-stock-bridge.mjs';
import { COMMERCIAL_SERVICE_WORKFLOW_REQUEST_TYPE, COMMERCIAL_SERVICE_WORKFLOW_RESPONSE_TYPE } from '@/app/vendas/lib/commercial-service-workflow-bridge.mjs';
import { COMMERCIAL_ORDER_WORKFLOW_REQUEST_TYPE, COMMERCIAL_ORDER_WORKFLOW_RESPONSE_TYPE, createCommercialOrderWorkflowRequest, isCommercialOrderVersionConflict } from '@/app/vendas/lib/commercial-order-bridge.mjs';
import { SERVICE_ATTACHMENT_OPEN_REQUEST_TYPE, SERVICE_ATTACHMENT_OPEN_RESPONSE_TYPE, SERVICE_ATTACHMENT_UPLOAD_REQUEST_TYPE, SERVICE_ATTACHMENT_UPLOAD_RESPONSE_TYPE } from '@/app/vendas/lib/commercial-service-attachment-bridge.mjs';
import { CUSTOMER_RETRY_TYPE, CUSTOMER_SAVE_REQUEST_TYPE, CUSTOMER_SAVE_RESPONSE_TYPE, CUSTOMER_SNAPSHOT_TYPE, OPERATION_READY_TYPE, OPERATION_SAVE_REQUEST_TYPE, OPERATION_SAVE_RESPONSE_TYPE, OPERATION_SNAPSHOT_TYPE, SUPPLIER_READY_TYPE, SUPPLIER_SAVE_REQUEST_TYPE, SUPPLIER_SAVE_RESPONSE_TYPE, SUPPLIER_SNAPSHOT_TYPE } from '@/app/vendas/lib/commercial-party-bridge.mjs';
import { FISCAL_PROFILE_READY_TYPE, FISCAL_PROFILE_SAVE_REQUEST_TYPE, FISCAL_PROFILE_SAVE_RESPONSE_TYPE, FISCAL_PROFILE_SNAPSHOT_TYPE } from '@/app/vendas/lib/fiscal-profile-bridge.mjs';
import { STANDALONE_FISCAL_SAVE_REQUEST_TYPE, STANDALONE_FISCAL_SAVE_RESPONSE_TYPE } from '@/app/vendas/lib/fiscal-documents-bridge.mjs';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FISCAL_STATUS_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_STATUS_REQUEST_V1';
const FISCAL_STATUS_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_STATUS_RESPONSE_V1';
const FISCAL_DOWNLOAD_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_DOWNLOAD_REQUEST_V1';
const FISCAL_DOWNLOAD_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_DOWNLOAD_RESPONSE_V1';
const FISCAL_PREPARE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_PREPARE_REQUEST_V1';
const FISCAL_PREPARE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_PREPARE_RESPONSE_V1';
const FISCAL_VALIDATE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_VALIDATE_REQUEST_V1';
const FISCAL_VALIDATE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_VALIDATE_RESPONSE_V1';
const FISCAL_NUMBER_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_NUMBER_REQUEST_V1';
const FISCAL_NUMBER_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_NUMBER_RESPONSE_V1';
const FISCAL_ISSUE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_ISSUE_REQUEST_V1';
const FISCAL_ISSUE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_ISSUE_RESPONSE_V1';
const FISCAL_CORRECTION_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_CORRECTION_REQUEST_V1';
const FISCAL_DELETE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_DELETE_REQUEST_V1';
const FISCAL_DELETE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_DELETE_RESPONSE_V1';
const FISCAL_CORRECTION_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_CORRECTION_RESPONSE_V1';
const FISCAL_CANCELLATION_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_CANCELLATION_REQUEST_V1';
const FISCAL_CANCELLATION_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_CANCELLATION_RESPONSE_V1';
const FISCAL_CERTIFICATE_STATUS_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_CERTIFICATE_STATUS_REQUEST_V1';
const FISCAL_CERTIFICATE_STATUS_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_CERTIFICATE_STATUS_RESPONSE_V1';
const FISCAL_CERTIFICATE_INSTALL_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_CERTIFICATE_INSTALL_REQUEST_V1';
const FISCAL_CERTIFICATE_INSTALL_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_CERTIFICATE_INSTALL_RESPONSE_V1';
const FISCAL_CERTIFICATE_ACTIVATE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_CERTIFICATE_ACTIVATE_REQUEST_V1';
const FISCAL_CERTIFICATE_ACTIVATE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_CERTIFICATE_ACTIVATE_RESPONSE_V1';
const FISCAL_RULES_READY_TYPE = 'AVANTALAB_VENDAS_FISCAL_RULES_READY_V1';
const FISCAL_RULES_SNAPSHOT_TYPE = 'AVANTALAB_VENDAS_FISCAL_RULES_SNAPSHOT_V1';
const FISCAL_RULES_SAVE_REQUEST_TYPE = 'AVANTALAB_VENDAS_FISCAL_RULES_SAVE_REQUEST_V1';
const FISCAL_RULES_SAVE_RESPONSE_TYPE = 'AVANTALAB_VENDAS_FISCAL_RULES_SAVE_RESPONSE_V1';
const FISCAL_DOCUMENTS_MESSAGE_TYPE = 'AVANTALAB_VENDAS_FISCAL_DOCUMENTS_V1';
const ACCESS_READY_MESSAGE_TYPE = 'AVANTALAB_VENDAS_ACCESS_READY_V1';
const ACCESS_SNAPSHOT_MESSAGE_TYPE = 'AVANTALAB_VENDAS_ACCESS_SNAPSHOT_V1';
const ACCESS_SAVE_REQUEST_MESSAGE_TYPE = 'AVANTALAB_VENDAS_ACCESS_SAVE_REQUEST_V1';
const ACCESS_SAVE_RESPONSE_MESSAGE_TYPE = 'AVANTALAB_VENDAS_ACCESS_SAVE_RESPONSE_V1';
const RETURN_TO_MANAGEMENT_MESSAGE_TYPE = 'AVANTALAB_VENDAS_RETURN_TO_MANAGEMENT_V1';
const ESCRITA_PERMISSOES_HABILITADA = true;
const PERFIS_MODULO = ['gestor_master', 'administrador', 'operador_completo', 'operador_simples'] as const;
const PERMISSOES_VENDAS = new Set(CODIGOS_PERMISSOES_VENDAS);

async function aguardarComLimite<T>(promise: PromiseLike<T>, timeoutMs: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<T>((_, reject) => { timer = setTimeout(() => reject(new Error(message)), timeoutMs); }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function requestIdValido(value: unknown) {
  return typeof value === 'string' && /^[A-Za-z0-9:_-]{8,120}$/.test(value);
}

function clienteParaTela(customer: Record<string, any>) {
  const state = String(customer.state || '').toUpperCase();
  const cityName = String(customer.city || '');
  return {
    id: String(customer.id || ''), name: String(customer.displayName || customer.tradeName || customer.legalName || ''),
    legalName: String(customer.legalName || ''), tradeName: String(customer.tradeName || customer.displayName || customer.legalName || ''),
    document: String(customer.document || ''), profile: customer.documentType === 'cpf' ? 'Pessoa física' : 'Pessoa jurídica',
    stateRegistration: String(customer.stateRegistration || ''), municipalRegistration: String(customer.municipalRegistration || ''),
    fiscal: customer.stateRegistrationIndicator === 'contribuinte_icms' ? 'Contribuinte ICMS' : customer.stateRegistrationIndicator === 'contribuinte_isento' ? 'Contribuinte isento' : 'Não contribuinte',
    consumerFinal: customer.consumerFinal === true,
    email: String(customer.email || ''), phone: String(customer.phone || ''), contactName: String(customer.primaryContact || ''),
    cep: String(customer.postalCode || ''), street: String(customer.street || ''), number: String(customer.number || ''), complement: String(customer.complement || ''), district: String(customer.district || ''),
    cityName, cityCode: String(customer.cityCode || ''), state, city: cityName && state ? `${cityName}/${state}` : cityName,
    seller: '', priceTableId:String(customer.priceTableId||''),paymentTerms: String(customer.paymentTerms || 'À vista'), orders: 0, revenue: 0, lastPurchase: 'Sem compras',
    status: customer.status === 'ativo' ? 'Ativo' : customer.status === 'inativo' ? 'Inativo' : 'Revisar cadastro',
    persistence: { integrated: true, version: Number(customer.version) || 1 },
  };
}

function clienteParaApi(customer: Record<string, any>) {
  return {
    documentType: customer.profile === 'Pessoa física' ? 'cpf' : 'cnpj', document: customer.document,
    legalName: customer.legalName, tradeName: customer.tradeName, displayName: customer.name,
    stateRegistration: customer.stateRegistration, municipalRegistration: customer.municipalRegistration,
    stateRegistrationIndicator: customer.fiscal === 'Contribuinte ICMS' ? 'contribuinte_icms' : customer.fiscal === 'Contribuinte isento' ? 'contribuinte_isento' : 'nao_contribuinte',
    consumerFinal: customer.consumerFinal === true,
    email: customer.email, phone: customer.phone, primaryContact: customer.contactName,
    postalCode: customer.cep, street: customer.street, number: customer.number, complement: customer.complement, district: customer.district,
    city: customer.cityName, cityCode: customer.cityCode, state: customer.state, paymentTerms: customer.paymentTerms,priceTableId:customer.priceTableId||'',
    status: customer.status === 'Ativo' ? 'ativo' : customer.status === 'Inativo' ? 'inativo' : 'revisar_cadastro',
  };
}

function perfilModuloParaTela(perfil: string) {
  return perfil === 'gestor_master' ? 'gestor' : perfil;
}

function normalizarSnapshotPermissoes(payload: Record<string, any>, writable: boolean, authenticatedUserId = '') {
  const padroes = payload.padroes && typeof payload.padroes === 'object' ? payload.padroes : {};
  const excecoesPerfis = Array.isArray(payload.excecoesPerfis) ? payload.excecoesPerfis : [];
  const excecoesUsuarios = Array.isArray(payload.excecoesUsuarios) ? payload.excecoesUsuarios : [];
  const pessoas = Array.isArray(payload.usuarios) ? payload.usuarios : [];
  const permissionCodes = [...PERMISSOES_VENDAS];
  const roles = PERFIS_MODULO.map((profile) => {
    const allowed = new Set(Array.isArray(padroes[profile]) ? padroes[profile].filter((code: unknown) => typeof code === 'string' && PERMISSOES_VENDAS.has(code)) : []);
    for (const row of excecoesPerfis) {
      if (row?.profile !== profile || !PERMISSOES_VENDAS.has(String(row?.permission_code || ''))) continue;
      if (row.decision === 'allow') allowed.add(row.permission_code);
      if (row.decision === 'deny') allowed.delete(row.permission_code);
    }
    return { id: perfilModuloParaTela(profile), permissions: permissionCodes.filter((code) => allowed.has(code)) };
  });
  const users = pessoas.flatMap((person: Record<string, unknown>) => {
    const id = String(person.user_id || '');
    const profile = String(person.perfil || '');
    if (!UUID_PATTERN.test(id) || !PERFIS_MODULO.includes(profile as (typeof PERFIS_MODULO)[number])) return [];
    const overrides = Object.fromEntries(excecoesUsuarios.flatMap((row: Record<string, unknown>) => {
      const permission = String(row.permission_code || '');
      if (row.user_id !== id || !PERMISSOES_VENDAS.has(permission) || !['allow', 'deny'].includes(String(row.decision || ''))) return [];
      return [[permission, row.decision === 'allow' ? 'permitir' : 'bloquear']];
    }));
    return [{
      id,
      name: String(person.nome || person.login || person.email || 'Usuário').slice(0, 100),
      email: String(person.email || '').slice(0, 160),
      roleId: perfilModuloParaTela(profile),
      sector: 'Geral',
      active: person.status === 'ativo',
      overrides,
    }];
  });
  const userNames = new Map(users.map((user: { id: string; name: string }) => [user.id, user.name]));
  const audit = (Array.isArray(payload.auditoria) ? payload.auditoria : []).slice(0, 100).map((row: Record<string, unknown>) => ({
    id: String(row.id || ''),
    at: String(row.occurred_at || ''),
    actor: userNames.get(String(row.actor_id || '')) || 'Administrador',
    summary: `${row.target_type === 'profile' ? 'Perfil' : 'Usuário'} · ${String(row.permission_code || '')} · ${String(row.new_decision || 'inherit')}`,
  }));
  const activeUserId = users.some((user: { id: string }) => user.id === authenticatedUserId) ? authenticatedUserId : '';
  return { available: true, writable, message: writable ? 'Permissões conectadas à API protegida da Gestão.' : 'Consulta protegida ativa. A escrita remota permanece desligada neste laboratório.', activeUserId, roles, users, audit };
}

function analisarAlteracoesPermissoes(data: any) {
  if (!data || data.type !== ACCESS_SAVE_REQUEST_MESSAGE_TYPE || !requestIdValido(data.requestId) || !Array.isArray(data.changes) || data.changes.length > 400) return null;
  const changes = data.changes.flatMap((change: Record<string, unknown>) => {
    const targetType = String(change.targetType || '');
    const targetId = String(change.targetId || '');
    const permission = String(change.permission || '');
    const decision = String(change.decision || '');
    const validTarget = targetType === 'role'
      ? ['gestor', 'administrador', 'operador_completo', 'operador_simples'].includes(targetId)
      : targetType === 'user' && UUID_PATTERN.test(targetId);
    if (!validTarget || !PERMISSOES_VENDAS.has(permission) || !['allow', 'deny', 'inherit'].includes(decision)) return [];
    return [{ targetType, targetId, permission, decision }];
  });
  return changes.length === data.changes.length ? { requestId: data.requestId as string, changes } : null;
}

function analisarPublicacaoRegrasFiscais(data: any) {
  if (!data || data.type !== FISCAL_RULES_SAVE_REQUEST_TYPE || !requestIdValido(data.requestId)
    || !Number.isInteger(data.expectedVersion) || data.expectedVersion < 0
    || !data.matrix || typeof data.matrix !== 'object' || !Array.isArray(data.matrix.rules)
    || !data.matrix.rules.length || data.matrix.rules.length > 100) return null;
  return {
    requestId: data.requestId as string,
    idempotencyKey: data.requestId as string,
    expectedVersion: data.expectedVersion as number,
    matrix: data.matrix,
    documentScope: Array.isArray(data.documentScope) ? data.documentScope : [],
    fiscalResponsible: String(data.fiscalResponsible || '').slice(0, 160),
    reviewedAt: String(data.reviewedAt || '').slice(0, 40),
    taxReviewConfirmed: data.taxReviewConfirmed === true,
    taxReformReviewConfirmed: data.taxReformReviewConfirmed === true,
  };
}

type ClientesCarga = {
  empresaId: string;
  controller: AbortController;
  resultado: Promise<{ ok: boolean; customers: Record<string, unknown>[]; message?: string }>;
};

export default function VendasIntegrado({ initialContext, initialCompanyId }: { initialContext?: ContextoNavegacaoModulo | null; initialCompanyId?: string }) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const recebimentosGenerationRef = useRef(0);
  const clientesCargaRef = useRef<ClientesCarga | null>(null);
  const [contextoInicial] = useState(() => initialContext ?? consumirNavegacaoModulo('vendas', initialCompanyId));
  const [empresaId, setEmpresaId] = useState(() => initialCompanyId && UUID_PATTERN.test(initialCompanyId) ? initialCompanyId : contextoInicial?.empresaId || '');
  const activeCompanyRef=useRef(empresaId);
  activeCompanyRef.current=empresaId;
  const [catalogo, setCatalogo] = useState<CatalogoVendasDTO | null>(null);
  const [perfilCadastro, setPerfilCadastro] = useState<Record<string, unknown> | null>(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrimaria, setCorPrimaria] = useState('#003e73');
  const [documentosFiscais, setDocumentosFiscais] = useState<{ perfilId: string; documents: unknown[] }>();
  const documentosFiscaisGenerationRef = useRef(0);
  const [erro, setErro] = useState('');
  const [iframePronto, setIframePronto] = useState(false);
  const [heroPronta, setHeroPronta] = useState(false);
  const [hospedado, setHospedado] = useState(false);
  const [permissoes, setPermissoes] = useState<{ empresaId: string; snapshot: Record<string, unknown> } | null>(null);
  const [expirouAbertura, setExpirouAbertura] = useState(false);
  const permissoesGenerationRef = useRef(0);
  useEffect(() => { setHospedado(window.parent !== window); }, []);
  const [erroCatalogo, setErroCatalogo] = useState('');
  const [tentativaInicial, setTentativaInicial] = useState(0);
  const catalogoGenerationRef = useRef(0);
  const complementaresEmpresaRef = useRef('');
  const resumoGenerationRef = useRef(0);
  const operacoesGenerationRef = useRef(0);
  const [resumo, setResumo] = useState<{companyId:string;summary:CommercialOverview|null;message:string}|null>(null);
  const origemPrototipo = useMemo(() => typeof window === 'undefined' ? '' : window.location.origin, []);

  const retornarParaGestao = useCallback(() => {
    const empresaRetorno = empresaId || contextoInicial?.empresaId || '';
    const destino = empresaRetorno ? destinoInicioModulo(empresaRetorno) : '/gestao';
    if (solicitarRetornoAoModuloHospedeiro()) return;
    router.push(destino);
  }, [contextoInicial, empresaId, router]);

  const enviarCatalogo = useCallback(() => {
    if (String(perfilCadastro?.empresa_id || '') !== empresaId || !perfilCadastro || !empresaId || !iframePronto || !iframeRef.current?.contentWindow) return;
    const catalogoDoPerfil: CatalogoVendasDTO = catalogo ?? {
      versao: 1,
      origem: 'custos_precificacao',
      somenteLeitura: true,
      estoqueIntegrado: false,
      empresaId,
      catalogoId: '',
      tabelaPreco: null,
      tabelasDisponiveis: [],
      itens: [],
      geradoEm: new Date().toISOString(),
    };
    iframeRef.current.contentWindow.postMessage({
      type: 'AVANTALAB_VENDAS_CATALOGO_V1',
      catalogo: catalogoDoPerfil,
      perfil: perfilCadastro,
      corPrimaria,
      logoUrl,
      catalogoDisponivel: Boolean(catalogo),
      catalogoCarregando: !catalogo && !erroCatalogo,
      mensagem: catalogo ? '' : erroCatalogo,
    }, origemPrototipo);
  }, [catalogo, corPrimaria, empresaId, erroCatalogo, iframePronto, logoUrl, origemPrototipo, perfilCadastro]);

  const enviarDocumentosFiscais = useCallback(() => {
    if (!iframePronto || !iframeRef.current?.contentWindow || !UUID_PATTERN.test(empresaId)) return;
    iframeRef.current.contentWindow.postMessage({
      type: FISCAL_DOCUMENTS_MESSAGE_TYPE,
      companyId: empresaId,
      documents: documentosFiscais?.perfilId === empresaId ? documentosFiscais.documents : [],
    }, origemPrototipo);
  }, [documentosFiscais, empresaId, iframePronto, origemPrototipo]);

  const carregarDocumentosFiscais = useCallback(async (perfilId: string, token: string) => {
    if (activeCompanyRef.current !== perfilId) return;
    const generation = ++documentosFiscaisGenerationRef.current;
    if (!UUID_PATTERN.test(perfilId)) return;
    try {
      const documents=await fetchCommercialPages({url:`/api/modulos/vendas/fiscal/documents?companyId=${perfilId}`,key:'documents',token});
      if (activeCompanyRef.current === perfilId && generation === documentosFiscaisGenerationRef.current) setDocumentosFiscais({ perfilId, documents });
    } catch { /* Mantém a última lista confirmada se a atualização falhar. */ }
  }, []);

  const carregarPermissoes = useCallback(async (perfilId: string) => {
    if (!UUID_PATTERN.test(perfilId)) return false;
    const generation = ++permissoesGenerationRef.current;
    const send = (snapshot: Record<string, unknown>) => {
      if (generation === permissoesGenerationRef.current && activeCompanyRef.current === perfilId) {
        setPermissoes({ empresaId: perfilId, snapshot });
      }
    };
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      const authenticatedUserId = data.session?.user.id;
      if (!token || !authenticatedUserId) { send({ available: false, writable: false, message: 'Confirme novamente sua sessão na Gestão.' }); return false; }
      const params = new URLSearchParams({ empresaId: perfilId, moduloId: 'vendas' });
      const response = await fetch(`/api/modulos/permissoes?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(15_000) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true) {
        send({ available: false, writable: false, message: payload.mensagem || 'A matriz protegida ainda não está disponível neste perfil.' });
        return false;
      }
      send(normalizarSnapshotPermissoes(payload, ESCRITA_PERMISSOES_HABILITADA, authenticatedUserId));
      return true;
    } catch {
      send({ available: false, writable: false, message: 'Não foi possível consultar as permissões na Gestão.' });
      return false;
    }
  }, []);

  const carregarRegrasFiscais = useCallback(async (perfilId: string) => {
    const destination = iframeRef.current?.contentWindow;
    if (!destination || !UUID_PATTERN.test(perfilId)) return false;
    const send = (snapshot: Record<string, unknown>) => destination.postMessage({ type: FISCAL_RULES_SNAPSHOT_TYPE, snapshot }, origemPrototipo);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) { send({ available: false, writable: false, message: 'Confirme novamente sua sessão na Gestão.', configuration: null }); return false; }
      const params = new URLSearchParams({ companyId: perfilId });
      const response = await fetch(`/api/modulos/vendas/fiscal/rules?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true) {
        send({ available: false, writable: false, message: payload.message || 'A publicação protegida das regras fiscais ainda não está disponível.', configuration: null });
        return false;
      }
      const published = payload.configuration && typeof payload.configuration === 'object' ? payload.configuration : null;
      send({
        available: true,
        writable: payload.writable === true,
        message: published ? `Versão ${Number(published.version)} publicada e ativa no servidor.` : 'Nenhuma regra fiscal foi publicada para esta empresa.',
        configuration: published,
      });
      return true;
    } catch {
      send({ available: false, writable: false, message: 'Não foi possível consultar as regras fiscais na Gestão.', configuration: null });
      return false;
    }
  }, [origemPrototipo]);

  const carregarPerfilFiscal = useCallback(async (perfilId: string) => {
    const destination = iframeRef.current?.contentWindow;
    if (!destination || !UUID_PATTERN.test(perfilId)) return false;
    const send = (snapshot: Record<string, unknown>) => destination.postMessage({ type: FISCAL_PROFILE_SNAPSHOT_TYPE, snapshot }, origemPrototipo);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) { send({ available: false, writable: false, message: 'Confirme novamente sua sessão na Gestão.', profile: null }); return false; }
      const response = await fetch(`/api/modulos/vendas/fiscal/profile?${new URLSearchParams({ companyId: perfilId })}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true) { send({ available: false, writable: false, message: payload.message || 'A configuração fiscal da empresa está indisponível.', profile: null }); return false; }
      send({ available: true, writable: payload.writable === true, message: payload.profile ? 'Documentos fiscais carregados do perfil empresarial.' : 'Defina quais notas esta empresa utiliza.', profile: payload.profile || null });
      return true;
    } catch { send({ available: false, writable: false, message: 'Não foi possível consultar a configuração fiscal da empresa.', profile: null }); return false; }
  }, [origemPrototipo]);

  const carregarRecebimentos = useCallback(async (perfilId: string) => {
    const destination=iframeRef.current?.contentWindow;
    if(!destination||!UUID_PATTERN.test(perfilId))return false;
    const generation=++recebimentosGenerationRef.current;
    const send=(ok:boolean,records:unknown[],message='')=>generation===recebimentosGenerationRef.current&&activeCompanyRef.current===perfilId&&destination===iframeRef.current?.contentWindow&&destination.postMessage({type:RECEIVABLE_SNAPSHOT_TYPE,ok,records,message},origemPrototipo);
    try{
      const {data}=await supabase.auth.getSession();const token=data.session?.access_token;
      if(!token){send(false,[],'Confirme novamente sua sessão na Gestão.');return false;}
      const records=await fetchCommercialPages({url:`/api/modulos/vendas/commercial/receivables?companyId=${perfilId}`,key:'receivables',token,signal:AbortSignal.timeout(30_000)});
      send(true,records);return true;
    }catch{send(false,[],'A conexão com os recebimentos está indisponível.');return false;}
  },[origemPrototipo]);

  const carregarEstoque = useCallback(async (perfilId:string)=>{
    const destination=iframeRef.current?.contentWindow;if(!destination||!UUID_PATTERN.test(perfilId))return false;const send=(ok:boolean,movements:unknown[],message='')=>activeCompanyRef.current===perfilId&&destination.postMessage({type:STOCK_SNAPSHOT_TYPE,ok,movements,message},origemPrototipo);
    try{const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token){send(false,[],'Confirme novamente sua sessão na Gestão.');return false;}const records=await fetchCommercialPages({url:`/api/modulos/vendas/commercial/stock?companyId=${perfilId}`,key:'movements',token});const response=await fetch(`/api/modulos/vendas/commercial/stock?companyId=${perfilId}&limit=1`,{headers:{Authorization:`Bearer ${token}`},cache:'no-store'});const payload=await response.json();if(!response.ok||!payload.ok)throw Error('stock-controls');if(activeCompanyRef.current===perfilId)destination.postMessage({type:STOCK_SNAPSHOT_TYPE,ok:true,movements:records,controls:payload.controls||{enabled:true,disabledProductIds:[]}},origemPrototipo);return true;}catch{send(false,[],'A conexão com o estoque está indisponível.');return false;}
  },[origemPrototipo]);

  const carregarClientes = useCallback((perfilId: string, renovar = false) => {
    if (!UUID_PATTERN.test(perfilId) || activeCompanyRef.current !== perfilId) return null;
    const anterior = clientesCargaRef.current;
    if (anterior?.empresaId === perfilId && !renovar) return anterior;
    anterior?.controller.abort();
    const controller = new AbortController();
    const resultado = (async () => {
      const prazo = window.setTimeout(() => controller.abort(), 60_000);
      try {
        const { data } = await aguardarComLimite(supabase.auth.getSession(), 10_000, 'Sessão indisponível.');
        const token = data.session?.access_token;
        if (!token) return { ok: false, customers: [], message: 'Confirme novamente sua sessão na Gestão.' };
        const records = await fetchCommercialPages({
          url: `/api/modulos/vendas/commercial/customers?companyId=${perfilId}`,
          key: 'customers',
          token,
          pageSize: COMMERCIAL_CUSTOMER_PAGE_SIZE,
          fetcher: (url, options) => fetch(url, {
            ...options,
            priority: 'low',
            signal: controller.signal,
          }),
        });
        return { ok: true, customers: records };
      } catch {
        return { ok: false, customers: [], message: 'Não foi possível carregar os clientes.' };
      } finally {
        window.clearTimeout(prazo);
      }
    })();
    const carga = { empresaId: perfilId, controller, resultado };
    clientesCargaRef.current = carga;
    return carga;
  }, []);

  const enviarClientes = useCallback(async (perfilId: string, renovar = false) => {
    const destination = iframeRef.current?.contentWindow;
    if (!destination) return;
    const carga = carregarClientes(perfilId, renovar);
    if (!carga) return;
    const snapshot = await carga.resultado;
    if (clientesCargaRef.current !== carga || activeCompanyRef.current !== perfilId || destination !== iframeRef.current?.contentWindow) return;
    destination.postMessage({ ...snapshot, type: CUSTOMER_SNAPSHOT_TYPE, companyId: perfilId, customers: snapshot.customers.map(clienteParaTela) }, origemPrototipo);
  }, [carregarClientes, origemPrototipo]);

  const carregarFornecedores = useCallback(async (perfilId: string) => {
    const destination = iframeRef.current?.contentWindow;
    if (!destination || !UUID_PATTERN.test(perfilId)) return false;
    const send = (ok: boolean, suppliers: unknown[], message = '') => activeCompanyRef.current===perfilId && destination.postMessage({ type: SUPPLIER_SNAPSHOT_TYPE, ok, suppliers, message }, origemPrototipo);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) { send(false, [], 'Confirme novamente sua sessão na Gestão.'); return false; }
      const records=await fetchCommercialPages({url:`/api/modulos/vendas/commercial/suppliers?companyId=${perfilId}`,key:'suppliers',token});
      const payload={suppliers:records};
      send(true, payload.suppliers.map((supplier: Record<string, any>) => ({ id: supplier.id, name: supplier.name, document: supplier.document, contactName: supplier.contactName, email: supplier.email, phone: supplier.phone, active: supplier.active, persistence: { integrated: true, version: supplier.version } })));
      return true;
    } catch { send(false, [], 'A conexão com os fornecedores está indisponível.'); return false; }
  }, [origemPrototipo]);

  const carregarOperacoes = useCallback(async (perfilId: string) => {
    const destination = iframeRef.current?.contentWindow;
    if (!destination || !UUID_PATTERN.test(perfilId)) return false;
    const generation = ++operacoesGenerationRef.current;
    const send = (payload: Record<string, unknown>) => {
      if (activeCompanyRef.current !== perfilId || destination !== iframeRef.current?.contentWindow
        || generation !== operacoesGenerationRef.current) return;
      destination.postMessage({ type: OPERATION_SNAPSHOT_TYPE, ...payload }, origemPrototipo);
    };
    send({ state: 'loading' });
    const channels = ['vendas', 'servicos'];
    try {
      const { data } = await aguardarComLimite(supabase.auth.getSession(), 10_000, 'Sessão indisponível.');
      const token = data.session?.access_token;
      if (!token) throw new Error('Sessão indisponível');
      const signal = AbortSignal.timeout(30_000);
      const results = await Promise.all(channels.map(async channel => {
        try {
          const params = new URLSearchParams({ companyId: perfilId, channel });
          const operations = await fetchCommercialPages({
            url: `/api/modulos/vendas/commercial/operations?${params}`, key: 'operations', token, signal,
          }).catch(error => {
            if (error?.status === 403) return [];
            throw error;
          });
          send({ state: 'ready', ok: true, channel, operations });
          return true;
        } catch {
          send({ state: 'error', channel });
          return false;
        }
      }));
      const complete = results.every(Boolean);
      send({ state: complete ? 'ready' : 'error' });
      return complete;
    } catch {
      for (const channel of channels) send({ state: 'error', channel });
      send({ state: 'error' });
      return false;
    }
  }, [origemPrototipo]);

  const carregarResumo = useCallback(async (companyId:string, start?:string, end?:string) => {
    const now=new Date(),prefix=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    const from=start||`${prefix}-01`,to=end||`${prefix}-${String(new Date(now.getFullYear(),now.getMonth()+1,0).getDate()).padStart(2,'0')}`;
    if(!validOverviewPeriod(from,to))throw Error('Confira o período dos resumos.');
    const generation=++resumoGenerationRef.current;
    try {
    const {data}=await supabase.auth.getSession();
    if(!data.session?.access_token)throw Error('Confirme sua sessão.');
    const response=await fetch(`/api/modulos/vendas/commercial/overview?${new URLSearchParams({companyId,start:from,end:to})}`,{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store',signal:AbortSignal.timeout(30_000)});
    const payload=await response.json();
    if(generation!==resumoGenerationRef.current||activeCompanyRef.current!==companyId)return;
    if(!response.ok||payload.ok!==true){setResumo({companyId,summary:null,message:payload.message||'Não foi possível calcular os resumos.'});if(response.status!==403)throw Error(payload.message||'Não foi possível calcular os resumos.');return;}
    setResumo({companyId,summary:payload.summary,message:''});
    } catch(error) {
      if(generation===resumoGenerationRef.current&&activeCompanyRef.current===companyId)setResumo({companyId,summary:null,message:error instanceof Error?error.message:'Não foi possível calcular os resumos.'});
      throw error;
    }
  },[]);

  const carregarCatalogo = useCallback(async (perfilId: string, somenteDados = false) => {
    if (!perfilId) return;
    const generation = ++catalogoGenerationRef.current;
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session?.access_token) throw new Error('Confirme sua sessão.');
      const params = new URLSearchParams({ empresaId: perfilId });
      const response = await fetch(`/api/modulos/vendas/catalogo?${params}`, {
        headers: { Authorization: `Bearer ${data.session.access_token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(30_000),
      });
      const payload = await response.json();
      if (!response.ok || !payload.catalogo) throw new Error(payload.mensagem || 'Não foi possível carregar o catálogo de Custos.');
      if (generation !== catalogoGenerationRef.current || activeCompanyRef.current !== perfilId) return;
      setCatalogo(payload.catalogo as CatalogoVendasDTO);
      setErroCatalogo('');
    } catch (error) {
      if (somenteDados || generation !== catalogoGenerationRef.current || activeCompanyRef.current !== perfilId) return;
      setErroCatalogo(error instanceof Error ? error.message : 'Não foi possível carregar o catálogo de Custos.');
    }
  }, []);

  useEffect(() => {
    const refresh = (event: MessageEvent) => {
      if(event.origin!==origemPrototipo || event.source!==iframeRef.current?.contentWindow || event.data?.type!=='AVANTALAB_VENDAS_CATALOG_REFRESH_V1' || event.data.companyId!==empresaId)return;
      void carregarCatalogo(empresaId);
    };
    window.addEventListener('message',refresh);
    return ()=>window.removeEventListener('message',refresh);
  },[carregarCatalogo,empresaId,origemPrototipo]);

  useEffect(() => {
    const controller = new AbortController();
    const iniciar = async () => {
      setErro('');
      try {
        const solicitado = initialCompanyId || '';
        if (!UUID_PATTERN.test(solicitado)) throw new Error('Abra o módulo a partir do perfil empresarial selecionado na Gestão.');
        const { data } = await aguardarComLimite(supabase.auth.getSession(), 10_000, 'A confirmação da sessão demorou mais que o esperado. Tente novamente.');
        if (!data.session?.user || !data.session.access_token) throw new Error('Entre na Gestão para utilizar o módulo.');
        if (controller.signal.aborted) return;
        setEmpresaId(solicitado);
        const params = new URLSearchParams({ empresaId: solicitado });
        const response = await aguardarComLimite(fetch(`/api/modulos/vendas/perfil?${params}`, {
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          cache: 'no-store',
          signal: controller.signal,
        }), 20_000, 'A confirmação do perfil demorou mais que o esperado. Tente novamente.');
        const perfil = await response.json().catch(() => ({}));
        if (!response.ok || perfil.tipoPerfil !== 'empresa' || !perfil.cadastro) {
          throw new Error(perfil.mensagem || 'Complete o cadastro do perfil empresarial antes de usar o módulo.');
        }
        if (controller.signal.aborted) return;
        setPerfilCadastro(perfil.cadastro);
        setLogoUrl(String(perfil.logoUrl || ''));
        setCorPrimaria(typeof perfil.corPrimaria === 'string' && /^#[0-9a-f]{6}$/i.test(perfil.corPrimaria) ? perfil.corPrimaria : '#003e73');
      } catch (error) {
        if (!controller.signal.aborted) setErro(error instanceof Error ? error.message : 'Não foi possível carregar o perfil empresarial.');
      }
    };
    void iniciar();
    return () => controller.abort();
  }, [initialCompanyId, tentativaInicial]);

  useEffect(() => {
    if (empresaId) void carregarResumo(empresaId).catch(() => {});
  }, [empresaId, carregarResumo]);

  useEffect(() => {
    if (!empresaId) return;
    void carregarPermissoes(empresaId);
  }, [empresaId, tentativaInicial, carregarPermissoes]);

  useEffect(() => {
    if (!iframePronto || !permissoes || permissoes.empresaId !== empresaId) return;
    iframeRef.current?.contentWindow?.postMessage({ type: ACCESS_SNAPSHOT_MESSAGE_TYPE, snapshot: permissoes.snapshot }, origemPrototipo);
  }, [iframePronto, permissoes, empresaId, origemPrototipo]);

  useEffect(() => { enviarCatalogo(); }, [enviarCatalogo]);
  useEffect(() => { enviarDocumentosFiscais(); }, [enviarDocumentosFiscais]);
  useEffect(() => {
    if(resumo&&resumo.companyId===empresaId&&iframePronto)iframeRef.current?.contentWindow?.postMessage({type:'AVANTALAB_VENDAS_OVERVIEW_V1',...resumo},origemPrototipo);
  },[resumo,empresaId,iframePronto,origemPrototipo]);

  useEffect(() => {
    const receber = (event: MessageEvent) => {
      if (event.origin !== origemPrototipo || event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === MENSAGEM_VENDAS_HERO_PRONTA) {
        if (empresaId && event.data.empresaId === empresaId) setHeroPronta(true);
        return;
      }
      if (event.data?.type === MENSAGEM_TROCA_MODULO) {
        const troca = event.data as TrocaModulo;
        if (!empresaId || troca.empresaId !== empresaId) return;
        const rota = criarRotaTrocaModulo(troca);
        if (rota && !solicitarTrocaAoHospedeiro(troca)) router.push(rota);
        return;
      }
      if (event.data?.type === RETURN_TO_MANAGEMENT_MESSAGE_TYPE) { retornarParaGestao(); return; }
      if(event.data?.type==='AVANTALAB_VENDAS_OVERVIEW_REQUEST_V1'){
        if(event.data.companyId===empresaId&&validOverviewPeriod(event.data.start,event.data.end))void carregarResumo(empresaId,event.data.start,event.data.end).catch(()=>{});
        return;
      }
      if (event.data?.type === 'AVANTALAB_VENDAS_CATALOGO_READY_V1') {
        setIframePronto(true);
        return;
      }
      // A montagem já inicia os retratos. Só repetir permissões quando solicitado.
      if (event.data?.type === 'AVANTALAB_VENDAS_RETRY_ACCESS_V1') { void carregarPermissoes(empresaId); return; }
      if (event.data?.type === ACCESS_READY_MESSAGE_TYPE) return;
      if (complementaresEmpresaRef.current !== empresaId && [FISCAL_RULES_READY_TYPE, FISCAL_PROFILE_READY_TYPE, RECEIVABLE_READY_TYPE, STOCK_READY_TYPE, SUPPLIER_READY_TYPE, OPERATION_READY_TYPE].includes(event.data?.type)) return;
      if (event.data?.type === FISCAL_RULES_READY_TYPE) { void carregarRegrasFiscais(empresaId); return; }
      if (event.data?.type === FISCAL_PROFILE_READY_TYPE) { void carregarPerfilFiscal(empresaId); return; }
      if (event.data?.type === RECEIVABLE_READY_TYPE) { void carregarRecebimentos(empresaId); return; }
      if (event.data?.type === STOCK_READY_TYPE) { void carregarEstoque(empresaId); return; }
      if (event.data?.type === CUSTOMER_RETRY_TYPE) {
        if (permissoes?.empresaId === empresaId && permissoes.snapshot.available === true) void enviarClientes(empresaId, true);
        else void carregarPermissoes(empresaId);
        return;
      }
      if (event.data?.type === CUSTOMER_IMPORT_REQUEST) {
        const port=event.ports?.[0],requestId=String(event.data.requestId||'');
        if(!port||event.data.companyId!==empresaId||!/^[-0-9a-f]{36}$/i.test(requestId))return;
        const {rows,confirm,previewKey,fileName,fileCompanyId,mode}=event.data;
        void(async()=>{
          try {
            if(!Array.isArray(rows)||rows.length<1||rows.length>1000)throw Error('Selecione até 1000 clientes por arquivo.');
            const {data}=await supabase.auth.getSession();const token=data.session?.access_token;
            if(!token||activeCompanyRef.current!==empresaId)throw Error('Confirme novamente o perfil e sua sessão.');
            const body=JSON.stringify({rows,confirm,previewKey,fileName,fileCompanyId,mode});
            if(body.length>2_000_000)throw Error('O lote ultrapassa o limite de tamanho.');
            const response=await fetch(`/api/modulos/vendas/commercial/customers/import?companyId=${encodeURIComponent(empresaId)}`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body,cache:'no-store'});
            const result=await response.json().catch(()=>({}));
            if(activeCompanyRef.current!==empresaId)throw Error('O perfil foi alterado. Confira os clientes no perfil de origem.');
            if(result.ok)void enviarClientes(empresaId, true);
            port.postMessage({...result,ok:response.ok&&result.ok===true,companyId:empresaId,requestId});
          }catch(error){port.postMessage({ok:false,message:error instanceof Error?error.message:'Não foi possível importar os clientes.',companyId:empresaId,requestId});}
          finally{port.close();}
        })();return;
      }
      if (event.data?.type === SUPPLIER_READY_TYPE) { void carregarFornecedores(empresaId); return; }
      if (event.data?.type === OPERATION_READY_TYPE) { void carregarOperacoes(empresaId); return; }
      if (event.data?.type === FISCAL_CHECKOUT_REQUEST_TYPE) {
        const port = event.ports?.[0];
        const requestId = String(event.data.requestId || '');
        if (!port || !requestIdValido(requestId)) return;
        const input = event.data.input || {};
        const deliver = (result: Record<string, unknown>) => { port.postMessage({ type: FISCAL_CHECKOUT_RESPONSE_TYPE, requestId, ...result }); port.close(); };
        void (async () => {
          try {
            const { data } = await supabase.auth.getSession();
            if (!data.session?.access_token || activeCompanyRef.current !== empresaId) { deliver({ ok: false, message: 'Confirme novamente o perfil e sua sessão.' }); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/checkout?${params}`, { method: 'POST', headers: { Authorization: `Bearer ${data.session.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: input.action, draftId: input.draftId, originOrderId: input.originOrderId, expectedVersion: input.expectedVersion, expectedCorrectionRevision: input.expectedCorrectionRevision, idempotencyKey: input.idempotencyKey, series: input.series, nextNumber: input.nextNumber }) });
            const payload = await response.json().catch(() => ({ ok: false, message: 'A resposta não pôde ser confirmada. Atualize a situação antes de tentar novamente.' }));
            if (activeCompanyRef.current !== empresaId) { deliver({ ok: false, message: 'O perfil mudou. Consulte a nota no perfil de origem.' }); return; }
            deliver({ ...payload, ok: response.ok && payload.ok === true });
            if (!['numbering','save-numbering'].includes(input.action)) void carregarDocumentosFiscais(empresaId, data.session.access_token);
          } catch { deliver({ ok: false, message: 'A conexão foi interrompida. Consulte a situação da nota antes de tentar novamente.' }); }
        })();
        return;
      }
      if(event.data?.type==='AVANTALAB_VENDAS_FISCAL_BACKUP_V1'){
        const port=event.ports?.[0],requestId=String(event.data.requestId||'');
        if(!port||!UUID_PATTERN.test(requestId)||event.data.companyId!==empresaId||!['list','preview','create','step','download'].includes(event.data.action))return;
        const {action,start,end,client,id,operationId,offset}=event.data;
        void(async()=>{try{const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw Error('Confirme novamente sua sessão.');const params=new URLSearchParams({companyId:empresaId,offset:String(Number.isSafeInteger(offset)&&offset>=0?offset:0)});const reading=action==='list';const response=await fetch(`/api/modulos/vendas/fiscal/backup-notas?${params}`,{method:reading?'GET':'POST',headers:{Authorization:`Bearer ${token}`,...(reading?{}:{'Content-Type':'application/json'})},...(reading?{}:{body:JSON.stringify({action,start,end,client,id,requestId:operationId})}),cache:'no-store'});const result=await response.json().catch(()=>({}));port.postMessage({...result,ok:response.ok&&result.ok===true,companyId:empresaId,requestId});}catch(error){port.postMessage({ok:false,message:error instanceof Error?error.message:'Não foi possível consultar o backup.',companyId:empresaId,requestId});}finally{port.close();}})();return;
      }
      if (event.data?.type === 'AVANTALAB_VENDAS_FISCAL_EDITOR_V1' && event.data.action === 'load-recipient') {
        const port = event.ports?.[0];
        const requestId = String(event.data.requestId || '');
        const document = String(event.data.document || '');
        if (!port || !UUID_PATTERN.test(requestId) || event.data.companyId !== empresaId) return;
        const respond = (payload: Record<string, unknown>) => port.postMessage({ ...payload, companyId: empresaId, requestId });
        void (async () => {
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) throw Error('Confirme novamente sua sessão.');
            const params = new URLSearchParams({ companyId: empresaId, document });
            const response = await fetch(`/api/modulos/vendas/commercial/customers?${params}`, {
              headers: { Authorization: `Bearer ${token}` },
              cache: 'no-store', signal: AbortSignal.timeout(10_000),
            });
            const payload = await response.json();
            if (activeCompanyRef.current !== empresaId) throw Error('O perfil da nota mudou.');
            if (!response.ok || payload.ok !== true) throw Error(payload.message || 'Não foi possível consultar o destinatário.');
            respond({ ok: true, customer: payload.customers?.[0] ? clienteParaTela(payload.customers[0]) : null });
          } catch (error) {
            respond({ ok: false, message: error instanceof Error && error.name === 'Error' ? error.message : 'Não foi possível consultar o destinatário.' });
          } finally { port.close(); }
        })();
        return;
      }
      if(event.data?.type==='AVANTALAB_VENDAS_FISCAL_EDITOR_V1'){
        const port=event.ports?.[0],requestId=String(event.data.requestId||'');
        if(!port||!UUID_PATTERN.test(requestId)||event.data.companyId!==empresaId||!['load','load-pricing','create-message','load-defaults','save-defaults','load-policy','save-policy','load-revenue','save-revenue','load-payments','save-payments'].includes(event.data.action))return;
        const action=event.data.action,message=event.data.message,defaults=event.data.defaults,version=event.data.version;
        void(async()=>{try{const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw Error('Confirme novamente sua sessão.');const params=new URLSearchParams({companyId:empresaId,...(['load-payments','save-payments'].includes(action)?{section:'payments'}:action==='load-defaults'?{section:'defaults'}:action==='load-pricing'?{section:'pricing'}:{})});const reading=['load','load-pricing','load-defaults','load-policy','load-revenue','load-payments'].includes(action);const response=await fetch(`${['load-revenue','save-revenue'].includes(action)?'/api/modulos/vendas/commercial/revenue':['load-policy','save-policy','load-payments','save-payments'].includes(action)?'/api/modulos/vendas/commercial/policy':'/api/modulos/vendas/fiscal/editor'}?${params}`,{method:reading?'GET':['save-defaults','save-policy','save-revenue','save-payments'].includes(action)?'PATCH':'POST',headers:{Authorization:`Bearer ${token}`,...(reading?{}:{'Content-Type':'application/json'})},...(reading?{}:{body:JSON.stringify(action==='save-payments'?event.data.paymentSettings:action==='save-revenue'?event.data.revenue:action==='save-policy'?event.data.policy:action==='save-defaults'?{defaults,version}:{message})}),cache:'no-store'});const result=await response.json().catch(()=>({}));port.postMessage({...result,ok:response.ok&&result.ok===true,companyId:empresaId,requestId});}catch(error){port.postMessage({ok:false,message:error instanceof Error?error.message:'Não foi possível consultar a emissão.',companyId:empresaId,requestId});}finally{port.close();}})();return;
      }
      if (event.data?.type === STANDALONE_FISCAL_SAVE_REQUEST_TYPE) {
        const port = event.ports?.[0];
        const requestId = String(event.data.requestId || '');
        if (!port || !requestIdValido(requestId)) return;
        const document = event.data.document;
        const deliver = (ok: boolean, message: string, draftId = '',issue:Record<string,any>={}) => { port.postMessage({ type: STANDALONE_FISCAL_SAVE_RESPONSE_TYPE, requestId, ok, message, draftId, version:Number(issue.version)||0,code:String(issue.code||issue.errors?.[0]?.code||'').slice(0,100),field:String(issue.field||issue.errors?.[0]?.field||'').slice(0,160) }); port.close(); };
        void (async () => {
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token || activeCompanyRef.current !== empresaId) { deliver(false, 'Confirme novamente o perfil e sua sessão.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents?${params}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ document }), cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { deliver(false, payload.message || 'Não foi possível preparar a nota avulsa.','',payload); return; }
            if (activeCompanyRef.current !== empresaId) { deliver(false, 'O perfil mudou. Consulte a nota no perfil de origem.'); return; }
            const draftId = String(payload.document?.draftId || '');
            const version = Number(payload.document?.version);
            if (!UUID_PATTERN.test(draftId) || (document?.draftId && draftId !== document.draftId)
              || (document?.saveOnly === true && (!Number.isSafeInteger(version) || version < 1))) {
              deliver(false, 'O servidor não confirmou a gravação desta nota. Seus dados permanecem no formulário.');
              return;
            }
            deliver(true, 'Nota fiscal salva para conferência.', draftId, { version });
            // Salvar e emitir atualiza a lista após o checkout, sem duplicar a recarga.
            if (document?.saveOnly !== false) void carregarDocumentosFiscais(empresaId, token);
          } catch { deliver(false, 'A conexão fiscal foi interrompida. Tente novamente com os mesmos dados.'); }
        })();
        return;
      }
      if ([SERVICE_ATTACHMENT_UPLOAD_REQUEST_TYPE, SERVICE_ATTACHMENT_OPEN_REQUEST_TYPE].includes(event.data?.type)) {
        const destination = iframeRef.current?.contentWindow;
        const responsePort = event.ports[0];
        const requestId = String(event.data?.requestId || '');
        const responseType = event.data?.type === SERVICE_ATTACHMENT_UPLOAD_REQUEST_TYPE ? SERVICE_ATTACHMENT_UPLOAD_RESPONSE_TYPE : SERVICE_ATTACHMENT_OPEN_RESPONSE_TYPE;
        if (!destination || !responsePort || !requestIdValido(requestId) || !UUID_PATTERN.test(empresaId)) return;
        const deliver = (payload: Record<string, unknown>) => responsePort.postMessage({ type: responseType, requestId, ...payload });
        const handleAttachment = async () => {
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) { deliver({ ok: false, message: 'Confirme novamente sua sessão na Gestão.' }); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            if (event.data.type === SERVICE_ATTACHMENT_OPEN_REQUEST_TYPE) {
              params.set('attachmentId', String(event.data.attachmentId || ''));
              const response = await fetch(`/api/modulos/vendas/commercial/services/attachments?${params}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
              const payload = await response.json().catch(() => ({}));
              deliver(response.ok && payload.ok === true ? { ok: true, url: payload.url } : { ok: false, message: payload.message || 'Não foi possível abrir o anexo.' });
              return;
            }
            const files = Array.isArray(event.data.files) ? event.data.files.filter((file: unknown) => file instanceof File) : [];
            if (!UUID_PATTERN.test(String(event.data.orderId || '')) || !files.length || files.length > 5) { deliver({ ok: false, message: 'Selecione uma ordem e até cinco anexos válidos.' }); return; }
            const body = new FormData();
            body.append('orderId', event.data.orderId);
            files.forEach((file: File) => body.append('attachments', file, file.name));
            const response = await fetch(`/api/modulos/vendas/commercial/services/attachments?${params}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body, cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { deliver({ ok: false, message: payload.message || 'Não foi possível anexar os arquivos.' }); return; }
            deliver({ ok: true, attachments: payload.attachments, message: `${payload.attachments.length} ${payload.attachments.length === 1 ? 'anexo protegido foi salvo' : 'anexos protegidos foram salvos'} no perfil.` });
            await carregarOperacoes(empresaId);
          } catch {
            deliver({ ok: false, message: 'A conexão com o armazenamento de anexos foi interrompida.' });
          }
        };
        void handleAttachment();
        return;
      }
      if (event.data?.type === CUSTOMER_SAVE_REQUEST_TYPE) {
        const destination = iframeRef.current?.contentWindow;
        const requestId = String(event.data.requestId || '');
        if (!destination || !requestIdValido(requestId)) return;
        const respond = (ok: boolean, message: string, customer: unknown = null) => destination.postMessage({ type: CUSTOMER_SAVE_RESPONSE_TYPE, requestId, ok, message, customer }, origemPrototipo);
        const save = async () => {
          try {
            const { data } = await supabase.auth.getSession(); const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            const current = event.data.customer && typeof event.data.customer === 'object' ? event.data.customer : {};
            const integrated = current.persistence?.integrated === true && UUID_PATTERN.test(String(current.id || ''));
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/commercial/customers?${params}`, { method: integrated ? 'PATCH' : 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ customerId: integrated ? current.id : undefined, expectedVersion: integrated ? Number(current.persistence.version) : undefined, customer: clienteParaApi(current) }), cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true || !payload.customer) { respond(false, payload.message || 'Não foi possível salvar o cliente.'); return; }
            const mapped = clienteParaTela(payload.customer);
            respond(true, integrated ? 'Cliente atualizado no perfil empresarial.' : 'Cliente cadastrado no perfil empresarial.', mapped);
            await enviarClientes(empresaId, true);
          } catch { respond(false, 'A conexão com os clientes foi interrompida. Tente novamente.'); }
        };
        void save(); return;
      }
      if (event.data?.type === SUPPLIER_SAVE_REQUEST_TYPE) {
        const destination = iframeRef.current?.contentWindow;
        const requestId = String(event.data.requestId || '');
        if (!destination || !requestIdValido(requestId)) return;
        const respond = (ok: boolean, message: string, supplier: unknown = null) => destination.postMessage({ type: SUPPLIER_SAVE_RESPONSE_TYPE, requestId, ok, message, supplier }, origemPrototipo);
        const save = async () => {
          try {
            const { data } = await supabase.auth.getSession(); const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            const current = event.data.supplier && typeof event.data.supplier === 'object' ? event.data.supplier : {};
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/commercial/suppliers?${params}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ supplier: current }), cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true || !payload.supplier) { respond(false, payload.message || 'Não foi possível salvar o fornecedor.'); return; }
            respond(true, payload.reused ? 'Fornecedor já cadastrado neste perfil.' : 'Fornecedor cadastrado no perfil empresarial.', { id: payload.supplier.id, name: payload.supplier.name, document: payload.supplier.document, contactName: payload.supplier.contactName, email: payload.supplier.email, phone: payload.supplier.phone, active: payload.supplier.active, persistence: { integrated: true, version: payload.supplier.version } });
            await carregarFornecedores(empresaId);
          } catch { respond(false, 'A conexão com os fornecedores foi interrompida. Tente novamente.'); }
        };
        void save(); return;
      }
      if (event.data?.type === OPERATION_SAVE_REQUEST_TYPE) {
        const destination = iframeRef.current?.contentWindow;
        const requestId = String(event.data.requestId || '');
        if (!destination || !requestIdValido(requestId)) return;
        const respond = (ok: boolean, message: string, payload: Record<string, unknown> = {}) => destination.postMessage({ type: OPERATION_SAVE_RESPONSE_TYPE, requestId, ok, message, ...payload }, origemPrototipo);
        const save = async () => {
          try {
            const { data } = await supabase.auth.getSession(); const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/commercial/operations?${params}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: event.data.action, operationId: event.data.operationId, expectedVersion: event.data.expectedVersion, operation: event.data.operation, serviceOrder: event.data.serviceOrder, serviceOrderKey: event.data.serviceOrderKey }), cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) {
              respond(false, payload.message || 'Não foi possível salvar o documento comercial.', { code: payload.code, field: payload.errors?.[0]?.field });
              if (isCommercialOrderVersionConflict(payload.code)) void carregarOperacoes(empresaId);
              return;
            }
            respond(true, payload.order ? 'Ordem de serviço agendada e vinculada ao perfil empresarial.' : event.data.action === 'update' ? 'Rascunho atualizado no perfil empresarial.' : payload.reused ? 'Documento já confirmado no perfil empresarial.' : 'Documento salvo no perfil empresarial.', { operation: payload.operation || payload.quote, order: payload.order || null });
            await carregarOperacoes(empresaId);
          } catch { respond(false, 'A conexão comercial foi interrompida. Tente novamente.'); }
        };
        void save(); return;
      }
      if(event.data?.type===RECEIVABLE_MOVE_REQUEST_TYPE){
        const destination=iframeRef.current?.contentWindow;const requestId=String(event.data.requestId||'');
        if(!destination||!requestIdValido(requestId))return;
        const respond=(ok:boolean,message:string,receivable:unknown=null)=>destination.postMessage({type:RECEIVABLE_MOVE_RESPONSE_TYPE,requestId,ok,message,receivable},origemPrototipo);
        const move=async()=>{try{const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token){respond(false,'Confirme novamente sua sessão na Gestão.');return;}const params=new URLSearchParams({companyId:empresaId});const response=await fetch(`/api/modulos/vendas/commercial/receivables?${params}`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({receivableId:event.data.receivableId,expectedVersion:event.data.expectedVersion,idempotencyKey:event.data.idempotencyKey,type:event.data.operationType,...(event.data.operationType==='alterar_condicoes'?{action:'change_terms',installments:event.data.installments,firstDueDate:event.data.firstDueDate,expectedVersions:event.data.expectedVersions}:{}),amount:event.data.amount,date:event.data.date,method:event.data.method,account:event.data.account,description:event.data.description}),cache:'no-store'});const payload=await response.json().catch(()=>({}));if(!response.ok||payload.ok!==true){respond(false,payload.message||'Não foi possível concluir a operação financeira.');return;}if(activeCompanyRef.current!==empresaId||destination!==iframeRef.current?.contentWindow)return;
          if(event.data.operationType==='alterar_condicoes'&&Array.isArray(payload.receivables)&&payload.operation){
            const snapshot=parseReceivableSnapshot({type:RECEIVABLE_SNAPSHOT_TYPE,ok:true,scope:'operation',operationId:payload.operation.id,operation:payload.operation,records:payload.receivables});
            if(!snapshot)throw Error('invalid-confirmed-receivables');
            recebimentosGenerationRef.current++;
            destination.postMessage({type:RECEIVABLE_SNAPSHOT_TYPE,...snapshot},origemPrototipo);
          }else if(event.data.operationType==='alterar_condicoes'){
            await Promise.all([carregarRecebimentos(empresaId),carregarOperacoes(empresaId)]);
          }else await carregarRecebimentos(empresaId);
          respond(true,payload.reused?'Operação financeira já confirmada.':event.data.operationType==='alterar_condicoes'?'Forma de pagamento e parcelas atualizadas.':'Operação financeira registrada e vinculada à entrada mensal.',payload.receivable);}catch{respond(false,'A conexão financeira foi interrompida. Tente novamente.');}};void move();return;
      }
      if (event.data?.type === STOCK_MOVE_REQUEST_TYPE) {
        const destination = iframeRef.current?.contentWindow;
        const requestId = String(event.data.requestId || '');
        if (!destination || !requestIdValido(requestId)) return;
        const respond = (ok: boolean, message: string, payload: Record<string, unknown> = {}) => destination.postMessage({ type: STOCK_MOVE_RESPONSE_TYPE, requestId, ok, message, ...payload }, origemPrototipo);
        const move = async () => {
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/commercial/stock?${params}`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: event.data.productId, localId: event.data.localId, idempotencyKey: event.data.idempotencyKey, mode: event.data.mode, scope:event.data.scope, enabled:event.data.enabled, expectedEnabled:event.data.expectedEnabled, minimum: event.data.minimum, expectedMinimum: event.data.expectedMinimum, amount: event.data.amount, finalBalance: event.data.finalBalance, date: event.data.date, nature: event.data.nature, partner: event.data.partner, document: event.data.document, lot: event.data.lot, expiry: event.data.expiry, notes: event.data.notes }), cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { respond(false, payload.message || 'Não foi possível movimentar o estoque.'); return; }
            respond(true, event.data.mode === 'control' ? 'Controle de estoque atualizado.' : event.data.mode === 'minimum' ? 'Estoque mínimo atualizado.' : payload.reused ? 'Movimentação já confirmada.' : 'Movimentação registrada no estoque do perfil.', { movement: payload.movement, balance: payload.balance });
            await Promise.all([carregarEstoque(empresaId), carregarCatalogo(empresaId)]);
          } catch { respond(false, 'A conexão com o estoque foi interrompida. Tente novamente.'); }
        };
        void move(); return;
      }
      if (event.data?.type === ACCESS_SAVE_REQUEST_MESSAGE_TYPE) {
        const request = analisarAlteracoesPermissoes(event.data);
        const destination = iframeRef.current?.contentWindow;
        if (!request || !destination) return;
        const respond = (ok: boolean, message: string) => destination.postMessage({ type: ACCESS_SAVE_RESPONSE_MESSAGE_TYPE, requestId: request.requestId, ok, message }, origemPrototipo);
        const save = async () => {
          if (!UUID_PATTERN.test(empresaId)) { respond(false, 'Selecione um perfil empresarial válido.'); return; }
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            for (const change of request.changes) {
              const response = await fetch('/api/modulos/permissoes', {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  empresaId,
                  moduloId: 'vendas',
                  tipoAlvo: change.targetType === 'role' ? 'perfil' : 'usuario',
                  alvoId: change.targetType === 'role' && change.targetId === 'gestor' ? 'gestor_master' : change.targetId,
                  codigoPermissao: change.permission,
                  decisao: change.decision,
                }),
                cache: 'no-store',
              });
              const payload = await response.json().catch(() => ({}));
              if (!response.ok || payload.ok !== true) {
                await carregarPermissoes(empresaId);
                respond(false, payload.mensagem || 'A Gestão recusou uma das alterações. A matriz foi recarregada.');
                return;
              }
            }
            await carregarPermissoes(empresaId);
            respond(true, `${request.changes.length} ${request.changes.length === 1 ? 'alteração salva e auditada' : 'alterações salvas e auditadas'} pela Gestão.`);
          } catch {
            await carregarPermissoes(empresaId);
            respond(false, 'A conexão com a Gestão foi interrompida. A matriz foi recarregada.');
          }
        };
        void save();
        return;
      }
      if (event.data?.type === FISCAL_RULES_SAVE_REQUEST_TYPE) {
        const publication = analisarPublicacaoRegrasFiscais(event.data);
        const destination = iframeRef.current?.contentWindow;
        if (!publication || !destination) return;
        const respond = (ok: boolean, message: string, configuration: unknown = null) => destination.postMessage({ type: FISCAL_RULES_SAVE_RESPONSE_TYPE, requestId: publication.requestId, ok, message, configuration }, origemPrototipo);
        const publish = async () => {
          if (!UUID_PATTERN.test(empresaId)) { respond(false, 'Selecione um perfil empresarial válido.'); return; }
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/rules?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify(publication),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true || !payload.configuration) {
              await carregarRegrasFiscais(empresaId);
              respond(false, payload.message || 'A Gestão recusou a publicação. As regras foram recarregadas.');
              return;
            }
            respond(true, `Versão ${Number(payload.configuration.version)} publicada e auditada pela Gestão.`, payload.configuration);
            await carregarRegrasFiscais(empresaId);
          } catch {
            await carregarRegrasFiscais(empresaId);
            respond(false, 'A conexão com a Gestão foi interrompida. As regras foram recarregadas.');
          }
        };
        void publish();
        return;
      }
      if (event.data?.type === COMPANY_PROFILE_SAVE_REQUEST) {
        const port = event.ports[0];
        if (!port || !requestIdValido(event.data?.requestId)) return;
        const requestId = event.data.requestId;
        const company = event.data.company;
        const respond = (payload: Record<string, unknown>) => { port.postMessage({type:COMPANY_PROFILE_SAVE_RESPONSE, requestId, ...payload}); port.close(); };
        void (async () => {
          try {
            const {data} = await supabase.auth.getSession();
            const token=data.session?.access_token;
            if (!token) throw new Error('Confirme novamente sua sessão na Gestão.');
            const saved=await saveCompanyProfile({companyId:empresaId,company,token});
            setPerfilCadastro(saved.cadastro);
            respond({ok:true,message:'Dados da empresa salvos e confirmados pela Gestão.',company:saved.company});
          } catch(cause) { respond({ok:false,message:cause instanceof Error ? cause.message : 'Não foi possível salvar os dados da empresa.'}); }
        })();
        return;
      }
      if (event.data?.type === FISCAL_PROFILE_SAVE_REQUEST_TYPE) {
        const destination = iframeRef.current?.contentWindow;
        const requestId = String(event.data?.requestId || '');
        const expectedVersion = Number(event.data?.expectedVersion);
        const documentScope = Array.isArray(event.data?.documentScope) ? event.data.documentScope : [];
        const respond = (ok: boolean, message: string, profile: unknown = null) => destination?.postMessage({ type: FISCAL_PROFILE_SAVE_RESPONSE_TYPE, requestId, ok, message, profile }, origemPrototipo);
        if (!destination || !requestIdValido(requestId) || !Number.isInteger(expectedVersion) || expectedVersion < 0 || !documentScope.length) return;
        const save = async () => {
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) { respond(false, 'Confirme novamente sua sessão na Gestão.'); return; }
            const response = await fetch(`/api/modulos/vendas/fiscal/profile?${new URLSearchParams({ companyId: empresaId })}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ expectedVersion, documentScope, defaultDocument: event.data.defaultDocument, environment: event.data.environment }), cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true || !payload.profile) { await carregarPerfilFiscal(empresaId); respond(false, payload.message || 'A Gestão recusou a configuração fiscal.'); return; }
            respond(true, 'Documentos fiscais salvos no perfil empresarial.', payload.profile);
            await carregarPerfilFiscal(empresaId);
          } catch { await carregarPerfilFiscal(empresaId); respond(false, 'A conexão com a Gestão foi interrompida.'); }
        };
        void save();
        return;
      }
      if ([FISCAL_CERTIFICATE_STATUS_REQUEST_TYPE, FISCAL_CERTIFICATE_INSTALL_REQUEST_TYPE, FISCAL_CERTIFICATE_ACTIVATE_REQUEST_TYPE].includes(event.data?.type)) {
        const requestId = event.data?.requestId;
        const destination = iframeRef.current?.contentWindow;
        const responseType = event.data?.type === FISCAL_CERTIFICATE_INSTALL_REQUEST_TYPE
          ? FISCAL_CERTIFICATE_INSTALL_RESPONSE_TYPE
          : event.data?.type === FISCAL_CERTIFICATE_ACTIVATE_REQUEST_TYPE
            ? FISCAL_CERTIFICATE_ACTIVATE_RESPONSE_TYPE
            : FISCAL_CERTIFICATE_STATUS_RESPONSE_TYPE;
        const responsePort = event.data?.type === FISCAL_CERTIFICATE_STATUS_REQUEST_TYPE ? undefined : event.ports[0];
        if (!destination || !requestIdValido(requestId)) return;
        const deliver = (payload: Record<string, unknown>) => {
          if (responsePort) responsePort.postMessage(payload);
          else destination.postMessage(payload, origemPrototipo);
        };
        const fail = (message: string,issue:Record<string,any>={}) => deliver({ type: responseType, requestId, ok: false, message,code:String(issue.code||issue.errors?.[0]?.code||'').slice(0,100),field:String(issue.field||issue.errors?.[0]?.field||'').slice(0,160) });
        const handleCertificate = async () => {
          if (!UUID_PATTERN.test(empresaId)) { fail('Selecione novamente o perfil empresarial.'); return; }
          try {
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) { fail('Sua sessão precisa ser confirmada novamente.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            if (event.data.type === FISCAL_CERTIFICATE_STATUS_REQUEST_TYPE) {
              const response = await fetch(`/api/modulos/vendas/fiscal/certificate?${params}`, {
                headers: { Authorization: `Bearer ${token}` },
                cache: 'no-store',
              });
              const payload = await response.json().catch(() => ({}));
              if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível consultar o certificado digital.',payload); return; }
              deliver({ type: responseType, requestId, ok: true, certificate: payload.certificate, execution: payload.execution, message: payload.message || '' });
              return;
            }
            if (event.data.type === FISCAL_CERTIFICATE_ACTIVATE_REQUEST_TYPE && event.data.productionStatus === true) {
              params.set('action', 'production-status');
              const response = await fetch(`/api/modulos/vendas/fiscal/certificate?${params}`, {
                method: 'POST', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
              });
              const payload = await response.json().catch(() => ({}));
              const codes = [payload.cStat, ...(Array.isArray(payload.errors) ? payload.errors : []), payload.code]
                .filter((code) => typeof code === 'string' && /^[A-Z0-9-]{1,80}$/.test(code)).join(', ');
              const message = typeof payload.message === 'string' ? payload.message.trim() : '';
              deliver({ type: responseType, requestId, ok: response.ok && payload.ok === true,
                message: message || (response.ok && payload.ok === true ? 'SEFAZ-SP de produção operacional (107).'
                  : `Falha na consulta à SEFAZ-SP de produção${codes ? ` (${codes})` : ''}.`) });
              return;
            }
            if (event.data.type === FISCAL_CERTIFICATE_ACTIVATE_REQUEST_TYPE) {
              const response = await fetch(`/api/modulos/vendas/fiscal/certificate?${params}`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}` },
                cache: 'no-store',
              });
              const payload = await response.json().catch(() => ({}));
              if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível verificar o certificado digital.',payload); return; }
              deliver({ type: responseType, requestId, ok: true, certificate: payload.certificate, execution: payload.execution, message: payload.message || 'Verificação concluída.' });
              return;
            }
            const certificate = event.data.certificate;
            const passphrase = event.data.passphrase;
            if (!(certificate instanceof File) || !/\.(?:pfx|p12)$/i.test(certificate.name)
              || certificate.size < 1 || certificate.size > 5 * 1024 * 1024
              || typeof passphrase !== 'string' || passphrase.length < 1 || passphrase.length > 256) {
              fail('Selecione o certificado A1 e informe a senha de importação.');
              return;
            }
            const body = new FormData();
            body.append('certificate', certificate, certificate.name);
            body.append('passphrase', passphrase);
            const response = await fetch(`/api/modulos/vendas/fiscal/certificate?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}` },
              body,
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível instalar o certificado digital.',payload); return; }
            deliver({ type: responseType, requestId, ok: true, certificate: payload.certificate, execution: payload.execution, message: payload.message || 'Certificado instalado.' });
          } catch {
            fail(event.data.type === FISCAL_CERTIFICATE_ACTIVATE_REQUEST_TYPE
              ? 'A verificação do certificado está temporariamente indisponível.'
              : 'A instalação do certificado está temporariamente indisponível.');
          }
        };
        void handleCertificate();
        return;
      }
      if (event.data?.type === DANFE_LABEL_REQUEST) {
        const port = event.ports[0];
        if (!port) return;
        const emissionId = String(event.data.emissionId || '');
        const options = normalizeDanfeLabelOptions(event.data.options);
        const loadLabel = async () => {
          try {
            if (!UUID_PATTERN.test(empresaId) || !UUID_PATTERN.test(emissionId) || !options) {
              port.postMessage({ message: 'A solicitação da etiqueta fiscal é inválida.' });
              return;
            }
            const { data } = await supabase.auth.getSession();
            const token = data.session?.access_token;
            if (!token) {
              port.postMessage({ message: 'Confirme novamente sua sessão.' });
              return;
            }
            const query = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(emissionId)}/label?${query}`, {
              method: 'POST', cache: 'no-store',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify(options),
            });
            if (!response.ok) {
              const payload = await response.json().catch(() => ({}));
              port.postMessage({ message: payload.message || 'Não foi possível preparar a etiqueta fiscal.' });
              return;
            }
            const pdf = await response.blob();
            if (pdf.type !== 'application/pdf' || pdf.size === 0 || pdf.size > MAX_DANFE_LABEL_PDF_BYTES) {
              port.postMessage({ message: 'O servidor retornou um PDF inválido para esta etiqueta.' });
              return;
            }
            port.postMessage({ pdf });
          } catch {
            port.postMessage({ message: 'A conexão fiscal está temporariamente indisponível.' });
          } finally { port.close(); }
        };
        void loadLabel();
        return;
      }
      if (![FISCAL_DELETE_REQUEST_TYPE, FISCAL_STATUS_REQUEST_TYPE, FISCAL_DOWNLOAD_REQUEST_TYPE, FISCAL_PREPARE_REQUEST_TYPE, FISCAL_VALIDATE_REQUEST_TYPE, FISCAL_NUMBER_REQUEST_TYPE, FISCAL_ISSUE_REQUEST_TYPE, FISCAL_CORRECTION_REQUEST_TYPE, FISCAL_CANCELLATION_REQUEST_TYPE, COMMERCIAL_ORDER_WORKFLOW_REQUEST_TYPE, COMMERCIAL_SERVICE_WORKFLOW_REQUEST_TYPE].includes(event.data?.type)) return;
      const responder = async () => {
        const requestId = event.data?.requestId;
        const responseType = event.data?.type === FISCAL_DELETE_REQUEST_TYPE
          ? FISCAL_DELETE_RESPONSE_TYPE
          : event.data?.type === COMMERCIAL_SERVICE_WORKFLOW_REQUEST_TYPE
          ? COMMERCIAL_SERVICE_WORKFLOW_RESPONSE_TYPE
          : event.data?.type === COMMERCIAL_ORDER_WORKFLOW_REQUEST_TYPE
          ? COMMERCIAL_ORDER_WORKFLOW_RESPONSE_TYPE
          : event.data?.type === FISCAL_STATUS_REQUEST_TYPE
          ? FISCAL_STATUS_RESPONSE_TYPE
          : event.data?.type === FISCAL_PREPARE_REQUEST_TYPE
            ? FISCAL_PREPARE_RESPONSE_TYPE
            : event.data?.type === FISCAL_VALIDATE_REQUEST_TYPE
              ? FISCAL_VALIDATE_RESPONSE_TYPE
              : event.data?.type === FISCAL_NUMBER_REQUEST_TYPE
                ? FISCAL_NUMBER_RESPONSE_TYPE
                : event.data?.type === FISCAL_ISSUE_REQUEST_TYPE
                  ? FISCAL_ISSUE_RESPONSE_TYPE
                  : event.data?.type === FISCAL_CORRECTION_REQUEST_TYPE
                    ? FISCAL_CORRECTION_RESPONSE_TYPE
                    : event.data?.type === FISCAL_CANCELLATION_REQUEST_TYPE
                      ? FISCAL_CANCELLATION_RESPONSE_TYPE
            : FISCAL_DOWNLOAD_RESPONSE_TYPE;
        const destination = iframeRef.current?.contentWindow;
        if (!destination || !requestIdValido(requestId) || !UUID_PATTERN.test(empresaId)) return;
        const responsePort = event.data?.type === FISCAL_ISSUE_REQUEST_TYPE ? event.ports[0] : undefined;
        const deliver = (payload: Record<string, unknown>) => {
          if (responsePort) responsePort.postMessage(payload);
          else destination.postMessage(payload, origemPrototipo);
        };
        const fail = (message: string,issue:Record<string,any>={}) => deliver({ type: responseType, requestId, ok: false, message,code:String(issue.code||issue.errors?.[0]?.code||'').slice(0,100),field:String(issue.field||issue.errors?.[0]?.field||'').slice(0,160) });
        try {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          if (!token) { fail('Sua sessão precisa ser confirmada novamente.'); return; }
          if (event.data.type === COMMERCIAL_ORDER_WORKFLOW_REQUEST_TYPE) {
            const target = String(event.data.target || '');
            const persistenceKey = String(event.data.persistenceKey || '');
            const operationId = String(event.data.operationId || '');
            const workflowRequest = createCommercialOrderWorkflowRequest({ ...event.data, requestId, target, persistenceKey, operationId });
            if (!workflowRequest) {
              fail('A solicitação comercial é inválida. Atualize o pedido e tente novamente.');
              return;
            }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/commercial/orders/workflow?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ target: workflowRequest.target, persistenceKey: workflowRequest.persistenceKey, operationId: workflowRequest.operationId, customer: workflowRequest.customer, order: workflowRequest.order }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) {
              fail(payload.message || 'Não foi possível persistir o pedido.',payload);
              if (isCommercialOrderVersionConflict(payload.code)) void carregarOperacoes(empresaId);
              return;
            }
            if (activeCompanyRef.current !== empresaId || destination !== iframeRef.current?.contentWindow) return;
            destination.postMessage({type:responseType,requestId,ok:true,indicatorsOnly:true,customerId:payload.customerId,order:payload.order},origemPrototipo);
            // O servidor já confirmou a transação. Entregar as parcelas antes do sucesso
            // do pedido evita abrir Recebimentos com a lista anterior ao faturamento.
            if (['faturado', 'cancelado', 'devolvido', 'restaurar', 'estornar_faturamento'].includes(target)) await carregarRecebimentos(empresaId);
            if (activeCompanyRef.current !== empresaId || destination !== iframeRef.current?.contentWindow) return;
            destination.postMessage({ type: responseType, requestId, ok: true, customerId: payload.customerId, order: payload.order }, origemPrototipo);
            await Promise.all([
              ...(payload.order?.fiscalDraftId ? [carregarDocumentosFiscais(empresaId, token)] : []),
              ...((payload.order?.stockIntegrated||['estoque','estornar_estoque','cancelado','devolvido'].includes(target)) ? [carregarCatalogo(empresaId,true), carregarEstoque(empresaId)] : []),
            ]);
            return;
          }
          if (event.data.type === COMMERCIAL_SERVICE_WORKFLOW_REQUEST_TYPE) {
            const action = String(event.data.action || '');
            const orderId = String(event.data.orderId || '');
            const expectedVersion = Number(event.data.expectedVersion);
            const idempotencyKey = String(event.data.idempotencyKey || '');
            if (!['start', 'complete', 'cancel', 'reverse'].includes(action) || !UUID_PATTERN.test(orderId)
              || !Number.isInteger(expectedVersion) || expectedVersion < 1 || !requestIdValido(idempotencyKey)) {
              fail('A solicitação da ordem de serviço é inválida. Atualize a página e tente novamente.');
              return;
            }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/commercial/services/workflow?${params}`, {
              method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ action, orderId, expectedVersion, idempotencyKey, localId: event.data.localId, input: event.data.input }), cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível atualizar a ordem de serviço.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, result: payload.result }, origemPrototipo);
            await Promise.all([carregarOperacoes(empresaId), carregarCatalogo(empresaId), carregarRecebimentos(empresaId), carregarDocumentosFiscais(empresaId, token)]);
            return;
          }
          if (event.data.type === FISCAL_STATUS_REQUEST_TYPE) {
            const emissionId = String(event.data.emissionId || '');
            if (!UUID_PATTERN.test(emissionId)) { fail('A consulta fiscal é inválida.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/status/${encodeURIComponent(emissionId)}?${params}`, { method: event.data.consult === true ? 'POST' : 'GET', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível atualizar a situação fiscal.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, emission: payload.emission }, origemPrototipo);
            return;
          }
          if (event.data.type === FISCAL_PREPARE_REQUEST_TYPE) {
            const draftId = String(event.data.draftId || '');
            if (!UUID_PATTERN.test(draftId)) { fail('A preparação fiscal é inválida.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(draftId)}/prepare?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ idempotencyKey: requestId, openEditor: true }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível abrir o editor fiscal.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, emission: payload.emission }, origemPrototipo);
            await carregarDocumentosFiscais(empresaId, token);
            return;
          }
          if (event.data.type === FISCAL_VALIDATE_REQUEST_TYPE) {
            const draftId = String(event.data.draftId || '');
            if (!UUID_PATTERN.test(draftId)) { fail('A validação fiscal é inválida.'); return; }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(draftId)}/validate?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ idempotencyKey: requestId }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível validar os dados fiscais da NF-e.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, emission: payload.emission }, origemPrototipo);
            await carregarDocumentosFiscais(empresaId, token);
            return;
          }
          if (event.data.type === FISCAL_NUMBER_REQUEST_TYPE) {
            const emissionId = String(event.data.emissionId || '');
            const expectedVersion = Number(event.data.expectedVersion);
            if (!UUID_PATTERN.test(emissionId) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
              fail('Atualize a situação fiscal e tente novamente.');
              return;
            }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(emissionId)}/number?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ expectedVersion, idempotencyKey: requestId }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível confirmar a emissão da NF-e.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, emission: payload.emission }, origemPrototipo);
            await carregarDocumentosFiscais(empresaId, token);
            return;
          }
          if (event.data.type === FISCAL_DELETE_REQUEST_TYPE) {
            const draftId=String(event.data.draftId || ''); const expectedVersion=Number(event.data.expectedVersion);
            if(!UUID_PATTERN.test(draftId) || !Number.isSafeInteger(expectedVersion) || expectedVersion<0){fail('Rascunho inválido.');return;}
            const params=new URLSearchParams({companyId:empresaId});
            const response=await fetch(`/api/modulos/vendas/fiscal/drafts/${encodeURIComponent(draftId)}/delete?${params}`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({expectedVersion,confirmation:'EXCLUIR_RASCUNHO_NFE'}),cache:'no-store'});
            const payload=await response.json().catch(()=>({}));
            if(!response.ok || payload.ok!==true){fail(payload.message || 'Não foi possível excluir o rascunho.',payload);return;}
            destination.postMessage({type:responseType,requestId,ok:true,draftId},origemPrototipo);
            await carregarDocumentosFiscais(empresaId,token);return;
          }
          if (event.data.type === FISCAL_CORRECTION_REQUEST_TYPE) {
            const emissionId = String(event.data.emissionId || '');
            const expectedVersion = Number(event.data.expectedVersion);
            const rejectedStatusCode = String(event.data.rejectedStatusCode || '');
            const items = Array.isArray(event.data.items) ? event.data.items : [];
            const note = event.data.note && typeof event.data.note === 'object' && !Array.isArray(event.data.note) ? event.data.note : null;
            if (!UUID_PATTERN.test(emissionId) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 1
              || !/^\d{3,4}$/.test(rejectedStatusCode) || (!note && (!items.length || items.length > 200)) || (note && JSON.stringify(note).length > 60000)) {
              fail('Não foi possível validar a identificação desta emissão. Reabra a nota para atualizar o estado.',{code:'AV-NFE-CORRECTION-BRIDGE'});
              return;
            }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(emissionId)}/correction?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ expectedVersion, expectedCorrectionRevision: event.data.expectedCorrectionRevision, rejectedStatusCode, idempotencyKey: `note-correction:${requestId}`, confirmation: 'REVISAR_NFE_REJEITADA', saveOnly:event.data.saveOnly===true, changes: note ? {note} : {items} }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível revisar os dados fiscais da NF-e.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, emission: payload.emission }, origemPrototipo);
            if (event.data.saveOnly === true) void carregarDocumentosFiscais(empresaId, token);
            return;
          }
          if (event.data.type === FISCAL_CANCELLATION_REQUEST_TYPE) {
            const emissionId = String(event.data.emissionId || '');
            const expectedVersion = Number(event.data.expectedVersion);
            const justification = String(event.data.justification || '').trim().replace(/\s+/g, ' ');
            if (!UUID_PATTERN.test(emissionId) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 1
              || justification.length < 15 || justification.length > 255) {
              fail('Informe uma justificativa de 15 a 255 caracteres e tente novamente.');
              return;
            }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(emissionId)}/cancel?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ expectedVersion, justification, idempotencyKey: requestId, confirmation: 'CANCELAR_NFE_AUTORIZADA' }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível cancelar a NF-e.',payload); return; }
            destination.postMessage({ type: responseType, requestId, ok: true, emission: payload.emission }, origemPrototipo);
            await carregarDocumentosFiscais(empresaId, token);
            return;
          }
          if (event.data.type === FISCAL_ISSUE_REQUEST_TYPE) {
            const emissionId = String(event.data.emissionId || '');
            const expectedVersion = Number(event.data.expectedVersion);
            if (!UUID_PATTERN.test(emissionId) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
              fail('Atualize a situação fiscal e tente novamente.');
              return;
            }
            const params = new URLSearchParams({ companyId: empresaId });
            const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(emissionId)}/continue?${params}`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ expectedVersion, idempotencyKey: requestId }),
              cache: 'no-store',
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível continuar a emissão da NF-e.',payload); return; }
            deliver({ type: responseType, requestId, ok: true, emission: payload.emission });
            await carregarDocumentosFiscais(empresaId, token);
            return;
          }
          const artifactId = String(event.data.artifactId || '');
          const artifactType = String(event.data.artifactType || '');
          if (!UUID_PATTERN.test(artifactId) || !['processed_xml', 'danfe_pdf'].includes(artifactType)) { fail('A solicitação do arquivo fiscal é inválida.'); return; }
          const response = await fetch(`/api/modulos/vendas/fiscal/documents/${encodeURIComponent(artifactId)}/download`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ companyId: empresaId, artifactType }), cache: 'no-store' });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok || payload.ok !== true) { fail(payload.message || 'Não foi possível preparar o arquivo fiscal.',payload); return; }
          destination.postMessage({ type: responseType, requestId, ok: true, download: payload.download }, origemPrototipo);
        } catch {
          fail('A conexão fiscal está temporariamente indisponível.');
        }
      };
      void responder();
    };
    window.addEventListener('message', receber);
    return () => window.removeEventListener('message', receber);
  }, [carregarCatalogo, carregarDocumentosFiscais, carregarPermissoes, carregarRegrasFiscais, carregarPerfilFiscal, carregarRecebimentos, carregarEstoque, enviarClientes, carregarFornecedores, carregarOperacoes, carregarResumo, empresaId, origemPrototipo, permissoes, retornarParaGestao, router]);

  const perfilPronto = Boolean(empresaId && perfilCadastro);
  const falhaAbertura = (erro && !perfilPronto ? erro : '') || (expirouAbertura ? 'A primeira tela está demorando mais que o esperado.' : '');
  const mostrarVendas = heroPronta && perfilPronto;
  useEffect(() => {
    if (mostrarVendas && window.parent === window) apagarMarcadoresDePreparacao(PARAMETRO_PREPARACAO_ACESSO);
  }, [mostrarVendas]);
  useEffect(() => {
    if (!empresaId || mostrarVendas || falhaAbertura) return;
    const timer = window.setTimeout(() => setExpirouAbertura(true), 65_000);
    return () => window.clearTimeout(timer);
  }, [empresaId, mostrarVendas, falhaAbertura, tentativaInicial]);

  useEffect(() => {
    if (!hospedado || !empresaId || (!mostrarVendas && !falhaAbertura)) return;
    window.parent.postMessage({ type: MENSAGEM_MODULO_PRONTO, destino: 'vendas', empresaId }, origemPrototipo);
  }, [hospedado, empresaId, mostrarVendas, falhaAbertura, origemPrototipo]);

  useEffect(() => () => {
    clientesCargaRef.current?.controller.abort();
    clientesCargaRef.current = null;
  }, [empresaId, tentativaInicial]);

  const permissoesDoPerfil = permissoes?.empresaId === empresaId ? permissoes.snapshot : null;
  useEffect(() => {
    if (!permissoesDoPerfil) return;
    if (permissoesDoPerfil.available !== true) {
      clientesCargaRef.current?.controller.abort();
      clientesCargaRef.current = null;
      if (iframePronto) iframeRef.current?.contentWindow?.postMessage({
        type: CUSTOMER_SNAPSHOT_TYPE, companyId: empresaId, ok: false,
        message: 'Não foi possível confirmar o acesso aos clientes.',
      }, origemPrototipo);
      return;
    }
    // O iframe recebe a mesma consulta iniciada em segundo plano.
    if (iframePronto && mostrarVendas) void enviarClientes(empresaId);
    else carregarClientes(empresaId);
  }, [carregarClientes, empresaId, enviarClientes, iframePronto, mostrarVendas, origemPrototipo, permissoesDoPerfil]);

  const perfilComAplicativo = mostrarVendas && permissoes?.snapshot.available === true;
  useEffect(() => {
    if (!perfilComAplicativo || complementaresEmpresaRef.current === empresaId) return;
    let ativo = true;
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (!ativo || !data.session?.access_token || activeCompanyRef.current !== empresaId) return;
      complementaresEmpresaRef.current = empresaId;
      const operacoes = carregarOperacoes(empresaId);
      await Promise.allSettled([
        carregarCatalogo(empresaId), carregarDocumentosFiscais(empresaId, data.session.access_token), carregarRegrasFiscais(empresaId), carregarPerfilFiscal(empresaId),
        carregarEstoque(empresaId), carregarFornecedores(empresaId), carregarRecebimentos(empresaId), operacoes,
      ]);
    })();
    return () => { ativo = false; };
  }, [perfilComAplicativo, empresaId, carregarCatalogo, carregarDocumentosFiscais, carregarRegrasFiscais, carregarPerfilFiscal, carregarEstoque, carregarFornecedores, carregarRecebimentos, carregarOperacoes]);


  return <main className="flex h-dvh min-h-0 flex-col overflow-hidden bg-slate-100 text-slate-800">
    <section className="relative min-h-0 flex-1" aria-label="Vendas e Serviços"
      data-av-modulo-pronto={mostrarVendas || falhaAbertura ? 'vendas' : undefined}
      data-av-empresa-modulo={mostrarVendas || falhaAbertura ? empresaId : undefined}>
      {falhaAbertura ? (
        <div className="grid min-h-full place-items-center p-6 text-center">
          <div role="alert">
            <h2 className="text-lg font-semibold">Módulo indisponível</h2>
            <p className="mt-2 max-w-xl text-sm">{falhaAbertura}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="min-h-11 rounded-xl bg-[#003E73] px-5 font-semibold text-white" onClick={() => {
                setErro('');
                setExpirouAbertura(false);
                setHeroPronta(false);
                setIframePronto(false);
                setPermissoes(null);
                setTentativaInicial(atual => atual + 1);
              }}>Tentar novamente</button>
              <button type="button" className="min-h-11 rounded-xl border border-slate-300 px-5 font-semibold" onClick={retornarParaGestao}>Voltar</button>
            </div>
          </div>
        </div>
      ) : <>
        {!mostrarVendas && <TransicaoNavegacaoInterna destino="Vendas e Serviços" />}
        {empresaId && <iframe key={`${empresaId}:${tentativaInicial}`} ref={iframeRef} src={`/vendas/sistema?bridge=gestao&companyId=${encodeURIComponent(empresaId)}`} title="Vendas e Serviços" className={`absolute inset-0 block h-full w-full border-0 bg-white ${mostrarVendas ? '' : 'invisible'}`} />}
      </>}
    </section>
    <RodapeAvanta className="shrink-0" />
  </main>;
}
