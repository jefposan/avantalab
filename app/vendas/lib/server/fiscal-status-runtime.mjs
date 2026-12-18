import {createCommercialRevenueRepository} from './commercial-revenue.mjs';
import {createCommercialPolicyRepository} from './commercial-policy.mjs';
import {createPendingFiscalDraftRepository} from './pending-fiscal-draft.mjs';
import { createSupabaseFiscalBackup } from './supabase-fiscal-backup.mjs';
import { NFE_PRODUCTION_SCOPE, NFE_PRODUCTION_CONFIRMATION } from './nfe-issuance-orchestrator.mjs';
import { validateFiscalDurableStorageConfiguration } from './fiscal-durable-storage-policy.mjs';
import {createFiscalEditorSettingsRepository} from './fiscal-editor-settings.mjs';
import { createFiscalDraftDeleteService } from './fiscal-draft-delete.mjs';
import { createClient } from '@supabase/supabase-js';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { randomUUID } from 'node:crypto';

import { createAvantaLabAccessResolver, createPostgresAvantaLabModuleAccessRepository } from './avantalab-module-access.mjs';
import { createCommercialCustomerService } from './commercial-customer-service.mjs';
import { createCommercialCustomerImportService } from './commercial-customer-import.mjs';
import { createPostgresCommercialCustomerRepository } from './commercial-customer-repository.mjs';
import { createCommercialCatalogService, createPostgresCommercialCatalogRepository } from './commercial-catalog.mjs';
import { createCommercialFiscalCenterService, createPostgresCommercialFiscalCenterRepository } from './commercial-fiscal-center.mjs';
import { createCommercialFiscalEmissionBridge, createPostgresCommercialFiscalDraftRepository } from './commercial-fiscal-emission-bridge.mjs';
import { createCommercialFiscalRuleResolver, createCommercialFiscalRulesPublicationService, createCommercialFiscalRulesQueryService, createPostgresCommercialFiscalRulesRepository } from './commercial-fiscal-rules.mjs';
import { createCommercialFiscalProfileService, createPostgresCommercialFiscalProfileRepository } from './commercial-fiscal-profile.mjs';
import { createCommercialNfePreparationService, createPostgresCommercialNfePreparationRepository } from './commercial-nfe-preparation.mjs';
import { createCommercialNfeRejectionCorrectionService, createPostgresCommercialNfeRejectionCorrectionRepository } from './commercial-nfe-rejection-correction.mjs';
import { createCommercialNfeCancellationService, createDisabledNfeCancellationAdapter, createPostgresCommercialNfeCancellationRepository } from './commercial-nfe-cancellation.mjs';
import { createCommercialNfeNumberReservationService } from './commercial-nfe-number-reservation.mjs';
import { createCommercialNfeAutomaticIssuanceService } from './commercial-nfe-automatic-issuance.mjs';
import { createCommercialNfeSigningService } from './commercial-nfe-signing.mjs';
import { createCommercialNfeSigningPreparationService, createPostgresCommercialNfeSigningPreparationRepository } from './commercial-nfe-signing-preparation.mjs';
import { createCommercialNfeSubmissionService, createPostgresCommercialNfeSubmissionRepository } from './commercial-nfe-submission.mjs';
import { createFiscalArtifactRecoveryHandlers } from './fiscal-artifact-recovery.mjs';
import { createIcpBrasilCrlRevocationChecker } from './icp-brasil-crl-checker.mjs';
import { createIcpBrasilChainResolver } from './icp-brasil-chain-resolver.mjs';
import { resolveIcpBrasilTrustedRootFingerprints } from './icp-brasil-trust-anchors.mjs';
import { createLocalFiscalArtifactStorage } from './local-fiscal-artifact-storage.mjs';
import { createNfeA1CertificateProvider } from './nfe-a1-certificate.mjs';
import { createNfeA1MtlsAuthorizationTransport } from './nfe-a1-mtls-authorization-transport.mjs';
import { createNfeA1MtlsCancellationTransport } from './nfe-a1-mtls-cancellation-transport.mjs';
import { createNfeA1MtlsReturnTransport } from './nfe-a1-mtls-return-transport.mjs';
import { createNfeA1MtlsStatusTransport } from './nfe-a1-mtls-status-transport.mjs';
import { createNfeAuthorizationAdapter } from './nfe-authorization-service.mjs';
import { createNfeCancellationAdapter } from './nfe-cancellation-service.mjs';
import { createNfeCertificateActivationService } from './nfe-certificate-activation-service.mjs';
import { createNfeCertificateInstallationService } from './nfe-certificate-installation-service.mjs';
import { createNfeCertificateEnvelopeCipher, createNfeCertificateSecretLoader, createNfeCertificateValidationLoader, createPostgresNfeCertificateProtectedRepository } from './nfe-certificate-protected-storage.mjs';
import { createNfeCertificateVaultAdapter } from './nfe-certificate-vault.mjs';
import { createNfeReturnAdapter } from './nfe-return-service.mjs';
import { createNfeStatusServiceAdapter } from './nfe-status-service.mjs';
import { createFiscalRecoveryQueueService, createFiscalRecoveryWorker } from './fiscal-recovery-queue.mjs';
import { NFE_ISSUANCE_ORCHESTRATOR_CONFIRMATION, NFE_ISSUANCE_ORCHESTRATOR_SCOPE, createNfeIssuanceOrchestrator } from './nfe-issuance-orchestrator.mjs';
import { createCommercialOperationService } from './commercial-operation-service.mjs';
import { createStandaloneFiscalService, createPostgresStandaloneFiscalRepository } from './standalone-fiscal.mjs';
import { createOrderFiscalDraftService, createPostgresOrderFiscalDraftRepository } from './order-fiscal-draft.mjs';
import { createFiscalNumberingConfigurationService } from './fiscal-numbering-configuration.mjs';
import { createPostgresCommercialOperationRepository } from './commercial-operation-repository.mjs';
import { createCommercialOrderWorkflow } from './commercial-order-workflow.mjs';
import { createPostgresCommercialCatalogResolver, createPostgresCommercialIssuerResolver } from './commercial-runtime-resolvers.mjs';
import { createCommercialSalesOrderBillingService, createPostgresCommercialSalesOrderBillingRepository } from './commercial-sales-order-billing.mjs';
import { createCommercialSalesOrderLifecycleService, createPostgresCommercialSalesOrderLifecycleRepository } from './commercial-sales-order-lifecycle.mjs';
import { createCommercialReceivableService, createPostgresCommercialReceivableRepository } from './commercial-receivable-service.mjs';
import { createCommercialStockService, createPostgresCommercialStockRepository } from './commercial-stock-service.mjs';
import { createCommercialSupplierService, createPostgresCommercialSupplierRepository } from './commercial-supplier-service.mjs';
import { createCommercialServiceOrderService, createPostgresCommercialServiceOrderRepository } from './commercial-service-order.mjs';
import { createCommercialServiceWorkflow, createPostgresCommercialServiceWorkflowRepository } from './commercial-service-workflow.mjs';
import { createCommercialRemittanceStock } from './commercial-remittance-stock.mjs';
import { createFiscalEmissionLifecycleService } from './fiscal-emission-lifecycle.mjs';
import { createFiscalEmissionStatusService } from './fiscal-emission-status-service.mjs';
import { createPostgresFiscalRepository } from './fiscal-postgres-repository.mjs';
import { createSupabaseFiscalArtifactStorage } from './supabase-fiscal-artifact-storage.mjs';
import { resolveFiscalDatabaseConnectionString } from './fiscal-database-connection.mjs';

const { Pool } = pg;
const HTTPS_URL = /^https:\/\//i;
const NFE_HOMOLOGATION_RELEASE = 'TRIDIUM_NFE_SP_HOMOLOGACAO_CONTROLADA';
function text(value) { return typeof value === 'string' ? value.trim() : String(value ?? '').trim(); }
function disabled(reason) { return Object.freeze({ configured: false, reason, accessResolver: null, catalogService: null, statusService: null, centerService: null, emissionBridge: null, fiscalProfileService: null, fiscalRulesQueryService: null, fiscalRulesPublicationService: null, certificateInstallationService: null, nfePreparationService: null, nfeRejectionCorrectionService: null, nfeCancellationService: null, nfeNumberReservationService: null, nfeSigningPreparationService: null, nfeSigningService: null, nfeStatusServiceAdapter: null, nfeAuthorizationAdapter: null, nfeReturnAdapter: null, nfeIssuanceOrchestrator: null, nfeAutomaticIssuanceService: null, fiscalExecution: null, orderWorkflow: null, serviceWorkflow: null, operationService: null, serviceOrderService: null, customerService: null, receivableService: null, stockService: null, supplierService: null }); }
function isLocalDatabase(databaseUrl) { return databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1'); }
function controlledHomologationEnabled(environment) {
  return text(environment.FISCAL_SANDBOX_STATUS_ONLY).toLowerCase() === 'false'
    && text(environment.FISCAL_NFE_HOMOLOGATION_RELEASE) === NFE_HOMOLOGATION_RELEASE
    && text(environment.FISCAL_NFE_ORCHESTRATOR_ENABLED).toLowerCase() === 'true'
    && text(environment.FISCAL_NFE_ORCHESTRATOR_ENVIRONMENT).toLowerCase() === 'homologacao'
    && text(environment.FISCAL_NFE_ORCHESTRATOR_SCOPE) === NFE_ISSUANCE_ORCHESTRATOR_SCOPE
    && text(environment.FISCAL_NFE_ORCHESTRATOR_CONFIRMATION) === NFE_ISSUANCE_ORCHESTRATOR_CONFIRMATION
    && Buffer.byteLength(text(environment.FISCAL_NFE_ORCHESTRATOR_TOKEN), 'utf8') >= 32;
}

function productionEnabled(environment) {
  return text(environment.FISCAL_SANDBOX_STATUS_ONLY) === 'false'
    && text(environment.FISCAL_NFE_ORCHESTRATOR_ENABLED) === 'true'
    && text(environment.FISCAL_NFE_ORCHESTRATOR_ENVIRONMENT) === 'producao'
    && text(environment.FISCAL_NFE_ORCHESTRATOR_SCOPE) === NFE_PRODUCTION_SCOPE
    && text(environment.FISCAL_NFE_ORCHESTRATOR_CONFIRMATION) === NFE_PRODUCTION_CONFIRMATION
    && Buffer.byteLength(text(environment.FISCAL_NFE_ORCHESTRATOR_TOKEN), 'utf8') >= 32;
}

function createCertificateRuntime({ environment, pool, issuerResolver, databaseUrl }) {
  const key = text(environment.FISCAL_CERTIFICATE_MASTER_KEY);
  if (!key) return null;
  try {
    const cipher = createNfeCertificateEnvelopeCipher({ key, keyId: text(environment.FISCAL_CERTIFICATE_KEY_ID) || 'principal-v1' });
    const repository = createPostgresNfeCertificateProtectedRepository({ pool, cipher });
    const validationLoader = createNfeCertificateValidationLoader(repository);
    const activeLoader = createNfeCertificateSecretLoader(repository);
    const revocationChecker = createIcpBrasilCrlRevocationChecker();
    const validationProvider = createNfeA1CertificateProvider({ secretLoader: validationLoader, revocationChecker });
    const signingProvider = createNfeA1CertificateProvider({ secretLoader: activeLoader, revocationChecker });
    const trustedRootFingerprints = resolveIcpBrasilTrustedRootFingerprints(environment.FISCAL_ICP_BRASIL_TRUSTED_ROOT_FINGERPRINTS);
    const chainResolver = createIcpBrasilChainResolver({ trustedRootFingerprints });
    const validationAdapter = createNfeCertificateVaultAdapter({ provider: validationProvider, trustedRootFingerprints, chainResolver });
    const signingAdapter = createNfeCertificateVaultAdapter({ provider: signingProvider, trustedRootFingerprints, chainResolver });
    const nfeStatusServiceAdapter = createStatusRuntime({
      environment,
      databaseUrl,
      certificateRuntime: { activeLoader, chainResolver, signingAdapter },
    });
    const productionStatus = createNfeStatusServiceAdapter({
      certificateAdapter: signingAdapter,
      transport: createNfeA1MtlsStatusTransport({ secretLoader: activeLoader, chainResolver, allowProductionSpStatus: true }),
      allowProductionSpStatus: true,
    });
    const checkProductionStatus = async ({ companyId }) => {
      const issuer = await issuerResolver({ companyId });
      const binding = await repository.getActiveBinding({ companyId });
      if (issuer?.state !== 'SP' || !issuer.document || !binding) return null;
      return productionStatus.checkAvailability({
        ...binding, expectedDocument: issuer.document, issuerUf: 'SP', environment: 'producao',
      });
    };
    const activationService = createNfeCertificateActivationService({
      repository,
      issuerResolver,
      certificateAdapter: validationAdapter,
      availabilityService: nfeStatusServiceAdapter,
    });
    return Object.freeze({
      repository,
      signingAdapter,
      signingProvider,
      activeLoader,
      chainResolver,
      nfeStatusServiceAdapter,
      checkProductionStatus,
      installationService: createNfeCertificateInstallationService({ repository, issuerResolver, activationService }),
    });
  } catch {
    return null;
  }
}

function createStatusRuntime({ environment, databaseUrl, certificateRuntime }) {
  const localDatabase = isLocalDatabase(databaseUrl);
  const productionPilot = text(environment.FISCAL_SANDBOX_STATUS_ONLY).toLowerCase() === 'true'
    && text(environment.FISCAL_STATUS_ENVIRONMENT).toLowerCase() === 'homologacao'
    && text(environment.FISCAL_STATUS_SCOPE).toLowerCase() === 'sp'
    && text(environment.FISCAL_STATUS_CONFIRMATION) === 'NFE_STATUS_HOMOLOGACAO_SP';
  if (!certificateRuntime || (!localDatabase && !productionPilot && !controlledHomologationEnabled(environment) && !productionEnabled(environment))) return null;
  try {
    const transport = createNfeA1MtlsStatusTransport({
      secretLoader: certificateRuntime.activeLoader,
      chainResolver: certificateRuntime.chainResolver,
      allowProductionSpStatus: productionEnabled(environment),
    });
    return createNfeStatusServiceAdapter({ certificateAdapter: certificateRuntime.signingAdapter, transport, allowProductionSpStatus: productionEnabled(environment) });
  } catch {
    return null;
  }
}

function createAuthorizationRuntime({ environment, databaseUrl, certificateRuntime, statusAdapter }) {
  if (!certificateRuntime || !statusAdapter || (!isLocalDatabase(databaseUrl) && !controlledHomologationEnabled(environment) && !productionEnabled(environment))) return null;
  const fiscalEnvironment = productionEnabled(environment) ? 'producao' : 'homologacao';
  try {
    const transport = createNfeA1MtlsAuthorizationTransport({
      secretLoader: certificateRuntime.activeLoader,
      chainResolver: certificateRuntime.chainResolver,
      environment: fiscalEnvironment,
    });
    return createNfeAuthorizationAdapter({
      certificateAdapter: certificateRuntime.signingAdapter,
      statusAdapter,
      transport,
      environment: fiscalEnvironment,
    });
  } catch {
    return null;
  }
}

function createReturnRuntime({ environment, databaseUrl, certificateRuntime }) {
  if (!certificateRuntime || (!isLocalDatabase(databaseUrl) && !controlledHomologationEnabled(environment) && !productionEnabled(environment))) return null;
  const fiscalEnvironment = productionEnabled(environment) ? 'producao' : 'homologacao';
  try {
    const transport = createNfeA1MtlsReturnTransport({
      secretLoader: certificateRuntime.activeLoader,
      chainResolver: certificateRuntime.chainResolver,
      environment: fiscalEnvironment,
    });
    return createNfeReturnAdapter({
      certificateAdapter: certificateRuntime.signingAdapter,
      transport,
      environment: fiscalEnvironment,
    });
  } catch {
    return null;
  }
}

function createCancellationRuntime({ environment, databaseUrl, certificateRuntime }) {
  const enabled = text(environment.FISCAL_NFE_CANCELLATION_ENABLED).toLowerCase() === 'true'
    && text(environment.FISCAL_NFE_CANCELLATION_ENVIRONMENT).toLowerCase() === 'homologacao'
    && text(environment.FISCAL_NFE_CANCELLATION_SCOPE).toLowerCase() === 'sp'
    && text(environment.FISCAL_NFE_CANCELLATION_CONFIRMATION) === 'CANCELAMENTO_NFE_HOMOLOGACAO_AUTORIZADO';
  if (!enabled || !certificateRuntime || (!isLocalDatabase(databaseUrl) && !controlledHomologationEnabled(environment) && !productionEnabled(environment))) return null;
  try {
    const transport = createNfeA1MtlsCancellationTransport({ secretLoader: certificateRuntime.activeLoader, chainResolver: certificateRuntime.chainResolver });
    return createNfeCancellationAdapter({ certificateAdapter: certificateRuntime.signingAdapter, signingProvider: certificateRuntime.signingProvider, transport });
  } catch { return null; }
}

async function createFiscalWriter({ url, key, email, password }) {
  if (!url || !key || !email || !password) return null;
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  return !error && data.session?.access_token ? client : null;
}

async function createArtifactStorageRuntime({ environment, databaseUrl, supabaseUrl }) {
  if (!isLocalDatabase(databaseUrl)) {
    const production = productionEnabled(environment);
    if (!production && (!controlledHomologationEnabled(environment)
      || text(environment.FISCAL_STORAGE_HOMOLOGATION_ENABLED).toLowerCase() !== 'true')) return null;
    const serviceRoleKey = text(environment.SUPABASE_SERVICE_ROLE_KEY);
    const bucket = text(environment.FISCAL_STORAGE_BUCKET);
    if (!serviceRoleKey || !bucket) return null;
    try {
      const client = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
      const policy = production ? validateFiscalDurableStorageConfiguration(JSON.parse(text(environment.FISCAL_STORAGE_POLICY_JSON))) : null;
      const primary = { client, bucket, environment: production ? 'production' : 'homologacao', productionReadiness: policy };
      const backupUrl = text(environment.FISCAL_BACKUP_SUPABASE_URL);
      const backupBucket = text(environment.FISCAL_BACKUP_STORAGE_BUCKET);
      if (production && (!backupUrl || !backupBucket)) return null;
      if (production) {
        const [writer, backupWriter] = await Promise.all([
          createFiscalWriter({ url: supabaseUrl, key: text(environment.NEXT_PUBLIC_SUPABASE_ANON_KEY), email: text(environment.FISCAL_STORAGE_WRITER_EMAIL), password: text(environment.FISCAL_STORAGE_WRITER_PASSWORD) }),
          createFiscalWriter({ url: backupUrl, key: text(environment.FISCAL_BACKUP_SUPABASE_ANON_KEY), email: text(environment.FISCAL_BACKUP_WRITER_EMAIL), password: text(environment.FISCAL_BACKUP_WRITER_PASSWORD) }),
        ]);
        if (!writer || !backupWriter) return null;
        primary.writer = writer;
        primary.backupWriter = backupWriter;
      }
      const storage = production ? createSupabaseFiscalBackup({
        primary,
        primaryUrl: supabaseUrl,
        backupUrl,
        backupClient: primary.backupWriter,
        backupBucket,
        backupWriter: primary.backupWriter,
      }) : createSupabaseFiscalArtifactStorage(primary);
      const readiness = await storage.inspectReadiness();
      return (production ? readiness.productionReady : readiness.homologationReady) === true ? storage : null;
    } catch {
      return null;
    }
  }
  try {
    return createLocalFiscalArtifactStorage({ rootDirectory: join(tmpdir(), 'avantalab-vendas-fiscal-lab-artifacts') });
  } catch {
    return null;
  }
}

function createSigningRuntime({ environment, databaseUrl, pool, certificateRuntime, fiscalRuleResolver, fiscalLifecycle, artifactStorage }) {
  if (!certificateRuntime || !artifactStorage || (!isLocalDatabase(databaseUrl) && !controlledHomologationEnabled(environment) && !productionEnabled(environment))) return null;
  try {
    const repository = createPostgresCommercialNfeSigningPreparationRepository({ pool });
    return createCommercialNfeSigningService({
      repository,
      fiscalRuleResolver,
      certificateBindingResolver: ({ companyId }) => certificateRuntime.repository.getActiveBinding({ companyId }),
      certificateAdapter: certificateRuntime.signingAdapter,
      signingProvider: certificateRuntime.signingProvider,
      environment: productionEnabled(environment) ? 'producao' : 'homologacao',
      artifactStorage,
      lifecycle: fiscalLifecycle,
    });
  } catch {
    return null;
  }
}

function createIssuanceOrchestrator({ environment, databaseUrl, pool, certificateRuntime, issuerResolver, fiscalRepository, fiscalLifecycle, artifactStorage, nfeSigningPreparationService, nfeSigningService, nfeAuthorizationAdapter, nfeReturnAdapter }) {
  if (!certificateRuntime || !artifactStorage || !nfeSigningPreparationService || !nfeSigningService || !nfeAuthorizationAdapter || !nfeReturnAdapter || (!isLocalDatabase(databaseUrl) && !controlledHomologationEnabled(environment) && !productionEnabled(environment))) return null;
  if (productionEnabled(environment) && !isLocalDatabase(databaseUrl) && !artifactStorage.protectProductionNumber) return null;
  try {
    const certificateBindingResolver = ({ companyId }) => certificateRuntime.repository.getActiveBinding({ companyId });
    const submissionService = createCommercialNfeSubmissionService({
      repository: createPostgresCommercialNfeSubmissionRepository({ pool }),
      certificateBindingResolver,
      artifactStorage,
      authorizationAdapter: nfeAuthorizationAdapter,
      environment: productionEnabled(environment) ? 'producao' : 'homologacao',
      lifecycle: fiscalLifecycle,
    });
    const automaticIssuanceService = createCommercialNfeAutomaticIssuanceService({
      signingPreparationService: nfeSigningPreparationService,
      signingService: nfeSigningService,
      submissionService,
      emissionStateResolver: ({ context, emissionId }) => fiscalRepository.findEmissionStatus({ companyId: context?.companyId, emissionId }),
    });
    const handlers = createFiscalArtifactRecoveryHandlers({
      repository: fiscalRepository,
      lifecycle: fiscalLifecycle,
      storageProvider: artifactStorage,
      returnAdapter: nfeReturnAdapter,
      environment: productionEnabled(environment) ? 'producao' : 'homologacao',
      certificateBindingResolver,
      issuerDocumentResolver: async ({ companyId, establishmentId }) => (await issuerResolver({ companyId, establishmentId }))?.document || '',
    });
    const recoveryWorker = createFiscalRecoveryWorker({
      queueService: createFiscalRecoveryQueueService({ repository: fiscalRepository }),
      handlers,
    });
    return createNfeIssuanceOrchestrator({
      enabled: text(environment.FISCAL_NFE_ORCHESTRATOR_ENABLED).toLowerCase() === 'true',
      environment: text(environment.FISCAL_NFE_ORCHESTRATOR_ENVIRONMENT),
      scope: text(environment.FISCAL_NFE_ORCHESTRATOR_SCOPE),
      confirmation: text(environment.FISCAL_NFE_ORCHESTRATOR_CONFIRMATION),
      activationToken: text(environment.FISCAL_NFE_ORCHESTRATOR_TOKEN),
      automaticIssuanceService,
      recoveryWorker,
    });
  } catch {
    return null;
  }
}

export async function createFiscalStatusRuntimeFromEnvironment(environment = process.env) {
  if (text(environment.FISCAL_STATUS_ENABLED).toLowerCase() !== 'true') return disabled('integration_disabled');
  const supabaseUrl = text(environment.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = text(environment.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const databaseUrl = resolveFiscalDatabaseConnectionString(environment);
  const statusOnly = text(environment.FISCAL_SANDBOX_STATUS_ONLY).toLowerCase() === 'true';
  if (!HTTPS_URL.test(supabaseUrl) || !anonKey || !databaseUrl) return disabled('configuration_incomplete');
  const localDatabase = isLocalDatabase(databaseUrl);
  const production = productionEnabled(environment);
  const fiscalEnvironment = production ? 'producao' : 'homologacao';
  const fiscalWorkflowEnabled = !statusOnly && (localDatabase || production || controlledHomologationEnabled(environment));
  const databaseCa = text(environment.FISCAL_DATABASE_CA_PEM);
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 8,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: localDatabase ? false : { rejectUnauthorized: true, ...(databaseCa ? { ca: databaseCa } : {}) },
  });
  try {
    const authClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const accessRepository = createPostgresAvantaLabModuleAccessRepository({ pool });
    const baseAccessResolver = createAvantaLabAccessResolver({ authClient, accessRepository });
    const accessResolver = baseAccessResolver;
    const artifactStorage = fiscalWorkflowEnabled ? await createArtifactStorageRuntime({ environment, databaseUrl, supabaseUrl }) : null;
    const readProductionNumberFloor = production && !localDatabase
      ? (input) => artifactStorage?.readProductionNumberFloor(input)
      : undefined;
    const fiscalRepository = createPostgresFiscalRepository({ pool, readProductionNumberFloor });
    const remittanceStock = createCommercialRemittanceStock({ pool });
    const fiscalLifecycle = createFiscalEmissionLifecycleService({ repository: fiscalRepository, environment: fiscalEnvironment, remittanceAuthorized: remittanceStock.post });
    const fiscalRulesRepository = createPostgresCommercialFiscalRulesRepository({ pool });
    const fiscalProfileRepository = createPostgresCommercialFiscalProfileRepository({ pool });
    const issuerResolver = createPostgresCommercialIssuerResolver({ pool });
    const fiscalRuleResolver = createCommercialFiscalRuleResolver({ repository: fiscalRulesRepository, issuerResolver });
    const pendingFiscalRepository=createPendingFiscalDraftRepository({pool});
    const centerRepository = createPostgresCommercialFiscalCenterRepository({ pool, pendingRepository:pendingFiscalRepository });
    const commercialDraftRepository = createPostgresCommercialFiscalDraftRepository({ pool });
    const customerRepository = createPostgresCommercialCustomerRepository({ pool });
    const operationRepository = createPostgresCommercialOperationRepository({ pool });
    const customerService = createCommercialCustomerService({ repository: customerRepository });
    const commercialPolicyRepository = createCommercialPolicyRepository({pool});
    const paymentSettingsResolver = async (companyId) => (await commercialPolicyRepository.loadPayments(companyId)).payments;
    const operationService = createCommercialOperationService({
      policyResolver: ({companyId}) => commercialPolicyRepository.load(companyId),
      paymentSettingsResolver,
      repository: operationRepository,
      customerResolver: ({ companyId, customerId }) => customerRepository.get({ companyId, customerId }),
      catalogResolver: createPostgresCommercialCatalogResolver({ pool }),
    });
    const serviceCatalogResolver = createPostgresCommercialCatalogResolver({ pool });
    const orderFiscalDraftService = createOrderFiscalDraftService({
      repository: createPostgresOrderFiscalDraftRepository({ pool }),
      customerResolver: ({ companyId, customerId }) => customerRepository.get({ companyId, customerId }),
      catalogResolver: serviceCatalogResolver,
      issuerResolver,
    });
    const serviceOrderService = createCommercialServiceOrderService({
      repository: createPostgresCommercialServiceOrderRepository({ pool }),
      materialResolver: async ({ companyId, itemIds }) => (await serviceCatalogResolver({ companyId, priceTableId: '', itemIds })).items,
    });
    const lifecycleService = createCommercialSalesOrderLifecycleService({
      repository: createPostgresCommercialSalesOrderLifecycleRepository({ pool }),
    });
    const certificateRuntime = createCertificateRuntime({ environment, pool, issuerResolver, databaseUrl });
    const nfeSigningPreparationService = fiscalWorkflowEnabled ? createCommercialNfeSigningPreparationService({
      repository: createPostgresCommercialNfeSigningPreparationRepository({ pool }),
      fiscalRuleResolver,
      environment: fiscalEnvironment,
    }) : null;
    const nfeSigningService = fiscalWorkflowEnabled ? createSigningRuntime({ environment, databaseUrl, pool, certificateRuntime, fiscalRuleResolver, fiscalLifecycle, artifactStorage }) : null;
    const nfeStatusServiceAdapter = certificateRuntime?.nfeStatusServiceAdapter || null;
    const nfeAuthorizationAdapter = fiscalWorkflowEnabled ? createAuthorizationRuntime({ environment, databaseUrl, certificateRuntime, statusAdapter: nfeStatusServiceAdapter }) : null;
    const nfeReturnAdapter = fiscalWorkflowEnabled ? createReturnRuntime({ environment, databaseUrl, certificateRuntime }) : null;
    const nfeCancellationAdapter = fiscalWorkflowEnabled ? createCancellationRuntime({ environment, databaseUrl, certificateRuntime }) : null;
    const nfeIssuanceOrchestrator = fiscalWorkflowEnabled ? createIssuanceOrchestrator({ environment, databaseUrl, pool, certificateRuntime, issuerResolver, fiscalRepository, fiscalLifecycle, artifactStorage, nfeSigningPreparationService, nfeSigningService, nfeAuthorizationAdapter, nfeReturnAdapter }) : null;
    const orchestratorToken = text(environment.FISCAL_NFE_ORCHESTRATOR_TOKEN);
    const reconcileFiscalEmission = async ({ companyId, emissionId, manualConsultation = false }) => {
      if (!nfeIssuanceOrchestrator?.configured || !companyId || !emissionId) return;
      const workerId = `consulta:${randomUUID()}`;
      for (let step = 0; step < 3; step += 1) {
        const recovered = await nfeIssuanceOrchestrator.runRecoveryOnceProtected({
          activationToken: orchestratorToken, workerId, companyId, emissionId, limit: 4,
          manualConsultation: manualConsultation && step === 0,
        });
        if (!recovered?.ok || !recovered.completed) break;
      }
    };
    const nfeAutomaticIssuanceService = nfeIssuanceOrchestrator?.configured === true ? Object.freeze({
      async continue(input) {
        const remittanceError = await remittanceStock.checkBeforeIssue(input);
        if (remittanceError) return { ok: false, errors: [{ code: 'AV-FISCAL-REMITTANCE-STOCK', field: 'operationNature', message: remittanceError }] };
        const result = await nfeIssuanceOrchestrator.continueProtected({ ...input, activationToken: orchestratorToken });
        if (result?.ok || result?.pendingRecovery === true) await reconcileFiscalEmission({ companyId: input.context?.companyId, emissionId: input.emissionId }).catch(() => null);
        return result;
      },
    }) : null;
    const billingService = createCommercialSalesOrderBillingService({
      repository: createPostgresCommercialSalesOrderBillingRepository({ pool }),
      issuerResolver,
    });
    return Object.freeze({
      configured: true,
      fiscalEditorRepository:createFiscalEditorSettingsRepository({pool,issuerResolver,environment:fiscalEnvironment}),
      pendingDraftService: createFiscalDraftDeleteService({pool}),
      reason: 'ready',
      accessResolver,
      catalogService: createCommercialCatalogService({ repository: createPostgresCommercialCatalogRepository({ pool }) }),
      remittanceStock,
      statusService: createFiscalEmissionStatusService({ repository: fiscalRepository, reconcile: reconcileFiscalEmission, remittanceStock }),
      centerService: createCommercialFiscalCenterService({ repository: centerRepository }),
      emissionBridge: createCommercialFiscalEmissionBridge({
        draftRepository: commercialDraftRepository,
        restoreOrderDraft: orderFiscalDraftService.restoreLink,
        environment: fiscalEnvironment,
        emissionLifecycle: fiscalLifecycle,
      }),
      fiscalDraftRepository: commercialDraftRepository,
      fiscalLifecycle,
      fiscalNumberingConfiguration: createFiscalNumberingConfigurationService({ pool, issuerResolver, draftRepository: commercialDraftRepository, environment: fiscalEnvironment, readProductionNumberFloor }),
      fiscalProfileService: createCommercialFiscalProfileService({ repository: fiscalProfileRepository }),
      fiscalRulesQueryService: createCommercialFiscalRulesQueryService({ repository: fiscalRulesRepository }),
      fiscalRulesPublicationService: createCommercialFiscalRulesPublicationService({ repository: fiscalRulesRepository }),
      certificateInstallationService: certificateRuntime?.installationService || null,
      checkProductionStatus: certificateRuntime?.checkProductionStatus || null,
      nfePreparationService: fiscalWorkflowEnabled ? createCommercialNfePreparationService({
        repository: createPostgresCommercialNfePreparationRepository({ pool }),
        environment: fiscalEnvironment,
        emissionLifecycle: fiscalLifecycle,
        fiscalRuleResolver,
      }) : null,
      nfeRejectionCorrectionService: fiscalWorkflowEnabled ? createCommercialNfeRejectionCorrectionService({
        environment: fiscalEnvironment,
        repository: createPostgresCommercialNfeRejectionCorrectionRepository({ pool }),
        emissionLifecycle: fiscalLifecycle,
        fiscalRuleResolver,
      }) : null,
      nfeCancellationService: fiscalWorkflowEnabled && certificateRuntime && artifactStorage ? createCommercialNfeCancellationService({
        repository: createPostgresCommercialNfeCancellationRepository({ pool }),
        certificateBindingResolver: ({ companyId }) => certificateRuntime.repository.getActiveBinding({ companyId }),
        cancellationAdapter: nfeCancellationAdapter || createDisabledNfeCancellationAdapter(),
        artifactStorage,
        lifecycle: fiscalLifecycle,
      }) : null,
      nfeNumberReservationService: fiscalWorkflowEnabled ? createCommercialNfeNumberReservationService({ emissionLifecycle: fiscalLifecycle }) : null,
      nfeSigningPreparationService,
      // A assinatura exige A1 ativo, cadeia/LCR aprovadas e guarda imutável.
      nfeSigningService,
      nfeStatusServiceAdapter,
      nfeAuthorizationAdapter,
      nfeReturnAdapter,
      // O token de execução fica somente no servidor e nunca atravessa a rota.
      nfeIssuanceOrchestrator,
      nfeAutomaticIssuanceService,
      reconcileFiscalEmission,
      fiscalExecution: Object.freeze({
        environment: fiscalEnvironment,
        statusOnly,
        workflowEnabled: fiscalWorkflowEnabled,
        durableStorageReady: Boolean(artifactStorage),
        certificateRuntimeReady: Boolean(certificateRuntime),
        statusServiceReady: Boolean(nfeStatusServiceAdapter),
        authorizationReady: Boolean(nfeAuthorizationAdapter),
        returnServiceReady: Boolean(nfeReturnAdapter),
        orchestratorReady: nfeIssuanceOrchestrator?.configured === true,
        transmissionAllowed: nfeAutomaticIssuanceService !== null,
        productionTransmissionAllowed: production && nfeAutomaticIssuanceService !== null,
      }),
      orderWorkflow: createCommercialOrderWorkflow({
        customerRepository, customerService, operationService, lifecycleService, billingService,
      }),
      serviceWorkflow: createCommercialServiceWorkflow({
        repository: createPostgresCommercialServiceWorkflowRepository({ pool }),
        issuerResolver,
      }),
      customerService,
      operationService,
      customerImportService: createCommercialCustomerImportService({repository:customerRepository}),
      commercialPolicyRepository,
      orderFiscalDraftService,
      standaloneFiscalService: createStandaloneFiscalService({ pendingRepository:pendingFiscalRepository,
        repository: createPostgresStandaloneFiscalRepository({ pool }),
        customerResolver: ({ companyId, customerId }) => customerRepository.get({ companyId, customerId }),
        catalogResolver: serviceCatalogResolver,
        issuerResolver,
      }),
      serviceOrderService,
      receivableService: createCommercialReceivableService({ repository: createPostgresCommercialReceivableRepository({ pool }), paymentSettingsResolver }),
      commercialRevenueRepository:createCommercialRevenueRepository({pool}),
      stockService: createCommercialStockService({ repository: createPostgresCommercialStockRepository({ pool }) }),
      supplierService: createCommercialSupplierService({ repository: createPostgresCommercialSupplierRepository({ pool }) }),
    });
  } catch {
    await pool.end().catch(() => null);
    return disabled('initialization_failed');
  }
}

let runtimePromise;
export function getFiscalStatusRuntime() {
  if (!runtimePromise) runtimePromise = createFiscalStatusRuntimeFromEnvironment();
  return runtimePromise;
}
