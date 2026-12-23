import re
import sys

src, out = sys.argv[1], sys.argv[2]

SUB = {
    '{E}': 'server/services/active-execution-engine.ts',
    '{R}': 'server/core/rtb/ready_to_buy_service.ts',
    '{W}': 'server/core/rtb/tcl_watchdog.ts',
    '{X}': 'server/core/calculations/expectancy.ts',
    '{M}': 'server/services/rtb-metrics-service.ts',
    '{TS}': 'server/services/trade-safety.ts',
    '{DG}': 'server/services/execution/depth-gate-config.ts',
    '{AM}': 'server/core/governance/amr-gates.ts',
}


def x(s):
    for k, v in SUB.items():
        s = s.replace(k, v)
    return s


def L(l, s, r):
    return [l, s, r]


CNT = '{M}:245'
AUDIT = 'row ({E}:586, written from {E}:7437 on the promotion path)'


def refusal_r6(log, rec):
    return f'log ({{E}}:{log}) + counter ({{E}}:{rec}, {CNT}) + {AUDIT}'


# ---------------- checkRtbPromotion awaits (R1/R2) ----------------
SLOT = L('R: catch {E}:7088 sets slotReadFail; {E}:7092 logs, {E}:7095 counts guardrail_read, the pass returns before the queue is read ({E}:7099)',
         '{E}:7019 durable (addAlert, only once the streak reaches the threshold at {E}:7009); below it contained (terminates at {E}:7099: dropped)',
         'log ({E}:7092, {E}:7039 first occurrence) + counter ({E}:7095) + row ({E}:7019 alert, at threshold)')
GATE = L('R: catch {E}:7198 sets globalCause=guardrail_read; {E}:7202-7203 counts it, {E}:7205 warns, the pass returns before any claim',
         '{E}:7019 durable (addAlert, only at the streak threshold {E}:7009); below it contained (terminates at {E}:7206: dropped)',
         'log ({E}:7205, {E}:7039, {E}:7206) + counter ({E}:7036) + row ({E}:7019 alert, at threshold)')
OUTER = 'R: outer catch {E}:7488 logs and ends the pass; finally {E}:7490 releases the latch for this run'


def outer(extra=''):
    return L(OUTER + extra, 'contained (terminates at {E}:7489: dropped)', 'log ({E}:7489)')


PARK = L('R: _park catches a parkUnclaimed throw itself ({E}:7299-7302: logs, counts preClaimNotDisposed, returns not_disposed); anything escaping _park goes to the outer catch {E}:7488',
         'contained (terminates at {E}:7301: dropped; the row stays queued)',
         'log ({E}:7300) + counter ({E}:7301)')
CHK = {
    7084: SLOT,
    7085: SLOT,
    7111: outer(),
    7181: GATE,
    7195: GATE,
    7256: L('P: catch {E}:7269 warns ({E}:7270) and the loop goes on for this signal; the AMR skip at {E}:7265-7267 is not applied',
            '{E}:7399 decision (the signal goes on to the pre-claim gate and claim)',
            'log ({E}:7270)'),
    7322: PARK,
    7335: L('R: catch {E}:7336 counts guardrail_read, sets passFaultStop and breaks the loop ({E}:7339)',
            '{E}:7019 durable (addAlert, only at the streak threshold {E}:7009); below it contained (terminates at {E}:7487: dropped)',
            'log ({E}:7039, {E}:7487) + counter ({E}:7036) + row ({E}:7019, at threshold)'),
    7349: PARK,
    7399: outer(' (promoteSignal\'s own finally {R}:1971 has already released an unfilled hold)'),
    7421: L('S: catch {E}:7423 records openThrew and logs; verdict stays RESTORE_CHEAP; finally {E}:7428 hands the claim back and the pass continues',
            '{E}:7428 durable (finalizePromotion updates the queue row); then the audit row {E}:586',
            'log ({E}:7425, {E}:7430, {E}:7469) + row ({E}:586)'),
    7428: L('R: catch {E}:7431 logs; finalizeResult stays null and the pass goes on to the audit row {E}:7437',
            '{E}:7437 durable (audit row written at {E}:586 with finalizeResult null)',
            'log ({E}:7432) + row ({E}:586)'),
    7437: L('R: writePromotionAttemptRow catches its own insert error ({E}:587-590: counts the row lost and logs); nothing reaches {E}:7488 from the insert',
            'contained (terminates at {E}:590: dropped)',
            'log ({E}:590) + counter ({E}:589)'),
}

CHK_R3 = {
    1849: 'R: catch {E}:1850 logs ({E}:1853) and drops it; the promotion loop tries again on its next tick. checkRtbPromotion catches most throws itself at {E}:7488',
    1875: 'R: catch {E}:1876 logs ({E}:1879) and drops it; the promotion loop tries again on its next tick',
    1979: 'R: catch {E}:1981 logs ({E}:1984) and skips the tick; the next tick retries',
    7497: 'T: void call, no catch here; a rejection reaches the process backstop (server/unhandled-rejection-backstop.ts:103), which logs, counts and raises a critical alert',
}

# ---------------- checkRtbPromotion R4a console lines (C6.2, C6.5#2) ----------------
CONSOLE_LINES = {7328, 7343, 7360, 7365, 7392, 7402, 7410, 7425, 7430, 7432, 7456, 7469, 7487, 7489}


def con(n, why):
    return [f'none: {why}', f'contained (terminates at {{E}}:{n}: log line only)', f'log ({{E}}:{n})']


# ---------------- checkRtbPromotion R5 ----------------
EXITS = {
    7267: ('AMR gate refusal', 'log ({E}:7265)'),
    7323: ('the pre-claim stop check: break when _park returns stop', 'log ({E}:7304) + counter ({E}:7301)'),
    7325: ('the pre-claim stop check: continue after the park', 'log ({E}:7304)'),
    7330: ('a position already open for the symbol ({E}:7327)', 'log ({E}:7328)'),
    7339: ('a throw from the cooldown read ({E}:7336)', 'log ({E}:7039) + counter ({E}:7036) + row ({E}:7019, at streak threshold)'),
    7345: ('an active cooldown ({E}:7341)', 'log ({E}:7343)'),
    7350: ('the whole-exposure cap park returning stop', 'log ({E}:7304)'),
    7352: ('the whole-exposure cap test ({E}:7347)', 'log ({E}:7304)'),
    7362: ('the max-position verdict ({E}:7357)', 'log ({E}:7360)'),
    7367: ('the remaining-budget test ({E}:7364)', 'log ({E}:7365)'),
    7398: ('the engine run having changed ({E}:7398)', 'nothing'),
    7408: ('promoteSignal refusing the claim ({E}:7400)', 'log ({E}:7402) + counter ({E}:7487 summary)'),
    7501: ('the loop running to its end', 'log ({E}:7487)'),
}


def exit_c62(n):
    why, r6 = EXITS[n]
    return [f'P: the gate error leaves the signal in the loop ({{E}}:7269-7270); this exit is then decided by {why}, not by the gate', r6]


def exit_c63(n):
    why, r6 = EXITS[n]
    if n in (7350, 7352, 7362, 7367):
        return [f'S: an absent signal notional is replaced by bufferedTradeNotional at {{E}}:7288, and this exit ({why}) is judged on the substitute', r6]
    return [f'P: the absent notional is not consulted here; decided by {why}', r6]


def exit_c64(n):
    why, r6 = EXITS[n]
    return [f'P: an absent finalScore only reaches the log at {{E}}:7239 (printed as 0.0000); this exit is decided by {why}', r6]


# ---------------- executeSimulatedTrade awaits ----------------
R3STD_L = '-> R3: T: throw leaves executeSimulatedTrade to the processSignal catch {E}:9509, which returns stage OTHER ({E}:9515)'
R3STD_S = '{E}:7422 decision (outcome classified), then durable audit row {E}:586'
R3STD_R = 'log ({E}:9510) + counter ({E}:9514, ' + CNT + ') + row ({E}:586)'
STD = L(R3STD_L, R3STD_S, R3STD_R)


def inside(line, what):
    return L(f'R: {what}', f'contained (terminates at {{E}}:{line}: dropped)', f'log ({{E}}:{line})')


SIM = {
    7700: STD,
    7744: L('R: catch {E}:7755 logs LOG_WRITE_FAILED; the function still returns GUARDRAIL_BLOCK ({E}:7763)',
            'contained (terminates at {E}:7756: dropped; the trade-log row is lost)', 'log ({E}:7756)'),
    7974: STD,
    8054: STD,
    8080: L('-> R3: T: nothing here catches it (the liveness read catches its own errors at server/services/execution/price-liveness.ts:217-246); an escaping throw goes to {E}:9509',
            R3STD_S, R3STD_R),
    8197: L('-> R3: T: an escaping throw goes to the processSignal catch {E}:9509 (addOrder errors are caught inside server/services/execution/venue-validate.ts:122 onward)', R3STD_S, R3STD_R),
    8273: inside(2966, 'the shadow archive catches its own error ({E}:2965-2966) and the maker arm continues'),
    8275: STD,
    8325: L('R: catch {E}:8326: a fee-unpriced error is logged, counted and returns FEE_UNPRICED ({E}:8329-8331); any other error is rethrown at {E}:8327 to {E}:9509',
            '{E}:7422 decision (FEE_UNPRICED or OTHER outcome classified), then audit row {E}:586',
            refusal_r6(8329, 8330)),
    8327: STD,
    8422: inside(2966, 'the shadow archive catches its own error ({E}:2965-2966) and the taker arm continues'),
    8447: L('R: catch {E}:8454 logs ({E}:8456); the function still returns ENTRY_GEOMETRY ({E}:8458), already counted at {E}:8445',
            'contained (terminates at {E}:8456: dropped; the archive record is lost)', 'log ({E}:8456)'),
    8468: L('R: catch {E}:8475 logs ({E}:8476); the function still returns ENTRY_WINDOW ({E}:8478), already counted at {E}:8466',
            'contained (terminates at {E}:8476: dropped; the archive record is lost)', 'log ({E}:8476)'),
    8487: STD,
    8491: STD,
    8526: STD,
    8544: L('R: catch {E}:8559 warns ({E}:8560); the DUP_POSITION refusal carries on ({E}:8562-8563)',
            'contained (terminates at {E}:8560: dropped; the archive record is lost)', 'log ({E}:8560)'),
    8661: L('S: catch {E}:8670 logs; the open proceeds with the ratio-stamp values left null',
            '{E}:8682 durable (trade record written with nulls)', 'log ({E}:8671) + row ({E}:8682)'),
    8662: L('S: catch {E}:8670 logs; the open proceeds with the ratio-stamp values left null',
            '{E}:8682 durable (trade record written with nulls)', 'log ({E}:8671) + row ({E}:8682)'),
    8682: L('R: catch {E}:9161, no trade id yet: logs, counts TRADE_INSERT_ERROR, returns at {E}:9173; finally {E}:9174 settles the entry',
            '{E}:7422 decision, then audit row {E}:586', refusal_r6(9168, 9172)),
    8799: L('S: catch {E}:8803 warns and the open proceeds with whatever volume value was set before',
            '{E}:8811 durable (position record)', 'log ({E}:8804) + row ({E}:8811)'),
    8811: L('R: catch {E}:9161, _openedTradeId not yet set ({E}:9092): returns TRADE_INSERT_ERROR ({E}:9173); the catch does not remove the trade record written at {E}:8682',
            '{E}:7422 decision, then audit row {E}:586', refusal_r6(9168, 9172)),
    8935: L('R: catch {E}:8936 logs ({E}:8937); the DUP_POSITION return at {E}:8941 still runs and the trade record stays',
            'contained (terminates at {E}:8937: dropped)', 'log ({E}:8937)'),
    8985: inside(9006, 'catch {E}:9005 warns and the open proceeds'),
    9002: inside(9006, 'catch {E}:9005 warns and the open proceeds'),
    9029: inside(9042, 'catch {E}:9041 logs and the open proceeds'),
    9030: inside(9042, 'catch {E}:9041 logs and the open proceeds'),
    9046: L('R: catch {E}:9161 with _openedTradeId still unset (set at {E}:9092): logs, counts TRADE_INSERT_ERROR and returns at {E}:9173; the trade and position records already written are not removed in the catch',
            '{E}:7422 decision, then audit row {E}:586', refusal_r6(9168, 9172)),
    9068: inside(9073, 'catch {E}:9072 warns and the open proceeds'),
    9134: L('S: catch {E}:9135: MoneyHeldUnavailable leaves portfolioValue null and warns ({E}:9137); any other error is rethrown at {E}:9136',
            '{E}:9146 decision (audit payload), then audit row {E}:586', 'log ({E}:9137) + row ({E}:586)'),
    9136: L('R: rethrow lands in catch {E}:9161; _openedTradeId is set, so it logs and returns opened:true with postOpenError ({E}:9165)',
            '{E}:7422 decision, then audit row {E}:586', 'log ({E}:9164) + row ({E}:586)'),
}
SIM_R3 = 'R: processSignal catch {E}:9509 logs ({E}:9510), counts OTHER when i3.attempted ({E}:9514) and returns opened:false ({E}:9515)'

# ---------------- executeSimulatedTrade R5 (C6.7) ----------------
C67_PRE = {
    7671: ('P: absent quantity/estimatedValue is passed into the would-be-trade record ({E}:7653-7668); this exit is decided by the dry-run flag ({E}:7652)', 'log ({E}:7669)'),
    7763: ('S: with estimatedValue absent the size check uses bufferedTradeNotional in place of it ({TS}:439-455); the exit is decided by the guardrail result', 'log ({E}:7713) + row ({E}:7744) + row ({E}:586)'),
    7784: ('P: not consulted; decided by the settings-stale read ({E}:7779-7781)', refusal_r6(7782, 7783)),
    7795: ('P: not consulted; decided by the asset-class stamp ({E}:7790-7791)', refusal_r6(7793, 7794)),
    7810: ('P: not consulted; decided by the level-geometry stamp ({E}:7798)', refusal_r6(7808, 7809)),
    7898: ('P: not consulted; decided by the decision-snapshot test ({E}:7893)', refusal_r6(7896, 7897)),
    7990: ('P: not consulted; decided by the EV result', 'log ({E}:7973) + counter ({E}:7989, ' + CNT + ') + row ({E}:7974) + row ({E}:586)'),
    8033: ('R: absent quantity becomes 0 at {E}:8028, fails {E}:8029 and is refused SIZING_INVALID', refusal_r6(8031, 8032)),
}
C67_DIV = 'diverted at {E}:8029 (quantity absent: ?? 0 at {E}:8028 fails the test, refused SIZING_INVALID) -> takes 8033'
C67_DIV_R6 = refusal_r6(8031, 8032)


def exit_c67(n):
    if n in C67_PRE:
        a, r = C67_PRE[n]
        return [a, r]
    if n == 9177:
        return ['unreachable from the site: {E}:9160 (the try at {E}:8578 returns or rethrows on each path: {E}:9160, {E}:9165, {E}:9173)', 'nothing']
    return [C67_DIV, C67_DIV_R6]


# ---------------- C7.9#2 R4a ----------------
C792_A = 'none: not reached; with config/book/verdict absent _gate.pass is false and {E}:8055 returns DEPTH_GATE first'
C792_NR = [C792_A, 'contained (terminates at {E}:8060: out of scope, line not run)', 'nothing']

# ---------------- processSignal ----------------
P_EARLY = L('R: processSignal catch {E}:9509 logs ({E}:9510) and returns stage OTHER ({E}:9515); i3.attempted is still false, so no open-failed count',
            '{E}:7422 decision (outcome classified), then audit row {E}:586', 'log ({E}:9510) + row ({E}:586)')
POSTURE = L('S: catch {E}:9365 warns; modeOverlay stays null, so later multipliers fall to 1',
            '{E}:9455 decision (size multiplier ?? 1)', 'log ({E}:9366)')
COUNTF = L('P: catch {E}:9381 warns; _sameClassCount stays undefined and is passed on to the gate',
           '{E}:9391 decision (the gate skips its slot-cap check, {AM}:167)', 'log ({E}:9382)')
ALERTF = L('R: catch {E}:9483 logs ({E}:9484); the SIZING_INVALID refusal at {E}:9486 still returns',
           'contained (terminates at {E}:9484: dropped; the alert is lost)', 'log ({E}:9484)')
PS = {
    9283: P_EARLY, 9289: P_EARLY, 9357: POSTURE, 9358: POSTURE, 9379: COUNTF, 9384: P_EARLY,
    9474: ALERTF, 9475: ALERTF, 9499: P_EARLY,
    9506: L('R: processSignal catch {E}:9509 logs, counts OTHER when i3.attempted ({E}:9514) and returns stage OTHER ({E}:9515)',
            '{E}:7422 decision, then audit row {E}:586', R3STD_R),
}
PS_R3 = 'R: processSignal catches its own throws at {E}:9509; anything that still rejects lands in catch {E}:7599, which returns stage OTHER, reason promoted_signal_exception ({E}:7605), without logging there'


def ps_exit(section, n):
    if n == 9517:
        return ['unreachable from the site: {E}:9515 (the try at {E}:9282 returns on both paths, {E}:9507 and {E}:9515)', 'nothing']
    if n == 9352:
        return ['P: not consulted; decided by the asset-class stamp test ({E}:9348), which follows the stability computation', 'counter ({E}:9351, ' + CNT + ') + row ({E}:586)']
    r6 = {9395: 'log ({E}:9394) + row ({E}:586)',
          9486: 'log ({E}:9470) + counter (' + CNT + ') + row ({E}:9475 alert)',
          9507: 'row ({E}:586)',
          9515: 'log ({E}:9510) + counter ({E}:9514) + row ({E}:586)'}[n]
    decided = {9486: 'the quantity/estimatedValue test ({E}:9450)', 9507: 'the run reaching executeSimulatedTrade ({E}:9506)',
               9515: 'a thrown error in the try', 9395: 'the AMR gate result ({E}:9393)'}[n]
    if section == 'C7.1#1':
        if n == 9395:
            a = 'S: absent confidence becomes 0.5 at {E}:9390; exits here if that substitute fails the class confidence floor ({AM}:164) or another gate blocks, and the gate enforces'
        elif n == 9507:
            a = 'S: the gate allows with the substituted 0.5 in place of confidence and the open is attempted'
        else:
            a = f'P: the substitute is not consulted by this exit; decided by {decided}'
    elif section == 'C7.1#2':
        a = f'P: signalConfidence (0.5 when absent) feeds only the shadow log at {{E}}:9412-9413; this exit is decided by {decided}'
    elif section == 'C7.4#1':
        if n == 9395:
            a = 'S: absent regimeConfidence also falls back at {E}:9390 (signal.confidence, else 0.5), which the gate floor reads; drift/volZ are not gate inputs'
        else:
            a = f'P: the stability built from substitutes is only stored ({{E}}:9444); this exit is decided by {decided}'
    else:  # C7.6
        if n == 9395:
            a = 'P: an undefined count makes the gate skip slot_cap ({AM}:167); exits here only if another gate blocks'
        else:
            a = f'P: the undefined count does not decide this exit; decided by {decided}'
    return [a, r6]


# ---------------- per-line answers ----------------
def answer(sec, kind, path, n, text):
    test = '/tests/' in path
    if test and kind == 'R3':
        return ['test caller']

    if sec.startswith('C5.8'):
        if kind == 'R3':
            return ['T: no try at {R}:2357; the throw leaves signalRMultiple through computeRankKey ({R}:2315) and getRankedSignals to the checkRtbPromotion catch {E}:7488; signalRMultiple has other callers (getDisplayRankKey, captureShadowPool) not listed here']
        cut = '{R}:2397 (entry/stop), {R}:2400 (target), {R}:2403 (class)'
        neg = '{R}:2513 decision (sort: -Infinity ranks last; entry/stop-absent rows are also dropped earlier by passesGeometryFloor, {R}:2295)'
        if kind == 'R4a':
            if sec == 'C5.8#1' and n == 2400:
                return ['R: target absent or non-finite returns -Infinity (entry/stop absent never reach this line, {R}:2397)', neg, 'nothing']
            if sec == 'C5.8#1' and n == 2403:
                return ['R: absent class returns -Infinity (entry/stop/target absent are cut at {R}:2397 and {R}:2400)', neg, 'nothing']
            return [f'none: reached only with entry, stop, target and class present; absent ones return at {cut}',
                    'contained (terminates at {R}:2403: out of scope, line not run when an input is absent)', 'nothing']
        if kind == 'R5':
            if sec == 'C5.8#1':
                if n == 2397:
                    return ['R: entry or stop absent returns r=-Infinity, unlogged', 'nothing']
                if n == 2400:
                    return ['R: target absent returns r=-Infinity (entry/stop absent are taken earlier at {R}:2397)', 'nothing']
                if n == 2403:
                    return ['R: class absent returns r=-Infinity (the other absences are taken earlier at {R}:2397 and {R}:2400)', 'nothing']
            if n == 2421:
                return ['diverted at {R}:2397 (returns -Infinity when entry/stop absent; {R}:2400 for target, {R}:2403 for class) -> takes 2397 / 2400 / 2403', 'nothing']
            return ['unreachable from the site: {R}:2421', 'nothing']

    if sec == 'C5.10#2':
        if kind == 'R3':
            return ['T: registers the handler; a throw when it runs propagates into the clock emit (server/services/central-clock.ts:127), with no try seen in emitTick']
        if kind == 'R4a':
            if n == 106:
                return ['none: reads startTickNumber only, not anything pool-dependent', '{W}:112 decision (failsafe elapsed comparison)', 'log ({W}:109, {W}:113)']
            return ['none: only formats the heartbeat log', 'contained (terminates at {W}:109: log line only)', 'log ({W}:109)']
        if kind == 'R5':
            if n == 104:
                return ['diverted at {W}:209 (failsafeDisabled is set only when the pool meets the threshold; below it stays false, so unless already active the condition is false) -> takes 116', 'nothing']
            return ['P: pool below threshold, the handler runs on: heartbeat every 30 ticks, and at the failsafe time activateTCL(mode, 5min, 0) at {W}:114', 'log ({W}:109, {W}:113)']

    if sec == 'C5.10#3':
        if kind == 'R1':
            return L('-> R3: T: throw leaves checkSignalThresholdLive to {R}:1490 (catch {R}:1492) or {R}:3112 (then server/services/signal-orchestrator.ts:1793)',
                     'contained on the 1490 path (terminates at {R}:1493: dropped); UNTRACED beyond server/core/observability/entry-gate-evidence.ts:267 on the 3112 path',
                     'log ({R}:1493; {R}:588 on the 3112 path) + counter ({R}:589, 3112 path)')
        if kind == 'R3':
            if n == 1490:
                return ['R: catch {R}:1492 logs and drops it; refresh-complete was already set true at {R}:1487, before this call']
            return ['T: no try here; leaves queueSQESignal to server/services/signal-orchestrator.ts:1793, whose catch records rtb_error and recordQueueFailure ({R}:588: counter and log)']
        if kind == 'R4a':
            return [f'none: log line only, not reached when the pool is below threshold (gate {{W}}:205)', f'contained (terminates at {{W}}:{n}: log line only)', f'log ({{W}}:{n})']
        if kind == 'R5':
            return ['P: below threshold the block at {W}:205 is skipped, nothing is activated, failsafeDisabled stays false', 'log ({W}:161, {W}:203)']

    if sec in ('C6.2#1', 'C6.3#1', 'C6.4#1', 'C6.5#2'):
        if kind in ('R1', 'R2'):
            return CHK[n]
        if kind == 'R3':
            return [CHK_R3[n]]
        if kind == 'R4a':
            if sec == 'C6.3#1':
                return ['none: _gateClass is the asset-class stamp, not the signal notional', '{E}:7341 decision (cooldown test)', 'log ({E}:7343)']
            if sec == 'C6.4#1':
                return ['none: only formats a log line (an absent score prints as 0.0000)', 'contained (terminates at {E}:7239: log line only)', 'log ({E}:7239)']
            assert n in CONSOLE_LINES, n
            if sec == 'C6.2#1':
                return con(n, 'only formats a log line; the gate error does not change it')
            if n in (7487, 7489):
                return con(n, 'only formats a log line (summary counts or the pass error)')
            if n == 7402:
                return con(n, 'only formats a log line')
            return con(n, 'only formats a log line; not reached for a refused claim (continue at {E}:7408)')
        if kind == 'R5':
            if sec == 'C6.2#1':
                return exit_c62(n)
            if sec == 'C6.3#1':
                return exit_c63(n)
            if sec == 'C6.4#1':
                if n == 7267:
                    return ['P: finalScore is not consulted; decided by the AMR gate result ({E}:7264)', 'log ({E}:7266)']
                return exit_c64(n)
            if n == 7408:
                return ['R: when a setting read throws, promoteSignal returns a refusal, this continues and logs {E}:7402 (a merely absent row gives off at {R}:1898 and does not come here)', 'log ({E}:7402) + counter ({E}:7487 summary) + row ({E}:7019, at streak threshold)']
            return ['P: the pass runs to its end whether or not the settings are present', 'log ({E}:7487)']

    if sec == 'C6.4#2':
        if kind == 'R2':
            return L('R: catch {E}:7599 returns opened:false, stage OTHER, reason promoted_signal_exception ({E}:7605), with no log there',
                     '{E}:7422 decision (outcome classified), then audit row {E}:586', 'log ({E}:7469) + row ({E}:586)')
        if kind == 'R3':
            return ['R: executePromotedSignal catches its own throws at {E}:7599; anything still rejecting lands in {E}:7423 (openThrew, log {E}:7425, verdict RESTORE_CHEAP)']
        if kind == 'R4a':
            return ['S: an absent finalScore rides inside the reason text as 0 ({E}:7542); no read of signal.reason found by grep of the engine file',
                    'contained (terminates at {E}:7542: substituted text in the object passed to processSignal; no reader found in the engine file)', 'nothing']
        if kind == 'R5':
            if n == 7598:
                return ['S: finalScore only appears in the reason text (0 when absent); the result is processSignal\'s outcome', 'row ({E}:586)']
            if n == 7605:
                return ['P: decided by a throw inside the try, not by finalScore', 'row ({E}:586) + log ({E}:7469)']
            return ['unreachable from the site: {E}:7598 (try returns at 7598, catch at 7605)', 'nothing']

    if sec == 'C6.5#1':
        if kind in ('R1', 'R2'):
            return L('-> R3: T: no catch in promoteSignal (finally {R}:1971 releases the hold); leaves to the checkRtbPromotion catch {E}:7488',
                     'contained (terminates at {E}:7489: dropped)', 'log ({E}:7489)')
        if kind == 'R3':
            return ['R: catch {E}:7488 logs ({E}:7489) and ends the pass; finally {E}:7490 releases the latch']
        if kind == 'R4a':
            if n == 1897:
                return ['P: an undefined limit goes into decidePlanAge, which answers off, so the age gate is not applied', '{R}:1898 decision', 'log ({R}:1902, once per mode and class)']
            return [('none: only formats a log line, on the invalid_limit / age_unknown path' if n == 1905 else 'none: only formats a log line, on the stale path'),
                    f'contained (terminates at {{R}}:{n}: log line only)', f'log ({{R}}:{n})']
        if kind == 'R5':
            table = {
                1894: ['R: if the plan-age read itself throws, refused plan_age_unresolved (a merely absent row returns undefined and goes to {R}:1898)', 'log ({R}:1893, {E}:7402) + counter ({E}:7487 summary)'],
                1906: ['diverted at {R}:1898 (undefined limit gives off; logs once) -> takes the later path to 1969', 'log ({R}:1902)'],
                1916: ['diverted at {R}:1898 (off, so the stale branch is not entered) -> takes the later path to 1969', 'log ({R}:1902)'],
                1926: ['R: if the price-age read throws, refused plan_age_unresolved', 'log ({R}:1925, {E}:7402) + counter ({E}:7487 summary)'],
                1938: ['diverted at {R}:1928 (undefined limit: price-age gate off, logged once) -> takes the later path to 1969', 'log ({R}:1932)'],
                1944: ['diverted at {R}:1928 (undefined limit: price-age gate off) -> takes the later path to 1969', 'log ({R}:1932)'],
                1955: ['P: the absent plan-age/price-age rows do not decide this; it is decided by the park_ms and max_promotion_attempts reads ({R}:1950-1953)', 'log ({R}:1954, {E}:7402)'],
                1969: ['P: with both rows absent both gates are off and the row is claimed', 'log ({R}:1902, {R}:1932, {R}:1968)'],
                1973: ['unreachable from the site: {R}:1969', 'nothing'],
            }
            return table[n]

    if sec.startswith('C6.7') or sec == 'C7.9#2':
        if kind in ('R1', 'R2'):
            return SIM[n]
        if kind == 'R3':
            return [SIM_R3]
        if sec.startswith('C6.7'):
            if kind == 'R4a':
                if n == 7652:
                    return ['none: reads the diagnostic dry-run flag, not quantity or notional', '{E}:7652 decision (dry-run branch)', 'log ({E}:7669)']
                return ['P: when dry run, signal.quantity / estimatedValue are passed on undefined into the would-be-trade entry',
                        'contained (terminates at server/services/aj19-max-position-diagnostic.ts:208: in-memory list)', 'log ({E}:7669)']
            return exit_c67(n)
        if kind == 'R4a':
            return C792_NR
        if kind == 'R5':
            r6 = refusal_r6(8056, 8059) + ' + counter ({E}:8057, server/services/execution/depth-source.ts:370)'
            if n == 8060:
                return ['R: _gate.pass false: warn, count, refuse DEPTH_GATE', r6]
            return ['diverted at {E}:8055 (returns the DEPTH_GATE refusal at {E}:8060) -> takes 8060', r6]

    if sec in ('C7.1#1', 'C7.1#2', 'C7.4#1', 'C7.6#1'):
        if kind in ('R1', 'R2'):
            return PS[n]
        if kind == 'R3':
            return [PS_R3]
        if kind == 'R4a':
            if sec == 'C7.1#1':
                if n == 9393:
                    return ['S: the gate is judged on 0.5 when both confidences are absent ({E}:9390); a floor above 0.5 then blocks (R at {E}:9395), otherwise it goes on', '{E}:9393 decision', 'log ({E}:9394) when blocked']
                if n == 9394:
                    return ['none: only formats the block log (reached only when the gate refuses, possibly on the substitute)', 'contained (terminates at {E}:9394: log line only)', 'log ({E}:9394)']
                return ['S: reached only when the gate refuses; refuses OTHER with attempted:false, on the substitute when confidence is absent', '{E}:7422 decision (outcome classified), then audit row {E}:586', 'log ({E}:9394) + row ({E}:586)']
            if sec == 'C7.1#2':
                return ['S: compares / prints the substituted 0.5 in a shadow log only (when modeOverlay is non-null); no refusal', f'contained (terminates at {{E}}:9413: log line only)', 'log ({E}:9413)']
            if sec == 'C7.4#1':
                return ['S: the stability class is built from 0.5 / 0 / 0.5 stand-ins for absent driftScore / volZ / regimeConfidence',
                        'contained (terminates at {E}:9444: stored on signalAny.regimeStability; grep of server/ outside tests found no read of it from this object)', 'nothing']
            if n == 9380:
                return ['none: the filter runs only when the positions read returned', '{E}:9391 decision (slot-cap input)', 'nothing']
            return ['P: passes the undefined count on; the gate skips slot_cap ({AM}:167)', '{E}:9393 decision', 'log ({E}:9382)']
        if kind == 'R5':
            return ps_exit(sec, n)

    if sec == 'C7.2#1':
        if kind == 'R2':
            return L('-> R3: T: leaves evaluateTradeExpectancy to {R}:2405 (up to {E}:7488) or {E}:7844 (up to {E}:9509)',
                     'contained on the ranking path (terminates at {E}:7489: dropped); {E}:7422 decision on the execution path',
                     'log ({E}:7489, {E}:9510) + counter ({E}:9514) + row ({E}:586)')
        if kind == 'R3':
            if n in (37, 881):
                return ['T: none; an import reference, not a call, so no rejection lands here']
            if n == 2405:
                return ['T: no try; passes through signalRMultiple, computeRankKey and getRankedSignals to the checkRtbPromotion catch {E}:7488']
            return ['T: no try in executeSimulatedTrade; leaves to the processSignal catch {E}:9509']
        if kind == 'R4a':
            if n == 566:
                return ['S: absent DI becomes 50', '{X}:627 decision (DI enters pWin at {X}:605; netEV decides isTradeable)', 'log ({X}:650, unless quiet)']
            if n == 567:
                return ['S: absent VolNoise becomes 0.3', '{X}:625 decision (carried in enrichedMeta into the quality score)', 'log ({X}:650, unless quiet)']
            if n == 605:
                return ['S: the kernel receives DI=50 when it was absent', '{X}:627 decision', 'log ({X}:650, unless quiet)']
            if n == 606:
                return ['P: the substituted 0.3 is passed to the kernel, where grep finds volNoise only at its declaration',
                        'contained (terminates at server/core/calculations/net-expectancy-kernel.ts:39: dropped)', 'nothing']
            if n == 624:
                return ['S: the substituted DI / VolNoise are carried into enrichedMeta', '{X}:625 decision (quality score)', 'log ({X}:650, unless quiet)']
            if n == 650:
                return ['S: the log prints the substituted values', 'contained (terminates at {X}:650: log line only)', 'log ({X}:650)']
            return ['none: reads tradeMeta fields, not DI or VolNoise', f'contained (terminates at {{X}}:{n}: out of scope, no absent-input value read here)', 'nothing']
        if kind == 'R5':
            if n == 578:
                return ['S: DI / VolNoise were already replaced at {X}:566-567 but are unused; this exit is decided by the missing class', 'log ({X}:577)']
            if n == 586:
                return ['S: substitution already done; the throw is decided by levelGeometry ({X}:585)', 'log ({E}:7489 or {E}:9510, at the catching caller)']
            if n == 653:
                return ['S: result computed with DI=50 / VolNoise=0.3 in place of the absent values', 'log ({X}:650, unless quiet)']
            return ['unreachable from the site: {X}:653', 'nothing']

    if sec == 'C7.9#1':
        if kind == 'R1':
            return L('S: the resolver catches its own read errors and returns null ({DG}:88-93), so {E}:1178 refuses; nothing lands here as a throw',
                     '{E}:8055 decision (refusal read by the open path)', 'log ({DG}:89, {E}:8056) + counter ({E}:8057, {E}:8059)')
        if kind == 'R2':
            if n == 1189:
                return L('-> R3: T: not caught here; leaves to {E}:8054 and on to the processSignal catch {E}:9509 (the snapshot read catches its xStock query itself in depth-source.ts)', R3STD_S, R3STD_R)
            return L('S: the yardstick read catches its own error and returns basis read_failed (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63); the gate warns and passes ({E}:1311)',
                     '{E}:1316 decision (pass)', 'log ({E}:1311)')
        if kind == 'R3':
            return ['T: no try in executeSimulatedTrade; leaves to the processSignal catch {E}:9509, which returns stage OTHER ({E}:9515)']
        if kind == 'R4a':
            return ['none: not reached when config is absent; {E}:1178 returns first', 'contained (terminates at {E}:1178: out of scope, line not run)', 'nothing']
        if kind == 'R5':
            r6 = 'log ({E}:8056) + counter ({E}:8057, {E}:8059) + row ({E}:586)'
            if n == 1178:
                return ['R: config absent returns the depth_gate_config_missing refusal', r6]
            if n == 1186:
                return ['diverted at {E}:1178 (config absent returns the refusal) -> takes 1178 (with config present, absent book/verdict do not decide this exit)', r6]
            if n == 1194:
                return ['diverted at {E}:1178 (config absent) -> takes 1178; with book or verdict absent the test at {E}:1192 is false -> takes 1214 or a later exit', r6]
            if n == 1206:
                return ['diverted at {E}:1178 (config absent) -> takes 1178; with book absent the guard at {E}:1204 is false -> takes 1214', r6]
            if n == 1214:
                return ['R: book absent makes assessWarmth answer no_book and refuses (config absent is taken earlier at {E}:1178)', r6]
            if n == 1217:
                return ['unreachable from the site: {E}:1214 (a null book is never warm)', 'nothing']
            if n == 1317:
                return ['unreachable from the site: {E}:1316', 'nothing']
            return ['diverted at {E}:1178 (config absent returns) -> takes 1178; book absent is diverted at {E}:1214 (no_book refusal)', r6]

    raise KeyError((sec, kind, path, n))


# ---------------- footers ----------------
F_CHK = ('the pass counters and streak fields (promotionGlobalStreak, promotionGlobalFirstLogged) are read in settlePromotionGlobalStreaks / notePromotionGlobal ({E}:6993-7045); the claim hold set in promoteSignal is read by finalizePromotion ({R}:1991)',
         'what system-alert and audit-row consumers do with the writes; callers of the event handlers beyond the lines named')
FOOT = {
    'C5.8#1': ('not enumerated (the returned r travels to the rank map at {R}:2512 and sort {R}:2513, and to the shadow-pool record)', 'other callers of signalRMultiple beyond those named; runtime values'),
    'C5.8#2': ('not enumerated (same travel as C5.8#1: rank map {R}:2512, sort {R}:2513)', 'runtime values of netRewardToRisk'),
    'C5.10#1': ('not enumerated', 'no enclosing function body was enumerated for this anchor'),
    'C5.10#2': ('state.isActive is read by checkRtbPromotion through the watchdog ({E}:7063)', 'the central clock\'s behaviour when a listener throws beyond central-clock.ts:127'),
    'C5.10#3': ('state.failsafeDisabled set at {W}:209 is read at {W}:104; state.isActive set in activateTCL is read at {E}:7063', 'whether the threshold env value differs at runtime'),
    'C6.2#1': F_CHK, 'C6.3#1': F_CHK, 'C6.4#1': F_CHK, 'C6.5#2': F_CHK,
    'C6.4#2': ('not enumerated', 'readers of signal.reason outside active-execution-engine.ts'),
    'C6.5#1': ('claimedRows filled at {R}:1959 is read by finalizePromotion and the promoteSignal entry check ({R}:1850)', 'whether the settings rows exist in the live database; the module-constants cache warm state'),
    'C6.7#1': ('not enumerated', 'whether an unsized signal can reach executeSimulatedTrade: processSignal refuses one first ({E}:9450-9486); other consumers of signal.estimatedValue inside checkGuardrailRisk beyond the position-size cap'),
    'C6.7#2': ('not enumerated (the would-be-trade list is held in the diagnostic object)', 'readers of the would-be-trade list; as C6.7#1 for unsized signals'),
    'C7.1#1': ('not enumerated', 'the live floor values per class; gate mode (dry run records would-block at {AM}:183 instead of blocking)'),
    'C7.1#2': ('not enumerated', 'runtime modeOverlay presence'),
    'C7.2#1': ('not enumerated (score travels out in the returned result, for example to the engine at {E}:8869)', 'what calculateQualityScore weights do with the substitutes at runtime'),
    'C7.4#1': ('signalAny.regimeStability ({E}:9444): no read of it from this object found by grep of server/ outside tests', 'dynamic readers of the whole signal object'),
    'C7.6#1': ('not enumerated', 'gate mode at runtime'),
    'C7.9#1': ('_gateAgesBySnapshot set at {E}:1315 is read back through depthGateAges at {E}:8065', 'database behaviour of the config read'),
    'C7.9#2': ('not enumerated (recordDepthGateBlock counter is read by getDepthGateBlockStats in execution/depth-source.ts)', 'consumers of the counters and of the audit row'),
}

lines = open(src, encoding='utf-8').read().split('\n')
sections = []
cur = []
for ln in lines:
    if ln.startswith('## ') and cur:
        sections.append(cur)
        cur = []
    cur.append(ln)
sections.append(cur)

open(out, 'w', encoding='utf-8', newline='\n').close()
for i, block in enumerate(sections):
    sec = block[0][3:].split()[0] if block[0].startswith('## ') else None
    kind = None
    res = []
    for ln in block:
        m = re.match(r'\*\*(R\d[ab]?) ', ln)
        if m:
            kind = m.group(1)
        if '___' in ln:
            pm = re.match(r'\s*- (server/[^\s:]+):(\d+)', ln)
            assert pm, ln
            vals = answer(sec, kind, pm.group(1), int(pm.group(2)), ln)
            parts = ln.split('___')
            assert len(parts) - 1 == len(vals), (sec, kind, pm.group(2), len(parts) - 1, len(vals))
            new = parts[0]
            for v, tail in zip(vals, parts[1:]):
                new += x(v) + tail
            ln = new
        res.append(ln)
    if sec:
        while res and res[-1] == '':
            res.pop()
        r4, cs = FOOT[sec]
        res += [x(f'R4 out-of-function: {r4}'), x(f'Cannot see: {cs}'), '']
    with open(out, 'a', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(res) + ('\n' if i < len(sections) - 1 else ''))
    print('done', sec)
