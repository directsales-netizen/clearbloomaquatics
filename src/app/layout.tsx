import type { Metadata } from 'next';
import { Playfair_Display, Poppins } from 'next/font/google';
import { SITE_URL } from '@/lib/site';
import './globals.css';
import './clearbloom.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-cb-body',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-cb-display',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ClearBloom Aquatics',
    template: '%s — ClearBloom Aquatics',
  },
  description:
    'ClearBloom Aquatics. Water and pond plants, live fish, and aquarium decorations, with local delivery in Hialeah and Miami plus shipping.',
  openGraph: { siteName: 'ClearBloom Aquatics', type: 'website', locale: 'en_US' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${playfair.variable} h-full`}>
      <body className="min-h-full">
        <noscript>
          <style>{`[style*="opacity:0"],[style*="opacity: 0"]{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
