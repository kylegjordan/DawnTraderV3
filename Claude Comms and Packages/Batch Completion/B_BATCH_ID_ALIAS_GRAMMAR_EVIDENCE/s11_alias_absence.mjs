// Step 11 evidence (Langston 1586778397785198686 item 4): does any commit subject in the range LEAD with one of the
// alias file's ids? Uses the checker's own extractLeadingBatchId + resolveBatchId from the ref's config.mjs and alias file.
// Usage: node s11_alias_absence.mjs <ref> <since-date>   (run from the repo root; reads git, not the working tree)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [ref, since] = process.argv.slice(2);
const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const sha = git(['rev-parse', ref]).trim();
const dir = mkdtempSync(join(tmpdir(), 'alias-abs-')); mkdirSync(join(dir, 'g'));
writeFileSync(join(dir, 'g', 'config.mjs'), git(['show', `${sha}:scripts/governance-checker/config.mjs`]));
const C = await import(pathToFileURL(join(dir, 'g', 'config.mjs')).href);
const aliases = C.parseAliasFile(git(['show', `${sha}:${C.ALIAS_FILE}`]));
const keys = [...aliases.keys()];
const lead = (s) => { const n = C.extractLeadingBatchId(s); return { n, canon: n && C.resolveBatchId(n, aliases) }; };
// Positive controls: crafted subjects through the SAME two functions. Each must lead with the alias and resolve away from it.
const controls = ['reorg-B2: crafted control subject', 'reorg-B3.3x Step 3: crafted control subject', 'reorg-B4.1 — crafted control subject'];
const ctl = controls.map((s) => ({ s, ...lead(s) }));
// Second control, drawn from the real file: every alias as the leading token of a subject must resolve away from itself.
const perAlias = keys.map((a) => ({ a, ...lead(`${a}: control subject`) }));
const rows = git(['log', `--since=${since}`, '--format=%H%x09%cI%x09%s', sha]).trim().split('\n').map((l) => l.split('\t'));
const hits = rows.map(([h, d, s]) => ({ h: h.slice(0, 9), d, s, ...lead(s) })).filter((r) => r.n && r.canon !== r.n);
console.log(JSON.stringify({ ref: sha, since, commitsInRange: rows.length, oldest: rows.at(-1)[1], newest: rows[0][1],
  aliasRows: keys.length, controls: ctl, controlsPass: ctl.every((c) => c.n && c.canon !== c.n),
  perAliasControlPass: perAlias.filter((c) => c.n === c.a && c.canon !== c.a).length + ' of ' + keys.length, perAliasFailures: perAlias.filter((c) => !(c.n === c.a && c.canon !== c.a)), aliasLeadingCommits: hits }, null, 1));
