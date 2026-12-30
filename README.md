# SONARA
- `artifact/`: the app. `npm ci && node build.mjs`, output in `dist/`.
- `website/`: the public site (Next.js). `npm ci && npm run dev`.

## Website settings
Edit `website/lib/site.ts`, or set these in Vercel and redeploy:
- `NEXT_PUBLIC_SONARA_APP_URL`: address of the app
- `NEXT_PUBLIC_SONARA_APP_ACCESS`: `public` removes the early-access notes
- `NEXT_PUBLIC_SITE_URL`: address of the site
Contact email and social links are empty in `lib/site.ts` and stay hidden until filled in.

## Tests
- App: `node test/run.mjs` in `artifact/`. The browser checks (`test/*.cjs`) need a build and Playwright.
- Website: `npm run build && npm start -- -p 4100`, then `node test/site.cjs` (needs Playwright).
- `test/real.ts` needs recorded samples that are not in this repository (`SAMPLES=<folder>`).
