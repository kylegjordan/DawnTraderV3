# Answers for the executeSimulatedTrade sections of chunk C05.
A='server/services/active-execution-engine.ts'
def a(n): return f'{A}:{n}'
SINKV=f'{a(7422)} decision (classifyOpenOutcome verdict, drives finalizePromotion at {a(7428)})'
ROW=f'row ({a(585)}, written from the outcome at {a(7437)})'
def obs(log=None,ctr=None,row=True,extra=None):
    p=[]
    if log: p.append('log ('+', '.join(a(x) for x in log)+')')
    if ctr: p.append('counter ('+', '.join(a(x) for x in ctr)+')')
    if row: p.append(ROW)
    if extra: p.append(extra)
    return ' + '.join(p) if p else 'nothing'
def L(text,sink,r6): return dict(LANDS=text,SINK=sink,R6=r6)

# throws that escape executeSimulatedTrade -> processSignal catch
ESC=L(f'-> R3: leaves the function; processSignal catch at {a(9509)} is R: logs, counts OTHER, returns opened:false stage OTHER ({a(9515)})',
      SINKV, obs(log=[9510],ctr=[9514]))
def insfail(extra=''):
    return L(f'R: outer catch at {a(9161)} with _openedTradeId still null logs, counts TRADE_INSERT_ERROR and returns opened:false ({a(9173)}){extra}',
             SINKV, obs(log=[9168],ctr=[9172]))
R12={
 7700:ESC, 7974:ESC, 8054:ESC, 8080:ESC, 8197:ESC, 8526:ESC,
 7744:L(f'R: catch at {a(7755)} drops the trade-log row and only logs; the GUARDRAIL_BLOCK refusal then returns ({a(7763)})',
        f'contained (terminates at {a(7756)}: dropped)', f'log ({a(7756)})'),
 8325:L(f'R: catch at {a(8326)}: a FeeUnpricedError is logged, counted and returned as a FEE_UNPRICED refusal ({a(8331)}); any other error is rethrown ({a(8327)}) to the processSignal catch ({a(9509)})',
        SINKV, obs(log=[8329],ctr=[8330])),
 8327:ESC,
 8422:L(f'R: the callee catches every error itself (try at {a(2939)}, catch at {a(2965)}), logs and returns, so the open continues; nothing reaches this function',
        f'contained (terminates at {a(2966)}: dropped)', f'log ({a(2966)})'),
 8447:L(f'R: catch at {a(8454)} logs ARCHIVE_FAILED; the already-counted ENTRY_GEOMETRY refusal still returns ({a(8458)}), only the refusal archive row is lost',
        f'contained (terminates at {a(8456)}: dropped)', f'log ({a(8456)})'),
 8468:L(f'R: catch at {a(8475)} logs ARCHIVE_FAILED; the already-counted ENTRY_WINDOW refusal still returns ({a(8478)}), only the refusal archive row is lost',
        f'contained (terminates at {a(8476)}: dropped)', f'log ({a(8476)})'),
 8487:L(f'-> R3: a throw would leave the function to the processSignal catch ({a(9509)}), R: refused as OTHER; the callee catches its own archive error ({a(2983)}) and its counter call is in-memory',
        SINKV, obs(log=[9510],ctr=[9514])),
 8491:L(f'-> R3: a throw would leave the function to the processSignal catch ({a(9509)}), R: refused as OTHER; the callee catches its own archive error ({a(3001)}) and its counter call is in-memory',
        SINKV, obs(log=[9510],ctr=[9514])),
 8544:L(f'R: catch at {a(8559)} logs; the dup-guard refusal still counts and returns ({a(8563)}), only the archive row is lost',
        f'contained (terminates at {a(8560)}: dropped)', f'log ({a(8560)})'),
 8661:L(f'S: catch at {a(8670)} keeps _b82RatioStamp as {{}}, so the ratio-stamp columns are written NULL; the open proceeds',
        f'{a(8682)} durable (closed-trade row without the stamp)', f'log ({a(8671)}) + row ({a(8682)})'),
 8662:L(f'S: catch at {a(8670)} keeps _b82RatioStamp as {{}}, so the ratio-stamp columns are written NULL; the open proceeds',
        f'{a(8682)} durable (closed-trade row without the stamp)', f'log ({a(8671)}) + row ({a(8682)})'),
 8682:insfail('; no rows exist'),
 8799:L(f'S: catch at {a(8803)} leaves volume24h=0 and volumeBucket "Very Low", which the position row stores',
        f'{a(8811)} durable (volume24h/volumeBucket columns)', f'log ({a(8804)}) + row ({a(8811)})'),
 8811:insfail('; the closed-trade row written at '+a(8682)+' is not deleted by this catch'),
 8935:L(f'R: catch at {a(8936)} logs only; the orphaned trade record stays and the DUP_POSITION refusal still returns ({a(8941)})',
        f'contained (terminates at {a(8937)}: dropped)', f'log ({a(8937)})'),
 8985:L(f'R: catch at {a(9005)} logs and continues; the admit signal-eval archive row is lost',
        f'contained (terminates at {a(9006)}: dropped)', f'log ({a(9006)})'),
 9002:L(f'R: catch at {a(9005)} logs and continues; the admit signal-eval archive row is lost',
        f'contained (terminates at {a(9006)}: dropped)', f'log ({a(9006)})'),
 9029:L(f'R: catch at {a(9041)} logs and continues; only the AJ19-B open diagnostic is skipped',
        f'contained (terminates at {a(9042)}: dropped)', f'log ({a(9042)})'),
 9030:L(f'R: catch at {a(9041)} logs and continues; only the AJ19-B open diagnostic is skipped',
        f'contained (terminates at {a(9042)}: dropped)', f'log ({a(9042)})'),
 9046:L(f'R: outer catch at {a(9161)}; _openedTradeId is not yet set (set at {a(9092)}), so it logs, counts TRADE_INSERT_ERROR and returns opened:false ({a(9173)}) although both rows exist',
        SINKV, obs(log=[9168],ctr=[9172])),
 9068:L(f'R: catch at {a(9072)} logs and continues; the RTB signal is not marked executed here',
        f'contained (terminates at {a(9073)}: dropped)', f'log ({a(9073)})'),
 9134:L(f'S: catch at {a(9135)}: a MoneyHeldUnavailable is logged and portfolioValue set null on the audit payload; any other error is rethrown ({a(9136)}) to the outer catch ({a(9161)})',
        f'{a(585)} durable (execution_attempt_audit.portfolio_value NULL)', f'log ({a(9137)}) + {ROW}'),
 9136:L(f'S: outer catch at {a(9161)} with _openedTradeId set logs POST_OPEN_THROW and returns opened:true with postOpenError ({a(9165)})',
        SINKV, obs(log=[9164])),
}
R12[8273]=L(f'R: the callee catches its own error (try at {a(2939)}, catch at {a(2965)}), logs and returns, so the maker arm continues; nothing reaches this function',
    f'contained (terminates at {a(2966)}: dropped)', f'log ({a(2966)})')
R12[8275]=L(f'-> R3: a throw would leave the function to the processSignal catch ({a(9509)}), R: refused as OTHER; the callee catches its own archive error ({a(3001)}) and its counter call is in-memory',
    SINKV, obs(log=[9510],ctr=[9514]))
R3={9506:f'R: catch at {a(9509)} logs ({a(9510)}), counts recordOpenFailed OTHER when an attempt was recorded ({a(9514)}) and returns opened:false stage OTHER ({a(9515)}) up to classifyOpenOutcome ({a(7422)})'}

# ---- R5 -----------------------------------------------------------------
# observability per exit
EXIT_OBS={
 8300:obs(log=[8295],ctr=[8293,8294]), 8327:obs(log=[9510],ctr=[9514]), 8331:obs(log=[8329],ctr=[8330]),
 8336:obs(log=[8334],ctr=[8335]), 8342:obs(log=[8340],ctr=[8341]), 8356:obs(log=[8354],ctr=[8355]),
 8458:obs(log=[8444],ctr=[8445],extra='row (server/services/data-archive/signal-eval-archiver.ts:370)'),
 8478:obs(log=[8465],ctr=[8466],extra='row (server/services/data-archive/signal-eval-archiver.ts:370)'),
 8487:obs(log=[2973],ctr=[2974]), 8491:obs(log=[2991],ctr=[2992]),
 8563:obs(log=[8532],ctr=[8562]), 8632:obs(log=[8630],ctr=[8631]), 8679:obs(ctr=[8678]),
 8941:obs(log=[8933],ctr=[8940]), 9136:obs(log=[9164]), 9160:obs(), 9165:obs(log=[9164]),
 9173:obs(log=[9168],ctr=[9172]),
}
OWN={
 8300:'R: refuses CONSUMPTION_FRESHNESS on its own age test ({x}); the absent input does not decide it',
 8327:'T: rethrows a non-fee error from the fill port to the processSignal catch; independent of the absent input',
 8331:'R: refuses FEE_UNPRICED if the fee leaf throws; independent of the absent input',
 8336:'R: refuses FILL_REJECTED if the placer returns rejected; independent of the absent input',
 8342:'R: refuses a non-filled status; independent of the absent input',
 8356:'R: refuses a zero filled quantity; independent of the absent input',
 8458:'R: refuses ENTRY_GEOMETRY when the fill is at or through the plan stop/target; independent of the absent input',
 8478:'R: refuses ENTRY_WINDOW when the fill is past the worse-side window; independent of the absent input',
 8487:'R: refuses the level re-base / stop-distance-at-fill case; independent of the absent input',
 8491:'R: refuses FILL_ECONOMICS; independent of the absent input',
 8563:'R: refuses a duplicate open-key position; independent of the absent input',
 8679:'R: refuses ENGINE_STOPPING when the paper entry write is not admitted; independent of the absent input',
 8941:'R: refuses DUP_POSITION after a lost race (deleting the orphaned record); independent of the absent input',
 9136:'T: rethrows a non-refusal money-held error to the outer catch ({x}); independent of the absent input',
 9173:'R: refuses TRADE_INSERT_ERROR when an insert or log write throws; independent of the absent input',
}
UNREACH_STAMP=f'unreachable from the site: {a(8042)} (the same stamp expression already returned there for a missing class, so {a(8629)} cannot be true)'
def own(n):
    return OWN[n].format(x=a(8292) if n==8300 else a(9161))
def independent(n, success=None):
    if n==8632: return (UNREACH_STAMP, 'nothing')
    if n==9177: return (f'unreachable from the site: {a(9160)} (every path through the try/catch returns or throws: {a(9160)}, {a(9165)}, {a(9173)})', 'nothing')
    if n==9160: return (success[0], EXIT_OBS[9160])
    if n==9165: return (success[1], EXIT_OBS[9165])
    return (own(n), EXIT_OBS[n])

SUCC={
 'C8.3':('S: opens with quantity replaced by the filled quantity ('+a(8352)+') and returns opened:true','S: opened:true with postOpenError, position at the filled (smaller) quantity'),
 'C8.4':('P: opens with rrFloor null and rrFloorUnresolved true on the shadow record','S: opened:true with postOpenError; the shadow record carries the null floor'),
 'C8.5':('S: opens with signalType "QUANT" / patternType null stored ('+a(8586)+')','S: opened:true with postOpenError, rows carrying the defaulted signalType'),
 'C8.6':('P: opens with sourcePool null on both rows','S: opened:true with postOpenError, rows with sourcePool null'),
 'C8.7':('P: opens with atr_at_open omitted from position metadata and atr_provenance "missing"','S: opened:true with postOpenError, position without atr_at_open'),
 'C8.9':('P: opens with the regime/macro/phase fields null','S: opened:true with postOpenError, rows with null regime fields'),
}

def engine_r5(sec, n):
    fam=sec.split('#')[0]
    if sec=='C8.1#1':
        if n==8336: return (f'R: the absent ask book comes back as status "rejected" from openOrder ({a(8333)}), so the open is refused FILL_REJECTED', EXIT_OBS[8336])
        return (f'unreachable from the site: {a(8336)}', 'nothing')
    if sec=='C8.2#2':
        if n==8331: return (f'R: the absent fee row makes feePercentFor throw, the catch refuses the open as FEE_UNPRICED', EXIT_OBS[8331])
        return (f'unreachable from the site: {a(8331)}', 'nothing')
    if sec=='C8.3#1' and n==8356:
        return (f'diverted at {a(8353)} (a partial fill carries filledQty > 0 — a zero fill is returned as rejected at server/services/execution/order-placer.ts:70 — so this test is false) -> takes the fill continuation at {a(8358)}', 'nothing')
    return independent(n, SUCC.get(fam))

# ---- R4a ----------------------------------------------------------------
LOG_R4={8334,8340,8350,8354,8396,8399,8438,8444,8456,8462,8465,8476,8496,8497,8500,8532,8557,8560,8568,8630,8671,8766,8787,8795,8802,8804,8933,8937,8950,9006,9016,9017,9019,9020,9025,9042,9064,9070,9073,9077,9112,9137,9158,9164,9168}
def logline(n): return dict(SINK=f'contained (terminates at {a(n)}: dropped)', R6=f'log ({a(n)})')

# (what the read uses, sink text, R6 text) for data reads
def dur8811(what): return (what, f'{a(8811)} durable (position row)', f'row ({a(8811)})')
def archive(what): return (what, 'server/services/data-archive/signal-eval-archiver.ts:370 durable (archive row)', 'row (server/services/data-archive/signal-eval-archiver.ts:370)')
def diag(what): return (what, 'contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:203: out of scope, in-memory list and log)', 'log (server/services/aj19b-lifecycle-diagnostic.ts:211)')
def tlog(what): return (what, f'{a(9046)} durable (active_trade_logs row)', f'row ({a(9046)})')
def jsonlog(what): return (what, f'contained (terminates at {a(9077)}: dropped)', f'log ({a(9077)})')
def audit(what): return (what, f'{a(585)} durable (execution_attempt_audit row)', ROW)
def bc(what): return (what, f'{a(9113)} durable (emitted event, contextBridge.broadcast)', 'nothing')

DATA={
 8819:dur8811('quantity'),8820:dur8811('actualEntryPrice'),8821:dur8811('actualEntryPrice'),8822:dur8811('_carriedStop'),8823:dur8811('_carriedTarget'),
 8829:dur8811('entryFee'),8831:dur8811('totalSlippage'),8851:dur8811('_b72EntryFeeRate'),8867:dur8811('trade.id'),8868:dur8811('actualEntryPrice'),
 8924:dur8811('trade.calibrationEpoch'),
 8811:('storage (the write call itself)', f'{a(8811)} durable (position row)', f'row ({a(8811)})'),
 8932:('_posCreated (race branch)', f'{a(8932)} decision (whether to delete the record and refuse)', 'nothing'),
 8935:('storage and trade.id (orphan delete)', f'{a(8935)} durable (record delete)', f'row ({a(8935)})'),
 8940:('trade.id in the refusal reason', 'contained (terminates at server/services/rtb-metrics-service.ts:246: out of scope, in-memory counter)', 'counter (server/services/rtb-metrics-service.ts:246) + log (server/services/rtb-metrics-service.ts:266)'),
 8941:('trade.id in the refusal reason', SINKV, ROW),
 8952:('openPosition and trade.id (maker placement receipt)', 'server/storage.ts:3469 durable (closed_trades metadata patch)', 'row (server/storage.ts:3469)'),
 8995:archive('actualEntryPrice / _carriedStop / _carriedTarget'),
 9003:archive('totalSlippage and entryFee'),
 9024:('actualEntryPrice (price-cache seed)', f'server/services/live-pricing-adapter.ts:1357 decision (price cache entry read by pricing and exit paths)', 'log (server/services/live-pricing-adapter.ts:1352) on skip only'),
 9029:('storage (read of open positions)', f'contained (terminates at {a(9039)}: out of scope, passed to the diagnostic only)', 'log (server/services/aj19b-lifecycle-diagnostic.ts:211)'),
 9031:diag('trade.id'),9032:diag('openPosition.id'),9034:diag('quantity'),9036:diag('actualEntryPrice'),
 9046:('storage (trade-log write)', f'{a(9046)} durable (active_trade_logs row)', f'row ({a(9046)})'),
 9047:tlog('trade.id'),9050:tlog('actualEntryPrice / _carriedStop / _carriedTarget'),9053:tlog('actualEntryPrice'),9054:tlog('_carriedStop'),
 9055:tlog('_carriedTarget'),9056:tlog('quantity'),9058:tlog('totalSlippage'),9059:tlog('entryFee'),
 9068:('storage (consume the RTB signal)', 'server/storage.ts:1718 durable (trading_signals status update)', 'row (server/storage.ts:1718) + log (server/storage.ts:1731)'),
 9078:jsonlog('trade.id'),9082:jsonlog('actualEntryPrice'),9083:jsonlog('quantity'),9084:jsonlog('_carriedStop'),9085:jsonlog('_carriedTarget'),
 9092:('trade.id', f'{a(9162)} decision (which catch arm runs)', 'nothing'),
 9094:audit('actualEntryPrice'),9095:audit('_carriedStop'),9096:audit('_carriedTarget'),9103:audit('quantity, actualEntryPrice and _carriedStop'),9104:audit('quantity'),
 9108:('trade.id', 'contained (terminates at server/services/i1-rtb-diagnostics-service.ts:115: out of scope, in-memory sample)', 'log (server/services/i1-rtb-diagnostics-service.ts:120)'),
 9109:('trade.id and actualEntryPrice', 'contained (terminates at server/services/i1-trade-lifecycle-diagnostics.ts:135: out of scope, in-memory counters)', 'nothing'),
 9117:bc('trade.id'),9120:bc('actualEntryPrice'),9121:bc('quantity'),
 9160:('trade.id in the success return', SINKV, ROW),
}

WHY={
 'C8.5':'does not depend on signalType/patternType',
 'C8.6':'does not depend on sourcePool',
 'C8.7':'does not depend on the ATR',
 'C8.9':'does not depend on the MCE context',
}
def engine_r4a(sec,n,name_hint=None):
    fam=sec.split('#')[0]
    # site-specific arms
    if sec in ('C8.1#1','C8.2#2'):
        return dict(ARM=f'none: a console call only formats a log line, and it is unreachable once the site returns at {a(8336 if sec=="C8.1#1" else 8331)}', **logline(n))
    if sec=='C8.3#1':
        if n==8354: return dict(ARM=f'none: only formats the zero-fill log line, not taken for a partial fill (diverted at {a(8353)})', **logline(n))
        return dict(ARM='none: a console call only formats a log line; a partial book changes at most the printed quantity, never control flow', **logline(n))
    if sec=='C8.4#1':
        if n==8283: return dict(ARM=f'S: the read throws on the absent row, the catch at {a(8284)} leaves _entryFloor null and notes floor_unresolved; no refusal', SINK=f'{a(8367)} decision (shadow measurement only, never gates)', R6=f'log ({a(8439)}) + row (server/services/data-archive/signal-eval-archiver.ts:370)')
        if n==8367: return dict(ARM='S: floor null makes wouldRefuse null (server/core/trading/entry-booking.ts:61); shadow only', SINK=f'{a(8424)} decision (shadow fields only)', R6=f'log ({a(8439)})')
        if n==8424: return dict(ARM='S: records rrFloor null and rrFloorUnresolved true', SINK='server/services/data-archive/signal-eval-archiver.ts:370 durable (admitted or entry_fill archive row)', R6='row (server/services/data-archive/signal-eval-archiver.ts:370)')
        if n==8439: return dict(ARM='S: the line prints floor=n/a, would_refuse=n/a and the floor_unresolved note', **logline(8438) if False else dict(SINK=f'contained (terminates at {a(8439)}: dropped)', R6=f'log ({a(8439)})'))
    if sec=='C8.4#2':
        arch=dict(SINK='server/services/data-archive/signal-eval-archiver.ts:370 durable (archive row)', R6='row (server/services/data-archive/signal-eval-archiver.ts:370)')
        if n==8452: return dict(ARM='P: on a geometry refusal, rrFloor null / rrFloorUnresolved true are spread into the refusal archive row', **arch)
        if n==8473: return dict(ARM='P: on a window refusal, the same null-floor fields are spread into the refusal archive row', **arch)
        if n==8488: return dict(ARM='P: on a level refusal, the null-floor fields travel into the archive row written by _refuseLevelAtFill', **arch)
        if n==8491: return dict(ARM='P: on a fill-economics refusal, the null-floor fields travel into the archive row written by _refuseFillEconomics', **arch)
        if n==8996: return dict(ARM='P: on an admit, the null-floor fields are spread into the admitted archive row', **arch)
    if sec=='C8.5#1':
        if n==8590: return dict(ARM='S: prints Type=QUANT and Pattern=N/A for the defaulted values', SINK=f'contained (terminates at {a(8590)}: dropped)', R6=f'log ({a(8590)})')
        if n==8704: return dict(ARM='S: the closed-trade row stores signalType "QUANT" (patternType null) as if measured', SINK=f'{a(8682)} durable (closed-trade row)', R6=f'row ({a(8682)})')
        if n==8832: return dict(ARM='S: the position row stores signalType "QUANT" (patternType null) as if measured', SINK=f'{a(8811)} durable (position row)', R6=f'row ({a(8811)})')
    if sec=='C8.9#1':
        arm={8610:('S: a null MCE makes the context lookup skip, so _b67_2_1_ctx is null', f'{a(8682)} durable (regime/phase fields written NULL)'),
             8611:('S: a null MCE makes the macro context null, so the modifier value is null', f'{a(8682)} durable (macroModifierValue NULL)'),
             8612:('S: a null MCE makes phaseWeights null, so strategyPhaseWeight is null', f'{a(8682)} durable (strategyPhaseWeight NULL)')}[n]
        return dict(ARM=arm[0], SINK=arm[1], R6=f'row ({a(8682)})')
    # data-read sections (C8.5#2,#3, C8.6, C8.7, C8.9#2)
    if n in LOG_R4: return dict(ARM=f'none: only formats a log line; what it prints {WHY[fam]}', **logline(n))
    what,sink,r6=DATA[n]
    return dict(ARM=f'none: this read uses {what}, which {WHY[fam]}', SINK=sink, R6=r6)

OUTF={
 'C8.1#1':'R4 out-of-function: not enumerated beyond the refusal: the outcome verdict charges or releases the RTB row (server/services/promotion-outcome-class.ts, FILL_REJECTED = RESTORE_COSTLY).\nCannot see: whether the depth gate can pass with an empty ask array (the sufficiency check would normally refuse first).',
 'C8.2#2':'R4 out-of-function: verdict FEE_UNPRICED is RESTORE_GLOBAL (server/services/promotion-outcome-class.ts), feeding the engine streak alert (notePromotionGlobal, server/services/active-execution-engine.ts:7477).\nCannot see: with an absent fee row the earlier read at server/services/fill-econ-inputs.ts:31 (called at server/services/active-execution-engine.ts:8239) throws first and refuses as FILL_ECONOMICS, so reaching this site needs the row to vanish between the two reads; not settled by reading.',
 'C8.3#1':'R4 out-of-function: the reduced quantity is stored on both rows and feeds exposure and risk reads elsewhere (server/services/active-execution-engine.ts:8352 comment); not enumerated further.\nCannot see: which readers of the stored quantity treat a partial fill differently.',
 'C8.4#1':'R4 out-of-function: the archive rows carry rrFloor null / rrFloorUnresolved to later analysis; not enumerated.\nCannot see: whether a warmed cache can be missing the row at runtime (other earlier gates read the same table).',
 'C8.4#2':'R4 out-of-function: the archived shadow fields are read offline; not enumerated.\nCannot see: none beyond the offline readers.',
 'C8.5#1':'R4 out-of-function: position.signalType/patternType are stored and read by close and display paths; not enumerated.\nCannot see: which consumers distinguish a defaulted QUANT from a stamped one.',
 'C8.5#2':'R4 out-of-function: the stored signalType "QUANT" / null patternType on the closed-trade row is read by reporting; not enumerated.\nCannot see: trade-row consumers.',
 'C8.5#3':'R4 out-of-function: the stored signalType on the position row is read by monitor and close paths; not enumerated.\nCannot see: position-row consumers.',
 'C8.6#1':'R4 out-of-function: stored sourcePool is read back from the position at server/services/active-execution-engine.ts:5091, :5203 and :6404.\nCannot see: what those reads decide with null.',
 'C8.6#2':'R4 out-of-function: position.sourcePool is read at server/services/active-execution-engine.ts:5091, :5203 and :6404.\nCannot see: what those reads decide with null.',
 'C8.7#1':'R4 out-of-function: position metadata without atr_at_open is read by the exit check / trailing-exit path; the friction-divergence seam at server/services/active-execution-engine.ts:8967 reads signal.metadata.atr ?? 0 (substitutes 0).\nCannot see: the exit-side effect of the missing key.',
 'C8.7#2':'R4 out-of-function: atr_provenance "missing" is read by outcome-corpus tooling; not enumerated.\nCannot see: offline readers of the provenance key.',
 'C8.9#1':'R4 out-of-function: regime fields NULL on the rows are read by the close hooks and reporting; not enumerated.\nCannot see: whether getMarketContextEngine can throw at runtime (it auto-constructs at server/services/market-context-engine.ts:1918).',
 'C8.9#2':'R4 out-of-function: metadata.regimeAtOpen null is read by the outcome-feedback close hook (comment at server/services/active-execution-engine.ts:8900); not enumerated.\nCannot see: the close-hook behaviour for null.',
}
