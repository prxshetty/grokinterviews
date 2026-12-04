import './globals.css';
import type { Metadata, Viewport } from 'next';
import ClientProviders from '@/components/client-providers';
import { cn } from '@/lib/utils';
import { PPEditorialUltralight } from '@/fonts/pp-editorial';
import { JetBrainsMono } from '@/fonts/jetbrains-mono';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

export const metadata: Metadata = {
  title: {
    default: 'GrokInterviews - AI-Powered Interview Preparation',
    template: '%s | GrokInterviews',
  },
  description: 'Ace your tech interviews with an AI-enhanced platform. 3.6M+ resources, 81K+ questions across AI, Web Dev, System Design, DSA, and ML.',
  keywords: ['interview preparation', 'coding interview', 'system design', 'AI', 'web development', 'DSA', 'machine learning'],
  authors: [{ name: 'GrokInterviews Team' }],
  creator: 'GrokInterviews',
  publisher: 'GrokInterviews',
  metadataBase: new URL('https://grokinterviews.vercel.app'),
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: '/site.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://grokinterviews.vercel.app',
    title: 'GrokInterviews - AI-Powered Interview Preparation',
    description: 'Ace your tech interviews with an AI-enhanced platform. 3.6M+ resources, 81K+ questions across AI, Web Dev, System Design, DSA, and ML.',
    siteName: 'GrokInterviews',
    images: [
      {
        url: '/twitter-image.png',
        width: 1200,
        height: 630,
        alt: 'GrokInterviews workspace for AI, Web Development, System Design, DSA and ML interview prep',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GrokInterviews - AI-Powered Interview Preparation',
    description: 'Ace your tech interviews with an AI-enhanced platform. 3.6M+ resources, 81K+ questions across AI, Web Dev, System Design, DSA, and ML.',
    images: [
      {
        url: '/twitter-image.png',
        alt: 'GrokInterviews workspace for AI, Web Development, System Design, DSA and ML interview prep',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/*
          Apply the persisted theme before first paint. The theme provider only
          resolves localStorage after hydration, which otherwise flashes the
          light theme for ~150ms when the saved/system theme is dark.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var stored = localStorage.getItem('theme');
                  var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var dark = stored === 'dark' || ((stored === 'system' || !stored) && systemDark);
                  var root = document.documentElement;
                  root.classList.toggle('dark', dark);
                } catch (e) {}
              })();
            `,
          }}
        />
        {/* Google Tag Manager */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NZ5J966P" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />

        {/* Critical Resource Hints for LCP Optimization */}

        {/* Font loading is handled automatically by Next.js */}

        {/* Satoshi Font from Fontshare */}
        <link href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap" rel="stylesheet" />

        {/* Preconnect to external domains for faster loading */}
        <link rel="preconnect" href="https://upload.wikimedia.org" />
        <link rel="preconnect" href="https://html.tailus.io" />
        <link rel="preconnect" href="https://lh3.googleusercontent.com" />
        <link rel="preconnect" href="https://avatars.githubusercontent.com" />

        {/* DNS prefetch for analytics and external services */}
        <link rel="dns-prefetch" href="https://vitals.vercel-analytics.com" />
        <link rel="dns-prefetch" href="https://vercel-analytics.com" />
        <link rel="dns-prefetch" href="https://img.youtube.com" />

        {/* Preload critical CSS - removed problematic hardcoded CSS link */}

        {/* Performance hints */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className={cn(
        'min-h-screen bg-background font-sans antialiased',
        PPEditorialUltralight.variable,
        JetBrainsMono.variable
      )}>
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
