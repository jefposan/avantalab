import type { ReactNode } from 'react';
import '@/app/globals.css';
import '@/public/avanta-aparencia.css';
import { inter } from '@/app/lib/fonts';
import WebPopupScrollLock from '@/app/components/WebPopupScrollLock';

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR" className={inter.variable}>
    <body className="typography-system">
      <WebPopupScrollLock />
      {children}
    </body>
  </html>;
}
