import { build } from 'esbuild'; import { readdirSync } from 'fs'; import { execFileSync } from 'child_process';
let bad = 0; const only = process.argv[2];
for (const f of readdirSync('test').filter(f => f.endsWith('.ts') && (!only || f.startsWith(only)))) { console.log('\n# ' + f); const o = 'node_modules/.t/' + f + '.mjs'; await build({ entryPoints: ['test/' + f], bundle: true, platform: 'node', format: 'esm', outfile: o, logLevel: 'error' }); try { execFileSync('node', [o], { stdio: 'inherit' }); } catch { bad = 1; } }
process.exitCode = bad;
