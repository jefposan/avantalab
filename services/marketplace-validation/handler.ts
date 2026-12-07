import { authorizeMarketplace, managementFailure, MarketplaceError } from '@/app/modules/marketplaces/services/management-access';
import { loadConnection } from '@/app/modules/marketplaces/services/mercadolivre-management';
import { validateMercadoLivrePublication } from '@/app/modules/marketplaces/services/mercadolivre-publication';
import { reviewMultiDestination } from '@/app/modules/marketplaces/services/multi-publication';
import { objectValue, uuidIsValid } from '@/app/modules/marketplaces/services/listing-model';

const headers = { 'Cache-Control': 'no-store' };
const gestaoPreflight = 'https://avantalab.com.br/api/modulos/marketplaces/publicacao-multiconta';
const usesGestao = () => process.env.MARKETPLACE_VALIDATION_USE_GESTAO === '1';
const configured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.MARKETPLACE_SECRETS_KEY
  && process.env.MERCADOLIVRE_CLIENT_ID && process.env.MERCADOLIVRE_CLIENT_SECRET);

export function GET() {
  return Response.json({ service: 'marketplace-validation', configured: usesGestao() || configured() }, { headers });
}

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get('authorization');
    if (!authorization?.startsWith('Bearer ')) {
      throw new MarketplaceError(401, 'authentication_required', 'Entre no AvantaLab para validar o anúncio.');
    }
    if (!usesGestao() && !configured()) {
      throw new MarketplaceError(503, 'integration_not_configured', 'A integração do piloto de validação ainda não está configurada.');
    }
    const body = objectValue(await request.json().catch(() => null));
    const form = objectValue(body.form);
    if (!uuidIsValid(body.empresaId) || !uuidIsValid(body.connectionId) || !uuidIsValid(form.localProductId)) {
      throw new MarketplaceError(400, 'invalid_validation', 'Selecione o perfil, a conta e o produto cadastrado.');
    }
    if (usesGestao()) {
      const result = await fetch(gestaoPreflight, {
        method: 'POST',
        headers: { Authorization: authorization, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'preflight', empresaId: body.empresaId, connectionId: body.connectionId, form }),
        redirect: 'error',
        signal: AbortSignal.timeout(55_000),
      }).catch(() => {
        throw new MarketplaceError(502, 'gestao_unavailable', 'A Gestão não respondeu à validação. Tente novamente.');
      });
      const data = await result.json().catch(() => null);
      if (!data || (result.ok && data.status !== 'validated')) {
        throw new MarketplaceError(502, 'invalid_gestao_response', 'A Gestão não confirmou o resultado da validação.');
      }
      return Response.json(data, { status: result.status, headers });
    }
    const { db, empresaId } = await authorizeMarketplace(request, body.empresaId, 'manage');
    const review = await reviewMultiDestination(db, empresaId, body.connectionId, form);
    const connection = await loadConnection(db, empresaId, body.connectionId);
    await validateMercadoLivrePublication(db, connection, review.form);
    return Response.json({ status: 'validated' }, { headers });
  } catch (error) {
    return managementFailure(error);
  }
}
