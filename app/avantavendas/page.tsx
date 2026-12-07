import type { Metadata, Viewport } from 'next';
import AvaMobileBridge from '../mobile/AvaMobileBridge';
import AvantaVendasBootstrap from './AvantaVendasBootstrap';
import NativePushNotificationsBridge from './NativePushNotificationsBridge';
import NativeShareBridge from './NativeShareBridge';
import NativeHapticsBridge from './NativeHapticsBridge';
import { AVANTAVENDAS_VERSION } from './version';
import LoadingPontos from '../components/LoadingPontos';
import { recuperacaoAcessoWebScript } from './recuperacao-acesso';

const logoAcesso = '/avantavendas/recursos/assets/logo-avantavendas-positivo-20261110.png';

const shareImage = 'https://vendas.avantalab.com.br/images/avantavendas-share-meta.jpg?v=20261001-01';

export const metadata: Metadata = {
  metadataBase: new URL('https://vendas.avantalab.com.br'),
  title: { absolute: 'AvantaVendas' },
  description: 'Sistema de gestão de vendas da AvantaLab.',
  openGraph: {
    title: 'AvantaVendas',
    description: 'Sistema de gestão de vendas da AvantaLab.',
    type: 'website',
    url: 'https://vendas.avantalab.com.br/',
    siteName: 'AvantaVendas',
    images: [{
      url: shareImage,
      width: 1200,
      height: 630,
      alt: 'AvantaVendas — Sistema de Gestão de Vendas',
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AvantaVendas',
    description: 'Sistema de gestão de vendas da AvantaLab.',
    images: [shareImage],
  },
  manifest: '/avantavendas/manifest.webmanifest',
  icons: {
    icon: '/images/avanta-vendas-pwa-192.png',
    apple: '/images/avanta-vendas-pwa-180.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'AvantaVendas',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#003E73',
};

export default function AvantaVendasPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  const assetVersion = AVANTAVENDAS_VERSION;
  const caminhoRecursos = '/avantavendas/recursos';

  return (
    <main id="avantavendas-shell">
      <style>{`
        html, body, #avantavendas-shell {
          width: 100%;
          min-height: 100%;
          margin: 0;
        }
        #avantavendas-shell {
          min-height: 100svh;
          overflow-x: hidden;
        }
        #avantavendas-shell > #app.app-shell {
          width: 100%;
          max-width: none;
          min-height: 100svh;
          margin: 0;
          padding: 0;
        }
        #avantavendas-shell .splash-card {
          width: 100%;
          min-height: 100svh;
          border-radius: 0;
        }
      `}</style>
      <link
        rel="stylesheet"
        href={`${caminhoRecursos}/styles.css?v=${assetVersion}`}
      />
      <link
        rel="stylesheet"
        href={`${caminhoRecursos}/avanta-voice-actions.css?v=${assetVersion}`}
      />
      {[
        'vendor/supabase.min.js',
        'config.js',
        'supabase-client.js',
        'app.js',
      ].map((arquivo) => (
        <link
          key={arquivo}
          rel="preload"
          href={`${caminhoRecursos}/${arquivo}?v=${assetVersion}`}
          as="script"
        />
      ))}
      <div id="app" className="app-shell" data-avanta-access-state="loading">
        <section className="login-screen preparing-access-screen" data-vendas-bootstrap-inicial>
          <div className="access-brand-zone">
            <img
              src={logoAcesso}
              alt="AvantaVendas"
            />
          </div>
          <div className="preparing-access-card" role="status" aria-live="polite" aria-busy="true">
            <LoadingPontos />
            <h1>Preparando acesso</h1>
            <small id="accessProgressLabel">Iniciando o AvantaVendas</small>
            <div className="access-progress" aria-label="Carregando acesso">
              <i id="accessProgressBar" style={{ width: '5%' }} />
            </div>
            <b id="accessProgressValue" className="access-progress-value">5%</b>
          </div>
        </section>
      </div>
      <template id="vendasAccessLoadingTemplate"><LoadingPontos /></template>
      <template id="vendasAccessRecoveryTemplate">
        <section className="login-screen preparing-access-screen">
          <div className="access-brand-zone"><img src={logoAcesso} alt="AvantaVendas" /></div>
          <div className="preparing-access-card access-recovery-card" data-vendas-recuperacao>
            <span className="access-recovery-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a14 14 0 0 1 15-2m3 2-1-1M6 12a10 10 0 0 1 7-2m5 2-2-1M9 16a5 5 0 0 1 6 0M12 20h.01M3 3l18 18" /></svg>
            </span>
            <div role="status" aria-live="polite"><h1>Sem conexão</h1><p>Verifique o Wi-Fi ou os dados móveis para continuar.</p></div>
            <button type="button" className="primary" data-vendas-tentar-acesso>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7v5h-5M20 12a8 8 0 1 0-2 5.3" /></svg>
              <span>Tentar novamente</span>
            </button>
            <small>Assim que a conexão voltar, tentaremos novamente.</small>
          </div>
        </section>
      </template>
      <script dangerouslySetInnerHTML={{ __html: recuperacaoAcessoWebScript }} />
      <AvantaVendasBootstrap
        assetVersion={assetVersion}
        caminhoRecursos={caminhoRecursos}
        supabaseAnonKey={supabaseAnonKey}
        supabaseUrl={supabaseUrl}
      />
      <NativePushNotificationsBridge />
      <NativeShareBridge />
      <NativeHapticsBridge />
      <AvaMobileBridge />
    </main>
  );
}
