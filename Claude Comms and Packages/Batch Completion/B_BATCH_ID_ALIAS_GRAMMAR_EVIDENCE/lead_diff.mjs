import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const [oldDir, newDir, ref] = process.argv.slice(2);
const O = await import(pathToFileURL(oldDir + '/scripts/governance-checker/config.mjs').href);
const N = await import(pathToFileURL(newDir + '/scripts/governance-checker/config.mjs').href);
const git = (a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const rows = git(['log', '-n', '300', '--format=%H%x09%cI%x09%s', ref]).trim().split('\n').map((l) => l.split('\t'));
const aliases = N.parseAliasFile(git(['show', `${ref}:scripts/governance-checker/batch-id-aliases.json`]));
let same = 0, lost = 0, gained = 0, changed = 0, aliasFired = 0; const out = [];
for (const [sha, date, subj] of rows) {
  const o = O.extractLeadingBatchId(subj), n = N.extractLeadingBatchId(subj);
  const nc = n && N.resolveBatchId(n, aliases); if (n && nc !== n) aliasFired++;
  if (o === n) { same++; continue; }
  if (o && !n) lost++; else if (!o && n) gained++; else changed++;
  const files = git(['show', '--name-only', '--format=', sha]).trim().split('\n').filter(Boolean);
  const code = files.filter((f) => N.CODE_PREFIXES.some((p) => f.startsWith(p)));
  out.push({ sha: sha.slice(0, 9), date, old: o, new: n, canonical: nc, files: files.length, codePrefixFiles: code, fileList: files });
}
console.log(JSON.stringify({ ref, window: rows.length, first: rows[rows.length - 1][1], last: rows[0][1], same, lost, gained, changed, aliasResolvedLeadingIds: aliasFired, diffs: out }, null, 1));
