import './globals.css';
import './extra.css';
import { SITE, SOCIALS } from '@/lib/site';

const base =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

const description =
  'Discover our filmography, production news, exclusive behind the scenes media, talent roster, and partnership opportunities in one centralized hub.';

export const metadata = {
  metadataBase: new URL(base),
  title: { default: 'YV Films', template: '%s | YV Films' },
  description,
  openGraph: { title: 'YV Films', description, type: 'website', siteName: 'YV Films', images: ['/logo.png'] },
  twitter: { card: 'summary', title: 'YV Films', description },
};

export const viewport = { themeColor: '#0D0D12', colorScheme: 'dark' };

export default function RootLayout({ children }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'YV (Yodhan Vijay) Films and Associations',
    alternateName: 'YV Films',
    url: base,
    logo: `${base}/logo.png`,
    email: SITE.email || undefined,
    sameAs: SOCIALS.map((s) => s.url).filter((u) => u && !u.includes('wa.me')),
  };
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600&display=swap" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
