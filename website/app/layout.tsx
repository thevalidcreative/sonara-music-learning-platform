import type { Metadata, Viewport } from 'next';
import { Instrument_Sans } from 'next/font/google';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';
import { Nav } from '@/components/nav';
import { AppLink, Logo } from '@/components/ui';
import { nav, site } from '@/lib/site';
const font = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });
export const metadata: Metadata = { metadataBase: new URL(site.url), title: { default: 'SONARA: learn piano, drums, bass and guitar by playing', template: '%s | SONARA' }, description: site.description, openGraph: { type: 'website', siteName: site.name, locale: 'en_GB', url: '/' }, twitter: { card: 'summary_large_image' } };
export const viewport: Viewport = { themeColor: '#0d0d10', colorScheme: 'dark' };
export default function Layout({ children }: { children: ReactNode }) {
  const ld = { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url, description: site.description };
  return <html lang="en" className={font.variable}><body className="bg-ink font-sans text-soft"><a href="#main" className="absolute -top-20 left-4 z-30 bg-play px-4 py-3 text-ink focus:top-4">Skip to content</a><Nav/><main id="main">{children}</main>
    <footer className="border-t border-rule"><div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]"><div className="grid content-start gap-4"><Logo size={36}/><p className="max-w-[30ch] text-mute">{site.tagline}</p></div><nav aria-label="Footer" className="contents">{[nav.slice(0, 3), nav.slice(3)].map((l, i) => <ul key={i}>{l.map(([h, t]) => <li key={h}><Link href={h} className="inline-flex min-h-11 items-center text-mute hover:text-soft">{t}</Link></li>)}{i === 1 && <li><AppLink className="inline-flex min-h-11 items-center text-mute hover:text-soft">Open the app</AppLink></li>}</ul>)}</nav>{(site.contactEmail || site.social.length > 0) && <p className="flex gap-6">{site.contactEmail && <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>}{site.social.map(s => <a key={s.href} href={s.href}>{s.label}</a>)}</p>}</div></footer>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}/></body></html>;
}
