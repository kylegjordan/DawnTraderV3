import re, sys
src, out = sys.argv[1], sys.argv[2]
text = open(src, encoding='utf-8', newline='').read()

def T(a, b, c): return [a, b, c]

# ---------- R1/R2 by catch line ----------
C = {
 '3049': T("T: catch :3049 records upsert_failed (observe) and rethrows at :3054 -> signal-orchestrator.ts:1793 .catch",
           "contained (terminates at ready_to_buy_service.ts:589: in-memory drop counter, dropped)", "counter + log"),
 '3088': T("P: catch :3088 console.warn, execution continues to the pool-size read (ready_to_buy_service.ts:3088)",
           "contained (terminates at ready_to_buy_service.ts:3088: dropped)", "log"),
 '2561': T("R: cycle abandoned; catch :2561 logs and writes an 'error' trade-log row (active-execution-engine.ts:2562,2568)",
           "active-execution-engine.ts:2568 durable", "row + log"),
 '3328': T("S: catch :3328 -> _outageFallbackPositions (:3266): a non-connection error rethrows; no good list -> log and skip cycle; else last good position list",
           "active-execution-engine.ts:3334 decision (position list the loop walks)", "log"),
 '3730': T("P: catch :3730 console.error (alert lost), yield path continues (active-execution-engine.ts:3730)",
           "contained (terminates at :3731: dropped)", "log"),
 '4166': T("R: catch :4166 warns, counts withoutPrice, records pending-maker refusal and price skip, continues to next position (:4172-:4175)",
           "contained (terminates at :4174: in-memory price-skip streak; alert row only past threshold, :1544)", "log + counter"),
 '4382': T("P: catch :4382 counts ladderErrors and logs; exit evaluation continues",
           "contained (terminates at :4382: dropped)", "log"),
 '4722': T("R: per-position catch :4722 logs 'Error checking position' and moves to the next position (active-execution-engine.ts:4723)",
           "contained (terminates at :4723: dropped)", "log"),
 '6074': T("R: catch :6074 - a non-FeeUnpriced error rethrows at :6075 (-> closePosition's caller); FeeUnpricedError -> log, _countCloseRefusal :6077, return (position left open)",
           "active-execution-engine.ts:6077 durable (refusal alert inside _countCloseRefusal :5587 on first refusal; streak in memory)", "log + counter + row"),
 '6781': T("P: catch :6781 console.warn (outcome feedback skipped), close continues",
           "contained (terminates at :6782: dropped)", "log"),
 '6804': T("P: catch :6804 console.error (trailing state not cleared), close continues",
           "contained (terminates at :6805: dropped)", "log"),
 '6831': T("P: catch :6831 logs DELETE_FAILED, close continues (position row may remain)",
           "contained (terminates at :6833: dropped)", "log"),
 '6871': T("P: catch :6871 console.error, close continues",
           "contained (terminates at :6872: dropped)", "log"),
 '7755': T("P: catch :7755 console.error LOG_WRITE_FAILED, then the GUARDRAIL_BLOCK refusal is still returned (:7756)",
           "contained (terminates at :7756: dropped)", "log"),
 '8454': T("P: catch :8454 console.error, ENTRY_GEOMETRY refusal still returned at :8458",
           "contained (terminates at :8456: dropped)", "log"),
 '8475': T("P: catch :8475 console.error, ENTRY_WINDOW refusal still returned at :8478",
           "contained (terminates at :8476: dropped)", "log"),
 '8559': T("P: catch :8559 console.warn, DUP_POSITION refusal still counted and returned (:8562-:8563)",
           "contained (terminates at :8560: dropped)", "log"),
 '8670': T("S: catch :8670 logs and leaves the ratio stamp {} (:8658), open proceeds with NULL ratio columns",
           "active-execution-engine.ts:8682 durable (trade row written without the stamp)", "log + row"),
 '8803': T("P: catch :8803 console.warn, volume24h stays 0 (:8780), open proceeds",
           "active-execution-engine.ts:8827 durable (position row carries volume24h '0')", "log + row"),
 '8936': T("P: catch :8936 console.error (orphan trade row remains), DUP_POSITION refusal still returned at :8941",
           "contained (terminates at :8937: dropped)", "log"),
 '9005': T("P: catch :9005 console.warn, open proceeds (admit archive skipped)",
           "contained (terminates at :9006: dropped)", "log"),
 '9041': T("P: catch :9041 console.error, open proceeds",
           "contained (terminates at :9042: dropped)", "log"),
 '9072': T("P: catch :9072 console.warn, open proceeds (queue row not consumed here)",
           "contained (terminates at :9073: dropped)", "log"),
 '9135': T("S: catch :9135 - MoneyHeldUnavailable -> portfolioValue null and a warn (:9137); any other error rethrows at :9136",
           "active-execution-engine.ts:585 durable (audit row portfolio_value NULL, via _openedAudit)", "log + row"),
 '402':  T("", "", ""),
 '623':  T("", "", ""),
 '693':  T("S: catch :693 logs, contextFailed=true so isPassiveLearningMode=false (fx5-scanner.ts:700); earlyContext null also makes isEngineActive false (:1145)",
           "fx5-scanner.ts:706 decision (passive flag picks the filter rows)", "log"),
 '88':   T("R: catch :88 returns {ok:false, reason:'read_error:...'} (rtb-retirement-ask.ts:90)",
           "rtb-price-retirement.ts:56 decision (ask refusal -> unpriced)", "counter + log"),
 '1806': T("R: scanMode catch :1806 logs 'Scan error' and returns null; the rest of this scan is skipped",
           "contained (terminates at fx5-scanner.ts:1808: callers discard the null)", "log"),
 '917':  T("P: catch :917 swallows; the symbol has no ohlcDataMap entry, so ticker fallback values are used downstream",
           "fx5-scanner.ts:1342 decision (LQ/VN/DI from fallback reach the family filter)", "nothing"),
 '956':  T("P: catch :956 swallows; the pattern-only pair has no ohlcDataMap entry (defaults used)",
           "fx5-scanner.ts:1253 decision (fallback LQ/VN/DI reach the pattern filter)", "nothing"),
 '2406': T("R: catch :2406 - MoneyHeldUnavailable -> scanOutcome 'money_held_unavailable', log, return (:2408-:2410); any other error rethrows at :2407",
           "signal-orchestrator.ts:2781 durable (scan_end evidence, only inside a measurement window)", "log"),
 '2525': T("R: catch :2525 logs and moves to the next symbol; the rest of this symbol's signals are not forwarded",
           "contained (terminates at signal-orchestrator.ts:2526: dropped)", "log"),
 '2746': T("R: catch :2746 records pattern_error evidence, patternEvalErrors++, logs; next pattern symbol (:2754-:2755)",
           "contained (terminates at signal-orchestrator.ts:2761: count printed in the pool-complete log)", "counter + log"),
 '2777': T("R: catch :2777 sets scanOutcome 'error' and logs; the rest of this scan is skipped (signal-orchestrator.ts:2778-:2779)",
           "signal-orchestrator.ts:2781 durable (scan_end evidence, only inside a measurement window)", "log"),
 '9161': T("R: catch :9161 - before recordOpen: log, recordOpenFailed TRADE_INSERT_ERROR, return opened:false (:9168-:9173); after recordOpen: return opened:true with postOpenError (:9164-:9165)",
           "active-execution-engine.ts:7428 durable (finalizePromotion on the returned outcome)", "log + counter + row"),
 '9509': T("", "", ""),
 '8326': T("R: catch :8326 - non-FeeUnpriced rethrows at :8327 (-> processSignal :9509); FeeUnpricedError -> log, recordOpenFailed, return FEE_UNPRICED (:8329-:8331)",
           "active-execution-engine.ts:7428 durable (finalizePromotion on the returned outcome)", "log + counter + row"),
}

# ---------- no-catch: throw leaves function ----------
def Tfor(sec):
    if sec.startswith('X4.1#'):
        return T("T: throw leaves function -> R3 (signal-orchestrator.ts:1793 .catch)",
                 "contained (terminates at ready_to_buy_service.ts:589: in-memory drop counter; a row already upserted at :3048 stays)", "counter + log")
    if sec.startswith(('X4.3#1','X4.7','X4.8')):
        return T("T: throw leaves function -> R3 (catch active-execution-engine.ts:2561)",
                 "active-execution-engine.ts:2568 durable", "row + log")
    if sec.startswith('X4.11'):
        return T("T: throw leaves function -> R3 (through withPositionClose to closePosition's caller: :4722, :5752 or :2441)",
                 "contained (terminates at :4723 / :5757 / :2443: dropped)", "log")
    if sec.startswith('X4.6'):
        return T("T: throw leaves function -> R3 (processSignal catch active-execution-engine.ts:9509)",
                 "active-execution-engine.ts:7428 durable (finalizePromotion on the returned OTHER outcome)", "log + counter + row")
    raise SystemExit('no T for '+sec)

# ---------- R3 ----------
def r3(sec, path, ln, line):
    if '[test]' in line: return ["test caller"]
    if 'reference, not a call' in line:
        if path.endswith('active-execution-engine.ts') and ln == 5808:
            return ["reference, not a call (prototype reference; the value is used at :5809)"]
        return ["reference, not a call (import line)"]
    if ln == 1793: return ["R: .catch records 'rtb_error' evidence and recordQueueFailure (counter and console.error, ready_to_buy_service.ts:589,:596)"]
    if ln == 400: return ["R: catch :402 returns {ok:false, reason:'ask_read_threw'} (signal-orchestrator.ts:402)"]
    if ln == 523: return ["T: no try here; rejects out of the refresh pass to the .catch at rtb-refresh-service.ts:241 (console.error)"]
    if ln == 2557: return ["R: catch :2561 logs and writes an 'error' trade-log row (active-execution-engine.ts:2562,:2568)"]
    if ln == 4115: return ["T: would propagate to runPhase10SimulationCycle's handlers (vts-runner.ts:6488 / :6513); armed is a literal true here, so the :81 throw cannot fire"]
    if ln == 4921: return ["R: caught at vts-runner.ts:5622 and logged [reorg-B4][SHADOW_RESOLVE_FAULT] (vts-runner.ts:5626)"]
    if ln == 5058: return ["R: throws out of checkExitConditions to the per-position catch (active-execution-engine.ts:4722)"]
    if ln == 5809: return ["T: passes through withPositionClose to closePosition's callers: :4583/:4706 -> catch :4722; :5714 -> catch :5752; :2419 (forceClosePosition) -> catch :2441"]
    if ln == 9506: return ["R: catch :9509 logs, counts recordOpenFailed 'OTHER' if attempted, returns stage OTHER (active-execution-engine.ts:9510-:9515)"]
    if ln == 581: return ["R: scanMode already catches (:1806); a rejection here is logged by the .catch and dropped (fx5-scanner.ts:582)"]
    if ln == 586: return ["R: scanMode already catches (:1806); a rejection here is logged by the .catch and dropped (fx5-scanner.ts:587)"]
    if ln == 621: return ["R: catch :623 console.error and start continues (fx5-scanner.ts:624)"]
    if ln == 490: return ["R: .catch logs 'First evaluation failed' (signal-orchestrator.ts:491)"]
    if ln == 495: return ["T: no try in the interval callback; the rejection leaves it unhandled here (signal-orchestrator.ts:495)"]
    raise SystemExit(f'r3 {sec} {ln}')

def none(why): return [why, "none (no value from this input reaches it)", "nothing"]

# ---------- R4a ----------
def r4a(sec, path, ln, line, k):
    if sec.startswith('X4.1#'):
        return ["P: insertData carries volume24h null/omitted into the upsert", "ready_to_buy_service.ts:3048 durable", "row"]
    if sec.startswith('X4.2#'):
        if ln == 59: return ["R: returns {ok:false,'xstock_no_tick'}", "rtb-price-retirement.ts:56 decision (also signal-orchestrator.ts:1378 at birth)", "counter + log"]
        return none("none: not reached - :59 returns when there is no tick")
    if sec.startswith('X4.3#1'):
        if ln == 3567: return ["S: ceilingMs is the floor (mark-staleness.ts:182), so _allowMs = min(cold max, floor)", "active-execution-engine.ts:3568 decision", "nothing"]
        if ln == 3587: return ["S: skip detail carries the floored ceiling/allowance", "contained (terminates at :1450 streak; reaches an alert body only past the threshold, :1544/:1568)", "counter"]
        if ln == 3597: return ["S: age compared with the floored ceiling; older -> skip at :3612", "active-execution-engine.ts:3597 decision", "log"]
        if ln == 3598: return ["none: only formats the warning line (floored ceiling)", "contained (terminates at :3598: log line)", "log"]
        if ln == 3605: return ["S: floorBoundNearStop is false when sigma is null, so reason is equity_tick_stale_no_sigma", "contained (terminates at :1450 streak; alert only past threshold, :1544)", "counter"]
        if ln == 3611: return ["S: detail carries the floored ceiling", "contained (terminates at :1450 streak; alert only past threshold, :1544)", "counter"]
    if sec.startswith('X4.3#2'):
        return ["S: sigma null -> ceilingMs = floor, basis 'no_sigma' (mark-staleness.ts:182)", "rtb-retirement-ask.ts:76 decision", "nothing"]
    if sec.startswith('X4.6'):
        return ["none: not reached - the liveness refusal returns at :8086", "none (terminates at the :8086 return)", "nothing"]
    if sec.startswith('X4.7'):
        return ["none: not reached - catch at :3530 continues at :3535 before the ceiling is computed", "none (:3535 continue)", "nothing"]
    if sec.startswith('X4.8#1'):
        if ln == 4728: return ["S: withoutPrice includes this position's increment in the EVAL_EXIT line", "contained (terminates at :4728: log line)", "log"]
        if ln in (4117, 4172): return none("none: crypto branch, unreachable for an xStock position (split at :4007)")
        return none("none: not reached for this position (:3637 continue); the counter is only shared across the loop")
    if sec.startswith('X4.9'):
        if ln in (85, 86, 87):
            return ["R: bid null -> {price:null, basis:'none', reason: bidRefusal or 'no_bid_side'} (assumes armed xStock)",
                    "active-execution-engine.ts:5171 decision (triggerPrice into evaluateTECExit; vts-runner.ts:4136 on VTS)", "counter + log"]
        return none("none: class 'other' branch, a sibling of the xStock case")
    if sec.startswith('X4.11#1'):
        return none("none: not reached - :5896 returns when the state is not 'open'")
    if sec.startswith('X4.11#2'):
        return none("none: not reached - :6006 returns silently")
    if sec.startswith('X4.11#3'):
        if ln == 6014: return ["S: the refusal episode (count+1) is stored", "contained (terminates at :6014: in-memory map, later read only for the :1823 hold-ended line)", "nothing"]
        if ln == 6015: return ["S: count/cap test decides whether to warn", "contained (terminates at :6016: log line)", "log"]
        return ["none: only formats the warning", "contained (terminates at :6016: log line)", "log"]
    if sec.startswith('X4.11#4'):
        if ln == 6193: return none("none: needs a walked book; with no snapshot the close is refused at :6102, or a flatten takes synthetic_reference at :6150s")
        if ln == 6202: return ["P: warmth=no_book printed (flatten/outage paths only; others return at :6102)", "contained (terminates at :6202: log line)", "log"]
        return ["P: exitFillBookWarmth 'no_book' goes on the close object (flatten/outage paths only)", "active-execution-engine.ts:6638 durable (:6627 for xStock paper)", "row"]
    if sec.startswith('X4.11#5'):
        return none("none: not reached - :6214 returns when the position row is absent")
    if sec.startswith('X4.11#6'):
        return none("none: not reached - :6628 returns when committed is false")
    if sec.startswith('N1#'):
        if ln in (749, 750):
            return ["S: a second read of the same vts_quant row yields none, so dbVtsImfThresholds is null (fx5-scanner.ts:756)",
                    "contained (terminates at fx5-scanner.ts:756: dbVtsImfThresholds has no later reader in this file)", "log"]
        if ln == 754: return ["none: only formats the [B54][CRITICAL] line for the missing row", "contained (terminates at :754: log line)", "log"]
        if ln == 826: return ["S: `filters` was not overwritten, so the passive batch runs with the active_quant values",
                              "fx5-scanner.ts:826 decision (global filtering inside collectAdaptiveBatch)", "nothing"]
        return none("none: this read does not use vtsQuantRow (mode flag, another query, or a log/count of other data)")
    if sec.startswith('N2#'):
        if ln == 783: return ["P: stores null into familyDbRows", "contained (terminates at fx5-scanner.ts:783: familyDbRows has no later reader)", "nothing"]
        if ln == 784: return ["R: logs, sets that family's thresholds to null, continue (:785-:787)",
                              "fx5-scanner.ts:1315 decision (family pool set empty)", "log"]
        if ln in (790, 791, 792, 793): return none("none: not reached for the missing family (continue at :787)")
        return none("none: separate query, not derived from familyRow")
    if sec.startswith('N3#'):
        if ln == 893: return none("none: not reached for this survivor (:892 continue)")
        if ln in (1289, 1290):
            return ["P: if the pair is also a pattern-global survivor it is still tallied here (classified via patternOnlyClassified, volumeUSD 0 at :1189)",
                    "contained (terminates at :1557: in-memory scan diagnostics)", "counter"]
        if 1322 <= ln <= 1366:
            return none("none: the survivor is dropped from classifiedSurvivors at :973, so this loop never sees it")
        if ln in (1634, 1635, 1636, 1638):
            return ["P: a pair present via the pattern pool passes with volume24h still absent (inQuant false, inPattern true)",
                    "fx5-scanner.ts:1687 decision (VTS scan batch)", "nothing"]
        if ln == 1655:
            return ["P: tagged sourcePool 'pattern' with volume24h still absent", "fx5-scanner.ts:1687 decision (VTS scan batch)", "nothing"]
        return none("none: quant or fallback branch, which this pair cannot take (dropped from the quant path at :973)")
    if sec.startswith('N5#'):
        if ln == 1024: return none("none: branch not taken without both ask and bid")
        if ln == 1027: return ["S: uses s.spread if present, else falls to the next branch", "fx5-scanner.ts:1038 decision (cost cache)", "nothing"]
        if ln == 1033: return ["S: uses bidAskSpread/100 if present, else spread stays 0.001", "fx5-scanner.ts:1038 decision (cost cache)", "nothing"]
        if ln == 1038: return ["S: with no spread source the default 0.001 is written to the cost cache", "fx5-scanner.ts:1038 decision (read at signal-orchestrator.ts:1209)", "nothing"]
    if sec.startswith('N6#1'):
        if ln == 1098: return none("none: DBS fallback warning, does not read VolNoise")
        if ln == 1104: return ["none: only prints the clamped 0.6", "contained (terminates at :1104: log line)", "log"]
        if ln == 1109: return ["none: only formats the exclusion log (passesMetricFilter was computed at :1061 on the unclamped value)", "contained (terminates at :1109: log line)", "log"]
        return ["S: survivor carries VolNoise 0.6", "fx5-scanner.ts:1343 decision (family VN_MAX test)", "log"]
    if sec.startswith('N6#2'):
        if ln == 1198: return ["S: out-of-range VN replaced by 0.6", "fx5-scanner.ts:1253 decision (pattern VN_MAX test)", "nothing"]
        if ln == 1226: return ["none: only prints the 0.6", "contained (terminates at :1226: log line)", "log"]
        return ["S: pattern-only pair carries VolNoise 0.6", "fx5-scanner.ts:1253 decision (pattern VN_MAX test)", "nothing"]
    if sec.startswith('N9#'):
        site = {'N9#1': 2318, 'N9#2': 2330, 'N9#3': 2387}[sec]
        if ln == 2781:
            return ["P: finally passes the refusal outcome to endEntryGateScan", "entry-gate-evidence.ts:244 durable (only when a scan scope exists, :231-:233)", "row"]
        return none(f"none: not reached - :{site} returns first")
    raise SystemExit(f'r4a {sec} {ln}')

# ---------- R5 ----------
def dv(at, what, takes): return [f"diverted at :{at} ({what}) -> takes {takes}", "nothing"]
def un(at): return [f"unreachable from the site: :{at}", "nothing"]
def after(at, what): return dv(at, what, f":{at}")
def r5(sec, path, ln):
    if sec.startswith('X4.1#'):
        if ln == 3054: return dv(3048, "upsert with null/omitted volume24h; this throw only follows a rejected upsert", ":3115")
        if ln == 3115: return ["P: returns the signal upserted without volume24h", "row"]
        return un('ready_to_buy_service.ts:3115')
    if sec.startswith('X4.2#'):
        if ln == 59: return ["R: no tick -> ok:false 'xstock_no_tick'", "counter + log"]
        if ln == 62: return ["R: tick without a two-sided ask -> 'xstock_not_two_sided' (the other form of absent ask)", "counter + log"]
        if ln == 63: return dv(62, "an absent ask price is refused there first", ":62")
        if ln == 87: return un('rtb-retirement-ask.ts:84')
        if ln == 92: return un('rtb-retirement-ask.ts:84')
        return dv(59, "returns xstock_no_tick", ":59")
    if sec.startswith('X4.3#1'):
        if ln == 3575: return ["S: cold mark within min(cold max, floor) -> pending-maker observe, continue", "counter"]
        if ln == 3588: return ["R: cold mark older than the floored allowance -> skip", "log + counter"]
        if ln == 3612: return ["R: age above the floored ceiling -> skip", "log + counter"]
        if ln in (4120, 4175): return un('active-execution-engine.ts:4007')
        if ln == 4782: return ["P: function ends after the loop", "log"]
        return dv(3597, "a tick older than the floored ceiling leaves at :3612; a fresh one passes and sigma no longer matters", "this exit only by its own condition")
    if sec.startswith('X4.3#2'):
        if ln == 76: return ["S->R: ceiling floored, so any age above the floor returns 'xstock_stale'", "counter + log"]
        if ln in (87, 92): return un('rtb-retirement-ask.ts:84')
        if ln == 90: return dv(88, "reached only through a throw; a null sigma throws nothing", ":76 or :80-:84")
        return dv(76, "age above the floored ceiling returns there; a fresher tick goes on and sigma no longer matters", ":76, else this exit by its own condition")
    if sec.startswith('X4.6'):
        if ln == 8086: return ["R: returns opened:false LIVENESS_GATE with feed readings", "log + counter + row"]
        return dv(8081, "not live returns at :8086", ":8086")
    if sec.startswith('X4.7'):
        if ln == 3535: return ["R: knob missing -> log, withoutPrice++, price skip 'equity_age_knob_missing', continue", "log + counter"]
        if ln == 4782: return ["P: function ends after the loop", "log"]
        return after(3535, 'knob read failed: the catch continues to the next position')
    if sec.startswith('X4.8#1'):
        if ln == 3637: return ["R: knobs_missing -> log, withoutPrice++, price skip 'book_state_knob_missing', continue", "log + counter"]
        if ln == 4782: return ["P: function ends after the loop", "log"]
        return after(3637, 'knobs_missing: continues to the next position')
    if sec.startswith('X4.8#2'):
        if ln == 3784: return ["R: hollow book yield refused -> pending-maker observe, price skip, continue", "log + counter + row"]
        if ln == 4782: return ["P: function ends after the loop", "log"]
        return after(3784, 'yield refused: continues to the next position')
    if sec.startswith('X4.9'):
        if ln == 81: return dv(79, "tests the off-reason of an unarmed trigger, not the bid", ":83 (unarmed) or :85 (armed)")
        if ln == 83: return ["S: unarmed -> mark returned as the trigger price; the bid is not consulted", "nothing"]
        if ln == 85: return ["R: armed with no usable bid -> price null, basis none", "counter + log"]
        return un('exit-trigger.ts:85')
    if sec.startswith('X4.11#1'):
        if ln == 5896: return ["R: returns silently when the xStock paper position is not 'open'", "nothing"]
        return after(5896, 'returns when the state is not open')
    if sec.startswith('X4.11#2'):
        if ln == 6006: return ["R: no replay policy -> silent return, position stays open", "nothing"]
        return after(6006, 'returns with no replay policy')
    if sec.startswith('X4.11#3'):
        if ln == 6018: return ["R: replay quote refused -> episode counted, position stays open", "counter + log"]
        return after(6018, 'returns on a refused replay quote')
    if sec.startswith('X4.11#4'):
        if ln == 6092: return dv(6086, "tests a replay fill proof, which is absent on this path", ":6102 (or goes on for a flatten)")
        if ln == 6102: return ["R: no book -> closeOrder not filled (non-flatten), refusal counted, position open", "log + counter + row"]
        if ln == 6195: return dv(6102, "no-book non-flatten returns there; a flatten books synthetic_reference and never reaches the refusal", ":6102")
        if ln == 6964: return ["S: flatten/outage close completes with warmth 'no_book'", "row + log"]
        return dv(6102, "non-flatten returns there; a flatten goes on and this exit depends on the trade/position rows, not the book", ":6102, else its own condition")
    if sec.startswith('X4.11#5'):
        if ln == 6214: return ["R: xStock paper position row gone -> silent return", "nothing"]
        return after(6214, 'returns when the position row is gone')
    if sec.startswith('X4.11#6'):
        if ln == 6628: return ["R: closePaperXstockTrade not committed -> return (finally runs, evictions skipped at :6703/:6709)", "nothing"]
        if ln == 6644: return un('active-execution-engine.ts:6625')
        return after(6628, 'returns when the close did not commit')
    if sec.startswith('N1#'):
        if ln == 787: return dv(784, "tests the family row, not vtsQuantRow", "this exit only if that row is also missing")
        if ln == 892: return dv(892, "tests the survivor's volume24h/dailyRange, not the row", "this exit only by that condition")
        if ln == 967: return dv(965, "`filters` still holds the active_quant lqMin/vnMax", "no exit unless those are null")
        if ln == 1292: return dv(1292, "tests whether IMF metrics exist for the pair", "this exit only by that condition")
        if ln == 1317: return dv(1313, "tests the family thresholds, not the row", "this exit only if a family row is missing")
        if ln in (1329, 1331): return dv(1328, "DBS routing test, not the row", "this exit by its own condition")
        if ln in (1342, 1343, 1344): return dv(ln, "family LQ/VN/DI test, not the row; the row only changes which pairs arrive", "this exit by its own condition")
        if ln == 1805: return ["S: returns a scan result computed with active_quant values in place of vts_quant", "log"]
        if ln == 1808: return dv(1806, "catch is entered only on a throw; a missing row throws nothing", ":1805")
        return un('fx5-scanner.ts:1805')
    if sec.startswith('N2#'):
        if ln == 787: return ["R: that family is given null thresholds and skipped in this loop", "log"]
        if ln == 892: return dv(892, "tests the survivor's volume24h/dailyRange", "this exit only by that condition")
        if ln == 967: return dv(965, "tests active_quant lqMin/vnMax, not the family row", "no exit unless null")
        if ln == 1292: return dv(1292, "tests pattern IMF metrics, not the family row", "this exit only by that condition")
        if ln == 1317: return ["R: missing family -> familyPoolSurvivors empty, continue", "log"]
        if ln in (1329, 1331, 1342, 1343, 1344): return dv(1317, "the missing family continues before the survivor loop; other families are unaffected", ":1317")
        if ln == 1805: return ["S: returns normally with that family's pool empty", "log"]
        if ln == 1808: return dv(1806, "entered only on a throw; a missing row throws nothing", ":1805")
        return un('fx5-scanner.ts:1805')
    if sec.startswith('N3#'):
        if ln == 892: return ["R: survivor gets no OHLC pre-fetch; dropped from the quant path at :973", "log"]
        if ln == 967: return dv(965, "tests active_quant lqMin/vnMax", "no exit unless null")
        if ln == 1292: return dv(1292, "a pattern pair with no volume still has metrics via patternOnlyClassified", "no skip for it")
        if ln == 1317: return dv(1313, "tests family thresholds", "this exit only if a family row is missing")
        if ln in (1329, 1331, 1342, 1343, 1344): return dv(973, "the survivor is filtered out before the family loop", ":892 earlier and the :973 filter")
        if ln == 1805: return ["P: scan returns normally without that quant survivor", "log"]
        if ln == 1808: return dv(1806, "entered only on a throw", ":1805")
        return un('fx5-scanner.ts:1805')
    if sec.startswith('N5#'):
        if ln == 1112: return ["P: returns the survivor object; spread is not part of it", "nothing"]
        return un('fx5-scanner.ts:1112')
    if sec.startswith('N6#1'):
        if ln == 1112: return ["S: returns the survivor with VolNoise 0.6", "log"]
        return un('fx5-scanner.ts:1112')
    if sec.startswith('N6#2'):
        if ln == 1228: return ["S: returns the pair with VolNoise 0.6", "nothing"]
        return un('fx5-scanner.ts:1228')
    if sec.startswith('N9#'):
        site = {'N9#1': 2318, 'N9#2': 2330, 'N9#3': 2387}[sec]
        if ln == site: return ["R: scan returns early with the refusal outcome", "log"]
        return after(site, 'returns early with the refusal outcome')
    raise SystemExit(f'r5 {sec} {ln}')

OUTFN = {
 'X4.1#1': "not enumerated (readers of the stored rtb_signals volume24h column)",
 'X4.2#1': "rtb-price-retirement.ts:56; ready_to_buy_service.ts:1193 tallies the outcome; signal-orchestrator.ts:1378 passes it to the entry window",
 'X4.3#1': "the price-skip streak written via _recordPriceSkip is read at active-execution-engine.ts:1450-1568",
 'X4.3#2': "rtb-price-retirement.ts:56; ready_to_buy_service.ts:1193; signal-orchestrator.ts:1378",
 'X4.6#1': "the returned outcome is read at active-execution-engine.ts:7422 (verdict) and :585 (audit row)",
 'X4.7#1': "the price-skip streak (active-execution-engine.ts:1450-1568)",
 'X4.8#1': "the price-skip streak (active-execution-engine.ts:1450-1568)",
 'X4.8#2': "paperMakerRefusals and storage.recordPaperMakerRefusal (active-execution-engine.ts:2626); exit-refusal tally (:1385)",
 'X4.9#1': "_noTriggerStreak and its alert (active-execution-engine.ts:5367-5385); vts-runner.ts:4180",
 'X4.11#1': "not enumerated",
 'X4.11#2': "not enumerated",
 'X4.11#3': "xstockReplayRefusals is read by endXstockExitReplayHold (active-execution-engine.ts:1819-1823)",
 'X4.11#4': "not enumerated (readers of closed_trades exit_fill_book_warmth)",
 'X4.11#5': "not enumerated",
 'X4.11#6': "_closeRefusalStreak / _riMissAcc are not evicted on this return (:6703,:6709); other readers not enumerated",
 'N1#1': "the VTS scan batch (updateCurrentBatch, fx5-scanner.ts:1852)",
 'N2#1': "activeFilterPool family pools read at signal-orchestrator.ts:2352-2358",
 'N3#1': "addPatternPoolSurvivors writes volume24h ?? 0 for a pattern-pool pair (fx5-scanner.ts:1415)",
 'N5#1': "cost cache read at signal-orchestrator.ts:1209,:2237, fill-econ-inputs.ts:42, cost-environment-writer.ts:118, telemetry-aggregator.ts:1025",
 'N6#1': "not enumerated",
 'N6#2': "not enumerated",
 'N9#1': "scan_end evidence drained by entry-gate-evidence.ts:93",
 'N9#2': "scan_end evidence drained by entry-gate-evidence.ts:93",
 'N9#3': "scan_end evidence drained by entry-gate-evidence.ts:93",
}
CANT = {
 'X4.1#1': "assumed volume24h null (xStock arm, :3011) or undefined; whether the column or any later reader tolerates it was not traced.",
 'X4.2#1': "assumed the absent ask is a missing tick; the tick-without-ask form exits at :62. Test callers not opened.",
 'X4.3#1': "assumed getCachedSigma returned null (cache miss or too old). Live knob values not read.",
 'X4.3#2': "same assumption as X4.3#1 (sigma null); live knob values not read.",
 'X4.6#1': "assumed absent liveness data or config (_live.live false, fail-closed at price-liveness.ts:217-250); a disabled gate returns live true and is not this case. Counters read in memory only.",
 'X4.7#1': "assumed readXstockMarkStalenessConfig threw on a missing knob row.",
 'X4.8#1': "site :3635 assumed to be the knobs_missing case; alert thresholds are live settings not read.",
 'X4.8#2': "assumed a hollow book whose yield is refused; _noteExitRefusal durability not traced past :1385.",
 'X4.9#1': "assumed an armed xStock trigger with a null judged bid (mark also null on VTS); which live path arms it was not traced.",
 'X4.11#1': "assumed the absent guard state is position.state not 'open' on a paper xStock position; a missing asset-class stamp would instead return at :5905.",
 'X4.11#2': "assumed the absent input is the replay policy while a replay quote option is present.",
 'X4.11#3': "assumed the absent input is a gradeable replay quote (grade.ok false).",
 'X4.11#4': "assumed the absent input is the depth snapshot (assessWarmth -> no_book); closeOrder behaviour with no bids taken from the comments and the :6094 branch, not from the placer's code.",
 'X4.11#5': "assumed the durable position row is gone.",
 'X4.11#6': "assumed closePaperXstockTrade found the trade or position record missing (storage.ts:3603-3628).",
 'N1#1': "assumed the vts_quant row is missing (getScreenerFilters returns null, storage.ts:1220) while the engine is passive.",
 'N2#1': "assumed one family row missing; the strong_trend row behaves the same way.",
 'N3#1': "assumed volume24h or dailyRange null/undefined on one survivor; whether collectAdaptiveBatch can admit such a pair to patternSurvivors was not checked, so the pattern-path answers are conditional.",
 'N5#1': "assumed neither ask/bid nor spread fields present. R3 caller (anonymous): the .map callback over survivors in scanMode (fx5-scanner.ts:978), inside try :655 / catch :1806.",
 'N6#1': "assumed VN out of range means >2, <0 or non-finite. R3 caller (anonymous): the .map callback in scanMode (fx5-scanner.ts:978), inside try :655 / catch :1806.",
 'N6#2': "same range assumption. R3 caller (anonymous): patternOnlySurvivors.map in scanMode (fx5-scanner.ts:1187), inside try :655 / catch :1806.",
 'N9#1': "assumed the system context is missing. Whether a measurement window is configured decides if the evidence row exists.",
 'N9#2': "assumed the screener filter row is missing. Same window caveat.",
 'N9#3': "assumed lastStartedBy is empty. Same window caveat.",
}

lines = text.split('\n')
# split into preamble + sections
idx = [i for i,l in enumerate(lines) if l.startswith('## ')]
chunks = [lines[:idx[0]]] + [lines[a:b] for a,b in zip(idx, idx[1:]+[len(lines)])]
open(out,'w',encoding='utf-8',newline='').close()
for n, ch in enumerate(chunks):
    sec = None
    if ch and ch[0].startswith('## '):
        sec = ch[0].split()[1]
    block = None
    res = []
    for l in ch:
        m = re.match(r'\*\*(R\d[ab]?) ', l)
        if m: block = m.group(1)
        if '___' in l and sec:
            r = l.rstrip('\r')
            cr = l[len(r):]
            pm = re.match(r'\s*- (\S+?):(\d+) ', r)
            path, ln = pm.group(1), int(pm.group(2))
            if block in ('R1','R2'):
                cm = re.search(r'→ try \S+, catch \S+?:(\d+) ·', r)
                if cm:
                    vals = C[cm.group(1)]
                    if cm.group(1)=='9161' and ln == 9136:
                        vals = T("R: rethrow reaches catch :9161 after recordOpen: log, return opened:true with postOpenError (:9164-:9165)", "active-execution-engine.ts:585 durable (audit row)", "log + row")
                    if cm.group(1)=='9161' and ln == 9046:
                        vals = T("R: catch :9161 with _openedTradeId not yet set (:9092): log, recordOpenFailed TRADE_INSERT_ERROR, return opened:false although the trade and position rows were written", "active-execution-engine.ts:7428 durable (finalizePromotion on the returned outcome)", "log + counter + row")
                    # site-specific refinements
                    if cm.group(1)=='1806' and ln in (1697,1719):
                        vals = T("R: catch :1806 logs and returns null; the VTS batch was already updated at :1687", vals[1], vals[2])
                    if cm.group(1)=='1806' and ln == 860:
                        vals = T("S: the inline .catch on this line logs and returns [] (activeTrades empty), scan continues",
                                 "contained (terminates at fx5-scanner.ts:1805: activePoolCount sits in a result its callers discard)", "log")
                else:
                    assert ('none to function boundary' in r) or ('no catch' in r), r
                    vals = Tfor(sec)
                assert all(vals), (sec, ln)
            elif block == 'R3':
                vals = r3(sec, path, ln, r)
            elif block == 'R4a':
                vals = r4a(sec, path, ln, r, 0)
            elif block == 'R5':
                vals = r5(sec, path, ln)
            else:
                raise SystemExit('block '+str(block))
            parts = r.split('___')
            assert len(parts)-1 == len(vals), (sec, block, ln, len(parts)-1, len(vals))
            r = parts[0] + ''.join(v + p for v,p in zip(vals, parts[1:]))
            l = r + cr
        res.append(l)
    if sec:
        tail = []
        while res and res[-1].strip()=='':
            tail.append(res.pop())
        res += [f"R4 out-of-function: {OUTFN[sec]}", f"Cannot see: {CANT[sec]}"] + tail[::-1]
    with open(out,'a',encoding='utf-8',newline='') as f:
        f.write('\n'.join(res) + ('\n' if n < len(chunks)-1 else ''))
print('sections', len(chunks)-1)
