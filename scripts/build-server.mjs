import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

let ref = 'unknown';
try {
  const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  if (/^[a-f0-9]{40}$/.test(head)) ref = head;
} catch {
  // A source-only build can serve normally, with the exact-build recorder disabled.
}
await build({
  entryPoints: ['server/index.ts'], platform: 'node', packages: 'external', bundle: true, format: 'esm', outdir: 'dist',
  define: { __DAWNTRADER_BUILD_SHA__: JSON.stringify(ref) },
});
await writeFile('dist/BUILD_SHA', ref + '\n');
