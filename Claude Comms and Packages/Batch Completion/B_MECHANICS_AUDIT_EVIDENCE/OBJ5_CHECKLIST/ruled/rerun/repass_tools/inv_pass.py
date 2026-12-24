# Langston 1585512258325455081 condition (c): the inverse Class-Q sweep, rows read at the pin by CC-A.
# usage: python -I inv_pass.py <rerun dir> [--apply]
import re, sys, glob, os, collections
os.chdir(sys.argv[1]); APPLY = '--apply' in sys.argv
SO = 'server/services/signal-orchestrator.ts'; AE = 'server/services/active-execution-engine.ts'
PAT = f'contained (terminates at {SO}:2761: cycle log count)'
TAG = ' [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]'
# whole-row SINK rewrites, keyed (column, header)
ROWS = {
 ('R1', f'catch {AE}:3730'): (f'durable {AE}:1715 (position metadata, when not in outage)', f'contained (terminates at {AE}:3731: dropped)'),
 ('R1', f'catch {AE}:6781'): (f'durable {AE}:6810 (position delete, next write on the continuing close)', f'contained (terminates at {AE}:6782: dropped)'),
 ('R1', f'catch {AE}:6804'): (f'durable {AE}:6810', f'contained (terminates at {AE}:6805: dropped)'),
 ('R1', f'catch {AE}:6871'): (f'durable {AE}:6955', f'contained (terminates at {AE}:6872: dropped)'),
 ('R1', f'catch {SO}:2525'): (f"decision {SO}:2811 (next symbol's first test inside evaluateSymbol, called at {SO}:2445)", f'contained (terminates at {SO}:2526: dropped)'),
 ('R1', f'catch {SO}:2746'): (f"decision {SO}:2557 (next symbol's OHLC test)", PAT),
 ('R1', f'catch {AE}:7269'): (f'decision {AE}:7321 (stop-loss required check, the next gate)', f'contained (terminates at {AE}:7270: dropped)'),
 ('R2', f'catch {AE}:7269'): (f'decision {AE}:7321 (next pre-claim gate)', f'contained (terminates at {AE}:7270: dropped)'),
}
# arm fragments inside SINK cells (boundary rows whose throw lands in the pattern-pool catch so:2746)
FRAGS = [
 (f"pattern path: decision {SO}:2557 (next pattern symbol's OHLC test)", f'pattern path: {PAT}'),
 (f'pattern loop: decision {SO}:2557 (next symbol)', f'pattern loop: {PAT}'),
]
ZERO = f'contained (terminates at {SO}:2457: the loop runs zero times; 0 added to the in-memory stats {SO}:2767)'
FRAGS += [
 (f"decision {SO}:2459 (validation of signals pushed by earlier calls; if none were pushed, the next gate is the next symbol's OHLC guard {SO}:2811)",
  f"decision {SO}:2459 (validation of signals pushed by earlier calls); if none were pushed, {ZERO}"),
 (f"evaluateSymbol path: decision {SO}:2459 (signals already pushed; if none, the next symbol's OHLC guard {SO}:2811)",
  f"evaluateSymbol path: decision {SO}:2459 (signals already pushed); if none, {ZERO}"),
 (f"decision {SO}:2811 (nothing was pushed before this call, so no check consumes the []; first gate in the continuation is the next symbol's OHLC guard)", ZERO),
]
FRAG3 = re.compile(re.escape(f'pattern: decision {SO}:2557') + r'(?= ·|;|$)')
SINKRE = re.compile(r'((?:^|· )SINK:? )(.*?)(?= · R6:|$)')
cnt = collections.Counter(); files = []
for col in ['R1', 'R2']:
    for f in sorted(glob.glob(f'{col}_PERITEM_P*_FILLED.md')) + [f'{col}_HANDLERS_FILLED.md']:
        raw = open(f, encoding='utf-8').read(); lines = raw.split('\n'); hdr = None; H = f.endswith('HANDLERS_FILLED.md')
        for i, l in enumerate(lines):
            if l.startswith('## '): hdr = l[3:]; continue
            if H and l.startswith('SINK: ') and (col, hdr) in ROWS:
                old, new = ROWS[(col, hdr)]
                assert l == 'SINK: ' + old, (col, hdr, l[:200]); lines[i] = 'SINK: ' + new + TAG; cnt[f'{col} row {hdr.split("/")[-1]}'] += 1; continue
            def rep(m):
                s = m.group(2); s0 = s
                for a, b in FRAGS:
                    if a in s: cnt[f'{col} {"H" if H else "P"} {a[:22]}'] += s.count(a); s = s.replace(a, b)
                n3 = len(FRAG3.findall(s))
                if n3: cnt[f'{col} {"H" if H else "P"} pattern: 2557'] += n3; s = FRAG3.sub(f'pattern: {PAT}', s)
                return m.group(1) + s + (TAG if (H and s != s0) else '')
            lines[i] = SINKRE.sub(rep, l)
        new = '\n'.join(lines)
        if new != raw:
            files.append(f)
            if APPLY: open(f, 'w', encoding='utf-8', newline='\n').write(new)
for k, v in sorted(cnt.items()): print(f'{v:4d}  {k}')
print('total', sum(cnt.values()), '| files', files)
# stragglers inside SINK cells after the edit (computed on the edited text, applied or not)
left = collections.Counter()
for col in ['R1', 'R2']:
    for f in sorted(glob.glob(f'{col}_PERITEM_P*_FILLED.md')) + [f'{col}_HANDLERS_FILLED.md']:
        for l in open(f, encoding='utf-8').read().split('\n'):
            for m in SINKRE.finditer(l):
                for k in [f'{SO}:2557', f'{AE}:7321', f'{AE}:1715', f'{SO}:2811', f'{AE}:6955']:
                    left[(col, k.split('/')[-1])] += m.group(2).count(k)
print('SINK-cell occurrences now (pre-apply if dry run):', {k: v for k, v in left.items() if v})
print('APPLIED' if APPLY else 'DRY RUN')
