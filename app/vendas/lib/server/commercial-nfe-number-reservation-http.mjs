const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY_PATTERN = /^[A-Za-z0-9:_-]{8,120}$/;
const headers = Object.freeze({ 'Cache-Control': 'no-store, max-age=0', Pragma: 'no-cache', 'X-Content-Type-Options': 'nosniff' });
const text = (value) => String(value ?? '').trim();
const reply = (status, body) => Response.json(body, { status, headers });

export async function handleCommercialNfeNumberReservationRequest({ request, runtime, companyId, emissionId } = {}) {
  const safeCompanyId = text(companyId);
  const safeEmissionId = text(emissionId);
  if (!request || request.method !== 'POST' || !UUID_PATTERN.test(safeCompanyId) || !UUID_PATTERN.test(safeEmissionId)) {
    return reply(400, { ok: false, code: 'AV-NFE-NUMBER-REQUEST', message: 'A confirmação da NF-e solicitada é inválida.' });
  }
  let body;
  try { body = await request.json(); }
  catch { return reply(400, { ok: false, code: 'AV-NFE-NUMBER-BODY', message: 'Atualize a Central Fiscal e tente novamente.' }); }
  const idempotencyKey = text(body?.idempotencyKey);
  const expectedVersion = Number(body?.expectedVersion);
  if (!KEY_PATTERN.test(idempotencyKey) || !Number.isSafeInteger(expectedVersion) || expectedVersion < 1) {
    return reply(400, { ok: false, code: 'AV-NFE-NUMBER-INPUT', message: 'Atualize a situação fiscal e tente novamente.' });
  }
  if (runtime?.configured !== true || !runtime.accessResolver) {
    return reply(503, { ok: false, code: 'AV-NFE-NUMBER-PENDING', message: 'A confirmação da NF-e ainda não está disponível.' });
  }
  let access;
  try { access = await runtime.accessResolver.resolve(request, { companyId: safeCompanyId }); }
  catch { return reply(503, { ok: false, code: 'AV-NFE-NUMBER-ACCESS', message: 'Não foi possível confirmar o acesso neste momento.' }); }
  if (!access?.authenticated) return reply(401, { ok: false, code: 'AV-NFE-NUMBER-SESSION', message: 'Sua sessão precisa ser confirmada novamente.' });
  const boundary = access.boundary || {};
  if (boundary.companyId !== safeCompanyId || access.effectivePermissions?.['fiscal.issue'] !== true) {
    return reply(403, { ok: false, code: 'AV-NFE-NUMBER-PERMISSION', message: 'Seu acesso não permite emitir nesta empresa.' });
  }
  return reply(409, { ok: false, code: 'AV-NFE-NUMBER-ISSUE-ONLY', message: 'Use Emitir NF-e para atribuir a numeração.' });
}
