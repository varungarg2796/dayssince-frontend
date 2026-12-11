// src/app/layout.tsx
import '@mantine/core/styles.css';
import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ColorSchemeScript } from '@mantine/core';
import { Providers } from './providers';
import  {PageLoadingIndicator}  from '@/components/Layout/PageLoadingIndicator';
import { Inter } from 'next/font/google';
import { SiteAnalytics } from '@/components/SiteAnalytics';
import { siteOrigin } from '@/lib/site';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { template: '%s | DaysSince', default: 'DaysSince' },
  description: 'Count the days since an important date and track your milestones, habits, and challenges.',
  icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} font-sans`}>
      <head>
        <ColorSchemeScript />
        {/* NProgress CSS is now loaded via globals.css */}
      </head>
      <body>
        <Providers>
          <Suspense fallback={null}>

           {/* Render NProgressComponent here so it has access to context/hooks */}
           <PageLoadingIndicator />
           </Suspense>

           {children}
        </Providers>
        <SiteAnalytics />
      </body>
    </html>
  );
}
