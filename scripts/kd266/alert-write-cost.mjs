// One whole-file alert write as system-alerts.ts does it at 5ecd7ee24 (readFileSync+split+JSON.parse per line,
// then JSON.stringify per row + writeFileSync tmp + renameSync), on a copy truncated to N rows. 8 runs.
import fs from 'fs';
import os from 'os';
import path from 'path';
const [src, N] = [process.argv[2], +process.argv[3]];
const lines = fs.readFileSync(src, 'utf-8').split('\n').filter(Boolean).slice(0, N);
// The copy holds alert rows, so it lives in a 0700 directory under the runner's home with 0600 files,
// never in world-readable /tmp (#979, Langston 1585664627356991519).
const dir = fs.mkdtempSync(path.join(os.homedir(), '.kd266-fcost-')); fs.chmodSync(dir, 0o700);
const f = path.join(dir, 'fcost.jsonl'); fs.writeFileSync(f, lines.join('\n') + '\n', { mode: 0o600 });
const ts = [];
for (let r = 0; r < 8; r++) { const t = process.hrtime.bigint();
  const all = fs.readFileSync(f, 'utf-8').split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
  fs.writeFileSync(f + '.tmp', all.map(a => JSON.stringify(a)).join('\n') + '\n', { mode: 0o600 }); fs.renameSync(f + '.tmp', f);
  ts.push(Number(process.hrtime.bigint() - t) / 1e6); }
ts.sort((a, b) => a - b); console.log(`rows=${N} bytes=${fs.statSync(f).size} min=${ts[0].toFixed(0)} median=${ts[4].toFixed(0)} max=${ts[7].toFixed(0)} ms`);
fs.rmSync(dir, { recursive: true, force: true });
