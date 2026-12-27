"""B-BATCH-ID-ALIAS-GRAMMAR Step 3 mutation proofs (Langston, re-runnable at the review-branch ref).
Each case plants ONE fault in the working tree, runs the named suite, records whether a test turned red, and restores
the file byte for byte (finally:). Run from the repo root:  python step3_mutate.py <output-file>
Five more mutations live INSIDE the suites, so they cannot rot: the shuffle without the left guard (poller ALIAS-G),
the alias arm off (poller ALIAS-3, census P-6), and the Python grammar drift (batch_ids.test.mjs, proven by hand)."""
# helper: rd(path) -> (text_lf, eol); wr(path, text_lf, eol)
def rd(p):
    s=open(p,encoding='utf-8',newline='').read()
    eol='\r\n' if '\r\n' in s else '\n'
    return s.replace('\r\n','\n'), eol
def wr(p,s,eol):
    open(p,'w',encoding='utf-8',newline='').write(s.replace('\n',eol))
def rep1(s,a,b):
    n=s.count(a); assert n==1,(n,a[:100]); return s.replace(a,b)

import sys, subprocess
out=sys.argv[1]
G='scripts/governance-checker/'
M=[
 ('M1 PS10 boundary: drop (?!-[A-Za-z0-9]) from the derived CELL_ID', G+'checker.mjs', ".join('|')})(?![A-Za-z0-9_])(?!-[A-Za-z0-9])`, 'g');", ".join('|')})(?![A-Za-z0-9_])`, 'g');", 'census.test.mjs', 'PS10b'),
 ('M1b PS10 two-layer: drop the outer lookahead AND cap the B- tail to one segment', G+'checker.mjs', ".join('|')})(?![A-Za-z0-9_])(?!-[A-Za-z0-9])`, 'g');", ".join('|')})(?![A-Za-z0-9_])`, 'g');", 'census.test.mjs', 'PS10 ', (G+'config.mjs', "/(?<![A-Za-z0-9_-])B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\\d[a-z]|[A-Z0-9]+))*(?:", "/(?<![A-Za-z0-9_-])B-[A-Z][A-Z0-9]+(?:-(?:[A-Z0-9]*\\d[a-z]|[A-Z0-9]+))?(?:")),
 ('M2 PS11b: derive CELL_ID from all but the last pattern line', G+'checker.mjs', "[...BATCH_ID_PATTERNS.map((re) => re.source), 'PAPER-RESET-", "[...BATCH_ID_PATTERNS.slice(0, -1).map((re) => re.source), 'PAPER-RESET-", 'census.test.mjs', 'PS11b'),
 ('M3 drift canary: drop batch-id-aliases.json from DRIFT_LOADED_FILES', G+'poller.mjs', "'census.mjs', 'batch-id-aliases.json'];", "'census.mjs'];", 'poller.test.mjs', 'ALIAS-2'),
 ('M4 grouping: computeBatchStates keys on the raw leading id, not its canonical', G+'poller.mjs', "const bid = lead && resolveBatchId(lead, aliases);", "const bid = lead;", 'poller.test.mjs', 'ALIAS-1'),
 ('M5 census: planLines keeps the raw id (no canonical)', G+'census.mjs', "for (const r of plan.s4) for (const id of canonIdsIn(r.batch))", "for (const r of plan.s4) for (const id of idsIn(r.batch))", 'census.test.mjs', 'P-6'),
 ('M6 lookup: findGlobDoc uses the canonical id only (no alias arm)', G+'checker.mjs', "const namesRegex = (batchId) => batchNamesToFileRegex(batchId, aliasMap());", "const namesRegex = (batchId) => batchIdToFileRegex(batchId);", 'poller.test.mjs', 'ALIAS-3'),
 ('M7 census loader: runCensus does not read the alias file', G+'census.mjs', "  setAliasMap(parseAliasFile(read(ALIAS_FILE)));\n", "", 'census.test.mjs', 'P-6 runCensus REFUSES'),
]
lines=[]
for mm in M:
    name, path, a, b, test, expect = mm[:6]; extra = mm[6] if len(mm) > 6 else None
    s,eol=rd(path)
    assert s.count(a)==1, (name, s.count(a))
    if extra:
        s2,eol2=rd(extra[0]); assert s2.count(extra[1])==1, (name, 'extra', s2.count(extra[1]))
    try:
        wr(path, s.replace(a,b), eol)
        if extra: wr(extra[0], s2.replace(extra[1], extra[2]), eol2)
        r=subprocess.run(['node', G+test], capture_output=True, text=True, encoding='utf-8')
        res=r.stdout+r.stderr
        fails=[l.strip() for l in res.splitlines() if l.strip().startswith('FAIL:')]
        summ=[l for l in res.splitlines() if 'tests:' in l]
        hit=[f for f in fails if expect in f]
        lines.append(f"{name}\n  file {path} · test {test} · expected a FAIL naming '{expect}'\n  summary: {summ[-1] if summ else 'NO SUMMARY (crash): '+res.strip().splitlines()[-1][:200]}\n  " + ("RED as expected: "+' | '.join(hit[:3]) if hit else "NOT CAUGHT: "+' | '.join(fails[:3])))
    finally:
        wr(path, s, eol)
        if extra: wr(extra[0], s2, eol2)
open(out,'w',encoding='utf-8',newline='\n').write('\n'.join(lines)+'\n')
print('\n'.join(lines))
