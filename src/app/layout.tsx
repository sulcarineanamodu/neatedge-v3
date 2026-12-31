import type { Metadata } from 'next';
import React from 'react';
import Header from '@/components/Header';
import StagingBanner from '@/components/StagingBanner';
import ChatbotPanel from '@/components/ChatbotPanel';
import { generateMetadata as generateSeoMetadata } from '@/lib/seo';
import { getRobotsObject } from '@/lib/environment';
import '@fontsource/cinzel/700.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@/styles/globals.css';

// Root layout uses default homepage canonical
// Pathname-specific canonicals are generated dynamically via proxy header
const seoMetadata = generateSeoMetadata();

export const metadata: Metadata = {
  title: seoMetadata.title,
  description: seoMetadata.description,
  alternates: {
    canonical: seoMetadata.canonical,
  },
  robots: getRobotsObject() as any,
  openGraph: {
    title: seoMetadata.title,
    description: seoMetadata.description,
    url: seoMetadata.canonical,
    images: seoMetadata.ogImage ? [{ url: seoMetadata.ogImage }] : [],
    type: (seoMetadata.ogType as 'website') || 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: seoMetadata.title,
    description: seoMetadata.description,
    images: seoMetadata.ogImage ? [seoMetadata.ogImage] : [],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#001F3F" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="flex flex-col min-h-screen bg-white text-grey-700">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'LocalBusiness',
            name: 'Neatedge Cleaning Ltd',
            url: 'https://www.neatedgecleaning.com/',
            telephone: '+447414451722',
            email: 'info@neatedgecleaning.com',
            image: 'https://www.neatedgecleaning.com/images/neatedge-curated/hero.webp',
            areaServed: ['West Drayton', 'Uxbridge', 'Hayes', 'Hillingdon', 'Heathrow'],
          }) }}
        />
        <StagingBanner />
        <Header />
        <main className="flex-grow">{children}</main>
        <ChatbotPanel />
        {process.env.VERCEL_ENV === 'production' && (
          // Vercel Web Analytics: cookieless page views and lead events
          <script defer src="/_vercel/insights/script.js" />
        )}
      </body>
    </html>
  );
}
