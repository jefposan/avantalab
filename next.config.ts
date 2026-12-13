import {lotePreviewRewrites} from './app/lib/lote-preview-routing.mjs';
import {importadorRoutes} from './services/importador-web/management-routing.mjs';
import {campoRoutes} from './services/campo-web/management-routing.mjs';
import {pontoRoutes} from './services/ponto-web/management-routing.mjs';
import {mobileRoutes} from './services/gestao-mobile/management-routing.mjs';
import {crmRoutes} from './services/crm-web/management-routing.mjs';
import {projetosRoutes} from './services/projetos-web/management-routing.mjs';
import {custosRoutes} from './services/custos-web/management-routing.mjs';
import {avantavendasRoutes} from './services/avantavendas/management-routing.mjs';
import { avantaprecosRoutes, marketplaceRoutes } from './services/marketplace-web/management-routing.mjs';
import { saldaoRoutes } from './services/saldao-aline/management-routing.mjs';
import {vendasRoutes,vendasPreviewRoutes} from './services/vendas-web/management-routing.mjs';
import type { NextConfig } from "next";

const semCachePwa = [
  {
    key: "Cache-Control",
    value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  },
  {
    key: "Cloudflare-CDN-Cache-Control",
    value: "no-store",
  },
  {
    key: "CDN-Cache-Control",
    value: "no-store",
  },
];

const nextConfig: NextConfig = {
  // PGlite é usado somente pela prévia local bloqueada em produção; mantém URLs/WASM nativos do Node.
  serverExternalPackages: ['@electric-sql/pglite'],
  devIndicators: false,
  turbopack: {
    root: process.cwd(),
  },
  outputFileTracingIncludes: {
    "/avantavendas/recursos/*": [
      "./app/avantavendas/sistema/**/*",
      "./app/avantavendas/runtime-compacto/*.js",
    ],
    "/api/modulos/vendas/**/*": ["./schemas/nfe/**/*"],
  },
  async redirects() {
    return [
      {
        source: "/preview/landing",
        destination: "/",
        permanent: true,
      },
      {
        source: "/mobile/vendas",
        destination: "/avantavendas",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      { source: "/gestao", headers: semCachePwa },
      { source: "/marketplaces/consulta", headers: semCachePwa },
      { source: "/sw.js", headers: semCachePwa },
      { source: "/mobile", headers: semCachePwa },
      { source: "/mobile/versao", headers: semCachePwa },
      { source: "/mobile-app.js", headers: semCachePwa },
      { source: "/mobile-runtime/:path*", headers: semCachePwa },
      { source: "/mobile-supabase.js", headers: semCachePwa },
      { source: "/mobile-sw.js", headers: semCachePwa },
      { source: "/avantavendas", headers: semCachePwa },
      { source: "/avantavendas/gestao", headers: semCachePwa },
      { source: "/avantavendas/manifest.webmanifest", headers: semCachePwa },
      { source: "/avantavendas/sw.js", headers: semCachePwa },
      { source: "/avantavendas/versao", headers: semCachePwa },
    ];
  },
  async rewrites() {
    return {
      // beforeFiles preserva URLs, bootstrap e SW; dev mantém fonte legível.
      beforeFiles: process.env.NODE_ENV === 'production' ? [
        ...lotePreviewRewrites(process.env.AVANTA_LOTE_PREVIEW_CONFIG,process.env.VERCEL_URL),
        ...(process.env.IMPORTADOR_WEB_INDEPENDENTE==='1'?importadorRoutes(process.env.IMPORTADOR_WEB_ORIGIN):[]),
        ...(process.env.CAMPO_WEB_INDEPENDENTE==='1'?campoRoutes(process.env.CAMPO_WEB_ORIGIN):[]),
        ...(process.env.PONTO_WEB_INDEPENDENTE==='1'?pontoRoutes(process.env.PONTO_WEB_ORIGIN):[]),
        ...(process.env.GESTAO_MOBILE_INDEPENDENTE==='1'?mobileRoutes(process.env.GESTAO_MOBILE_ORIGIN):[]),
        ...(process.env.CRM_WEB_INDEPENDENTE==='1'?crmRoutes(process.env.CRM_WEB_ORIGIN):[]),
        ...(process.env.PROJETOS_WEB_INDEPENDENTE==='1'?projetosRoutes(process.env.PROJETOS_WEB_ORIGIN):[]),
        ...(process.env.CUSTOS_WEB_INDEPENDENTE==='1'?custosRoutes(process.env.CUSTOS_WEB_ORIGIN):[]),
        ...(process.env.AVANTAVENDAS_APP_INDEPENDENTE==='1'?avantavendasRoutes(process.env.AVANTAVENDAS_APP_ORIGIN):[]),
        { source: '/mobile-app.js', destination: '/mobile-runtime/mobile-app.js' },
        ...(process.env.VENDAS_WEB_INDEPENDENTE === '1' ? [] : vendasPreviewRoutes()),
        ...(process.env.VENDAS_WEB_INDEPENDENTE === '1' ? vendasRoutes(process.env.VENDAS_WEB_ORIGIN) : []),
        ...(process.env.SALDAO_PWA_INDEPENDENTE === '1'
          ? saldaoRoutes(process.env.SALDAO_PWA_ORIGIN)
          : []),
        ...(process.env.AVANTAPRECOS_WEB_INDEPENDENTE === '1'
          ? avantaprecosRoutes(process.env.AVANTAPRECOS_ORIGIN)
          : []),
        ...(process.env.MARKETPLACE_WEB_INDEPENDENTE === '1'
          ? marketplaceRoutes
          : []),
      ] : [],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
