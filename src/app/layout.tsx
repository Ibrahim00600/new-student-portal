import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider } from '@/components/providers/query-provider';
import './globals.css';

// Optimize font loading
const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-inter',
  adjustFontFallback: false,
});

// Enhanced metadata for better SEO and performance
export const metadata: Metadata = {
  title: 'Cosmopolitan University - Student Portal',
  description: 'High-performance student portal for Cosmopolitan University',
  keywords: ['student portal', 'university', 'education', 'cosmopolitan'],
  viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
  themeColor: '#000000',
  manifest: '/manifest.json',
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Critical resource preloads */}
        <link rel="preload" href="/api/dashboard/data" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/api/dashboard/stats" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/api/assessment/summary" as="fetch" crossOrigin="anonymous" />
        <link rel="preload" href="/api/attendance/overview" as="fetch" crossOrigin="anonymous" />
        
        {/* DNS prefetch for faster connections */}
        <link rel="dns-prefetch" href="//localhost" />
        
        {/* Preconnect to critical origins */}
        <link rel="preconnect" href="//fonts.googleapis.com" />
        <link rel="preconnect" href="//fonts.gstatic.com" crossOrigin="" />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}