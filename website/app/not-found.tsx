import Link from 'next/link';
import { Keys } from '@/components/ui';
export const metadata = { title: 'Page not found' };
export default function NotFound() { return <section className="wrap grid min-h-[70vh] content-center gap-7 py-16"><div className="max-w-[420px]"><Keys n={7} heard={[3]} label="A keyboard with one wrong note"/></div><h1 className="h1">Wrong note</h1><p className="lead text-mute">This page does not exist, or has moved.</p><div className="flex flex-wrap gap-3"><Link className="btn btn-play" href="/">Go home</Link><Link className="btn btn-line" href="/instruments">See the instruments</Link></div></section>; }
