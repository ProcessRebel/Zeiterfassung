import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LangProvider } from '@/components/LangProvider';
import { getLang } from '@/lib/lang-server';

export const metadata: Metadata = {
  title: 'Zeitkonto',
  description: 'Arbeitszeiten eintragen und das Überstundenkonto im Blick behalten.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Zeitkonto', statusBarStyle: 'default' },
  robots: { index: false, follow: false },
  icons: {
    icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#f5f2ec',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
