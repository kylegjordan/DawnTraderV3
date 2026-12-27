import { execFileSync } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const [dir, ref] = process.argv.slice(2);
const C = await import(pathToFileURL(dir + '/scripts/governance-checker/census.mjs').href);
try { const K = await import(pathToFileURL(dir + '/scripts/governance-checker/checker.mjs').href); if (K.setAliasMap && K.loadAliasesAt) { const m = K.loadAliasesAt(ref); K.setAliasMap(m); console.log('aliases', m.size); } } catch (e) { console.log('alias load:', e.message); }
const text = execFileSync('git', ['show', `${ref}:1-system-manual/SPRINT_TO_LIVE_PLAN.md`], { encoding: 'utf8', maxBuffer: 1 << 28 });
const pl = C.planLines(C.parsePlan(text));
console.log('planLines', pl.length);
for (const p of pl) console.log("KEY", p.key, "closed=" + p.closed);
