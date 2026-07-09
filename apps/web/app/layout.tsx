import './global.css';
import type { Viewport } from 'next';
import { baseUrl, createMetadata } from '@/lib/metadata';
import { Body } from '@/app/layout.client';
import { Provider } from './provider';
import type { ReactNode } from 'react';
import { Geist, JetBrains_Mono } from 'next/font/google';
import Script from 'next/script';
import { NextProvider } from 'fumadocs-core/framework/next';
import { Analytics } from '@/components/analytics/analytics';
import { ADSENSE_CLIENT } from '@/lib/ads-config';

export const metadata = createMetadata({
  title: {
    template: '%s | NameDocs',
    default: 'NameDocs - The world’s documentation for names',
  },
  description:
    'Discover names, meanings, origins, pronunciations and cultures from around the world.',
  metadataBase: baseUrl,
});

const geist = Geist({
  variable: '--font-sans',
  subsets: ['latin'],
});

const mono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0A' },
    { media: '(prefers-color-scheme: light)', color: '#fff' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${mono.variable}`} suppressHydrationWarning>
      <Body>
        <NextProvider>
          <Provider>{children}</Provider>
        </NextProvider>
        <Analytics />
        {ADSENSE_CLIENT && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </Body>
    </html>
  );
}
