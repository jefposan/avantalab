import { createHash } from 'node:crypto';

export const NFE_NUMBER_CONFLICT_STATUS = '539';
export const NFE_NUMBER_CONFLICT_REASON = 'A SEFAZ retornou 539. Já existe uma NF-e com esta série e número. Confira o histórico da série antes de prosseguir.';

export function nfeNumberConflictTransition(emission, authorityReason) {
  const authorityKey = String(authorityReason || '').match(/\bchNFe\s*:\s*([0-9]{6}[A-Z0-9]{12}[0-9]{26})\b/i)?.[1];
  return {
    companyId: emission.companyId,
    emissionId: emission.id,
    expectedVersion: emission.version,
    toState: 'rejected',
    patch: { statusCode: NFE_NUMBER_CONFLICT_STATUS, statusReason: NFE_NUMBER_CONFLICT_REASON },
    eventType: 'emission.number_conflict',
    publicPayload: {
      environment: emission.environment,
      statusCode: NFE_NUMBER_CONFLICT_STATUS,
      series: emission.series,
      number: emission.number,
      ...(authorityKey ? { authorityKeyDigest: createHash('sha256').update(authorityKey.toUpperCase()).digest('hex') } : {}),
    },
  };
}
