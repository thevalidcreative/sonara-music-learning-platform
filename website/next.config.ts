import type { NextConfig } from 'next';
const headers = [['X-Content-Type-Options', 'nosniff'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['X-Frame-Options', 'DENY'], ['Permissions-Policy', 'camera=(), microphone=(), geolocation=()']].map(([key, value]) => ({ key, value }));
export default { poweredByHeader: false, headers: async () => [{ source: '/(.*)', headers }] } satisfies NextConfig;
