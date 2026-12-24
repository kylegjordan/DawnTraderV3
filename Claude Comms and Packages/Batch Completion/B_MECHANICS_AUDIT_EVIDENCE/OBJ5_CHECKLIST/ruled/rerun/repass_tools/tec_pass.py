# Langston 1585518742085963777: the TEC background-refresh catch (tec:317-327) is CONTAINED.
# usage: python -I tec_pass.py <rerun dir> [--apply]
import os, sys
os.chdir(sys.argv[1]); APPLY = '--apply' in sys.argv
T = 'server/services/trailing-exit-controller.ts'
BG = (f'background: contained (terminates at {T}:323: dropped; nothing awaits the raced promise: {T}:296 tests .has() only, '
      f':333 deletes, :636 clears; R4: repeated failure leaves lastSuccessAt unwritten (written only at {T}:490), so the staleness '
      f'ceiling at {T}:355 later fails the consult closed at {T}:357-362, an absent write and not the catch\'s contents) '
      f'[Langston 1585518742085963777]')
R6BG = f'log ({T}:323, carrying the fail count; {T}:1479, {T}:1569, server/index.ts:356-357)'
EDITS = [
  # (file, old, new, expected count)
  ('R1_HANDLERS_FILLED.md', f'SINK: background: decision {T}:354 (staleness ceiling on the next consult, since lastSuccessAt did not advance) ·', f'SINK: {BG} ·', 1),
  ('R2_HANDLERS_FILLED.md', f'SINK: background: decision {T}:354 (staleness ceiling on the next consult, since lastSuccessAt did not advance) ·', f'SINK: {BG} ·', 1),
  ('R1_HANDLERS_FILLED.md', f'R6: log ({T}:325, {T}:1479, {T}:1569, server/index.ts:356-357) + counter ({T}:319)', f'R6: {R6BG}', 1),
  ('R2_HANDLERS_FILLED.md', f'R6: log ({T}:325, {T}:1479, {T}:1569, server/index.ts:356-357) + counter ({T}:319)', f'R6: {R6BG}', 1),
  ('R2_PERITEM_P5_FILLED.md', f'SINK background: decision {T}:354 (staleness ceiling on the next consult, since lastSuccessAt did not advance) ·', f'SINK {BG} ·', 1),
  ('R2_PERITEM_P5_FILLED.md', f'R6 log ({T}:325, {T}:1479, {T}:1569, server/index.ts:356-357) + counter ({T}:319)', f'R6 {R6BG}', 1),
  ('R2_PERITEM_P5_FILLED.md', f'SINK: background arm: decision {T}:354 (staleness ceiling on a later consult; last success did not advance) ·', f'SINK: {BG} ·', 1),
  ('R2_PERITEM_P5_FILLED.md', f'R6: log ({T}:323, {T}:1479, {T}:1569, server/index.ts:356-357) + counter ({T}:319)', f'R6: {R6BG}', 1),
  ('R1_PERITEM_P2_FILLED.md', f'SINK: background: decision {T}:354 (staleness ceiling compared on the next consult against the un-advanced last success). Boot:', f'SINK: {BG}. Boot:', 1),
  ('R1_PERITEM_P2_FILLED.md', f'R6: background: log {T}:323 + counter {T}:318-319 (read at {T}:604). Boot:', f'R6: background: log {T}:323 (carrying the fail count). Boot:', 1),
  ('R1_PERITEM_P2_FILLED.md', f'SINK contained (terminates at {T}:319: fail count, read by status accessors at :604 and :1399) · R6 log + counter ({T}:319, :323, :1479)', f'SINK {BG} · R6 log ({T}:323, carrying the fail count; :1479)', 1),
]
texts = {}
for f, old, new, n in EDITS:
    t = texts.setdefault(f, open(f, encoding='utf-8').read())
    c = t.count(old); assert c == n, (f, c, old[:90])
    texts[f] = t.replace(old, new)
left = sum(t.count(f'{T}:354') for t in texts.values())
print('edits', len(EDITS), '| tec:354 left in edited files:', left)
assert left == 0
if APPLY:
    for f, t in texts.items(): open(f, 'w', encoding='utf-8', newline='\n').write(t)
    print('APPLIED')
else: print('DRY RUN')
