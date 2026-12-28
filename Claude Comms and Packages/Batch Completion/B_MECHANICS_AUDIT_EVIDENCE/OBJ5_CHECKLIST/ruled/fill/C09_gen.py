import io, re, sys

IN = r"OBJ5_CHECKLIST/ruled/chunks/C09_INPUT.md"
OUT = r"C09_FILLED.md"

SO = "server/services/signal-orchestrator.ts"
AEE = "server/services/active-execution-engine.ts"
RTB = "server/core/rtb/ready_to_buy_service.ts"
SQE = "server/core/filters/signal_quality_evaluator.ts"
SC = "server/asset_classes/xstock_spot/scanner.ts"

lines = io.open(IN, encoding="utf-8", newline="").read().split("\n")
ans = {}

def put(n, *a):
    if isinstance(n, int):
        n = [n]
    for k in n:
        assert k not in ans, k
        ans[k] = list(a)

def rng(a, b):
    return list(range(a, b + 1))

# ---------------- N10 ----------------
put(21,
    f"R: catch at {SO}:3781 takes it; calls observeEntryGateEvaluation ({SO}:3781-3789), console.error ({SO}:3790), then returns signals, empty at this point ({SO}:3793)",
    f"contained (terminates at {SO}:2445: the returned list is empty, nothing is forwarded)",
    f"log ({SO}:3790)")
put(22,
    f"R: catch at {SO}:3781; observe + console.error ({SO}:3790); the remaining strategies and the NetEV filter ({SO}:3726-3779) are skipped; signals already pushed are returned unfiltered ({SO}:3793)",
    f"decision {SO}:2484 (already-pushed signals forwarded to onSignalCallback; with none pushed, contained at {SO}:2445)",
    f"log ({SO}:3790)")
put(rng(23, 29), f"as {SO}:3147", f"as {SO}:3147", f"as {SO}:3147")
put(30,
    f"P: inner catch at {SO}:3351 logs ({SO}:3352); patternSignals keeps the 1H scan result ({SO}:3318) and evaluation continues",
    f"decision {SO}:3671 (1H-only patternSignals reach hybrid confluence; also the per-strategy pattern filter {SO}:3380)",
    f"log ({SO}:3352)")
put(32, f"as {SO}:3147", f"as {SO}:3147", f"as {SO}:3147")
put(rng(33, 42), f"as {SO}:3147", f"as {SO}:3147", f"as {SO}:3147")
put(44, f"catch at {SO}:2525: console.error for that symbol ({SO}:2526); the rest of that symbol's handling is skipped and the pass goes on to the next symbol")
put(46, "none: only formats a log line", f"contained (terminates at {SO}:3635: dropped)", f"log ({SO}:3635)")
put(47, "none: only formats a log line", f"contained (terminates at {SO}:3728: dropped)", f"log ({SO}:3728)")
put(48, "none: only formats a log line", f"contained (terminates at {SO}:3775: dropped)", f"log ({SO}:3775)")
put(49, f"none: prints a caught throw; the cascade failure does not reach it (caught at {SO}:3351)", f"contained (terminates at {SO}:3790: dropped)", f"log ({SO}:3790)")
put(53, f"P: returns signals built with 1H-only pattern input ({SO}:3793)", f"log ({SO}:3352)")
put(54, f"unreachable from the site: {SO}:3793", "nothing")

# ---------------- N11 ----------------
put(70, f"S: an absent bar timestamp is replaced by Date.now() in the returned element ({SO}:2853)", "nothing")

# ---------------- N12 ----------------
r1621 = (f"none to function boundary → R3 (T: rejects from buildSizedSignalForStrategy)",
         f"per caller: decision {SO}:2484 (via catch {SO}:3781); contained at {SO}:2746 and at server/asset_classes/xstock_spot/active-dispatch.ts:298 (dropped)",
         f"log ({SO}:3790; active-dispatch.ts:298-302) + counter (active-dispatch.ts:298-302; pattern-pool catch {SO}:2746-2758)")
r1995 = (f"S: catch {SO}:2020 logs; the pair-correlation factor is not applied and the confidence chain continues unchanged",
         f"durable {SO}:2161 (emitAblationRecord, then the admitted archive row {SO}:2191)",
         f"log ({SO}:2020-2025) + row ({SO}:2191)")
r2059 = (f"S: catch {SO}:2088 logs; the multi-timeframe factor is not applied and processing continues",
         f"durable {SO}:2161 (emitAblationRecord, then the admitted archive row {SO}:2191)",
         f"log ({SO}:2088-2092) + row ({SO}:2191)")
r2188 = (f"R: catch {SO}:2222 warns; the admitted archive row is not written; processing continues",
         f"contained (terminates at {SO}:2222: dropped)",
         f"log ({SO}:2222-2227)")
R3so = {
    607: f"returned to dispatchExternalSignal's caller: server/asset_classes/xstock_spot/active-dispatch.ts:296, catch :298-302 (_dispatchErrors++ and console.error; that signal is skipped)",
    616: f"returned through buildObservedSizedSignal to its callers: catch {SO}:2746 for the call at {SO}:2724; catch {SO}:3781 for {SO}:3449, 3512, 3598, 3709",
    618: f"the .then error handler observes 'build_error' and rethrows (T) to the same callers: catch {SO}:2746 ({SO}:2724) or catch {SO}:3781 ({SO}:3449, 3512, 3598, 3709)",
}
R3call = f"catch {SO}:3781: console.error ({SO}:3790); remaining strategies and the NetEV filter skipped; signals already pushed returned ({SO}:3793)"
put(78, *r1621)
put(79, *r1995)
put([80, 81], *r2059)
put(82, *r2188)
put(84, R3so[607]); put(85, R3so[616]); put(86, R3so[618])
put(87, R3call)
put(rng(88, 101), f"as {SO}:3147")
r1548 = (f"R: this is the absent-read path; counts position_cap_<why> ({SO}:1548) and returns null ({SO}:1549)",
         "contained (terminates at server/core/observability/active-funnel-tracker.ts:391: in-memory counter increment)",
         f"counter (active-funnel-tracker.ts:391) + log ({SO}:1547)")
put([103, 104], *r1548)
none1664 = (f"none: a failed cap read returns at {SO}:1549 before this line", f"contained (terminates at {SO}:1549: not reached)", "nothing")
put([105, 106], *none1664)
put(110, f"diverted at {SO}:1528 (the cap read throws here when the input is absent; control goes to the catch at {SO}:1542) → takes the return at {SO}:1549 instead", f"counter ({SO}:1539)")
put(111, f"R: refuses, returns null ({SO}:1549)", f"log ({SO}:1547) + counter ({SO}:1548)")
for n, ln in ((112, 1621), (113, 1665), (114, 2296), (115, 2297)):
    put(n, f"diverted at {SO}:1549 (returns null when the cap read fails) → takes that return instead", "nothing")

put(123, *r1621)
put(124, *r1995)
put([125, 126], *r2059)
put(127, *r2188)
put(129, R3so[607]); put(130, R3so[616]); put(131, R3so[618])
put(132, R3call)
put(rng(133, 146), f"as {SO}:3147")
put([148, 149], *none1664)
put(153, f"R: refuses, returns null ({SO}:1549)", f"log ({SO}:1547) + counter ({SO}:1548)")
for n, ln in ((154, 1621), (155, 1665), (156, 2296), (157, 2297)):
    put(n, f"unreachable from the site: {SO}:1549", "nothing")

# ---------------- N13 ----------------
t492 = (f"none to function boundary → R3 (T: rejects from evaluateSignalQuality)",
        f"per caller, see R3: batch path UNTRACED beyond {SQE}:909; birth and refresh paths as R3 {SQE}:895",
        f"log at the catching caller ({SO}:3790; {RTB}:1408) + counter ({RTB}:1408 droppedError)")
put(163, *t492)
put(165, *t492)
r805 = f"no try here: rejects from evaluateSignalBatch ({SQE}:800) to evaluateBatch ({SQE}:909); UNTRACED beyond {SQE}:909 (grep found no non-test caller of it)"
r895 = (f"no try here: rejects from evaluate ({SQE}:894) to (a) {SO}:1388, no local try, so out of buildSizedSignalForStrategy to its callers' catches ({SO}:3781, {SO}:2746, active-dispatch.ts:298); "
        f"(b) {RTB}:1291, catch {RTB}:1408: console.error, droppedError counter, row queued for bulk delete")
put(167, r805); put(168, r895)
def nonef(n, why, log=None):
    put(n, f"none: {why}", f"contained (terminates at {SQE}:{log or 'the line itself'}: dropped)" if log else "contained (terminates at the line itself: no effect changed)", "nothing")
for n, ln in ((170, 590), (171, 592), (172, 593), (173, 594)):
    put(n, "none: reads input fields the ROI condition does not test for this call; AMR evaluation is unchanged", f"contained (terminates at {SQE}:{ln}: no effect changed)", "nothing")
put(174, "none: the AMR failures are added independently; the list only lacks an ROI entry", f"contained (terminates at {SQE}:597: no effect changed)", "nothing")
put(175, "none: AMR block log line, unchanged", f"contained (terminates at {SQE}:598: dropped)", f"log ({SQE}:598)")
for n, ln in ((176, 609), (177, 610), (178, 611), (179, 611)):
    put(n, "none: governance gate reads other fields; unchanged by the skipped ROI gate", f"contained (terminates at {SQE}:{ln}: no effect changed)", "nothing")
for n in (180, 181, 182, 183):
    put(n, "none: governance shadow log line, unchanged", f"contained (terminates at {SQE}:622: dropped)", f"log ({SQE}:622)")
for n in (184, 185, 186):
    put(n, "none: governance failure text, unchanged", f"contained (terminates at {SQE}:624: no effect changed)", "nothing")
for n in (187, 188, 189):
    put(n, "none: governance block log line, unchanged", f"contained (terminates at {SQE}:625: dropped)", f"log ({SQE}:625)")
dec = f"decision {SO}:1429 (birth gate); also {RTB}:1302 (refresh gate)"
put(190, "P: no ROI failure is in the list, so passed can be true where the ROI gate was not run", dec, "nothing for the skipped gate")
put(191, "P: reason reads thresholds_met, or another gate's failure, never an ROI failure", f"contained (terminates at {SQE}:636 log and the returned result's reason)", f"log ({SQE}:636)")
for n in (192, 193, 194):
    put(n, "P: the logged passed/reason carry no ROI failure; the skip is not named", f"contained (terminates at {SQE}:636: dropped)", f"log ({SQE}:636)")
put(195, "P: the captured sqeScore/passed carry no ROI failure", f"UNTRACED beyond {SQE}:642", f"nothing for the skipped gate")
put(196, "P: the trace receives a passed value without any ROI failure", f"UNTRACED beyond {SQE}:651", "nothing for the skipped gate")
for n in (197, 198, 199, 200):
    put(n, "P: the returned result carries no ROI failure", dec, "nothing for the skipped gate")
put(204, f"P: the absent inputs skip the ROI gate ({SQE}:539) and the result returns with no ROI failure ({SQE}:665)", f"log ({SQE}:636, pass/fail only; nothing names the skip)")
put(205, f"unreachable from the site: {SQE}:665", "nothing")

# ---------------- N14 ----------------
t492b = (f"none to function boundary → R3 (not reached when the stamp is missing: returns at {SQE}:418)",
         f"per caller, see R3: batch path UNTRACED beyond {SQE}:909; birth and refresh paths as R3 {SQE}:895",
         f"log ({SO}:3790; {RTB}:1408) + counter ({RTB}:1408)")
put(213, *t492b); put(214, *t492b)
put(216, r805); put(217, r895)
put(223, f"R: missing stamp refuses with passed:false, failures unclassifiable_asset_class ({SQE}:418-427)", f"log ({SQE}:417; then {SO}:1430 or {RTB}:1302 branch) + row (captureArchivedRefusal {SO}:1440, {RTB}:1314)")
put(224, f"unreachable from the site: {SQE}:418", "nothing")
put(225, f"unreachable from the site: {SQE}:418", "nothing")
put(226, f"unreachable from the site: {SQE}:418", "nothing")
put(227, f"unreachable from the site: {SQE}:418", "nothing")

# ---------------- N15 ----------------
S1793 = f"{SO}:1793"
put(235, f"R: catch {RTB}:2849 warns; the pair-exclusivity archive row is not written (duplicate branch only)", f"contained (terminates at {RTB}:2849: dropped)", f"log ({RTB}:2849)")
put(236, f"S: catch {RTB}:2825 sets _lookupFailed, so holdingStrategy is recorded as null (duplicate branch only)", f"durable {RTB}:2815 branch (archiveSignalEval row)", f"row (the archive row); no log of the lookup failure")
def toR3(n, note):
    put(n, f"none to function boundary → R3 (T: {note})",
        f"contained (terminates at {S1793}: the signal is dropped by .catch; recordQueueFailure increments a counter at {RTB}:588-600)",
        f"counter + log ({RTB}:596)")
toR3(237, "queueSQESignal rejects")
for n in (238, 239, 240, 241):
    put(n, f"P: catch {RTB}:2946 warns and the signal proceeds to the queue (cooldown not applied)", f"durable {RTB}:3048 (upsertRtbSignal)", f"log ({RTB}:2946) + row ({RTB}:3048)")
put(242, f"T: catch {RTB}:3049 observes the failure when an evaluation is present, then rethrows ({RTB}:3054) → R3",
    f"contained (terminates at {S1793}: dropped by .catch)", f"counter + log ({RTB}:596)")
toR3(243, "rethrown upsert error")
put(244, f"R: catch {RTB}:3088 warns; the book warm-up is skipped and the function continues", f"contained (terminates at {RTB}:3088: dropped)", f"log ({RTB}:3088)")
put(245, f"none to function boundary → R3 (T: rejects after the row was written at {RTB}:3048)",
    f"contained (terminates at {S1793}: .catch records a queue failure; the row stays written)", f"counter + log ({RTB}:596) + row ({RTB}:3048)")
put(246, f"as {RTB}:3106", f"as {RTB}:3106", f"as {RTB}:3106")
put(248, f".catch at {S1793}: observeEntryGateEvaluation 'rtb_error' and recordQueueFailure (queueFailureCount++, console.error {RTB}:596); the signal is dropped")
put(rng(249, 257), "test caller")
put(259, f"T on a throwing read (this line is not reached); P if the read returns a falsy value: admission continues past {RTB}:2801",
    f"decision {RTB}:2801", f"nothing for a falsy value; counter + log ({RTB}:596) on a throw")
for n, ln in ((260, 2822), (261, 2870), (262, 3048)):
    put(n, f"none: a separate storage call, not the hasActivePair read; not reached if {RTB}:2800 throws", f"contained (terminates at {RTB}:{ln}: no effect changed by this input)", "nothing")
put(266, f"diverted at {RTB}:2801 (a falsy read skips this branch; a throwing read has already left at {RTB}:2800) → takes a later exit ({RTB}:3115 on the normal course) or, on a throw, the rejection", "nothing")
put(267, f"P: a falsy read passes {RTB}:2801 and this exit is then decided by the admission context read at {RTB}:2870; a throwing read leaves at {RTB}:2800 first", "nothing")
put(268, f"P: a falsy read passes {RTB}:2801 and this exit is then decided by the cooldown query at {RTB}:2902; a throwing read leaves at {RTB}:2800 first", "nothing")
put(269, f"P: a falsy read passes {RTB}:2801 and this exit is then decided by the upsert at {RTB}:3048; a throwing read leaves at {RTB}:2800 first", "nothing")
put(270, f"P: a falsy read reaches the normal return ({RTB}:3115); a throwing read never gets here ({RTB}:2800)", "nothing")
put(271, f"unreachable from the site: {RTB}:3115", "nothing")

# ---------------- N16 ----------------
att = f"{AEE}:7437"
R3obs = f"row ({att}) + counter ({AEE}:9509 catch) + log ({AEE}:9510)"
def aR3(n, note="T"):
    put(n, f"none to function boundary → R3 (T to the catch at {AEE}:9509; R there: opened:false, stage OTHER)", f"durable {att} (promotion attempt row)", R3obs)
aR3(277)
put(278, f"R: catch {AEE}:7755 console.error; the trade-log row is not written; the refusal continues", f"contained (terminates at {AEE}:7755: dropped)", f"log ({AEE}:7755)")
for n in (279, 280, 281, 282):
    aR3(n)
put(284, f"R: the helper catches its own error ({AEE}:2965, console.error); nothing propagates; the archive row is not written", f"contained (terminates at {AEE}:2965: dropped)", f"log ({AEE}:2965)")
put(285, f"R: the helper catches its archive error ({AEE}:3001) and still returns the refusal", f"durable {att} (the refusal outcome is recorded)", f"log ({AEE}:3001) + row ({att})")
put(286, f"R for FeeUnpricedError: catch {AEE}:8326 counts FEE_UNPRICED and returns ({AEE}:8330-8331); other errors rethrown (T, {AEE}:8327)", f"durable {att}", f"counter ({AEE}:8330) + row ({att}); other errors: {R3obs}")
aR3(287)
put(288, f"as {AEE}:8273", f"as {AEE}:8273", f"as {AEE}:8273")
put(289, f"R: catch {AEE}:8454 logs; the ENTRY_GEOMETRY archive row is not written (refusal already counted {AEE}:8445)", f"contained (terminates at {AEE}:8454: dropped)", f"log ({AEE}:8454) + counter ({AEE}:8445)")
put(290, f"R: catch {AEE}:8475 logs; the ENTRY_WINDOW archive row is not written (refusal already counted {AEE}:8466)", f"contained (terminates at {AEE}:8475: dropped)", f"log ({AEE}:8475) + counter ({AEE}:8466)")
put(291, f"R: the helper catches its archive error ({AEE}:2983) and still returns the refusal", f"durable {att}", f"log ({AEE}:2983) + row ({att})")
put(292, f"as {AEE}:8275", f"as {AEE}:8275", f"as {AEE}:8275")
aR3(293)
put(294, f"R: catch {AEE}:8559 warns; the reject archive row is not written; the refusal continues", f"contained (terminates at {AEE}:8559: dropped)", f"log ({AEE}:8559)")
for n in (295, 296):
    put(n, f"S: catch {AEE}:8670 console.error; the ratio stamps stay NULL and the open proceeds", f"durable {AEE}:8682 (createClosedTrade)", f"log ({AEE}:8670) + row ({AEE}:8682)")
put(297, f"R: catch {AEE}:9161 with _openedTradeId null: console.error, TRADE_INSERT_ERROR counted ({AEE}:9172), returns opened:false", f"durable {att}", f"log ({AEE}:9168) + counter ({AEE}:9172) + row ({att})")
put(298, f"S: catch {AEE}:8803 warns; volume24h keeps its default; the open proceeds", f"durable {AEE}:8811 (createActiveOpenPosition)", f"log ({AEE}:8803) + row ({AEE}:8811)")
put(299, f"as {AEE}:8682", f"as {AEE}:8682", f"as {AEE}:8682")
put(300, f"R: catch {AEE}:8936 console.error; the closed-trade record written for the lost race stays", f"contained (terminates at {AEE}:8936: dropped)", f"log ({AEE}:8937) + row (the record left behind, {AEE}:8682)")
for n in (301, 302):
    put(n, f"R: catch {AEE}:9005 warns; that archive write is skipped", f"contained (terminates at {AEE}:9005: dropped)", f"log ({AEE}:9005)")
for n in (303, 304):
    put(n, f"R: catch {AEE}:9041 console.error; the AJ19-B open log is skipped", f"contained (terminates at {AEE}:9041: dropped)", f"log ({AEE}:9041)")
put(305, f"R: catch {AEE}:9161; _openedTradeId is still null here (set at {AEE}:9092), so TRADE_INSERT_ERROR is counted and opened:false returned, with both trade and position rows already written", f"durable {att}", f"log ({AEE}:9168) + counter ({AEE}:9172) + row ({att})")
put(306, f"R: catch {AEE}:9072 warns; the signal is not marked consumed here; the open continues", f"contained (terminates at {AEE}:9072: dropped)", f"log ({AEE}:9072)")
put(307, f"S: catch {AEE}:9135: for MoneyHeldUnavailable the value stays null and it warns; other errors rethrown (T, {AEE}:9136)", f"UNTRACED beyond {AEE}:9141 (audit object returned with the open)", f"log ({AEE}:9135)")
put(308, f"R: catch {AEE}:9161 with _openedTradeId set: console.error POST_OPEN_THROW, returns opened:true ({AEE}:9165)", f"durable {att}", f"log ({AEE}:9164) + row ({att})")
put(310, f"catch {AEE}:9509: console.error ({AEE}:9510), recordOpenFailed 'OTHER' when i3.attempted, returns opened:false stage OTHER, which reaches the promotion attempt row ({att})")
for n in range(312, 326):
    ln = int(re.search(r"active-execution-engine\.ts:(\d+) ", lines[n - 1]).group(1))
    put(n, f"none: the absent-settings path returns at {AEE}:8255 before this line", f"contained (terminates at {AEE}:8255: not reached)", "nothing")
put(329, f"R: refuses the open with stage FILL_ECONOMICS ({AEE}:8255)", f"log ({AEE}:8252) + counter ({AEE}:8254) + row ({att})")
for n in range(330, 351):
    ln = int(re.search(r"active-execution-engine\.ts:(\d+) ", lines[n - 1]).group(1))
    put(n, f"unreachable from the site: {AEE}:8255", "nothing")

# ---------------- N18 / N20 R2 ----------------
C = f"{AEE}:4722"
def closeR2(base):
    # base = input line of the closeOrder (:6063) entry; the order of entries is identical in N18 and N20
    def toloop(n, when="the position stays open and is retried next cycle"):
        put(n, f"none to function boundary → R3 (T to closePosition's caller; in the monitoring loop, catch {C}: {when})",
            f"contained (terminates at {C}: dropped)", f"log ({C})")
    put(base, f"R for FeeUnpricedError: catch {AEE}:6074 logs, counts the refusal ({AEE}:6077), returns ({AEE}:6078), position left open; other errors rethrown (T, {AEE}:6075)",
        f"contained (terminates at {AEE}:6078: close abandoned); durable alert row on first streak or flatten ({AEE}:5601)", f"log ({AEE}:6076) + counter ({AEE}:5595) + row ({AEE}:5601)")
    toloop(base + 1); toloop(base + 2); toloop(base + 3); toloop(base + 4); toloop(base + 5); toloop(base + 6); toloop(base + 7); toloop(base + 8)
    toloop(base + 9); toloop(base + 10)
    # trailing-exit import .. createActiveTradeLog (finally only)
    for i in range(11, 14):
        toloop(base + i, "nothing booked yet at this point; retried next cycle")
    toloop(base + 14, "the warn step before booking; retried next cycle")
    toloop(base + 15, "see Cannot see for what was booked first")
    toloop(base + 16, "nothing further is booked")
    for i in (17, 18):
        toloop(base + i, "a throw after the trade record was booked leaves the open position not deleted")
    for i in (19, 20, 21):
        put(base + i, f"R: catch {AEE}:6781 warns; the outcome-feedback update is skipped; the close continues", f"contained (terminates at {AEE}:6781: dropped)", f"log ({AEE}:6781)")
    toloop(base + 22, "after the trade record was booked")
    put(base + 23, f"R: catch {AEE}:6804 console.error; trailing state is not cleared; the close continues", f"contained (terminates at {AEE}:6804: dropped)", f"log ({AEE}:6804)")
    put(base + 24, f"R: catch {AEE}:6831 console.error DELETE_FAILED; deleteSuccessful stays false", f"durable {AEE}:6858 (aj19b logClose carries the delete result)", f"log ({AEE}:6831)")
    toloop(base + 25, "after the trade record was booked")
    put(base + 26, f"R: catch {AEE}:6871 console.error; the diagnostic close log is skipped", f"contained (terminates at {AEE}:6871: dropped)", f"log ({AEE}:6871)")
    toloop(base + 27, "after the close was booked; the lines following it, including the trade-closed event, do not run")

# N18: 358..362 then 363..390
def pre(n, note="the position stays open and is retried next cycle"):
    put(n, f"none to function boundary → R3 (T to closePosition's caller; in the monitoring loop, catch {C}: {note})", f"contained (terminates at {C}: dropped)", f"log ({C})")
put(358, f"none to function boundary → R3; the helper wraps its alert write in try ({AEE}:5619 catch logs), so a throw is not expected from that step; the call records the refusal and returns",
    f"durable {AEE}:5601 (alert row on first streak or flatten)", f"counter ({AEE}:5595) + row ({AEE}:5601) + log ({AEE}:5620 on alert failure)")
for n in (359, 360, 361):
    pre(n)
put(362, f"as {AEE}:5990", f"durable {AEE}:5634 (alert row when no cap and first streak, at the cap, or on flatten)", f"counter ({AEE}:5595) + row ({AEE}:5634)")

closeR2(363)
# R3
r3a = f"declaration of the private closePosition wrapper ({AEE}:5808); no call here"
r3b = (f"withPositionClose releases its latch and rethrows (server/services/execution/position-close-latch.ts:158-170) to closePosition's callers: "
       f"loop catch {C} (calls at {AEE}:4583, 4706); outage booking catch {AEE}:5752 ({AEE}:5714); forceClosePosition catch {AEE}:2441 (returns success:false, or success if already committed)")
put(392, r3a); put(393, r3b)
put(395, f"R: this read is where the absent fee throws; catch logs ({AEE}:5989), counts ({AEE}:5990), returns ({AEE}:5991)", f"durable {AEE}:5601 (alert row on first streak or flatten)", f"log ({AEE}:5989) + counter ({AEE}:5595) + row ({AEE}:5601)")
put(396, f"none: the absent-fee path returned at {AEE}:5991", f"contained (terminates at {AEE}:5991: not reached)", "nothing")
put(397, f"none: the absent-fee path returned at {AEE}:5991", f"contained (terminates at {AEE}:5991: not reached)", "nothing")
put(401, f"R: leaves the position open ({AEE}:5991)", f"log ({AEE}:5989) + counter ({AEE}:5595) + row ({AEE}:5601, first streak or flatten)")
for n in range(402, 416):
    ln = int(re.search(r"active-execution-engine\.ts:(\d+) ", lines[n - 1]).group(1))
    if ln <= 6108:
        put(n, f"unreachable from the site: {AEE}:5999 (the exit is in the sibling else branch of {AEE}:5975)", "nothing")
    else:
        put(n, f"diverted at {AEE}:5991 (returns when the maker fee read threw) → takes that return instead", "nothing")

# ---------------- N19 ----------------
put(421, f"S: catch {AEE}:3328 passes to _outageFallbackPositions ({AEE}:3266-3276): connection-class error gives the last good list (or returns when there is none); other errors rethrown → R3",
    f"decision {AEE}:3334 onward (the fallback position list is what the cycle evaluates)", f"log ({AEE}:3272 and the outage path)")
def loopc(n):
    put(n, f"none to function boundary → R3 (T to the cycle catch {AEE}:2561)", f"durable {AEE}:2568 (error trade-log row, best effort)", f"log ({AEE}:2562) + row ({AEE}:2568)")
loopc(422)
def pos(n):
    put(n, f"R: per-position catch {C} console.error; that position is skipped for this tick and the loop continues", f"contained (terminates at {C}: dropped)", f"log ({C})")
for n in (423, 424, 425, 426, 427):
    pos(n)
for n in (428, 429):
    put(n, f"R: catch {AEE}:3730 console.error; the alert is not raised; the position's handling continues", f"contained (terminates at {AEE}:3730: dropped)", f"log ({AEE}:3731)")
for n in (430, 431, 432, 433, 434):
    pos(n)
put(435, f"R: catch {AEE}:4166 classifies, warns, counts withoutPrice, records the price skip ({AEE}:4174) and continues ({AEE}:4175)",
    f"durable {AEE}:1527 area (system alert at the streak threshold, via _recordPriceSkip {AEE}:1450)", f"log ({AEE}:4166) + counter ({AEE}:1450) + row (alert at threshold)")
for n in (437, 438):
    pos(n)
put(439, f"R: catch {AEE}:4382 logs; the ladder flush is skipped and the position's handling continues", f"contained (terminates at {AEE}:4382: dropped)", f"log ({AEE}:4382)")
for n in (440, 441, 442, 443, 444, 445, 446):
    pos(n)
put(448, f"catch {AEE}:2561: console.error 'Monitoring cycle error' and a best-effort error trade-log row ({AEE}:2568); the rest of that cycle is skipped")
put(454, f"R: skips this position for the tick ({AEE}:4120)", f"log ({AEE}:4108-4114) + counter (withoutPrice; streak {AEE}:1450) + row (alert or standing record at threshold)")
put(455, f"R: the same skip when the fallback call itself throws ({AEE}:4175)", f"log ({AEE}:4166) + counter ({AEE}:4174) + row (alert at threshold)")
for n in range(456, 471):
    ln = int(re.search(r"active-execution-engine\.ts:(\d+) ", lines[n - 1]).group(1))
    put(n, f"unreachable from the site: {AEE}:4120", "nothing")
put(471, f"R: the position was skipped at {AEE}:4120; the loop finishes and the function ends here normally ({AEE}:4782)", f"log ({AEE}:4728, withoutPrice count on EVAL_EXIT)")

# ---------------- N20 ----------------
closeR2(479)
put(508, r3a); put(509, r3b)
put(515, f"R: leaves the position open ({AEE}:6051)", f"log ({AEE}:6048-6049) + counter ({AEE}:5595) + row (alert at {AEE}:5634 when no cap and first streak, at the cap, or on flatten)")
for n in range(516, 527):
    ln = int(re.search(r"active-execution-engine\.ts:(\d+) ", lines[n - 1]).group(1))
    put(n, f"unreachable from the site: {AEE}:6051", "nothing")

# ---------------- N21 ----------------
def cyc(n):
    put(n, f"R: catch {SC}:1156 sets diag.lastError, errorCount++, console.error SCAN_CYCLE_ERROR; the rest of the cycle is abandoned",
        f"contained (terminates at {SC}:1156-1162: diagnostic fields and log)", f"counter + log ({SC}:1156-1162)")
for n in (532, 533, 534):
    cyc(n)
put(535, f"S: catch {SC}:716 warns and the depth map stays empty, so every pair takes dbsWeight 0 ({SC}:892)",
    "decision server/core/metrics/directional-bias.ts:196 (weighted median over pair weights, via updatePair and publishSnapshot)", f"log ({SC}:716 DEPTH_QUERY_FAIL)")
for n in (536, 537):
    put(n, f"S: catch {SC}:776 warns; minOhlcHistoryBars falls to 24", f"decision {SC}:911 (history-length check)", f"log ({SC}:776)")
cyc(538); cyc(540); cyc(541)
put(543, f"Promise.race(...).catch at {SC}:333: console.error SCAN_TIMEOUT and isScanning=false; runCycle also catches its own errors at {SC}:1156")
put(545, f"S: with depth absent or a side <= 0 the pair is stored with weight 0 ({SC}:892, 896)",
    "decision server/core/metrics/directional-bias.ts:196 (weighted median)", f"nothing (only {SC}:716 logs when the whole query threw)")
put(549, f"S: the weight-0 pair was already stored at {SC}:896; this exit is then decided by the history-length test at {SC}:911, not by depth", "nothing")
put(550, f"S: the weight-0 pair was already stored at {SC}:896; this exit is then decided by the price test at {SC}:922, not by depth", "nothing")
put(551, f"S: the cycle runs to its end with the affected pairs at weight 0 ({SC}:1166)", f"log ({SC}:716, only if the query threw)")

# ---------------- section notes ----------------
FT = "server/core/observability/active-funnel-tracker.ts"
notes = {
 "N10#1": ("sizing calls queue their signal to the RTB inside buildSizedSignalForStrategy before the return (not re-traced here); no further field effect enumerated.",
           "whether observeEntryGateEvaluation in the catch writes anything durable; whether onSignalCallback does anything with a forwarded signal in paper."),
 "N11#1": (f"ohlcForRegime is passed to mce.computeContext ({SO}:2889); reads of the candle timestamp inside it were not enumerated (one filter on c.timestamp is at server/core/metrics/regime-phase.ts:420).",
           f"server/exchanges/kraken/kraken.ts:318-327 builds candles with a `time` key, and {SO}:2853 reads `c.timestamp || c[0]`; on a code read neither key is set by that mapping. Not checked against runtime objects."),
 "N12#1": (f"postSqeRejects ({FT}:391) is copied out at {FT}:334 and :537 and checkpointed to file ({FT}:353); readers of those not enumerated.", "which callers reach the cap block without _fClass."),
 "N12#2": (f"as N12#1 ({FT}:334, :353, :537).", "as N12#1."),
 "N13#1": ("performanceMonitor.recordSQEEvaluation ({0}:638) holds passed; its readers not enumerated.".format(SQE), f"whether dataAggregator.capture or traceSQE persist; any caller of evaluateBatch outside grep's reach."),
 "N14#1": ("not enumerated", f"the value of _fClass at the birth counter when the stamp is invalid."),
 "N15#1": ("queueFailureCount and lastQueueFailure ({0}:588-600); readers not enumerated.".format(RTB), "the live-mode branch of hasActivePair (server/storage.ts:1789 onward) was not read."),
 "N16#1": (f"the outcome stage is read at classification ({AEE}:7422) and finalizePromotion ({AEE}:7428); rtbMetrics counters are read elsewhere (not enumerated).", "whether the fire-and-forget parts of the helpers can reject outside their try blocks."),
 "N18#1": (f"_closeRefusalStreak is read and written in _countCloseRefusal ({AEE}:5595) and cleared on a later close; other readers not enumerated.",
           f"for the finally-only stretch, exactly which writes preceded a throw at {AEE}:6636-6655 on each branch; whether getTickerWitness can reject."),
 "N19#1": ("_priceSkipStreak and its reason maps (_recordPriceSkip, {0}:1450) are reset on a later successful price; observePendingMaker keeps a refusal map; other readers not enumerated.".format(AEE), "whether _recordPriceSkip itself can reject outside its own try blocks."),
 "N20#1": (f"as N18#1 ({AEE}:5595).", "as N18#1."),
 "N21#1": (f"depthBySymbol is read again in the evaluation loop of the same function (-1 sentinels passed to evaluateXstockPairForVTS, {SC}:947); the published snapshot is read at server/services/market-indicators.ts:520.",
           "what gates consume the xStock global DBS downstream of market-indicators; when all weights are 0, directional-bias.ts:189-200 takes the first sorted entry (code read, not run)."),
}

out = []
cur = None
def flush():
    if cur is None:
        return
    while out and out[-1] == "":
        out.pop()
    r4, cs = notes[cur]
    out.append(f"R4 out-of-function: {r4}")
    out.append(f"Cannot see: {cs}")
    out.append("")

for i, line in enumerate(lines, 1):
    m = re.match(r"## (N\d+#\d+) ", line)
    if m:
        flush()
        cur = m.group(1)
    k = line.count("___")
    a = ans.get(i, [])
    if k != len(a):
        sys.exit(f"line {i}: {k} blanks, {len(a)} answers: {line[:120]}")
    for x in a:
        assert "___" not in x
        line = line.replace("___", x, 1)
    out.append(line)
flush()
io.open(OUT, "w", encoding="utf-8", newline="").write("\n".join(out))
print("ok")
