import re,sys
IN,OUT=sys.argv[1],sys.argv[2]
def E(n): return 'active-execution-engine.ts:%s'%n
# ---------- shared R1/R2 (LANDS, SINK, R6) ----------
ENG_SINK="per caller: exit loop contained (terminates at active-execution-engine.ts:4723: dropped); flatten path: forceClosePosition returns failure/committed, stop flow orphan cleanup active-engine-service.ts:1298 durable; outage path: hit kept held, written at active-execution-engine.ts:5760 durable"
ENG_R6="log (active-execution-engine.ts:4723, :2443, :5757)"
def eng_out(extra=''):
    return ('T: no local catch; rejects out of _closePositionBody (withPositionClose releases latches and rethrows, position-close-latch.ts:158-170)'+extra+' → R3', ENG_SINK, ENG_R6)
def eng_fin(extra=''):
    return ('T: try :6442 has no catch; finally :6698 runs, then rejects out of _closePositionBody'+extra+' → R3', ENG_SINK, ENG_R6)
TH={}
for n in [5890,5990,6000,6003,6036,6050,6075,6101,6120,6188,6212,6214,6215,6234,6237,6789,6837]:
    TH['E:%d'%n]=eng_out()
TH['E:6077']=eng_out(' (thrown inside the catch arm :6074)')
TH['E:6075']=eng_out(' (rethrow of a non-FeeUnpricedError from closeOrder)')
for n in [6453,6626,6627]:
    TH['E:%d'%n]=eng_fin()
for n in [6635,6636,6647,6655]:
    TH['E:%d'%n]=eng_fin(' (the close row is already written at this point)')
TH['E:6638']=eng_fin()
TH['E:6063']=('R: FeeUnpricedError caught at :6074 (log :6076, count :6077, return :6078, position kept); any other throw rethrown :6075 → R3',
  'contained (terminates at active-execution-engine.ts:6078: close not booked) for FeeUnpricedError; counter/alert path :5600-:5604','log + counter (active-execution-engine.ts:6076, :5596) + alert event (:5604)')
for n in [6739,6740,6752]:
    TH['E:%d'%n]=('R: caught at :6781, logs :6783; close continues','contained (terminates at active-execution-engine.ts:6783: dropped)','log (active-execution-engine.ts:6783)')
TH['E:6800']=('R: caught at :6804, logs :6805; close continues','contained (terminates at active-execution-engine.ts:6805: dropped)','log (active-execution-engine.ts:6805)')
TH['E:6810']=('R: caught at :6831, logs :6833; close continues with deleteSuccessful false','active-execution-engine.ts:6857 aj19b close event carries deleteSuccessful/deleteError; contained (terminates at aj19b-lifecycle-diagnostic.ts:255: in-memory)','log + counter (active-execution-engine.ts:6833; aj19b-lifecycle-diagnostic.ts:261)')
TH['E:6858']=('R: caught at :6871, logs :6872; close continues','contained (terminates at active-execution-engine.ts:6872: dropped)','log (active-execution-engine.ts:6872)')
TH['E:6938']=('R: the callee catches its own errors (c5-financial-diagnostics.ts:140-141); close continues','contained (terminates at c5-financial-diagnostics.ts:141: dropped)','log (c5-financial-diagnostics.ts:141)')
TH['E:6346']=('R: caught at :6413, warns :6415; archive row not enqueued, close continues','contained (terminates at active-execution-engine.ts:6415: dropped)','log (active-execution-engine.ts:6415)')
CY=('T: outer catch scanner.ts:1156 (sets diag.lastError/errorCount, logs); rest of the cycle not run','contained (terminates at scanner.ts:1158: held in this.diag, in memory)','counter + log (scanner.ts:1160, :1161)')
for n in [581,595,636,754,761,805,807,847,910,947]: TH['scanner:%d'%n]=CY
TH['scanner:697']=('S: caught at :716, depth map stays empty so the pair reads sentinel -1','scanner.ts:952 evaluate call → global-filter.ts:139 depth gate skipped; decision','log (scanner.ts:720)')
for n in [770,771]: TH['scanner:%d'%n]=('S: caught at :776, warns, keeps fallback min bars 24','scanner.ts:849 bar-count comparison; decision','log (scanner.ts:777)')
TH['trade-safety:245']=('R: caught at trade-safety.ts:333, returns ok:false GUARDRAIL_READ_FAIL at :340','trade-safety.ts:953 checkGuardrailRisk block/record decision','log (trade-safety.ts:339) + counter via recordBlock (:908-916)')
TH['trade-safety:283']=TH['trade-safety:245']
DL=('R: caught at daily-loss-budget.ts:382 → recordEvalFailure; no verdict acted on','contained (terminates at daily-loss-budget.ts:234: in-memory failure counter)','counter + log (daily-loss-budget.ts:234, :235)')
for k in ['daily-loss-budget:%d'%n for n in [168,175,315,318,341,364,374]]: TH[k]=DL
TH['daily-loss-budget:330']=('R: caught at daily-loss-budget.ts:331; latch reset :339, failure recorded :340, critical alert :341','daily-loss-budget.ts:341 fireAlert → system alert; durable','counter + log (daily-loss-budget.ts:234, :235) + alert event (:341)')
MC='market-context-engine.ts'
X2=('T: no catch in computeContext → R3 (caller catches)','contained (terminates at caller catches vts-runner.ts:6394, signal-orchestrator.ts:2746 / :3781, eval-cycle.ts:417: dropped)','log (+ counter at signal-orchestrator.ts:2754 and eval-cycle.ts:418)')
for n in [1300,1333,1368,1389,1396,1421]: TH['market-context-engine:%d'%n]=X2
# ---------- R3 ----------
R3={
 'types:188':'none: an interface method declaration, not a runtime call; nothing lands here',
 'E:6061':'none: a type reference (ReturnType of closeOrder), not a runtime call',
 'E:6063':'R: caught at :6074; FeeUnpricedError → log :6076, count :6077, return :6078 (position kept); other errors rethrown :6075 → _closePositionBody callers (:4722, :5752, :2441)',
 'E:5808':'none: a type reference, not a runtime call',
 'E:5809':'P: passes through withPositionClose (latches released) to closePosition callers: exit loop catch :4722 (logs :4723), outage catch :5752 (:5757), forceClosePosition catch :2441 (:2443)',
 'E:6636':'P: rejection passes into try :6442 (no catch; finally :6698 runs) → callers :4722 / :5752 / :2441',
 'E:6647':'P: rejection passes into try :6442 (no catch; finally :6698 runs) → callers :4722 / :5752 / :2441',
 'trade-safety:937':'P: checkGuardrailRisk (:853) has no try; passes to its callers (active-execution-engine.ts:7599 catch, pre-execution-validator.ts:289 catch, trading-engine.ts:290 catch)',
 'daily-loss-budget:315':'R: caught at daily-loss-budget.ts:382 → recordEvalFailure (:233-236)',
 'E:1871':'R: .catch at :1873 logs; the close event handler continues',
 'scanner:333':'R: the Promise.race .catch at scanner.ts:333 logs it; runCycle also catches its own throws at :1156',
 'vts-runner:1680':'R: generatePhase10Signal has no local catch; rejects to its call at vts-runner.ts:6121, caught :6394 (warn); that pair is not evaluated further (non-crypto is refused earlier at :1671)',
 'vts-runner:5875':'R: caught at vts-runner.ts:6394, console.warn; that pair is dropped for the cycle',
 'signal-orchestrator:2585':'R: caught at signal-orchestrator.ts:2746; evidence outcome recorded, patternEvalErrors++ :2754, console.error :2755',
 'signal-orchestrator:2889':'R: caught at signal-orchestrator.ts:3781; evidence outcomes recorded, console.error :3790, returns signals',
 'eval-cycle:416':'R: caught at eval-cycle.ts:417; counters.errors++ :418, warn, return',
}
# ---------- R4a ----------
def none(why,term): return ('none: '+why,'contained (terminates at %s: out of scope)'%term,'nothing')
R4={}
V='active-execution-engine.ts'
R4['C10.3#1']={
 'E:6087':('none: rawExitFill is null on a flatten or outage close (set only by paperXstockExitQuote), so the test is false',ENG_R6 and 'contained (terminates at active-execution-engine.ts:6087: out of scope)','nothing'),
 'E:6088':none('second line of the rawExitFill test; rawExitFill is null here',V+':6087'),
 'E:6089':none('rawExitFill test; rawExitFill is null here',V+':6087'),
 'E:6090':none('rawExitFill test; rawExitFill is null here',V+':6087'),
 'E:6094':('none: the fill is status filled off the reference price, so the non-filled arm is not entered','contained (terminates at active-execution-engine.ts:6094: out of scope)','nothing'),
 'E:6100':none('inside the non-filled arm, not entered',V+':6094'),
 'E:6101':none('inside the non-filled arm, not entered',V+':6094'),
 'E:6104':('S: actualExitPrice is the reference price worsened by the penalty, not a bid','active-execution-engine.ts:6627 / :6638 closed-trade row; durable','row (active-execution-engine.ts:6627, :6638)'),
 'E:6105':('S: _fillSplit is the cold_reference split (walked 0, extrapolated = quantity)','active-execution-engine.ts:6494 metadata.exitFillSplit on the row; durable','row (active-execution-engine.ts:6494)'),
 'E:6106':('S: exit fee computed on the reference fill','active-execution-engine.ts:6266 computeRealizedPnl → closed-trade row; durable','row (active-execution-engine.ts:6638)'),
 'E:6107':('S: exit slippage computed against the reference fill','active-execution-engine.ts:6266 computeRealizedPnl → closed-trade row; durable','row (active-execution-engine.ts:6638)'),
}
ARMROW=('active-execution-engine.ts:6576 exitFillArm on the closed-trade row; durable','row (active-execution-engine.ts:6576)')
R4['C10.3#2']={
 'E:6149':('S: on an outage close with no bids, _learnExcluded is set true (walked and warm not met)','active-execution-engine.ts:6328 learning-capture gate; decision','row (active-execution-engine.ts:6576)'),
 'E:6153':('S: on a flatten with no bids (book not walked) _learnExcluded is set true','active-execution-engine.ts:6328 learning-capture gate; decision','row (active-execution-engine.ts:6576)'),
 'E:6186':none('the walk_above_reference branch is not reached; the no-walk arm :6150 is taken',V+':6150'),
 'E:6738':('R: outcome-feedback update skipped because _learnExcluded is true; else arm logs (:6778)','contained (terminates at active-execution-engine.ts:6778: log only)','log (active-execution-engine.ts:6777)'),
}
def S_(a,sink,r6): return (a,sink,r6)
R4['C10.3#3']={
 'E:6148':('S: outage close with no bids records arm outage_capture_unwarm instead of walk',)+ARMROW,
 'E:6152':('S: flatten with no bids records arm synthetic_reference',)+ARMROW,
 'E:6155':none('the warm-walk arm is not reached; :6150 is taken',V+':6150'),
 'E:6175':none('witness-vouching arm sits in the else branch not reached',V+':6150'),
 'E:6179':none('witness-vouching arm not reached',V+':6150'),
 'E:6181':none('walkAboveReference gate not reached',V+':6150'),
 'E:6185':none('flatten_walk_diverged arm not reached',V+':6150'),
 'E:6197':none('walk_yield arm not reached',V+':6150'),
 'E:6202':('S: the FILL_DEPTH_AGE log records the substituted arm','contained (terminates at active-execution-engine.ts:6202: log only)','log (active-execution-engine.ts:6202)'),
 'E:6576':('S: the row carries the substituted arm (synthetic_reference or outage_capture_unwarm)',)+ARMROW,
}
OP='order-placer.ts'
OPR={'order-placer:152':('S: fee and slippage are computed on the reference fill price, not a walked price','order-placer.ts:155 return → active-execution-engine.ts:6104 price → closed-trade row; durable','row (active-execution-engine.ts:6638)'),
     'order-placer:155':('S: returns status filled with a reference price and cold_reference split','active-execution-engine.ts:6104 / :6627 / :6638 closed-trade row; durable','log + row (order-placer.ts:139; active-execution-engine.ts:6638)')}
R4['C10.3#4']=OPR
R4['C10.4#1']={'order-placer:152':('S: costs computed on a fill price whose remainder is priced at the deepest bid less penalty (depth-walk.ts:108-127)','active-execution-engine.ts:6266 → closed-trade row; durable','row (active-execution-engine.ts:6638)'),
     'order-placer:155':('S: returns filled with a blended price and extrapolatedQty > 0','active-execution-engine.ts:6181 walk-vs-witness gate (decision) then the row; decision','row (active-execution-engine.ts:6494 metadata.exitFillSplit)')}
R4['C10.5#1']={k:none('unreachable: the unpriced maker fee returns at :5991 before this line',V+':5991') for k in ['E:%d'%n for n in [5998,6016,6046,6049,6076,6091,6100,6176,6193,6202,6285,6302,6643,6693,6695,6712,6777,6782,6805,6812,6822,6823,6825,6828,6829,6833,6872,6876,6916,6952]]}
R4['C10.5#2']={k:none('unreachable: the fee catch returns at :6078 before this line',V+':6078') for k in ['E:%d'%n for n in [6091,6100,6176,6193,6202,6285,6302,6643,6693,6695,6712,6777,6782,6805,6812,6822,6823,6825,6828,6829,6833,6872,6876,6916,6952]]}
R4['C10.5#3']={k:none('unreachable: closeOrder returns rejected at order-placer.ts:130 before this line',OP+':130') for k in ['order-placer:%d'%n for n in [133,137,139,140,143]]}
R4['C10.6#1']={
 'E:6228':('S: a null position entry fee becomes NaN, which sends it to the record fallback :6231','active-execution-engine.ts:6231 / :6233 finite test; decision','nothing'),
 'E:6229':('S: a null position entry slippage becomes NaN, which sends it to the record fallback :6232','active-execution-engine.ts:6232 / :6233 finite test; decision','nothing'),
 'E:6231':('S: the open record fees value replaces the missing entry fee and is noted in _fromRecord (if the record lacks it too, :6233 refuses)','active-execution-engine.ts:6266 computeRealizedPnl → closed-trade row; durable','log + alert event (active-execution-engine.ts:3054-3058, called :6237 / :6635)'),
 'E:6232':('S: the open record slippage value replaces the missing entry slippage and is noted in _fromRecord (else :6233 refuses)','active-execution-engine.ts:6266 computeRealizedPnl → closed-trade row; durable','log + alert event (active-execution-engine.ts:3054-3058, called :6237 / :6635)'),
}
R4['C10.9#1']={'E:6345':('none: this test reads _learnExcluded only; strategy is passed as ?? undefined at :6384','contained (terminates at active-execution-engine.ts:6345: out of scope)','nothing')}
R4['C10.9#2']={'E:6692':('S: the paper session record carries strategy unknown','vts-live-comparison-audit.ts:253 session-trades file; durable','log (active-execution-engine.ts:6693, which prints the raw name)')}
NC=V+':6628'
R4['C10.10#1']={'E:6628':('R: {committed:false} returns at this line; nothing booked','contained (terminates at active-execution-engine.ts:6628: dropped)','nothing'),
 'E:6632':none('returns at :6628 first',NC),'E:6638':none('sibling branch: the non-guarded write is not reached on the guarded path',V+':6625'),
 'E:6655':none('returns at :6628 first',NC),'E:6789':none('returns at :6628 first',NC),'E:6810':none('returns at :6628 first',NC),'E:6837':none('returns at :6628 first',NC)}
R4['C10.10#2']={'E:6632':none('returns at :6628 first',NC)}
TS='trade-safety.ts'
R4['C10.12#1']={'trade-safety:%d'%n:none('returns ok:true at :255 before this line',TS+':255') for n in [258,261,288,305,313,323]}
R4['C10.12#2']={'trade-safety:%d'%n:none('not reached: an absent guardrails row or value returns at :255 (assumed absent input)',TS+':255') for n in [283,290,302,307,313,318,325,339]}
R4['C10.13#1']={'daily-loss-budget:170':none('returns null at :169','daily-loss-budget.ts:169')}
R4['C10.13#2']={'daily-loss-budget:%d'%n:none('a null verdict returns at :316 before this line','daily-loss-budget.ts:316') for n in [323,330,355,356,360,367,371,377]}
SC='scanner.ts'
X12={'scanner:%d'%n:none('a short-bar symbol is skipped at :849 before this line',SC+':849') for n in [850,862,864,878]}
X12['scanner:911']=('S: missing bars read as an empty array','scanner.ts:912 bar-count comparison; decision','nothing')
X12['scanner:912']=('R: short history skips the pair and counts insufficientHistory','scanner.ts:912 gate (decision); count logged at :1135-1136','counter + log (scanner.ts:913, :1135)')
for n in [922,948]: X12['scanner:%d'%n]=none('the pair is skipped at :914 (continue) before this line',SC+':914')
R4['X1.2#1']=X12
R4['X1.3#1']={'scanner:949':('S: passes spread -1, so the max-spread checks are skipped (global-filter.ts:180, pattern-filter.ts:267)','scanner.ts:952 → eval-cycle.ts:381 / :384 filter verdict; decision','nothing')}
R4['X1.3#2']={'scanner:950':('S: passes depth -1, so the min-depth gate and depth LQ are skipped (global-filter.ts:139, imf-evaluator.ts:116)','scanner.ts:952 → eval-cycle.ts:381 and :437 verdicts; decision','nothing (entryLiquidityValue omitted at eval-cycle.ts:1304)')}
R4['X1.4#1']={
 'scanner:879':('S: DBS-loop dollar volume becomes 0','contained (terminates at scanner.ts:881: not read again; DBS weight uses depth :892)','nothing'),
 'scanner:880':('none: the multiply arm is not taken when volume is absent','contained (terminates at scanner.ts:881: out of scope)','nothing'),
 'scanner:930':('S: eval-loop volume shares become 0','scanner.ts:935 dollar volume; decision input to filters','nothing'),
 'scanner:935':('S: dollar volume becomes 0, so the min-volume check is skipped (global-filter.ts:125, pattern-filter.ts:209)','eval-cycle.ts:381 / :384 filter verdict; decision','nothing'),
 'scanner:936':('none: the multiply arm is not taken when volume is absent','contained (terminates at scanner.ts:935: other arm taken)','nothing')}
R4['X1.4#2']={k:R4['X1.4#1'][k] for k in ['scanner:935','scanner:936']}
R4['X1.6#1']={k:none('a non-finite or non-positive last close skips the pair at :924',SC+':924') for k in ['scanner:935','scanner:936','scanner:948']}
MCF=MC
def mcn(why,l): return none(why,MC+':%d'%l)
R4['X2.1#1']={
 'market-context-engine:1357':mcn('the macro modifier value does not read the absent input',1357),
 'market-context-engine:1408':('S: regime is computed with DBS score 0','market-context-engine.ts:1405 calculatePairRegime → context regime (decision)','nothing'),
 'market-context-engine:1434':('S: the phase store is ticked with DBS score 0 (used in first-observation backfill)','regime-phase.ts:312 persisted state file; durable','nothing'),
 'market-context-engine:1485':('S: the returned context carries neutral bias (score 0, sentinelZero true)','market-context-engine.ts:1602 return to callers; decision','nothing'),
 'market-context-engine:1511':('S: the per-pair log prints 0.000 / NEUTRAL (only when MCE_PER_PAIR_LOG)','contained (terminates at market-context-engine.ts:1511: log only)','log (market-context-engine.ts:1507)'),
 'market-context-engine:1526':mcn('crypto_spot-only block :1523; not reached for xStock',1523),
 'market-context-engine:1527':mcn('crypto_spot-only block :1523; not reached for xStock',1523),
}
for n,w in [(1537,'score 0'),(1538,'category NEUTRAL'),(1539,'slopeComponent 0 (same value as when supplied)'),(1540,'returnComponent 0 (same value as when supplied)'),(1541,'emaComponent 0 (same value as when supplied)')]:
    R4['X2.1#1']['market-context-engine:%d'%n]=(('S: telemetry line carries '+w) if n<1539 else 'none: '+w,'phase15b-dbs-telemetry.ts:72 telemetry file (only when enabled, :110); durable','nothing')
# ---------- R5 ----------
def div(line,why,take): return 'diverted at %s (%s) → takes %s'%(line,why,take)
def unr(line): return 'unreachable from the site: %s'%line
R5={}
C102={'order-placer:146':('R: returns rejected cold_book; engine then logs, counts and keeps the position (active-execution-engine.ts:6100-:6102)','log + counter (order-placer.ts:143; active-execution-engine.ts:5596; alert :5634 when flatten or at the streak cap)'),
 'order-placer:155':(unr('order-placer.ts:146'),'nothing'),'order-placer:156':(unr('order-placer.ts:146'),'nothing')}
R5['C10.2#1']=C102
def common_c103():
    return {
 'E:6075':(div(V+':6074','empty bids do not make closeOrder throw, so the catch is not entered','the :6104 continuation'),'nothing'),
 'E:6078':(div(V+':6074','no throw, catch not entered','the :6104 continuation'),'nothing'),
 'E:6092':(div(V+':6087','rawExitFill is null on flatten/outage, test false','the :6094 check'),'nothing'),
 'E:6102':(div(V+':6094','the reference fill has status filled','the :6104 continuation'),'nothing'),
 'E:6195':(div(V+':6150','no walked book takes the synthetic arm (outage: :6148), never the witness-refusal arm','the :6202 continuation'),'nothing'),
 'E:6214':(div(V+':6213','record lookup does not read the bids','the :6227 continuation when the record resolves'),'nothing'),
 'E:6216':(div(V+':6213','record lookup does not read the bids','the :6227 continuation when the record resolves'),'nothing'),
 'E:6235':(div(V+':6233','entry-cost test does not read the bids','the :6237 continuation'),'nothing'),
 'E:6628':(div(V+':6628','commit result does not read the bids; a committed result passes','the :6629 continuation (guarded path)'),'nothing'),
 'E:6644':(div(V+':6642','row-found test does not read the bids','the :6646 continuation'),'nothing'),
 'E:6964':('S: the close completes, booked at the reference price instead of a bid walk','row (active-execution-engine.ts:6627, :6638) + log (:6916)')}
for s in ['C10.3#1','C10.3#2','C10.3#3']: R5[s]=common_c103()
R5['C10.3#4']={'order-placer:146':(div('order-placer.ts:136','a positive observed reference takes :137','the :155 filled return'),'nothing'),
 'order-placer:155':('S: returns filled at the reference price worsened by the penalty, split cold_reference','log (order-placer.ts:139) + row (active-execution-engine.ts:6638)'),
 'order-placer:156':(unr('order-placer.ts:155'),'nothing')}
R5['C10.4#1']={'order-placer:146':(div('order-placer.ts:132','non-empty bids take the walk at :133','the :155 filled return'),'nothing'),
 'order-placer:155':('S: returns filled; the part beyond the captured bids is priced at the deepest bid less penalty (depth-walk.ts:108-127)','row (active-execution-engine.ts:6494 metadata.exitFillSplit)'),
 'order-placer:156':(unr('order-placer.ts:155'),'nothing')}
lines=[5991,6006,6018,6051,6075,6078,6092,6102,6195,6214,6216,6235,6628,6644,6964]
r={'E:5991':('R: returns; position kept, close not booked','log + counter (active-execution-engine.ts:5989, :5596) + alert event (:5604)')}
for n in lines[1:]: r['E:%d'%n]=(unr(V+':5991'),'nothing')
R5['C10.5#1']=r
r={'E:6078':('R: returns; position kept, close not booked (flatten reports left_open, active-portfolio-manager.ts:466)','log + counter (active-execution-engine.ts:6076, :5596) + alert event (:5604)')}
for n in [6092,6102,6195,6214,6216,6235,6628,6644,6964]: r['E:%d'%n]=(unr(V+':6078'),'nothing')
R5['C10.5#2']=r
R5['C10.5#3']={'order-placer:130':('R: returns rejected no_depth_config; engine keeps the position','log + counter (order-placer.ts:127; active-execution-engine.ts:6100, :5596; alert :5634 when flatten or at the cap)'),
 'order-placer:146':(unr('order-placer.ts:130'),'nothing'),'order-placer:155':(unr('order-placer.ts:130'),'nothing'),'order-placer:156':(unr('order-placer.ts:130'),'nothing')}
R5['C10.6#1']={'E:6235':('R: when neither position nor record carries the cost, returns with the position kept (when the record carries it, execution continues instead)','log (active-execution-engine.ts:3081) + alert event (:3084)'),
 'E:6628':(div(V+':6628','commit result does not read the entry cost; a committed result passes','the :6629 continuation'),'nothing'),
 'E:6644':(div(V+':6642','row-found test does not read the entry cost','the :6646 continuation'),'nothing'),
 'E:6964':('S: with a record value available the close completes using the record cost','row (active-execution-engine.ts:6638) + log + alert event (:3054-:3058)')}
R5['C10.9#1']={'E:6419':('S: the closure ends having captured strategy unknown (data-aggregator.ts:142 file)','nothing')}
R5['C10.9#2']={'E:6964':('S: the close completes; the session record says unknown; outcome feedback is skipped at :6738 for an empty strategy name','log (active-execution-engine.ts:6778, when regimeAtOpen is present)')}
R5['C10.9#3']={'E:6964':('S: emitTradeClosed carries strategy unknown; the handler at :1860 does not read it','log (event-bus.ts:129)')}
for s in ['C10.10#1','C10.10#2']:
    R5[s]={'E:6628':('R: {committed:false} returns; nothing booked, no learning, no event','nothing'),
     'E:6644':((unr(V+':6625 (sibling branch of the guarded/non-guarded if)') if s=='C10.10#1' else unr(V+':6628')),'nothing'),
     'E:6964':(unr(V+':6628'),'nothing')}
def ok255(n): return (unr('trade-safety.ts:255'),'nothing')
R5['C10.12#1']={'trade-safety:255':('S: a missing row or value is treated as no cooldown; returns ok:true','log (trade-safety.ts:240); in-memory cooldownLogs entry (aj16-rtb-diagnostic.ts:199)'),
 **{'trade-safety:%d'%n:ok255(n) for n in [268,295,315,332,340,346]}}
R5['C10.12#2']={'trade-safety:%d'%n:(div('trade-safety.ts:246','an absent row or value returns ok:true at :255, so the site at :280 is not reached','trade-safety.ts:255'),'nothing') for n in [295,315,332,340,346]}
R5['C10.12#3']={'trade-safety:340':('R: assumed absent input is the guardrail read failing (throw); returns ok:false GUARDRAIL_READ_FAIL','log (trade-safety.ts:339) + counter via recordBlock (:908-916)'),
 'trade-safety:346':(unr('trade-safety.ts:340'),'nothing')}
R5['C10.13#1']={'daily-loss-budget:169':('R: returns null verdict','nothing'),'daily-loss-budget:179':(unr('daily-loss-budget.ts:169'),'nothing'),'daily-loss-budget:187':(unr('daily-loss-budget.ts:169'),'nothing')}
R5['C10.13#2']={'daily-loss-budget:316':('R: returns; no kill or warning evaluated for this close','nothing'),
 **{'daily-loss-budget:%d'%n:(unr('daily-loss-budget.ts:316'),'nothing') for n in [327,347,385]}}
R5['X1.2#1']={'scanner:849':('R: skips the symbol in the DBS loop; no DBS stored for it','nothing'),
 'scanner:851':(unr('scanner.ts:849'),'nothing'),'scanner:859':(unr('scanner.ts:849'),'nothing'),
 'scanner:914':('R: skips the symbol in the eval loop','counter + log (scanner.ts:913, :1135)'),
 'scanner:924':(div('scanner.ts:912','short history continues at :914','scanner.ts:914'),'nothing'),
 'scanner:1166':('R: the cycle ends with the symbol not evaluated','counter + log (scanner.ts:913, :1135)')}
R5['X1.3#1']={'scanner:1166':('S: the pair is evaluated with spread -1, spread checks skipped','nothing')}
R5['X1.3#2']={'scanner:1166':('S: the pair is evaluated with depth -1, depth gate and depth LQ skipped','nothing')}
R5['X1.4#1']={'scanner:914':(div('scanner.ts:912','the bar-count test does not read volume','the :916 continuation when bars suffice'),'nothing'),
 'scanner:924':(div('scanner.ts:924','the price test does not read volume','the :928 continuation when the close is valid'),'nothing'),
 'scanner:1166':('S: the pair is evaluated with volume 0','nothing')}
R5['X1.4#2']={'scanner:1166':('S: the pair is evaluated with volume 0, min-volume check skipped','nothing')}
R5['X1.5#1']={'scanner:1166':('P: the absent quote is passed on as null (scanner.ts:951); selectVtsXstockEntryAsk then has no ask: taker refused (eval-cycle.ts:1125-1127), maker path continues','counter + log on a taker refusal (eval-cycle.ts:1099, :1100); otherwise nothing')}
R5['X1.6#1']={'scanner:924':('R: skips the pair (readyForEval was already counted at :916)','nothing'),
 'scanner:1166':('R: the cycle ends with the pair not evaluated','nothing')}
x={'market-context-engine:%d'%a:(div(MC+':%d'%b,'the test does not read propagatedDbs; it throws only on uninitialized MCE state','the :1602 return'),'nothing') for a,b in [(1333,1332),(1368,1367),(1389,1388),(1396,1395),(1421,1420)]}
x['market-context-engine:1602']=('S: returns a context with neutral bias (score 0, sentinelZero true) in place of the DBS','nothing')
x['market-context-engine:1603']=(unr(MC+':1602'),'nothing')
R5['X2.1#1']=x
# ---------- notes ----------
CLOSE_OUT="metadata.exitFillSplit / exitFillArm on the closed-trade row (written active-execution-engine.ts:6494, :6576); readers of those fields elsewhere not enumerated"
NOTES={
'C10.2#1':('not enumerated','how each closeOrder test caller treats the result; runtime values of the penalty config.'),
'C10.3#1':('not enumerated; '+CLOSE_OUT,'whether getDepthSnapshot ever yields empty bids at runtime for a flatten.'),
'C10.3#2':('not enumerated; _learnExcluded is local to _closePositionBody and its closure',"the else-log at :6778 reports why='non-finite netPnlPercent' whenever regimeAtOpen is present, also when the skip was _learnExcluded or an empty strategy (read of the text only)."),
'C10.3#3':('not enumerated; '+CLOSE_OUT,'downstream studies that filter on exitFillArm.'),
'C10.3#4':('not enumerated','runtime values of coldBookReferencePrice per caller.'),
'C10.4#1':('not enumerated; '+CLOSE_OUT,'if every captured level were degenerate, depth-walk.ts:100-129 falls back to a price of 0; whether that input can occur was not traced.'),
'C10.5#1':('not enumerated','assumed absent input is an unpriced maker-leg fee; alert delivery is behind addAlert.'),
'C10.5#2':('not enumerated','assumed absent input is an unpriced taker fee (FeeUnpricedError from order-placer.ts:153).'),
'C10.5#3':('not enumerated','assumed absent input is the depth penalty config; where the config is read at runtime.'),
'C10.6#1':('not enumerated','assumed absent input is the position entry fee or slippage; the record-also-missing case is the refusal arm.'),
'C10.9#1':('data-aggregator.ts:142 file; readers of that file not enumerated','assumed empty or null strategyName.'),
'C10.9#2':('paper session list read at m5d-validation-service.ts:90 and vts-runner.ts:6689','assumed empty or null strategyName.'),
'C10.9#3':('event-bus.ts:131 emit; only listener active-execution-engine.ts:1860-1881 reads mode and symbol','listeners registered dynamically elsewhere.'),
'C10.10#1':('active-portfolio-manager.ts:460 readPaperXstockFlattenOutcome reads the outcome on a flatten','assumed absent value is a transaction that matched nothing (storage.ts:3595-3642).'),
'C10.10#2':('active-portfolio-manager.ts:460 readPaperXstockFlattenOutcome','same assumption as C10.10#1.'),
'C10.12#1':('not enumerated','assumed the guardrails row or symbolCooldownMinutes is null.'),
'C10.12#2':('not enumerated','assumed the absent input is the guardrails row or symbolCooldownMinutes; if it were trade.assetClass instead, :281 warns and :283 is called with null.'),
'C10.12#3':('not enumerated','assumed a failed guardrail read; a null row instead returns ok at :255.'),
'C10.13#1':('not enumerated','whether getGuardrailsV2 can return null for an active mode at runtime.'),
'C10.13#2':('not enumerated','callers of computeDailyLossVerdict other than the close evaluator and tests.'),
'X1.2#1':('xstockDirectionalBiasStore gets no update for the symbol (scanner.ts:895 skipped); store consumers not enumerated','whether an earlier cycle entry stays in the store until expiry.'),
'X1.3#1':('not enumerated','assumed absent ticker enrichment (spread); filter config values at runtime.'),
'X1.3#2':('not enumerated','assumed absent depth row; config minDepthUsd at runtime.'),
'X1.4#1':('not enumerated','assumed absent or non-positive 24h volume shares.'),
'X1.4#2':('not enumerated','assumed absent 24h volume shares.'),
'X1.5#1':('not enumerated','assumed null entry quote; the maker-lane handling after selectVtsXstockEntryAsk (vts-xs-select.ts:92) was not traced further.'),
'X1.6#1':('not enumerated','assumed last bar close non-finite or <= 0.'),
'X2.1#1':('MCE cache (market-context-engine.ts:1494) serves the neutral-bias context to later readers until TTL; consumers of context.directionalBias not enumerated','assumed xStock with propagatedDbs undefined or non-finite; dbsSlope also defaults to 0 at :1381.'),
}
# ---------- fill ----------
def key(l):
    m=re.match(r'\s*- (\S+?):(\d+)\b',l)
    f=m.group(1).split('/')[-1]
    if f.endswith('.test.ts'): return 't'
    f=f[:-3].replace('active-execution-engine','E')
    return f+':'+m.group(2)
src=open(IN,encoding='utf-8',newline='').read()
nl='\r\n' if '\r\n' in src else '\n'
chunks=[]
for l in src.split(nl):
    if l.startswith('## '): chunks.append([])
    if not chunks: chunks.append([])
    chunks[-1].append(l)
counts={}
open(OUT,'w').close()
for ch in chunks:
    sec=ch[0].split()[1] if ch[0].startswith('## ') else None
    part=None;out=[]
    for l in ch:
        m=re.match(r'\*\*(R\w+)',l)
        if m: part=m.group(1)
        if '___' in l and l.lstrip().startswith('- '):
            k=key(l)
            if k=='t': vals=['test caller']
            elif part in('R1','R2'): vals=list(TH[k])
            elif part=='R3': vals=[R3[k]]
            elif part=='R4a': vals=list(R4[sec][k])
            elif part=='R5':
                vals=list(R5[sec][k]); a=vals[0]
                f='diverted' if a.startswith('diverted') else 'unreachable' if a.startswith('unreachable') else 'UNTRACED' if a.startswith('UNTRACED') else a[0]
                counts[f]=counts.get(f,0)+1
            else: raise SystemExit('part '+str(part)+' '+l[:80])
            pieces=l.split('___')
            # the source snippet itself never contains the blank marker
            assert len(pieces)-1==len(vals),(sec,part,k,len(pieces)-1,len(vals))
            l=pieces[0]+''.join(v+p for v,p in zip(vals,pieces[1:]))
        out.append(l)
    if sec:
        tail=[]
        while out and out[-1]=='': tail.append(out.pop())
        a,b=NOTES[sec]
        out+=['R4 out-of-function: '+a,'Cannot see: '+b]+tail
    with open(OUT,'a',encoding='utf-8',newline='') as f:
        f.write(nl.join(out)+(nl if ch is not chunks[-1] else ''))
print(counts,len(chunks)-1)
