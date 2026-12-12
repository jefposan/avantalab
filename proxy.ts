import {verifyAvantavendasPreviewCookie} from './services/avantavendas/preview-cookie.mjs';
import {avantavendasPreviewCookie,avantavendasPreviewDestination,validateOrigin} from './services/avantavendas/management-routing.mjs';
import { NextRequest, NextResponse } from 'next/server';
import { proxyLocalCommercialRead } from './app/vendas/lib/server/local-commercial-read-proxy.mjs';
import { protegerApiPorLiberacao } from './app/lib/acessos-usuario-servidor';

export async function proxy(request: NextRequest) {
  const hostname=(request.headers.get('x-forwarded-host')??request.headers.get('host')??'').split(':')[0].toLowerCase();
  if(process.env.AVANTAVENDAS_APP_INDEPENDENTE!=='1'&&verifyAvantavendasPreviewCookie(request.cookies.get(avantavendasPreviewCookie)?.value,process.env.AVANTAVENDAS_PREVIEW_BYPASS)){
    const path=avantavendasPreviewDestination(request.nextUrl.pathname,hostname);
    if(path&&process.env.AVANTAVENDAS_PREVIEW_ORIGIN&&process.env.AVANTAVENDAS_PREVIEW_BYPASS){
      const target=new URL(path+request.nextUrl.search,validateOrigin(process.env.AVANTAVENDAS_PREVIEW_ORIGIN));const headers=new Headers(request.headers);headers.set('x-vercel-protection-bypass',process.env.AVANTAVENDAS_PREVIEW_BYPASS);return NextResponse.rewrite(target,{request:{headers}});
    }
  }
  if(process.env.AVANTAVENDAS_APP_INDEPENDENTE==='1'&&hostname==='vendas.avantalab.com.br'&&request.nextUrl.pathname==='/')return NextResponse.rewrite(new URL('/avantavendas'+request.nextUrl.search,validateOrigin(process.env.AVANTAVENDAS_APP_ORIGIN)));
  if (request.nextUrl.pathname.startsWith('/api/')) {
    try { return await protegerApiPorLiberacao(request) || await proxyLocalCommercialRead(request) || NextResponse.next(); }
    catch { return NextResponse.json({ mensagem: 'Não foi possível verificar suas liberações. Tente novamente.' }, { status: 503 }); }
  }
  const host = (
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    ''
  )
    .split(':')[0]
    .toLowerCase();

  const pathname = request.nextUrl.pathname;

  const subdominios: Record<string, string> = {
    'admin.avantalab.com.br': '/admin',
    'ponto.avantalab.com.br': '/ponto',
    'recebimentos.avantalab.com.br': '/recebimentos',
    'vendas.avantalab.com.br': '/avantavendas',
  };

  const destino = subdominios[host];

  if (destino && pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = destino;

    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/api/:path*','/avantavendas/:path*','/conteudo-avantavendas','/avantavendas-assets/:path*'],
};
