import { createSupabaseFiscalArtifactStorage } from './supabase-fiscal-artifact-storage.mjs';

function projectRef(url) {
  const parsed = new URL(url);
  const match = /^([a-z0-9]+)\.supabase\.co$/.exec(parsed.hostname);
  if (!match || parsed.origin !== url || parsed.protocol !== 'https:') throw new TypeError('Informe a origem oficial do projeto Supabase.');
  return match[1];
}

export function createSupabaseFiscalBackup({ primary, primaryUrl, backupClient, backupUrl, backupBucket, backupWriter }) {
  if (projectRef(primaryUrl) === projectRef(backupUrl) || primary.client === backupClient) {
    throw new TypeError('A cópia fiscal exige outro projeto Supabase.');
  }
  const source = createSupabaseFiscalArtifactStorage({
    ...primary,
    independentCopy: primary.productionReadiness?.configuration?.independentCopy === true
      && Boolean(backupWriter),
  });
  const backup = createSupabaseFiscalArtifactStorage({ client: backupClient, writer: backupWriter ?? backupClient, bucket: backupBucket });

  async function requestNumberGuard({ issuer, series, accessKey = null, emissionId = null, attempt = null, revision }) {
    const { data, error } = await backupWriter.rpc('vendas_nfe_guarda_numero_v2', {
      fiscal_issuer: String(issuer ?? '').toUpperCase().replace(/[^0-9A-Z]/g, ''),
      fiscal_series: Number(series),
      fiscal_key: accessKey,
      fiscal_emission_id: emissionId,
      fiscal_attempt: attempt,
      fiscal_previous_key_digest: revision?.previousKeyDigest ?? null,
      fiscal_rejection_code: revision?.rejectionCode ?? null,
      fiscal_rejection_sequence: revision?.rejectionSequence ?? null,
    }).abortSignal(AbortSignal.timeout(5000));
    if (error?.code === '23505') return null;
    if (error || !Number.isInteger(data) || data < 0 || data > 999999999) {
      throw Object.assign(new Error('A cópia independente da numeração fiscal está indisponível.'), {
        code: 'AV-FISCAL-NUMBER-BACKUP',
      });
    }
    return data;
  }

  return Object.freeze({
    ...source,
    get homologationReady() { return source.homologationReady; },
    async inspectReadiness() {
      const [main, copy] = await Promise.all([source.inspectReadiness(), backup.inspectReadiness()]);
      return { ...main, backupReady: copy.homologationReady === true,
        productionReady: main.productionReady === true && copy.homologationReady === true };
    },
    readProductionNumberFloor({ issuer, series }) {
      return requestNumberGuard({ issuer, series });
    },
    async protectProductionNumber(input) {
      return await requestNumberGuard(input) === input.number;
    },
    async putImmutable(input) {
      // A tentativa só confirma a guarda depois que os dois projetos conferem os bytes.
      await backup.putImmutable(input);
      return source.putImmutable(input);
    },
    async restore({ accessKey, storageKey, contentType, expectedChecksum }) {
      const saved = await backup.readVerified({ accessKey, storageKey, contentType, expectedChecksum });
      return source.putImmutable({ accessKey, storageKey, contentType, content: saved.content,
        checksum: saved.checksum, byteLength: saved.byteLength });
    },
  });
}
