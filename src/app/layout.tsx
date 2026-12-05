import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter, Noto_Sans_Arabic, Noto_Sans_Ethiopic, Outfit, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-outfit' });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ['ethiopic'], weight: ['500', '600', '700'], variable: '--font-ethiopic' });
const serif = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-playfair' });
const arabic = Noto_Sans_Arabic({ subsets: ['arabic'], weight: ['500', '600', '700'], variable: '--font-arabic' });

// Deliberately looks like an ordinary shop: nothing here hints at the safety space.
export const metadata: Metadata = {
  title: 'Amanah',
  description: 'Amanah: dresses, beauty and scarves.',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${ethiopic.variable} ${arabic.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
