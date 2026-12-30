'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { nav } from '@/lib/site';
import { AppLink, Logo } from './ui';
export function Nav() {
  const path = usePathname(), [open, set] = useState(false); useEffect(() => set(false), [path]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && set(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const links = nav.map(([h, t]) => <Link key={h} href={h} onClick={() => set(false)} aria-current={path === h ? 'page' : undefined} className={`flex min-h-11 items-center text-[17px] hover:text-soft lg:text-[15px] ${path === h ? 'text-soft' : 'text-mute'}`}>{t}</Link>);
  return <header className="sticky top-0 z-20 border-b border-rule bg-ink"><div className="wrap flex h-16 items-center gap-8"><Link href="/" className="flex min-h-11 items-center gap-2.5 font-bold tracking-[.02em]"><Logo/>SONARA</Link><nav aria-label="Main" className="mx-auto hidden gap-7 lg:flex">{links}</nav><AppLink className="btn btn-play ml-auto !min-h-11 !px-5 text-[15px] lg:ml-0"/><button className="grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => set(!open)}><svg width="22" height="16" stroke="currentColor" strokeWidth="2">{open ? <path d="M3 0l16 16M19 0L3 16"/> : <path d="M0 2h22M0 14h22"/>}</svg></button></div>
    {open && <nav id="menu" aria-label="Main" className="wrap grid gap-1 pb-5 lg:hidden">{links}<Link href="/get-started" className="flex min-h-11 items-center text-[17px] text-mute">Get started</Link></nav>}</header>;
}
