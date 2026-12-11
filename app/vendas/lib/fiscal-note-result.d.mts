import type { FiscalEmissionStatus, FiscalStatusArtifact } from './fiscal-status-bridge.mjs';
export function fiscalNoteResult(status?: FiscalEmissionStatus, fallbackState?: string): {authorized: boolean; canceled: boolean; rejected: boolean; pending: boolean; retryAvailable: boolean; tone: string; title: string; description: string; xml?: FiscalStatusArtifact; danfe?: FiscalStatusArtifact};
export function nfeStandardCancellationAvailability(status?: {state?: string; accessKey?: string; authorizedAt?: string}, now?: number): {allowed: boolean; reason: string};

export function nfePublicConsultationUrl(environment?: string): string;

export function nfeOpeningAction(
  draft?: { emissionId?: string; pendingVersion?: number; remoteState?: string; remoteStatusCode?: string; environment?: string; status?: string },
  options?: { status?: Partial<Pick<FiscalEmissionStatus, 'state' | 'authorized' | 'statusCode' | 'environment'>>; canEdit?: boolean }
): { label: string; description: string };
