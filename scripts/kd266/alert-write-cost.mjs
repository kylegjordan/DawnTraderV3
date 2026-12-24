// One whole-file alert write as system-alerts.ts does it at 5ecd7ee24 (readFileSync+split+JSON.parse per line,
// then JSON.stringify per row + writeFileSync tmp + renameSync), on a copy truncated to N rows. 8 runs.
import fs from 'fs';
const [src, N] = [process.argv[2], +process.argv[3]];
const lines = fs.readFileSync(src, 'utf-8').split('\n').filter(Boolean).slice(0, N);
const f = '/tmp/fcost-' + process.pid + '.jsonl'; fs.writeFileSync(f, lines.join('\n') + '\n');
const ts = [];
for (let r = 0; r < 8; r++) { const t = process.hrtime.bigint();
  const all = fs.readFileSync(f, 'utf-8').split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
  fs.writeFileSync(f + '.tmp', all.map(a => JSON.stringify(a)).join('\n') + '\n'); fs.renameSync(f + '.tmp', f);
  ts.push(Number(process.hrtime.bigint() - t) / 1e6); }
ts.sort((a, b) => a - b); console.log(`rows=${N} bytes=${fs.statSync(f).size} min=${ts[0].toFixed(0)} median=${ts[4].toFixed(0)} max=${ts[7].toFixed(0)} ms`);
fs.unlinkSync(f);
