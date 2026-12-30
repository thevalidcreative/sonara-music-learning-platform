import type { MetadataRoute } from 'next';
import { nav, site } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap { return ['', ...nav.map(n => n[0]), '/get-started'].map(p => ({ url: site.url + p, changeFrequency: 'monthly', priority: p ? .7 : 1 })); }
