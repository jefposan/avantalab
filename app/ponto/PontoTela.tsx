import type { Metadata, Viewport } from 'next';
import PontoFacialLiveness from '../components/PontoFacialLiveness';
import PontoScripts from './PontoScripts';
import { LOGIN_APOS_PONTO, ROTA_COLABORADOR, ROTA_PONTO_CAMPO, SESSAO_COLABORADOR } from '../recebimentos/acesso-colaborador';

const shareImage = 'https://avantalab.com.br/images/ponto-share-meta.jpg';

export const metadata: Metadata = {
  title: 'AvantaLab · Controle de Ponto',
  description: 'Registre seu ponto com CPF e senha.',
  manifest: '/ponto-manifest.json',
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'AvantaPonto' },
  icons: {
    icon: '/images/avanta-ponto-icon-192.png',
    apple: '/images/avanta-ponto-icon-180.png',
  },
  openGraph: {
    title: 'AvantaLab · Controle de Ponto',
    description: 'Registre seu ponto de forma simples, com CPF e senha.',
    type: 'website',
    siteName: 'AvantaLab',
    images: [{ url: shareImage, secureUrl: shareImage, width: 1200, height: 628, alt: 'AvantaLab · Controle de Ponto', type: 'image/jpeg' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AvantaLab · Controle de Ponto',
    description: 'Registre seu ponto de forma simples, com CPF e senha.',
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#003E73',
};

export default function PontoTela() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  return (
    <main className="min-h-screen bg-slate-100">
      <link
        rel="preload"
        href="/images/bg-avantalab-mobile-1080x1920-sem-logo.webp"
        as="image"
        type="image/webp"
      />
      <link rel="preload" href="/images/bg-ponto-facial.webp" as="image" type="image/webp" />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .avantalab-mobile-bg {
              background-color: #eef6fb;
              background-image: var(--avantalab-mobile-bg-overlay, none), image-set(url('/images/bg-avantalab-mobile-1080x1920-sem-logo.webp') type('image/webp'), url('/images/bg-avantalab-mobile-1080x1920-sem-logo.png') type('image/png'));
              background-position: center bottom;
              background-repeat: no-repeat;
              background-size: 100% auto;
              background-attachment: fixed;
            }
            .ponto-access-brand {
              grid-row: 1;
              align-self: center;
              justify-self: center;
              z-index: 1;
              width: clamp(136px, 46.4vw, 248px);
              height: auto;
              max-width: 66%;
              max-height: 58%;
              margin-top: env(safe-area-inset-top);
              object-fit: contain;
            }
            .ponto-access-layout {
              display: grid !important;
              grid-template-rows: minmax(0, 1fr) auto minmax(0, 1fr);
              align-items: stretch;
              justify-items: center;
              padding: 0 max(16px, env(safe-area-inset-right)) 0 max(16px, env(safe-area-inset-left));
            }
            .ponto-access-card {
              grid-row: 2;
              align-self: center;
            }
            .ponto-install-card {
              grid-row: 3;
              align-self: start;
              height: fit-content;
            }
            #ponto-root .ponto-bottom-nav #ponto-trocar-sistema {
              justify-self: center;
              width: 100%;
              max-width: 148px;
              min-height: 44px;
              padding: 5px;
              border: 1px solid #6398ca;
              border-radius: 999px;
              background: #fff;
              color: #003e73;
              font-size: 11px;
              font-weight: 700;
              line-height: 1.2;
              text-align: center;
            }
            @media (hover: hover) {
              #ponto-root .ponto-bottom-nav #ponto-trocar-sistema:hover {
                background: #eef6fb;
              }
            }
            #ponto-root .ponto-bottom-nav #ponto-trocar-sistema:active {
              background: #dcebf6;
            }
            #ponto-root .ponto-bottom-nav #ponto-trocar-sistema:focus-visible {
              outline: 2px solid #003e73;
              outline-offset: 2px;
            }
            @media (min-aspect-ratio: 9/16) { .avantalab-mobile-bg { background-size: auto 100%; } }
            @media (max-aspect-ratio: 9/18) { .avantalab-mobile-bg { background-size: auto 100%; } }
            @supports (-webkit-touch-callout: none) { .avantalab-mobile-bg { background-attachment: scroll; } }
            @media print {
              body * { visibility: hidden !important; }
              #ponto-relatorio-print, #ponto-relatorio-print * { visibility: visible !important; }
              #ponto-relatorio-print { position: absolute; left: 0; top: 0; width: 100%; padding: 16px; }
              .no-print { display: none !important; }
            }
          `,
        }}
      />
      <div
        id="ponto-root"
        data-supabase-url={supabaseUrl}
        data-supabase-anon-key={supabaseAnonKey}
        data-campo-rota={ROTA_PONTO_CAMPO}
        data-campo-sessao={SESSAO_COLABORADOR}
        data-campo-retorno={ROTA_COLABORADOR}
        data-campo-login={LOGIN_APOS_PONTO}
      >
        <section className="avantalab-mobile-bg ponto-access-layout fixed inset-0 overflow-hidden" style={{ height: '100dvh' }}>
          <img
            src="/images/avantalab-positivo-com-slogan-20261110.webp"
            alt="AvantaLab — Do zero ao operacional"
            className="ponto-access-brand pointer-events-none"
          />
          <div className="ponto-access-card w-full max-w-xs rounded-3xl border border-white/40 bg-white/25 p-5 text-center text-slate-900 shadow-2xl backdrop-blur-xl">
            <h1 className="text-xl font-black">Controle de Ponto</h1>
            <p className="mt-2 text-sm font-semibold text-slate-600">Preparando acesso…</p>
          </div>
        </section>
      </div>
      <PontoFacialLiveness identityPoolId={process.env.NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID || ''} />

      <PontoScripts />
    </main>
  );
}
