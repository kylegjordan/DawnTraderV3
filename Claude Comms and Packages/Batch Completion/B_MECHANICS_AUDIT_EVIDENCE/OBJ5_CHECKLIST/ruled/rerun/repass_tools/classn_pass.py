# Class N re-pass (Langston 1585522800947626026 item 4, conditions (a)-(d)).
# Touches ONLY the candidate lines in classn_cand.tsv, ONLY in the groups that move, each cell's SINK re-written whole for the
# arm the predicate moves. usage: python -I classn_pass.py <rerun dir> <classn_cand.tsv> <classn_producers.md> [--apply]
import sys, csv, re, collections
RR, CAND, PROD = sys.argv[1:4]; APPLY = '--apply' in sys.argv
A = 'server/services/active-execution-engine.ts'; SO = 'server/services/signal-orchestrator.ts'; X = 'server/asset_classes/xstock_spot'
DS = 'server/services/execution/depth-source.ts'; MTS = 'server/services/multi-timeframe-scanner.ts'; FX = 'server/services/fx5-scanner.ts'
RTB = 'server/core/rtb/ready_to_buy_service.ts'
TAG = ' [class N: identical to a non-error outcome at its first reader, so contained; Langston 1585522800947626026; CC-A at the pin]'
def C(term, why, prod):
    return f'contained (terminates at {term}: {why}; R4: the failure is conflated with the non-error outcome, whose producers are {prod}; rule 24 outcome 2, by design, not a finding)'
P_MTS = f'{MTS}:126-128 (timeframe disabled), {MTS}:136-139 (rate limit), {MTS}:144-146 (no OHLC), {MTS}:227-229 and {MTS}:239-241 (not qualifying for the next tier)'
P_PARK = f'{A}:7309-7311 (claimed elsewhere or missing)'
P_LATCH = f'normal completion after {A}:7487 and the early returns {A}:7068, {A}:7105, {A}:7115'
P_OUT = f'{A}:5749-5751 (close refused during recovery: still held) and {A}:5684-5687 (a successful copy write)'
P_SNAP = f'{DS}:149 (no row), and on the flatten path {DS}:187 and {DS}:189 (no complete two-sided row)'
P_WIT = f'{DS}:253 (no table), {DS}:269 (no row), {DS}:271 (a non-positive side)'
P_YIELD = f'a successful or not-attempted addAlert ({A}:5623, {A}:5665, {A}:5667)'
OPEN_W = lambda line: C(f'the catch at {A}:{line}', 'only logs; the same outcome is returned as when the write succeeds', 'the successful write, then the same return')
GATE_N = (f'config-read throw: decision {A}:8055 (depth_gate_config_missing; the same refusal as the missing-keys arm, which is itself '
          f'fail-closed, so it is held as decision: identity with a fallback arm is not identity with a non-error outcome) · depth-query throw: '
          + C(f'{DS}:211', 'a null snapshot, so warmth no_book at ' + A + ':1214', f'{DS}:149 (no snapshot row)')
          + ' · knob or yardstick throw: '
          + C(f'{A}:1316', 'the gate returns {pass:true}', f'{A}:1315-1316 (a book that passes) and {X}/entry-spread-plausibility.ts:60 (yardstick under_window)'))
MAP = {  # group -> list of (old SINK text, new SINK text)
 'N02': [(f'decision {SO}:3347 (cascadePatterns.length > 0 picks the cascade set or keeps the 1H patterns)', C(f'{MTS}:164', 'the symbol is left out of that timeframe', P_MTS))],
 'N03': [(f"decision {SO}:3148 (the caller's `if (sizedSignal)` gate, so nothing is pushed; same gate at the other direct sites, {SO}:2728 pattern, {SO}:3710 hybrid)",
          C(f'{SO}:1549', 'returns the same null as every refusal return', f'the return null sites {SO}:646, :673, :858, :873, :902, :936, :984, :1010, :1055, :1221, :1297, :1316, :1510, :1540, :1665'))],
 'N04': [(f"decision {A}:7323 (the returned value is tested against 'stop' and then 'disposed')", C(f'{A}:7302', "returns 'not_disposed'", P_PARK)),
         (f"decision {A}:7350 (the returned value is tested against 'stop' and then 'disposed')", C(f'{A}:7302', "returns 'not_disposed'", P_PARK))],
 'N06': [(f'decision {A}:8055 (!_gate.pass)', GATE_N)],
 'N08': [(f'decision {A}:3342 (when refusals are held, else the openTrade membership at {A}:3375)', C(f'{A}:5754 or {A}:5757 (booking) and {A}:5689 (copy write)', 'the position stays held in the returned list', P_OUT)),
         (f'decision {A}:3342 (pending-id test on the returned list, when maker refusals exist on a good read); otherwise the first exit test in the position loop at {A}:3435',
          C(f'{A}:5754 or {A}:5757 (booking) and {A}:5689 (copy write)', 'the position stays held in the returned list', P_OUT))],
 'N10': [(f'decision server/services/execution/order-placer.ts:132 (walk-or-cold-book branch)', C(f'{DS}:211', 'returns null', P_SNAP)),
         (f'decision {A}:1192 (first test of the snapshot; the refusal is decided at {A}:1214)', C(f'{DS}:211', 'returns null', P_SNAP)),
         (f'decision {A}:6044 (first comparison reading _closeSnap), then server/services/execution/order-placer.ts:132 (no bids: flatten books the reference price, otherwise the close is rejected)', C(f'{DS}:211', 'returns null', P_SNAP))],
 'N11': [(f'decision {A}:6173 (_refBid null, not-warm walk only); otherwise durable close write with NULL witness columns ({A}:6581)', C(f'{DS}:276', 'returns null', P_WIT)),
         (f'decision {A}:6163 on a not-warm non-outage taker walk (then _refBid at {A}:6173); on every other leg durable {A}:6638 or {A}:6627 (NULL witness columns built at {A}:6581), unless an earlier refusal return drops it', C(f'{DS}:276', 'returns null', P_WIT))],
 'N12': [(f'decision {A}:6192 (_yield)', C(f'{A}:5660', 'only logs; the streak was set before the alert try', P_YIELD)),
         (f'decision {A}:6192 (!_yield decides hold or walk_yield)', C(f'{A}:5660', 'only logs; the streak was set before the alert try', P_YIELD))],
 'N13': [(f'decision {X}/global-filter.ts:91 (per-pair presence test on the preloaded row; a failing re-read there gives config_lookup_failed)', C(f'{X}/eval-cycle.ts:148-155', 'null, family left out of the map', f'server/storage.ts:1220 (no row: result || null) and {X}/eval-cycle.ts:154 (a falsy family row is not set)'))],
 'N14': [(f'decision {X}/eval-cycle.ts:483 (passedFamilies without the family feeds lane composition at {X}/eval-cycle.ts:475 and the lanes.length gate)', C(f'{X}/imf-evaluator.ts:136-137', 'the family is left out of the result', f'{X}/imf-evaluator.ts:140 (no row) and a family failing its gates'))],
 'N17': [(f' decision {X}/scanner.ts:729 (friction samples recorded with -1 depth)', ' ' + C(f'{X}/scanner.ts:720', 'the depth map stays empty or partial, so the -1 sentinel', f'{X}/scanner.ts:701-706 (no row for a symbol) and {X}/scanner.ts:712-713 (no usable depth, stored as -1)'))],
 'N21': [(f' decision {A}:7492 (admittingRun === this.paperEntryRun)', ' ' + C(f'{A}:7489', 'only logs; the run and the latch are untouched', P_LATCH)),
         (f' decision {A}:7493 (promotionInProgress release)', ' ' + C(f'{A}:7489', 'only logs; the run and the latch are untouched', P_LATCH))],
 'N22': [(f' decision {A}:7422', ' ' + OPEN_W(7755))], 'N23': [(f' decision {A}:7422', ' ' + OPEN_W(8454))],
 'N24': [(f' decision {A}:7422', ' ' + OPEN_W(8475))], 'N25': [(f' decision {A}:7422', ' ' + OPEN_W(8559))],
 'N26': [(f' decision {A}:9393 (AMR execution-entry gate); the posture value itself first reaches the stop/target multipliers at {A}:9425 and then decision {A}:7700',
          ' throw before the overlay read: ' + C(f'{A}:9366', 'strategyMode and modeOverlay keep the no-posture values', f'{A}:9360 (getActiveModeForClass returns null)')
          + f' · throw inside getModeOverlayForClass after strategyMode is set ({A}:9361-9362): decision {A}:9412 (a posture with a null overlay, which no success path produces; stamped at {A}:9442)'),
         (f' decision {A}:9431 (mode overlay multiplier on the stop)',
          ' throw before the overlay read: ' + C(f'{A}:9366', 'modeOverlay stays null', f'{A}:9360 (getActiveModeForClass returns null)')
          + f' · throw inside getModeOverlayForClass after strategyMode is set ({A}:9361-9362): decision {A}:9431 (a posture with a null overlay, which no success path produces)')],
 'N29': [(f' decision {FX}:1043', ' ' + C(f'{FX}:917-919', 'no OHLC entry for the symbol', f'{FX}:892 (skipped for missing metrics) and {FX}:896 (OHLC absent or under 10 bars)')),
         (f' decision {FX}:1043 (ohlcDataMap lookup finds nothing)', ' ' + C(f'{FX}:917-919', 'no OHLC entry for the symbol', f'{FX}:892 (skipped for missing metrics) and {FX}:896 (OHLC absent or under 10 bars)'))],
 'N30': [(f' decision {FX}:1190', ' ' + C(f'{FX}:956-958', 'no OHLC entry', f'{FX}:936 (OHLC absent or under 10 bars)')),
         (f' decision {FX}:1190 (OHLC lookup finds nothing)', ' ' + C(f'{FX}:956-958', 'no OHLC entry', f'{FX}:936 (OHLC absent or under 10 bars)'))],
 'N32': [(f' decision {SO}:1429', ' ' + C(f'{SO}:1425', '_exploAdmit stays at its initial null (so:1407)', f'{SO}:1408 (not paper), {SO}:1411 (not NetEV-only), {SO}:1420-1421 (the lane declines)')),
         (f' decision {SO}:1429 (pass-or-exploratory test)', ' ' + C(f'{SO}:1425', '_exploAdmit stays at its initial null (so:1407)', f'{SO}:1408 (not paper), {SO}:1411 (not NetEV-only), {SO}:1420-1421 (the lane declines)'))],
 'N33': [(f' decision {SO}:2296 (sized signal returned)', ' ' + C(f'{SO}:2222-2226', 'only logs; the sized signal is built afterwards', 'a successful archive enqueue'))],
 'N34': [(f' decision {SO}:3380 (patternSignals filtered by expected pattern)', ' ' + C(f'{SO}:3351', 'patternSignals keeps the 1H set', f'{SO}:3347 false (the cascade finds nothing) and {SO}:3323 (cascade disabled)')),
         (f' decision {SO}:3381 (pattern signals filtered into strategy input)', ' ' + C(f'{SO}:3351', 'patternSignals keeps the 1H set', f'{SO}:3347 false (the cascade finds nothing) and {SO}:3323 (cascade disabled)'))],
 'N36': [(f'decision {SO}:3347 (cascadePatterns.length test on the patterns from the returned arrays)', C(f'{MTS}:164', 'the symbol is left out of that timeframe', P_MTS))],
 'N37': [(f"decision {A}:7323 (_o === 'stop' test)", C(f'{A}:7302', "returns 'not_disposed'", P_PARK)),
         (f"decision {A}:7350 (_o === 'stop' test)", C(f'{A}:7302', "returns 'not_disposed'", P_PARK)),
         (f'decision {A}:7492 (admittingRun test before the latch release)', C(f'{A}:7489', 'only logs; the run and the latch are untouched', P_LATCH))],
 'N38': [(f'decision {A}:8055 (!_gate.pass)', GATE_N)],   # the liveness cells (8081) stay decision: they are not in this map
 'N41': [(f'contained arm: decision {A}:4044 (_venueMarkOk)', 'contained arm, null: ' + C('server/services/live-pricing-adapter.ts:1539', 'returns null', 'server/services/live-pricing-adapter.ts:1502-1504 and :1539 (no cache entry and a fetch that writes none)')
          + f' · contained arm, last_known_good: decision {A}:4044 (_venueMarkOk; a stale entry tagged last_known_good arises here only from the throw)')],
 'N45': [(f' decision {RTB}:1118 (policyRejection test)', ' ' + C(f'{RTB}:895', 'refreshedMT and policyRejection stay unset', f'{RTB}:847 (no maker/taker inputs: the try is skipped) and {RTB}:881-889 (admitted: policyRejection unset)'))],
 'N49': [(f' decision {SO}:2134 (floor clamp of the modulated confidence chain)', ' ' + C(f'{SO}:2020-2024', 'the chain is left unmultiplied', f'{SO}:1996-2000 (interval unsupported), {SO}:2009 (applyFactor false), {SO}:2026-2030 (series short), {SO}:2038-2042 (no symbol context)'))],
 'N50': [(f' decision {SO}:2134 (floor clamp of the modulated confidence chain)', ' ' + C(f'{SO}:2088-2093', 'the chain is left unmultiplied', f'{SO}:2057 false (not crypto or no OHLC) and {SO}:2052 false (no symbol context)'))],
}
R6_N11 = [(f'log ({DS}:275) + row (closed-trade row with NULL exit ticker columns, {A}:6581, written at {A}:6627 or {A}:6638)',
           f'log ({DS}:275) [the NULL-witness row is struck under the :8803 test: a no-row read writes the same NULL columns; Langston 1585522800947626026 (d)]'),
          (f'log {DS}:275; row (exit ticker columns NULL)', f'log {DS}:275 [the NULL-witness row is struck under the :8803 test: a no-row read writes the same NULL columns; Langston 1585522800947626026 (d)]')]

items = {}
for c in ('R1', 'R2'):
    for r in csv.DictReader(open(f'{RR}/{c}_ITEMS.tsv', encoding='utf-8'), delimiter='\t'): items[(c, r['anchor'], r['item'])] = r
order = [l.split(' · ', 3) for l in open(PROD, encoding='utf-8') if l.startswith('## N')]
gid = {(o[1].strip(), o[2].strip()): o[0][3:] for o in order}
files = {}; done = collections.Counter(); untouched = []
for r in csv.DictReader(open(CAND, encoding='utf-8'), delimiter='\t'):
    if r['anchor'] == 'HANDLER ROW': k = ('H', r['handler'])
    else:
        it = items[(r['col'], r['anchor'], r['item'])]; k = ('E1' if r['E1'] else 'C', it['callee'] if r['E1'] else r['handler'])
    g = [v for (a, b), v in gid.items() if a == k[0] and b == k[1]]
    assert len(g) == 1, (k, g); g = g[0]
    if g not in MAP: continue
    f = r['file']; ln = int(r['line'])
    if f not in files: files[f] = open(f'{RR}/{f}', encoding='utf-8').read().split('\n')
    line = files[f][ln - 1]
    hits = [(o, n) for o, n in MAP[g] if o in line]
    if g == 'N38' and f'decision {A}:8081 (!_live.live)' in line and not hits: done['N38 liveness kept'] += 1; continue
    if not hits: untouched.append((g, f, ln)); continue
    hits.sort(key=lambda h: -len(h[0]))  # a shorter old text can be a prefix of a longer one: take the longest
    assert line.count(hits[0][0]) == 1, (g, f, ln)
    o, n = hits[0]; line = line.replace(o, n + TAG)
    if g == 'N11':
        h6 = [(a, b) for a, b in R6_N11 if a in line]; assert len(h6) == 1, (f, ln); line = line.replace(*h6[0])
    files[f][ln - 1] = line; done[g] += 1
assert not untouched, untouched
print(dict(sorted(done.items()))); print('cells re-written', sum(v for k, v in done.items() if k.startswith('N') and 'kept' not in k))
if APPLY:
    for f, ls in files.items(): open(f'{RR}/{f}', 'w', encoding='utf-8', newline='\n').write('\n'.join(ls))
    print('APPLIED')
else: print('DRY RUN')
