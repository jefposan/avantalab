import { handleFiscalDanfeLabel } from '@/app/vendas/lib/server/fiscal-danfe-label-http.mjs';
import { getFiscalDownloadRuntime } from '@/app/vendas/lib/server/fiscal-download-runtime.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request, context: RouteContext<'/api/modulos/vendas/fiscal/documents/[artifactId]/label'>) {
  const { artifactId: emissionId } = await context.params;
  return handleFiscalDanfeLabel({ request, emissionId, runtime: await getFiscalDownloadRuntime() });
}
