import { responderSaldao } from '../../../../handler.mjs';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  return responderSaldao(request);
}
