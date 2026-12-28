import re,sys,io
inp,out=sys.argv[1],sys.argv[2]
src=open(inp,encoding='utf-8').read()
AD='server/asset_classes/xstock_spot/active-dispatch.ts'
EC='server/asset_classes/xstock_spot/eval-cycle.ts'
SO='server/services/signal-orchestrator.ts'
VR='server/services/vts-runner.ts'

# ---------- shared handlers (LANDS, SINK, R6)
E1496=(f"T: caught at {EC}:1496: counters.errors++ and console.error; this pair's evaluation ends ({EC}:1497-1498)",
       f"contained (terminates at {EC}:1498: dropped)", f"log ({EC}:1498) + counter ({EC}:1497)")
E670=(f"T: caught at {EC}:670: counters.archiveFailures++ only, then continue ({EC}:671)",
      f"contained (terminates at {EC}:671: dropped)", f"counter ({EC}:670)")
E1435=(f"T: caught at {EC}:1435: console.warn; the trade is already registered and the lane continues",
       f"contained (terminates at {EC}:1436: dropped)", f"log ({EC}:1436)")
D298=(f"T: caught at {AD}:298: _dispatchErrors++ and CRITICAL console.error; the function resolves ({AD}:300-301)",
      f"contained (terminates at {AD}:301: dropped)", f"counter ({AD}:300, read at server/routes.ts:13349) + log ({AD}:301)")
D278=(f"R: caught at {AD}:278: MoneyHeldUnavailable -> warn and return ({AD}:280-281); any other error is rethrown at {AD}:279 to the catch at {AD}:298",
      f"contained (terminates at {AD}:281 / {AD}:301: dropped)", f"log ({AD}:280); rethrow arm: counter + log ({AD}:300-301)")
C2020=(f"S: caught at {SO}:2020: console.error; no b68_3 factor/alternate is added, the build continues", f"decision: {SO}:2020 leaves modulatedConfChain without this factor (value recorded by the admit archive row, {SO}:2188 block)", f"log ({SO}:2021)")
C2088=(f"S: caught at {SO}:2088: console.error; no b68_1 factor/alternate is added, the build continues", f"decision: {SO}:2088 leaves modulatedConfChain without this factor (value recorded by the admit archive row, {SO}:2188 block)", f"log ({SO}:2089)")
C2222=(f"S: caught at {SO}:2222: console.warn; admit archive row is not written, the build continues", f"contained (terminates at {SO}:2222: dropped)", f"log ({SO}:2223)")

EVAL_R6={485:f"counter pairsFailedAllFamilies ({EC}:484)",511:f"log ({EC}:510)",530:"nothing",
545:f"counter nullReasonAggregate family_filter_mismatch ({EC}:536-543)",615:f"log ({EC}:614) + counter ({EC}:613)",
671:f"counter ({EC}:639-649) + row ({EC}:655)",695:f"counter ({EC}:692-694)",
812:f"counter ({EC}:793-798) + row ({EC}:800); invalid_atr also log ({EC}:791)",891:f"counter ({EC}:889) + log ({EC}:890)",
930:f"counter ({EC}:896-907) + row ({EC}:910)",984:f"counter ({EC}:935-958) + row ({EC}:959)",
1032:f"counter ({EC}:998-1009) + row ({EC}:1015)",1087:f"log ({EC}:1055) + counter ({EC}:1056-1063) + row ({EC}:1070)",
1127:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",1136:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",
1152:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",1159:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",
1168:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",1174:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",
1201:f"log + counter + row (_xRefuseBooking, {EC}:1103-1122)",1500:f"row ({EC}:1308 admitted archive; {VR}:5411 trade insert) + counter + log ({EC}:1477) for a candidate that opens; error path log ({EC}:1498)"}

def handler_for(line):
    m=re.search(r'catch ([\w./-]+):(\d+)',line)
    f,n=(m.group(1),int(m.group(2))) if m else (None,None)
    if f==EC: return {1496:E1496,670:E670,1435:E1435}[n]
    if f==AD: return {298:D298,278:D278}[n]
    raise KeyError(line)

def r1r2(sec,n,line):
    if sec=='X2.3#1':
        return (f"T: the throw leaves computeContext (-> R3: {EC}:417, {VR}:6394, {SO}:2746 / :3781). It does not depend on the macro modifier",
                f"contained (terminates at {EC}:420: dropped) for the xStock caller", f"log ({EC}:419) + counter ({EC}:418)")
    if sec in ('X3.2#2',):
        return (f"S: caught at server/asset_classes/xstock_spot/fill-safety-config.ts:101: value = null (cached 5 s), so callers refuse",
                f"decision: {AD}:202 (and server/services/passive-archive/equity-spot-archiver.ts:644)", "log (server/asset_classes/xstock_spot/fill-safety-config.ts:102)")
    if sec.startswith('X3.7#2') or sec.startswith('X3.7#3') or sec=='X3.9#2':
        note=''
        if sec=='X3.7#2' or (sec=='X3.7#3' and n>=1995): note=f". With ATR absent this line is not reached (return null at {SO}:1665)"
        tab={1995:C2020,2059:C2088,2060:C2088,2188:C2222}
        if n in tab: a,b,c=tab[n]; return (a+note,b,c)
        if n==1124: return (f"S: caught at {SO}:1138 (empty catch): sqeRegimeStability stays undefined",f"decision: {SO}:1388 (SQE evaluate input)","nothing")
        if n==1378: return (f"P: _birthPriced self-catches and returns ok:false with reason ({SO}:402-403), so no throw reaches this line",f"decision: {SO}:1388 (SQE evaluate, priced field)","nothing at the catch")
        if n==1388: return (f"T: no try here; leaves buildSizedSignalForStrategy (-> R3; xStock path: {AD}:298)",f"contained (terminates at {AD}:301: dropped) for the xStock dispatch path",f"counter ({AD}:300) + log ({AD}:301)")
        if n in (1410,1412): return (f"R: caught at {SO}:1424: warn; _exploAdmit stays null so the normal SQE reject applies",f"decision: {SO}:1429 (the !sqeResult.passed && !_exploAdmit check)",f"log ({SO}:1425)")
        if n in (1528,1531): return (f"R: caught at {SO}:1542: fail-closed, return null ({SO}:1549); signal not queued",f"contained (terminates at {SO}:1549: dropped)",f"log ({SO}:1547) + counter ({SO}:1548)")
        if n==1621: return (f"T: leaves buildSizedSignalForStrategy (-> R3; xStock path: {AD}:298)",f"contained (terminates at {AD}:301: dropped) for the xStock dispatch path",f"counter ({AD}:300) + log ({AD}:301)")
        raise KeyError(line)
    a,b,c=handler_for(line)
    if sec.startswith('X3.1'):
        ex={'X3.1#1':176,'X3.1#2':186,'X3.1#3':192}[sec]
        a+=f". Not reached when the site's input is absent (return at {AD}:{ex})"
    if sec=='X3.2#1': a+=f". Not reached when the config is absent (return at {AD}:204)"
    if sec=='X3.4#1' and n>=239: a+=f". Not reached when confidence is absent (throw at {AD}:234)"
    if sec=='X3.5#1': a+=f". Not reached when the strategy is unknown (throw at {AD}:239)"
    if sec=='X2.6#1': a+=f". Not reached when no strategies (return at {EC}:511)"
    return (a,b,c)

def r3(sec,f,n,line):
    if '[test]' in line: return "test caller"
    if sec=='X2.2#1':
        if n==77: return "P: import only, not a call"
        return f"P: the function cannot reject on an undefined propagatedDbs (optional chaining, server/asset_classes/xstock_spot/detect-indicators.ts:31-33); a throw would land at {EC}:1496 (counter + log)"
    if sec=='X2.3#1':
        return {(VR,1680):f"T: no try in generatePhase10Signal; the rejection goes to its caller {VR}:6121, inside the try whose catch {VR}:6394 warns per pair ({VR}:6395)",
        (VR,5875):f"T: caught at {VR}:6394: console.warn, this pair is skipped",
        (SO,2585):f"T: caught at {SO}:2746: patternEvalErrors++ and console.error",
        (SO,2889):f"T: caught at {SO}:3781: console.error ({SO}:3790), returns the signals built so far",
        (EC,416):f"R: caught at {EC}:417: counters.errors++, warn, return ({EC}:418-420)"}[(f,n)]
    if sec.startswith('X2.') and f.endswith('scanner.ts'):
        return f"P: line 753 is the import binding; the call is server/asset_classes/xstock_spot/scanner.ts:947. The function self-catches at {EC}:1496, so only a throw ahead of the try at {EC}:365 would reach scanner.ts:1156 (diag.lastError/errorCount + console.error)"
    if sec=='X3.2#2':
        if f.endswith('equity-spot-archiver.ts'):
            if n==33: return "P: import only, not a call"
            return "P: the resolver never rejects (catch fill-safety-config.ts:101); null -> config-missing alert and return (server/services/passive-archive/equity-spot-archiver.ts:644-646). A rejection would be unhandled: the tick is launched with void at equity-spot-archiver.ts:682"
        if n==40: return "P: import only, not a call"
        return f"P: the resolver never rejects (catch fill-safety-config.ts:101); null -> refused at {AD}:202. A rejection would land at {AD}:298"
    if sec.startswith('X3.') and f==EC:
        if n==76: return f"P: import only, not a call (the call is {EC}:1444)"
        return f"T: not awaited (void), so the catch at {EC}:1496 cannot receive a rejection; the function self-catches at {AD}:298 and resolves"
    if sec=='X2.10#1': return r3cost(f,n)
    if sec in ('X3.9#1',):
        return f"P: absent DBS returns undefined, no rejection ({SO}:392); a throw from the thunk (getCachedContext) would leave buildSizedSignalForStrategy to its callers (xStock: {AD}:298)"
    if f==SO:
        base=" An absent input at this site produces no rejection by itself."
        if n==607: return f"T: returned promise; a rejection goes to the dispatchExternalSignal caller, caught at {AD}:298." + base
        if n==616: return "T: returned promise; a rejection goes to whoever awaits buildObservedSizedSignal." + base
        if n==618: return f"T: .then rejection handler at {SO}:623 records evaluation_end build_error and rethrows." + base
        return f"T: caught at {SO}:3781: observe events + console.error ({SO}:3790); signals gathered so far are returned." + base
    raise KeyError(line)

def r3cost(f,n):
    if f.endswith('cost-model.ts'): return "P: no rejection for an absent measured spread; computePairFrictionIndex has no try, a throw passes to its callers"
    imp={'server/core/calculations/expectancy.ts':[37],'server/services/telemetry-aggregator.ts':[39],'server/services/fill-econ-inputs.ts':[9],
      'server/services/vts-service.ts':[30],'server/services/trailing-exit-controller.ts':[27],VR:[85],'server/core/rtb/ready_to_buy_service.ts':[77,801],SO:[203],EC:[95]}
    if n in imp.get(f,[]): return "P: import/reference only, not a call"
    p="P: absent measured spread raises nothing (static fallback, cost-model.ts:251). "
    d={('server/core/calculations/expectancy.ts',584):"A throw would leave evaluateTradeExpectancy (no try at the call)",
    ('server/services/telemetry-aggregator.ts',1023):"A throw would leave getRankedPairs (no try at the call)",
    ('server/services/fill-econ-inputs.ts',42):"A throw would leave resolveFillEconInputs to its callers",
    ('server/services/trailing-exit-controller.ts',1124):"A throw would leave updatePosition (no try at the call)",
    (VR,2168):f"A throw would leave generatePhase10Signal and be caught at {VR}:6394",
    (VR,5291):f"A throw is caught at {VR}:5293 and yields undefined pairFriction",
    ('server/core/rtb/ready_to_buy_service.ts',815):"A throw would leave the refresh method (no try at the call)",
    (SO,1209):f"A throw would leave buildSizedSignalForStrategy (xStock dispatch: {AD}:298)",
    (SO,2237):f"A throw would leave buildSizedSignalForStrategy (xStock dispatch: {AD}:298)",
    (SO,3740):f"A throw would leave the filter callback into the catch at {SO}:3781",
    (EC,819):f"A throw would land at {EC}:1496"}
    return p+d[(f,n)]

# ---------- R4a: returns (ARM,SINK,R6)
def r4(sec,f,n,line):
    nr=lambda why,s="none: line not reached": (f"none: {why}", s, "nothing")
    if sec=='X2.3#1':
        return ("S: v undefined (no row) or non-finite -> 1.0 substituted (a cold-cache throw gives 1.0 through the catch at server/services/market-context-engine.ts:1358-1360)",
          "decision: server/core/metrics/market-regime.ts:359 (confidence * macroModifier); also durable pair-scan row, server/services/market-context-engine.ts:1588",
          "row (server/services/market-context-engine.ts:1588 records macro_modifier_value = 1.0); no log or counter at the site")
    if sec=='X2.5#1' and n==834:
        return ("S: DI undefined -> the kernel default 50 is used (server/core/calculations/net-expectancy-kernel.ts:97, :116)",
          f"decision: {EC}:895 (fill-policy admit on the net EV computed with DI 50)", "row (trade record kernelDiProvenance 'defaulted', server/services/vts-runner.ts:5323); nothing at the site")
    if sec=='X2.5#1' and n==1234:
        return (f"S: realDiAtOpen = laneRealDi ?? null -> null", f"durable: {VR}:5411 (insertOpenTrade, via {EC}:1393)", "row (null realDiAtOpen)")
    if sec=='X2.5#2':
        if n==872: return ("S: undefined DI passed to decideMakerTaker; the kernel uses default 50 (server/core/calculations/net-expectancy-kernel.ts:97, :116; xStock lanes are never 'quant-strong_trend')",
            f"decision: {EC}:895 (fill-policy admit), then {EC}:934 (net EV floor)", "row (trade record kernelDiProvenance 'defaulted'); nothing at the site")
        return ("P: kernelDiInputAtOpen = undefined is passed to the record; registerOpenVtsTrade stamps the default 50 with provenance 'defaulted' (server/services/vts-runner.ts:5304, :5322-5323)",
            f"durable: {VR}:5411 (via {EC}:1393)", "row (kernelDiProvenance 'defaulted')")
    if sec=='X2.5#3':
        if n==1393: return ("S: the register call receives DI undefined / realDiAtOpen null; it stamps kernelDiInputAtOpen = 50, provenance 'defaulted' (server/services/vts-runner.ts:5304, :5322-5323)",
            f"durable: {VR}:5411 (insertOpenTrade)", f"row ({VR}:5411) + log (server/services/vts-runner.ts:5430)")
        fld={1341:'entryPrice',1342:'takeProfit',1343:'stopLoss',1344:'positionSize',1345:'quantity',1347:'signalType',1348:'patternType',1349:'pool',1363:'pairDirectionalBias',1365:'pairDirectionalBiasScore',1368:'regimeConfidenceRaw',1369:'macroModifierValue',1370:'phase',1371:'phaseAgeSeconds',1375:'atrAtOpen',1383:'regimeConfidenceModulated'}[n]
        return (f"none: reads xOpenTrade.{fld}, which DI does not set", f"durable: {EC}:1308 (admitted archive row; no DI field among those read)", "row")
    if sec=='X2.6#1':
        if n==1498: return nr("only formats the pair-error log line; the empty-strategy path returns without throwing")
        return nr(f"unreachable from the site: {EC}:511 (the empty set returns first)")
    if sec=='X2.7#1':
        return ("S: pattern DNA fields absent from the detected pattern are replaced by candle-derived values or constants (server/asset_classes/xstock_spot/eval-cycle.ts:573-583: parentHigh/Low, compressionRatio 0.5, pinbarLow, engulfingLow, engulfRatio 1.0, hasGap false, recoveryRatio 0); aPoint/bPoint/cPoint stay undefined (:584-587). Assumed absent input = the metadata DNA fields; with no pattern at all the input is null (:589)",
            f"decision: {EC}:602 (callStrategyDetect)", "nothing (no log or counter marks a substitution)")
    if sec=='X2.9#1':
        drop=f"durable: {EC}:800 (target_normalizer reject row)"
        r6=f"log ({EC}:791) + counter ({EC}:793-798) + row ({EC}:800)"
        if n==782: return ("R: with geometry and RR ok, absent ATR gives ok:false reason invalid_atr (server/core/calculations/signal-target-normalizer.ts:116-119) so this branch is taken and drops; if RR is below minimum the reason is rr_below_min instead (:111-113) and is tagged",drop,r6)
        if n==783: return ("R: for invalid_atr this condition is false, so the validity-drop else branch runs",drop,r6)
        if n in (786,787): return nr("only on rr_below_min/unreachable; with absent ATR the reason here is invalid_atr (the rr_below_min tag arm is not decided by ATR)")
        if n==790: return ("R: true for invalid_atr -> wiring-bug console.error",f"contained (terminates at {EC}:791: dropped)",f"log ({EC}:791)")
        if n==797: return ("R: _b3xNull = 'target_invalid_atr'",f"contained (terminates at {EC}:798: dropped) apart from the in-memory reason tally",f"counter ({EC}:798)")
        if n==804: return ("R: reason invalid_atr is written on the reject row",drop,f"row ({EC}:800)")
    if sec=='X2.10#1':
        return (f"none: unreachable for xstock_spot: {AD and 'server/core/math/cost-model.ts'}:251 (return inside the xstock branch)","none: line not reached","nothing")
    if sec=='X3.2#1':
        if n==202: return (f"R: !safety true -> _configClosedSkips++ and return ({AD}:203-204)",f"contained (terminates at {AD}:204: dropped)",f"counter ({AD}:203, server/routes.ts:13349) + log from the resolver (fill-safety-config.ts:88 or :102)")
        return nr(f"unreachable from the site: diverted at {AD}:202 (returns at :204)")
    if sec=='X3.2#2':
        if n==87: return ("R: missing.length > 0 -> value = null, fail-closed (absent keys)",f"decision: {AD}:202","log (server/asset_classes/xstock_spot/fill-safety-config.ts:88)")
        return ("none: only formats the log line naming the missing keys","contained (terminates at server/asset_classes/xstock_spot/fill-safety-config.ts:90: dropped)","log (server/asset_classes/xstock_spot/fill-safety-config.ts:88)")
    if sec in ('X3.4#1','X3.5#1'):
        t=234 if sec=='X3.4#1' else 239
        if n==301: return ("none: only formats the error log line (reached through the catch at :298)",f"contained (terminates at {AD}:301: dropped)",f"log ({AD}:301)")
        if sec=='X3.4#1' and n in (238,239):
            return nr(f"unreachable from the site: {AD}:234 throws first")
        return nr(f"unreachable from the site: {AD}:{t} throws first")
    if sec=='X3.7#1':
        return ("P: input.atr undefined -> marketContext.atr undefined, and this sizingContext carries no atr either; both are passed on",
            f"decision: {SO}:1642-1646 (target gate, via {SO}:1641)", f"log ({SO}:1658 or :1660) + counter ({SO}:1664)")
    if sec=='X3.7#2':
        if n==1645: return ("R: atr NaN -> gate returns ok:false (invalid_atr when geometry and RR pass, else invalid_geometry / rr_below_min) -> return null at :1665",
            f"decision: {SO}:1642-1646 (target gate)", f"log ({SO}:1658 or :1660) + counter ({SO}:1664)")
        return ("none: recordNormalizerAtr discards a non-finite ATR (server/strategies/guard-eval-tracker.ts:224)","contained (terminates at server/strategies/guard-eval-tracker.ts:224: dropped)","nothing")
    if sec=='X3.7#3':
        return nr(f"unreachable from the site when ATR is absent: diverted at {SO}:1654 (the same ?? expression at :1641 refuses at :1665)")
    if sec=='X3.9#2':
        if n==1242: return ("P: undefined dbsScore passed to decideMakerTaker; the kernel reads it only when sourcePool === 'quant-strong_trend' (server/core/calculations/net-expectancy-kernel.ts:112-114, absent -> 0) and xStock lanes are 'xstock-*' or 'pattern', so nothing changes",
            f"decision: {SO}:1260 (fill-policy admit; value unaffected)", "nothing")
        return ("P: ?? null -> dbsScoreAtQueue = null on sqeSignalInput", "durable: server/core/rtb/ready_to_buy_service.ts:3048 (upsertRtbSignal; field set at :3030)", "row (null dbsScoreAtQueue)")
    raise KeyError((sec,line))

# ---------- R5: (ARM,R6)
def r5(sec,f,n,line):
    return tuple(x.replace(' -> takes ',' → takes ') for x in _r5(sec,f,n,line))
def _r5(sec,f,n,line):
    if sec=='X2.2#1':
        if n==29: return ("P: undefined propagatedDbs -> dbsScore/dbsCategory/dbsSlope are undefined on the copy, passed to callStrategyDetect (eval-cycle.ts:602); detectDbsScoreOf gives null (detect-indicators.ts:39)",
            f"row ({EC}:665 and other archive features record detectDbsScore null); dbsCarriedEvals not incremented ({EC}:597-600)")
        return ("unreachable from the site: server/asset_classes/xstock_spot/detect-indicators.ts:29","nothing")
    if sec=='X2.3#1':
        if n==1602: return ("S: context is returned with regime confidence computed from modifier 1.0","row (pair-scan archive server/services/market-context-engine.ts:1588); no log/counter")
        if n==1603: return ("unreachable from the site: server/services/market-context-engine.ts:1602","nothing")
        return (f"P: this throw's condition does not read the macro modifier; if it fires it is independent of the absence","log + counter at the xStock caller (eval-cycle.ts:418-419)")
    if sec in ('X2.5#1','X2.5#2','X2.5#3'):
        if n==485: return ("P: exit condition (eval-cycle.ts:483) does not read laneRealDi; a null DI skips the IMF DI screen (imf-evaluator.ts 'DI !== null &&'), so it does not empty lanes",EVAL_R6[n])
        if n in (930,984): return (f"S: condition reads the net EV computed with the default DI 50, so the outcome at this exit is decided on the stand-in",EVAL_R6[n])
        if n==1087: return ("S: the taker fallback check at eval-cycle.ts:1051 reads takerNetEV computed with default DI 50",EVAL_R6[n])
        if n==1500: return ("S: the candidate proceeds and can open on the default-50 EV, recording realDiAtOpen null" if sec!='X2.5#1' else "S: the pair proceeds; any trade is decided on default-50 EV and records realDiAtOpen null",EVAL_R6[n])
        return ("P: this exit's condition does not read DI; taken or not regardless of the absence",EVAL_R6[n])
    if sec=='X2.6#1':
        if n==511: return ("R: empty strategy set -> log and return; nothing is evaluated for the pair",EVAL_R6[n])
        return (f"diverted at {EC}:509 (empty set -> condition true) -> takes return {EC}:511","nothing")
    if sec=='X2.7#1':
        if n==615: return ("S: detect consumes the substituted fields; this exit is taken only if detect throws (:612)",EVAL_R6[n])
        if n==671: return ("S: substituted fields feed detect; a null signal (:638) is counted and archived",EVAL_R6[n])
        if n in (695,812,891,930,984,1032,1087,1152,1159,1168,1174,1201):
            return ("S: this exit's condition reads the levels detect built from the substituted fields",EVAL_R6[n])
        if n in (1127,1136): return ("P: the condition reads the effective mode and ask quote, not the DNA fields (they reach it only through the EV-chosen mode)",EVAL_R6[n])
        if n==1500: return ("S: fallthrough after the loop; a candidate built from substituted fields may have opened",EVAL_R6[n])
    if sec=='X2.9#1':
        if n==812: return ("R: absent ATR (RR ok) -> invalid_atr -> counted, archived, continue",EVAL_R6[n])
        if n==1500: return ("R: after the continue at 812 the loop ends and the function falls through; nothing opens for that candidate","nothing")
        return (f"diverted at {EC}:783 (absent ATR with RR at or above minimum -> reason invalid_atr -> drop) -> takes exit {EC}:812; reached only via the tagged rr_below_min arm, whose verdict ATR does not decide",EVAL_R6[n])
    if sec=='X2.10#1':
        if n==249: return ("diverted at server/core/math/cost-model.ts:248 (absent sample -> measured null, condition false) -> takes return cost-model.ts:251","nothing")
        if n==251: return ("S: class static default spread is returned, tagged spreadSource 'static_fallback'","nothing at the site; row costSpreadFraction on an xStock trade (eval-cycle.ts:1261); spreadSource reaches a refusal log at active-execution-engine.ts:2921")
        return ("unreachable from the site: server/core/math/cost-model.ts:251","nothing")
    if sec=='X3.1#1':
        if n==176: return ("R: engine inactive or context absent -> return (counter only)",f"counter ({AD}:175, server/routes.ts:13349)")
        return (f"unreachable from the site: {AD}:176","nothing")
    if sec=='X3.1#2':
        if n==186: return ("R: xstock_spot class gate off -> return",f"counter ({AD}:185) + gate stats ({AD}:183)")
        return (f"unreachable from the site: {AD}:186","nothing")
    if sec=='X3.1#3':
        if n==192: return ("R: no paper orchestrator -> warn and return",f"log ({AD}:191) + counter ({AD}:190)")
        return (f"unreachable from the site: {AD}:192","nothing")
    if sec=='X3.2#1':
        if n==204: return ("R: config null -> counted and return",f"counter ({AD}:203) + log (fill-safety-config.ts:88/:102)")
        return (f"diverted at {AD}:202 (safety null -> return at 204) -> takes return {AD}:204","nothing")
    if sec=='X3.2#2':
        if n==106: return ("R: returns null (cached 5 s), callers fail closed","log (fill-safety-config.ts:88); caller: counter (active-dispatch.ts:203) or alert (equity-spot-archiver.ts:645)")
        return ("unreachable from the site: server/asset_classes/xstock_spot/fill-safety-config.ts:106","nothing")
    if sec=='X3.4#1':
        if n==234: return ("T: throws to the catch at :298",f"counter ({AD}:300) + log ({AD}:301)")
        if n==303: return ("T: reached after the catch at :298-301 handles the throw; the function resolves",f"counter ({AD}:300) + log ({AD}:301)")
        return (f"diverted at {AD}:233 (confidence absent -> throw at :234) -> takes throw {AD}:234","nothing")
    if sec=='X3.4#2':
        return ("R: fallthrough after the catch counts and logs the failure; the dispatch is dropped",f"counter ({AD}:300) + log ({AD}:301)")
    if sec=='X3.5#1':
        if n==239: return ("T: throws to the catch at :298",f"counter ({AD}:300) + log ({AD}:301)")
        if n==303: return ("T: reached after the catch at :298-301 handles the throw",f"counter ({AD}:300) + log ({AD}:301)")
        return (f"diverted at {AD}:238 (unknown strategy -> throw at :239) -> takes throw {AD}:239","nothing")
    if sec=='X3.7#1':
        return (f"P: the function falls through normally; the orchestrator returns null and _dispatched++ still runs ({AD}:297)",f"counter ({AD}:297); refusal log/counter in the orchestrator ({SO}:1658-1664)")
    if sec=='X3.7#2':
        if n==1665: return ("R: absent ATR fails the gate -> return null",f"log ({SO}:1658 or :1660) + counter ({SO}:1664)")
        return (f"diverted at {SO}:1654 (absent ATR -> !_b2.ok) -> takes return {SO}:1665","nothing")
    if sec=='X3.7#3':
        return (f"diverted at {SO}:1654 (absent ATR -> !_b2.ok) -> takes return {SO}:1665","nothing")
    if sec=='X3.9#1':
        if n==392: return ("P: xStock takes the thunk; an absent cached DBS returns undefined","nothing")
        return (f"unreachable from the site: {SO}:392","nothing")
    if sec=='X3.9#2':
        info={1221:(1216,f"log ({SO}:1219) + counter ({SO}:1220)"),1297:(1261,f"log ({SO}:1262) + counter/row (refusal capture, {SO}:1272)"),
          1316:(1313,f"log ({SO}:1314) + counter ({SO}:1315); crypto-only condition ({SO}:1305)"),1510:(1429,f"log ({SO}:1430) + row (SQE refusal capture, {SO}:1440)"),
          1540:(1536,f"log ({SO}:1535) + counter ({SO}:1539)"),1549:(1542,f"log ({SO}:1547) + counter ({SO}:1548)"),
          1621:(1619,f"counter ({AD}:300) + log ({AD}:301) on the xStock path"),1665:(1654,f"log ({SO}:1658/:1660) + counter ({SO}:1664)"),
          2296:(None,"nothing at the exit; queued row via ready_to_buy_service.ts:3048"),2297:(None,"nothing")}
        c,r6=info[n]
        if n==2297: return (f"unreachable from the site: {SO}:2296","nothing")
        if n==2296: return ("P: the sized signal is returned; its queued row carries dbsScoreAtQueue null",r6)
        return (f"P: the condition at {SO}:{c} does not read resolvedDbsScoreAtQueue; taken or not regardless of the absence",r6)
    raise KeyError((sec,line))

OOF={
'X2.2#1':f"detectIndicators is read by callStrategyDetect (eval-cycle.ts:602) and buildBarProvenance (:630-637); how each strategy treats an undefined dbsScore is in the strategy files (not enumerated).",
'X2.3#1':"context.regime.confidence travels to callers, incl. eval-cycle.ts:1299-1300 (regimeConfidence fields) and the correlation alternate at eval-cycle.ts:1423; other consumers not enumerated.",
'X2.5#1':"realDiAtOpen / kernelDiInputAtOpen persist on the trade record (vts-runner.ts:5319-5323) and are read by close-time code (vts-runner.ts:3597-3605).",
'X2.5#2':"as for X2.5#1; maybeOpenTwin copies the registered chosen record for the twin (vts-runner.ts, maybeOpenTwin).",
'X2.5#3':"the registered record is held in openVirtualTrades and re-read by maybeOpenTwin (vts-runner.ts); persisted-row consumers not enumerated.",
'X2.6#1':"not enumerated",
'X2.7#1':"strategySignal levels/metadata built from the substituted fields flow to the trade record and dispatchXstockActiveSignal (eval-cycle.ts:1444-1458).",
'X2.9#1':f"atrAtOpen on the trade record (eval-cycle.ts:1278) and atr on the dispatch call (eval-cycle.ts:1453 area) read the same mceContext.indicators.atr; the dispatch is not reached when the candidate is dropped.",
'X2.10#1':"costMetrics flows into the fill-econ inputs (fill-econ-inputs.ts:42) and the RTB refresh (ready_to_buy_service.ts:815); spreadSource is read in core/trading/fill-economics.ts:193.",
'X3.1#1':"_dormantSkips is read by getXstockActiveDispatchStats (active-dispatch.ts:59) -> server/routes.ts:13349.",
'X3.1#2':"_classDormantSkips is read through getXstockActiveDispatchStats (server/routes.ts:13349); gate stats by trading-state-sync getAssetClassGateStats.",
'X3.1#3':"_noOrchSkips is read through getXstockActiveDispatchStats (server/routes.ts:13349).",
'X3.2#1':"_configClosedSkips read via getXstockActiveDispatchStats (server/routes.ts:13349).",
'X3.2#2':"the module cache _cache holds the null for 5 s, so other callers (equity-spot-archiver.ts:643) see the same null.",
'X3.4#1':"not enumerated",
'X3.4#2':"_dispatchErrors read via getXstockActiveDispatchStats (server/routes.ts:13349).",
'X3.5#1':"not enumerated",
'X3.7#1':"sizingContext fields are read inside buildSizedSignalForStrategy (atr at signal-orchestrator.ts:1490 area, :1641, :1772).",
'X3.7#2':"not enumerated",
'X3.7#3':"the metadata atr is carried on the RTB row to the engine (not reached when the gate refuses); engine reads not enumerated.",
'X3.9#1':"the return value is consumed at signal-orchestrator.ts:1177 (see X3.9#2).",
'X3.9#2':"dbsScoreAtQueue on the RTB row is read by ready_to_buy_service.ts:775/:870/:2363/:2601, active-execution-engine.ts:7554/:7852 and fill-econ-inputs.ts:35.",
}
CANNOT={
'X2.5#1':"whether a null DI from the IMF occurs live (needs under 20 bars); run-time frequency is not readable from code.",
'X2.7#1':"which DNA fields scanPatterns actually omits for each pattern type (pattern detector not read).",
'X2.9#1':"whether mceContext.indicators.atr can be absent or zero at run time.",
'X2.10#1':"which of the many callers runs first at run time; test-file callers are not traced.",
'X3.2#2':"behavior of getModuleConstants on a partially warm cache (not read).",
'X3.4#1':"how getPredictiveConfidence could yield an absent value (not read).",
}

def cannot(sec): return CANNOT.get(sec,"nothing beyond run-time behavior that grep-based reading cannot show.")

out_lines=[];sec=None;bad=[]
def close():
    global sec
    if sec:
        while out_lines and out_lines[-1]=='': out_lines.pop()
        out_lines.append(f"R4 out-of-function: {OOF[sec]}")
        out_lines.append(f"Cannot see: {cannot(sec)}")
        out_lines.append('')
mode=None
for line in src.split('\n'):
    if line.startswith('## '):
        close(); sec=line.split()[1]; out_lines.append(line); mode=None; continue
    m=re.match(r'\*\*(R\d[ab]?)',line)
    if m: mode=m.group(1)
    if '___' in line:
        ref=re.match(r'\s+- ([\w./-]+):(\d+)',line)
        f,n=ref.group(1),int(ref.group(2))
        if mode in('R1','R2'): ans=r1r2(sec,n,line)
        elif mode=='R3': ans=(r3(sec,f,n,line),)
        elif mode=='R4a': ans=r4(sec,f,n,line)
        elif mode=='R5': ans=r5(sec,f,n,line)
        else: raise KeyError(line)
        assert line.count('___')==len(ans),(sec,line,ans)
        parts=line.split('___')
        line=''.join(p+a for p,a in zip(parts,ans))+parts[-1]
    out_lines.append(line)
close()
open(out,'w',encoding='utf-8',newline='\n').write('\n'.join(out_lines))
