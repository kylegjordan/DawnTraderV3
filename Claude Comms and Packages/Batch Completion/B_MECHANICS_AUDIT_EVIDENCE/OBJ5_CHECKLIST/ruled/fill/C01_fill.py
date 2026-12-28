import re,sys
IN=sys.argv[1]; OUT=sys.argv[2]
F='server/services/fx5-scanner.ts'; SO='server/services/signal-orchestrator.ts'
MC='server/services/market-context-engine.ts'; MS='server/services/market-scanner.ts'
VT='server/services/vts-runner.ts'; AF='server/services/active-filter-pool.ts'
SE='server/services/strategy-engine.ts'

def L(f,n): return f'{f}:{n}'

# ---------- R1/R2 ----------
C1806=('R: catch logs "Scan error" and scanMode returns null; rest of the cycle skipped (%s)'%L(F,1807),
       'contained (terminates at %s: dropped)'%L(F,591),
       'log (%s)'%L(F,1807))
def r12_fx(n):
    if n==692: return ('S: catch sets contextFailed=true and leaves earlyContext null, giving passive=false and isEngineActive=false (%s)'%L(F,695),
        L(F,823)+' decision (passiveLearning=false and active_* rows reach the global filter; later %s clears the active pool)'%L(F,1164),
        'log (%s)'%L(F,694))
    if n==860: return ('S: inline .catch substitutes [] for active trades; does not reach the outer catch (%s)'%L(F,861),
        'contained (terminates at %s: dropped, only fills scanResult.activePoolCount, which the caller discards)'%L(F,591),
        'log (%s)'%L(F,861))
    if n==895: return ('S: silent catch leaves no ohlcDataMap entry, so LQ, VN and DI come from ticker data (%s)'%L(F,917),
        L(F,1342)+' decision (family IMF comparisons on the ticker-fallback metrics)',
        'log (%s, aggregate count only; the failed symbol is not named)'%L(F,921))
    if n==935: return ('S: silent catch leaves no ohlcDataMap entry, so the pattern-only pair gets DI=0, VN=0.6, ticker LQ and no DBS (%s)'%L(F,956),
        L(F,1271)+' decision (pattern IMF comparison)',
        'log (%s, aggregate count only)'%L(F,960))
    if n in (1697,1719): return ('R: catch logs "Scan error" and returns null after the pool was already populated; recordScanCompletion, 24h record and cycle count are skipped (%s)'%L(F,1807),C1806[1],C1806[2])
    return C1806
C2777=('R: catch sets scanOutcome=error, logs "Market evaluation error" and the function resolves; rest of the tick skipped (%s)'%L(SO,2779),
    'server/core/observability/entry-gate-evidence.ts:244 durable (scan_end evidence, only while an entry-gate window is open; otherwise contained at %s: out of scope)'%L(SO,2781),
    'log (%s)'%L(SO,2779))
def r12_so(n):
    if n in (2313,2325,2334,2352,2399,2407): return C2777
    if n==2405: return ('R: a MoneyHeldUnavailable is logged and the tick returns; any other error is rethrown to the outer catch (%s)'%L(SO,2406),
        'server/core/observability/entry-gate-evidence.ts:244 durable (scan_end, only while a window is open; otherwise contained at %s: out of scope)'%L(SO,2781),
        'log (%s; rethrow case %s)'%(L(SO,2409),L(SO,2779)))
    if n==2445: return ('R: per-symbol catch logs and skips the symbol; reached only if evaluateSymbol\'s own catch throws (%s)'%L(SO,2526),
        'contained (terminates at %s: dropped)'%L(SO,2526),'log (%s)'%L(SO,2526))
    if n in (2484,2518): return ('R: per-symbol catch logs; this signal and the symbol\'s remaining signals are not forwarded (%s)'%L(SO,2526),
        'contained (terminates at %s: dropped)'%L(SO,2526),'log (%s)'%L(SO,2526))
    if n in (2556,2724): return ('R: pattern-loop catch records pattern_error, counts patternEvalErrors and logs; the symbol\'s remaining patterns are skipped (%s)'%L(SO,2755),
        'server/core/observability/entry-gate-evidence.ts:267 durable (pattern_error evidence, only for planned evaluations; otherwise contained at %s: out of scope)'%L(SO,2761),
        'log + counter (%s, %s, total printed %s)'%(L(SO,2755),L(SO,2754),L(SO,2761)))
    if n==3333: return ('S: inner catch keeps the 1H patterns only (%s)'%L(SO,3352),
        L(SO,3416)+' decision (the 1H pattern list feeds buildPatternInputForStrategy at %s into the detect calls)'%L(SO,3377),'log (%s)'%L(SO,3352))
    if n==2808: return ('R: evaluateSymbol catch logs and returns the empty signals list (%s)'%L(SO,3790),
        'contained (terminates at %s: dropped, list is empty)'%L(SO,3793),'log (%s)'%L(SO,3790))
    return ('P: evaluateSymbol catch logs and returns the signals already collected; the NetEV filter at %s is skipped (%s)'%(L(SO,3731),L(SO,3790)),
        L(SO,2484)+' decision (any already-collected signals are forwarded to the signal callback; none collected means dropped)',
        'log (%s)'%L(SO,3790))
def r12_mc(n):
    return ('T: no try in computeContext, the throw leaves the function (→ R3)',
        'UNTRACED beyond %s'%L(MC,n) if False else 'contained (terminates at the R3 catches %s, %s, %s: dropped)'%(L(SO,2755),L(SO,3793),L(VT,6395)),
        'log (%s, %s, %s; xstock server/asset_classes/xstock_spot/eval-cycle.ts:419)'%(L(SO,2755),L(SO,3790),L(VT,6395)))

# ---------- R3 ----------
def r3(path,n):
    if path==F and n in (581,586):
        return 'R: the .catch logs and resolves undefined; it fires only if scanMode\'s own catch at %s throws (%s)'%(L(F,1806),L(F,582 if n==581 else 587))
    if path==F and n==621: return 'R: catch logs "initial scan error" and start() continues; fires only if scanMode\'s own catch throws (%s)'%L(F,624)
    if path==F and n==1408: return 'R: scanMode catch logs "Scan error" and returns null (%s)'%L(F,1807)
    if path==SO and n==490: return 'R: the .catch logs "First evaluation failed"; fires only for a throw outside evaluateMarket\'s try (%s)'%L(SO,491)
    if path==SO and n==495: return 'T: the async setInterval callback has no try, so a rejection is unhandled at the timer; only a throw outside evaluateMarket\'s try can reach it (%s)'%L(SO,495)
    if path==SO and n==2445: return 'R: per-symbol catch logs and skips the symbol; reached only if evaluateSymbol\'s own catch throws (%s)'%L(SO,2526)
    if path.endswith('unified-filter-gateway.ts'): return 'R: hydration catch logs "Pool hydration failed"; pool not hydrated (server/services/unified-filter-gateway.ts:184)'
    if '/tests/' in path: return 'test caller'
    if path==VT and n==1680: return 'R: the call is inside generatePhase10Signal, called at %s inside the per-pair try; the catch warns and skips the pair (%s)'%(L(VT,6121),L(VT,6395))
    if path==VT and n==5875: return 'R: per-pair catch warns and skips the pair (%s)'%L(VT,6395)
    if path==SO and n==2585: return 'R: pattern-loop catch counts patternEvalErrors, logs, and skips the symbol (%s)'%L(SO,2755)
    if path==SO and n==2889: return 'R: evaluateSymbol catch logs and returns the empty signals list (%s)'%L(SO,3790)
    if 'eval-cycle' in path: return 'R: counters.errors++ and a warn, then return for that symbol (server/asset_classes/xstock_spot/eval-cycle.ts:419)'
    raise Exception('r3 %s %s'%(path,n))

def none(reason,f,n,term=None,r6=None):
    return ('none: '+reason,'contained (terminates at %s: %s)'%(L(f,n),term or 'out of scope'), r6 or 'nothing')

# ---------- R5 helpers ----------
def div(cond_f,cond_n,what,takes):
    return 'diverted at %s (%s) → takes %s'%(L(cond_f,cond_n),what,takes)
def unr(f,n): return 'unreachable from the site: %s'%L(f,n)

FX5_ALL=[661,787,892,967,1292,1317,1329,1331,1342,1343,1344,1805,1808,1810]
FXI={787:'if (!familyRow), %s'%L(F,784),892:'volume24h or dailyRange null on the survivor, %s'%L(F,892),
 967:'lqMin or vnMax null on the quant row, %s'%L(F,965),1292:'no classified metrics for the pattern symbol, %s'%L(F,1292),
 1317:'family thresholds null, %s'%L(F,1313),1329:'strong_trend family and DBS below threshold, %s'%L(F,1329),
 1331:'non-strong family and DBS at or above threshold, %s'%L(F,1331),1342:'LQ below LQ_MIN, %s'%L(F,1342),
 1343:'VN above VN_MAX, %s'%L(F,1343),1344:'DI outside range, %s'%L(F,1344)}
FX6={787:'log (%s)'%L(F,785),892:'nothing',967:'log (%s)'%L(F,966),1292:'nothing',1317:'log (%s)'%L(F,1314),
 1329:'counter + log (%s excludedByRouting, %s)'%(L(F,1329),L(F,1355)),1331:'counter + log (%s excludedByRouting, %s)'%(L(F,1331),L(F,1355)),
 1342:'counter + log + row (%s; row only when engine active)'%L(F,1342),1343:'counter + log + row (%s; row only when engine active)'%L(F,1343),
 1344:'counter + log + row (%s; row only when engine active)'%L(F,1344),1805:'log (%s)'%L(F,1789),1808:'log (%s)'%L(F,1807),1810:'nothing',661:'log (%s)'%L(F,660)}
def indep(n,extra=''):
    return ('P: independent of the absent input, taken only on its own condition (%s)%s'%(FXI[n],extra), FX6[n])
def fall(): return (unr(F,1808),'nothing')
def throwret(): return ('R: throwing-read form only; catch at %s logs and returns null'%L(F,1806),FX6[1808])

# ---------- R4/R5 per section ----------
S={}
def sec(name): S[name]={'r4':{}, 'r5':{}, 'r4b':{}, 'out':'', 'cs':''}; return S[name]

# C1.1#1
s=sec('C1.1#1')
for n in [659]:
    s['r4'][n]=('R: row absent takes this branch, warns and returns null','contained (terminates at %s: dropped)'%L(F,591),'log (%s)'%L(F,660))
for n in [669,670,671,672,673,674,675,676,677,678,685,707,709,716,750,751,782,803,823,856,965,966]:
    s['r4'][n]=none('not reached when the row is absent (%s returns first)'%L(F,659),F,661,'dropped','log (%s)'%L(F,660))
s['r5'][661]=('R: absent filters row takes this exit (warn then return null)',FX6[661])
for n in FX5_ALL[1:12]:
    s['r5'][n]=(div(F,659,'row absent: warns and returns null','return at %s'%L(F,661)),FX6[661])
s['r5'][1805]=(div(F,659,'row absent: returns null','return at %s'%L(F,661)),FX6[661])
s['r5'][1808]=throwret(); s['r5'][1810]=fall()
s['out']='A missing row returns at %s before updateCurrentBatch (%s), enforcePassiveModeIfStopped (%s) and addSurvivors (%s): the VTS keeps the previous current batch (read at %s) and pool entries persist until their 5-minute TTL (%s).'%(L(F,661),L(F,1687),L(F,1164),L(F,1408),L(VT,3310),L(AF,307))
s['cs']='Whether getScreenerFilters can return a row with null fields was read from code only (storage.ts:1220 returns result or null); whether rows exist in the database was not checked.'

# C1.1#2
s=sec('C1.1#2')
s['r5']=dict(S['C1.1#1']['r5'])
ret661=L(F,661)
s['r4b']={
 301:('none: field initializer at construction, not affected by the row','contained (terminates at %s: out of scope)'%L(F,301),'nothing'),
 328:('P: the getter returns the previous cycle\'s diagnostics (or null before the first successful scan) because %s is not reached'%L(F,1513),L(VT,5782)+' decision (family tags used by the VTS; also server/routes/vts.ts:1484 response)','nothing'),
 302:('none: field initializer at construction','contained (terminates at %s: out of scope)'%L(F,302),'nothing'),
 357:('P: the history lacks this cycle; the prune just runs on the older entries','contained (terminates at server/routes/vts.ts:1485: out of scope, API read only)','nothing'),
 361:('P: the 24h rollup omits this cycle','contained (terminates at server/routes/vts.ts:1485: out of scope, API read only)','nothing'),
 289:('none: field initializer at construction','contained (terminates at %s: out of scope)'%L(F,289),'nothing'),
 290:('none: field initializer at construction','contained (terminates at %s: out of scope)'%L(F,290),'nothing'),
 1826:('P: paper cycle count is not incremented (%s not reached)'%L(F,1765),'contained (terminates at server/routes.ts:8276: out of scope, API read only)','nothing'),
 1827:('P: live cycle count is not incremented (%s not reached)'%L(F,1765),'contained (terminates at server/routes.ts:8276: out of scope, API read only)','nothing'),
}
s['out']=S['C1.1#1']['out']+' A stale lastScanDiagnostics also feeds %s (destination log).'%L(VT,5659)
s['cs']='Whether server/routes.ts:8276 reaches the getter at run time (optional call with fallback) was not traced.'

# C1.2#1
s=sec('C1.2#1')
s['r4']={
 695:('S: assigned only on the throwing or timeout form; a null context does not run it',L(F,823)+' decision (via passive=false at %s)'%L(F,700),'log (%s)'%L(F,694)),
 700:('S: passive=false is substituted both for a failed read (contextFailed) and for a null context (?? true negated)',L(F,823)+' decision (passiveLearning=false; active_* filter paths at %s)'%L(F,715),'log (%s)'%L(F,701)),
 701:('none: only formats a log line','contained (terminates at %s: out of scope)'%L(F,701),'log (%s)'%L(F,701)),
}
s['r5'][787]=('R: family skipped when its row is missing; absent context only selects the active_ path (%s)'%L(F,781),FX6[787])
for n in [892,967,1292,1317,1329,1331]: s['r5'][n]=indep(n)
for n in [1342,1343,1344]: s['r5'][n]=indep(n,'; isEngineActive is false here (%s), so no pre_filter row is written'%L(F,1145))
s['r5'][1342]=(s['r5'][1342][0],'counter + log (%s)'%L(F,1355)); s['r5'][1343]=(s['r5'][1343][0],'counter + log (%s)'%L(F,1355)); s['r5'][1344]=(s['r5'][1344][0],'counter + log (%s)'%L(F,1355))
s['r5'][1805]=('S: normal completion with passive=false and isEngineActive=false substituted (%s)'%L(F,1145),'log (%s, %s)'%(L(F,694),L(F,1146)))
s['r5'][1808]=(div(F,693,'context throw or timeout is caught; a null context does not throw','return scanResult at %s'%L(F,1805)),'log (%s)'%L(F,694))
s['r5'][1810]=fall()
s['out']='isEngineActive=false (%s) reaches enforcePassiveModeIfStopped(mode,false) (%s), which clears the active pool read by the orchestrator (%s), even if the engine is in fact running.'%(L(F,1145),L(F,1164),L(SO,2340))
s['cs']='The behaviour of enforcePassiveModeIfStopped was read by name and call site; a late-resolving getSystemContext after the 5s timeout is ignored.'

# C1.3#1
s=sec('C1.3#1')
stor=('none: a storage read of another row (vts_quant, family, strong_trend or active trades), unaffected by the pattern row','contained (terminates at %s: out of scope)'%L(F,716),'nothing')
pathsink=lambda what,n: (what,n)
def fld(txt,line,sink,r6='log (%s:985)'%MS):
    return (txt,sink,r6)
s['r4']={
 721:('R: row absent: logs CRITICAL; the pattern path is disabled this cycle',L(MS,974)+' decision (patternFilters undefined, so no pattern survivors reach the pool)','log (%s)'%L(F,722)),
 724:('P: row absent gives activePatternGlobalFilters=undefined',L(MS,974)+' decision (pattern global pass skipped)','log (%s, %s)'%(L(F,722),L(F,745))),
 725:('S: not evaluated when the row is absent (ternary at %s); a null minVolume parses to NaN and the volume floor rejects nothing'%L(F,724),L(MS,1035)+' decision','log (%s)'%L(MS,985)),
 726:('S: not evaluated when row absent; null maxBidAskSpread is NaN and the spread ceiling rejects nothing',L(MS,1043)+' decision','log (%s)'%L(MS,985)),
 731:('S: not evaluated when row absent; null minHistoryDays is NaN, NaN > 0 is false and the history filter is skipped',L(MS,1051)+' decision','log (%s)'%L(MS,985)),
 732:('S: not evaluated when row absent; null minPrice is NaN (not nullish, so the quant fallback is not used) and the price floor rejects nothing',L(MS,1018)+' decision','log (%s)'%L(MS,985)),
 733:('S: not evaluated when row absent; null maxPrice is NaN and the 100000 default is not applied, so the price ceiling rejects nothing',L(MS,1027)+' decision','log (%s)'%L(MS,985)),
 737:('S: not evaluated when row absent; null excludeStablecoins becomes undefined and the quant setting is used',L(MS,1011)+' decision','log (%s)'%L(MS,985)),
 738:('none: MIN_LIQUIDITY is declared but never read by the pattern pass (%s)'%L(MS,511),'contained (terminates at %s: dropped)'%L(MS,511),'nothing'),
 739:('none: MIN_MARKET_CAP is declared but never read by the pattern pass (%s)'%L(MS,512),'contained (terminates at %s: dropped)'%L(MS,512),'nothing'),
 750:('none: reads the vts_quant row or reuses filters, independent of the pattern row','contained (terminates at %s: out of scope)'%L(F,750),'nothing'),
 764:('R: row absent: patternConfigValid=false, pattern IMF skipped',L(F,1253)+' decision (patternPoolSurvivors=[])','log (%s)'%L(F,765)),
 769:('S: not evaluated when row absent (null); a null lqMin is NaN and every pattern pair fails the LQ comparison',L(F,1269)+' decision','log + row (%s; row only when engine active, %s)'%(L(F,1278),L(F,1273))),
 770:('S: not evaluated when row absent; a null vnMax is NaN and every pattern pair fails the VN comparison',L(F,1270)+' decision','log + row (%s; row only when engine active, %s)'%(L(F,1278),L(F,1273))),
 771:('S: not evaluated when row absent; a null diMin is NaN and every pattern pair fails the DI comparison',L(F,1271)+' decision','log + row (%s; row only when engine active, %s)'%(L(F,1278),L(F,1273))),
 782:stor,803:stor,856:stor,
}
for n in [787]: s['r5'][n]=('R: family skipped on its own condition, independent of the pattern row (%s)'%L(F,784),FX6[787])
for n in [892,967,1317,1329,1331,1342,1343,1344]: s['r5'][n]=indep(n)
s['r5'][1292]=(div(F,1288,'row absent: thresholds null (%s), the breakdown loop is skipped'%L(F,1245),'the code after the loop, to return scanResult at %s'%L(F,1805)),'log (%s)'%L(F,765))
s['r5'][1805]=('S: normal completion with the pattern path disabled (no pattern survivors)','log (%s, %s)'%(L(F,722),L(F,765)))
s['r5'][1808]=throwret(); s['r5'][1810]=fall()
s['out']='Pattern pool gets no entries (%s), so the orchestrator pattern loop (%s) and VTS pattern tagging (%s) see none. Null diMin etc. leave patternImfFailed counters at 0 while all pairs fail (%s).'%(L(F,1411),L(SO,2347),L(F,1653),L(F,1296))
s['cs']='Which pattern fields can be null in the real database was not checked; the NaN comparisons are reasoned from the code.'

# C1.4#1
s=sec('C1.4#1')
sf=lambda txt,sink: (txt,sink,'log (%s)'%L(F,814))
s['r4']={
 804:('P: row absent gives strongTrendFilters=undefined; DBS pre-routing disabled',L(MS,716)+' decision (DBS prefetch and strong-DBS global lane skipped)','log (%s)'%L(F,816)),
 805:sf('S: not evaluated when row absent; a null or empty minVolume is replaced by 250000',L(MS,857)+' decision'),
 806:sf('S: not evaluated when row absent; a null or empty minPrice is replaced by 0.01',L(MS,858)+' decision'),
 807:('none: strongTrendFilters.maxPrice is not read by the scanner (only minVolume, minPrice, maxBidAskSpread, minHistoryDays at %s-860)'%L(MS,857),'contained (terminates at %s: dropped)'%L(F,807),'nothing'),
 808:sf('S: not evaluated when row absent; a null or empty maxBidAskSpread is replaced by 1.50',L(MS,859)+' decision'),
 809:sf('S: not evaluated when row absent; a null minHistoryDays is replaced by 21',L(MS,860)+' decision'),
 810:('none: strongTrendFilters.minLiquidity is not read by the scanner','contained (terminates at %s: dropped)'%L(F,810),'nothing'),
 811:('none: strongTrendFilters.minMarketCap is not read by the scanner','contained (terminates at %s: dropped)'%L(F,811),'nothing'),
 856:('none: active-trades storage read, unaffected by the strong_trend row','contained (terminates at %s: out of scope)'%L(F,856),'nothing'),
}
for n in [892,967,1292,1329,1342,1343,1344]: s['r5'][n]=indep(n)
s['r5'][1317]=('R: the strong_trend family row is the same path (%s), so with it absent that family is skipped here'%L(F,781),FX6[1317])
s['r5'][1331]=('R: with DBS computed by the fallback at %s, strong-DBS pairs are excluded from the four non-strong families here'%L(F,1083),FX6[1331])
s['r5'][1805]=('S: normal completion with strong-DBS global routing disabled','log (%s)'%L(F,816))
s['r5'][1808]=throwret(); s['r5'][1810]=fall()
s['out']='strongTrendFilters undefined also skips the DBS prefetch (%s), so scanner survivors carry dbsScore from an empty cache (%s) and fx5 recomputes DBS itself only with 20 or more candles (%s); if the active_strong_trend row is absent the family loop also skips strong_trend (%s) while the other four reject strong pairs (%s).'%(L(MS,716),L(MS,921),L(F,1083),L(F,1313),L(F,1331))
s['cs']='Run-time dbsCache contents on a warm process were not observed; the two strong_trend reads use the same path string (%s, %s) so absence is assumed shared.'%(L(F,802),L(F,781))

# C1.5#1
s=sec('C1.5#1')
s['r4']={
 1087:('S: overwrites the 0 default with the local recompute when the survivor lacked dbsScore, OHLC has 20+ candles and ATR>0',L(F,1327)+' decision (family routing)','log (%s)'%L(F,1104)),
 1094:('S: slope taken from the local recompute in the same fallback branch',L(SO,2889)+' decision (via pool entry at %s)'%L(F,1408),'nothing'),
 1104:('none: only formats a log line','contained (terminates at %s: out of scope)'%L(F,1104),'log (%s)'%L(F,1104)),
 1122:('S: returns dbsScore=0 when both the pre-compute and the fallback are absent',L(F,1327)+' decision (isStrongBullDbs false)','log (%s)'%L(F,1104)),
}
s['r5']={1112:('S: always returns; the object carries dbsScore 0, category NEUTRAL, slope 0, atr 0 when absent','log (%s)'%L(F,1104)),
 1137:(unr(F,1112),'nothing')}
s['out']='dbsScore/category/slope go into the pool entry via addSurvivors (%s) and on to MCE as propagatedDbs (%s); a substituted 0 is finite so the MCE hard contract at %s does not fire.'%(L(F,1408),L(SO,2889),L(MC,1299))
s['cs']='Whether survivors ever arrive without dbsScore at run time was not observed. The caller is Array.map in scanMode (%s), so a throw would reach the catch at %s.'%(L(F,979),L(F,1806))

# C1.5#2
s=sec('C1.5#2')
s['r4']={
 1327:('S: absent DBS is 0, so isStrongBullDbs=false',L(F,1331)+' decision (family routing)','log (%s)'%L(F,1355)),
 1638:('S: second read of dbsScore, absent becomes 0',L(F,1653)+' decision (pattern tag not excluded)','nothing'),
 1639:('S: isStrongBullDbs=false, so the pair is not kept out of the pattern tag',L(F,1687)+' decision (VTS current batch)','nothing'),
}
s['r5'][1329]=('R: absent DBS (0) is excluded from the strong_trend family here',FX6[1329])
s['r5'][1331]=(div(F,1331,'isStrongBullDbs is false when dbsScore is absent, so no continue','evaluated++ at %s'%L(F,1333)),'nothing')
for n in [1342,1343,1344]: s['r5'][n]=('R: the absent-DBS pair is evaluated by the four non-strong families and rejected if %s'%FXI[n],FX6[n])
s['r5'][1805]=('S: normal completion with the pair treated as non-strong','log (%s)'%L(F,1355))
s['r5'][1808]=(div(F,1326,'absent dbsScore yields 0 by ??, no throw','return scanResult at %s'%L(F,1805)),'nothing')
s['r5'][1810]=fall()
s['out']='In the scanMode path the classified survivor always sets dbsScore (%s), so the ?? fallback applies only to objects without it (hypothesis: none in this path).'%L(F,1122)
s['cs']='Run-time presence of dbsScore was not observed.'

# C1.6#1
s=sec('C1.6#1')
s['r4']={
 1342:('R: absent LQ is 0, below LQ_MIN (if positive), so the pair is rejected from the family',L(F,1342)+' decision (LQ comparison; pre_filter row also written when engine active)','counter + log + row (%s; row only when engine active)'%L(F,1342)),
}
okey=('none: "lq" here is an object key in metricDistribution, not this variable','contained (terminates at %s: out of scope)',)
for n in [1537,1542,1546]:
    s['r4'][n]=(okey[0],okey[1]%L(F,n),'nothing')
s['r5'][1342]=('R: absent LQ (0) takes this exit',FX6[1342])
s['r5'][1343]=('R: absent VolNoise becomes 1 and is rejected if VN_MAX < 1; if LQ is also absent it is stopped at %s'%L(F,1342),FX6[1343])
s['r5'][1344]=('S: absent DI becomes 50; this exit is taken only if 50 is outside the family DI range',FX6[1344])
s['r5'][1805]=('R: a rejected pair is left out of that family pool; the cycle completes',FX6[1805])
s['r5'][1808]=(div(F,1335,'absent metrics are replaced by ??, no throw','return scanResult at %s'%L(F,1805)),'nothing')
s['r5'][1810]=fall()
s['out']='not enumerated'
s['cs']='LQ, VolNoise and DI are always computed in the classify map (%s-%s), so the ?? defaults are reached only if a field is undefined; not observed at run time.'%(L(F,1053),L(F,1074))

# C1.8#1
s=sec('C1.8#1')
pe=('P: undefined dbsScore/di are stored in the pool entry unchanged',L(SO,2889)+' decision (MCE throws for crypto on a cache miss when DBS is undefined)','log (%s; nothing at the write)'%L(SO,3790))
s['r4']={362:pe,372:('P: the new-symbol entry carries the same undefined DBS/DI fields',pe[1],pe[2]),397:pe}
s['r5']={405:('P: counts include the entry; absence is not counted','log (%s)'%L(AF,403)),406:(unr(AF,405),'nothing')}
s['out']='The unified gateway survivors have no dbsScore or DI at all (server/services/unified-filter-gateway.ts:172-177), and a non-expired entry is not refreshed (%s), so such an entry keeps undefined DBS for its TTL.'%L(AF,368)
s['cs']='di is read by the open gate from the rtb_signals column, not traced here.'

# C1.9#1
s=sec('C1.9#1')
s['r5']={1426:('S: the arrow returns currentPrice, volume24h and dailyRange with 0 substituted for any absent value','log (%s, counts only; substitution not logged)'%L(F,1427))}
s['out']='The substituted zeros are stored in the pattern pool (%s); volume24h 0 is read by the pattern loop (%s) and by getSymbolVolumeInfo (%s).'%(L(AF,480),L(SO,2564),L(AF,708))
s['cs']='The caller of this anonymous callback is patternPoolSurvivors.map at %s; a throw would reach the scanMode catch at %s. Scanner survivors always set these three fields (%s), so absence was not shown to occur.'%(L(F,1412),L(F,1806),L(MS,911))

# ----- SO sections -----
SOEX={2344:'fx5 pool empty, %s'%L(SO,2341),2387:'no engine owner on the system context, %s'%L(SO,2384),
 2407:'non-MoneyHeld error from getMoneyHeld, %s'%L(SO,2407),2410:'money held unavailable, %s'%L(SO,2406),
 2469:'signal fails validation, %s'%L(SO,2459),2557:'fewer than 10 candles, %s'%L(SO,2557),
 2609:'consumer not PATTERN/HYBRID or already mapped, %s'%L(SO,2608),2611:'parent already planned, %s'%L(SO,2611),
 2624:'pattern has no canonical key, %s'%L(SO,2624),2626:'no planned parent for the strategy, %s'%L(SO,2626),
 2651:'ATR unusable, %s'%L(SO,2648),2670:'no consuming strategy in this regime, %s'%L(SO,2669),2783:'normal end of the tick'}
SO6={2344:'log (%s)'%L(SO,2343),2387:'log (%s)'%L(SO,2386),2407:'log (%s)'%L(SO,2779),2410:'log (%s)'%L(SO,2409),2469:'log (%s)'%L(SO,2460),
 2557:'nothing',2609:'nothing',2611:'nothing',2624:'nothing',2626:'nothing',2651:'counter + log (atr drop count, %s)'%L(SO,2761),2670:'counter + log (no-match drop tally, %s)'%L(SO,2761),2783:'log (%s)'%L(SO,2775)}
def soind(n,extra=''):
    return ('P: independent of the absent input, taken only on its own condition (%s)%s'%(SOEX[n],extra),SO6[n])

s=sec('C2.1#1')
s['r4']={2336:('none: only formats a log line, though it prints the substituted 0.93 as "loaded from DB"','contained (terminates at %s: out of scope)'%L(SO,2336),'log (%s)'%L(SO,2336)),
 2447:('S: vnMax absent (row or field) becomes 0.93; an empty string parses to NaN and disables the veto',L(SO,2858)+' decision (VolNoise veto)','log (%s)'%L(SO,2336))}
for n in [2344,2387,2407,2410,2469,2557,2609,2611,2624,2626,2651,2670]: s['r5'][n]=soind(n)
s['r5'][2783]=('S: normal end of the tick with 0.93 substituted for the veto threshold','log (%s, %s)'%(L(SO,2336),L(SO,2775)))
s['out']='The pattern loop (%s) applies no VolNoise veto at all, so the threshold matters only to the quant path at %s.'%(L(SO,2542),L(SO,2858))
s['cs']='Whether an active_quant row with a null or empty vnMax exists was not checked.'

s=sec('C2.1#2')
logline=lambda n: ('none: only formats a log line','contained (terminates at %s: out of scope)'%L(SO,n),'log (%s)'%L(SO,n))
for n in [2891,2921,2943,2955,3348,3352,3635,3728,3775,3790]: s['r4'][n]=logline(n)
s['r5'][2860]=('R: the symbol is skipped when VolNoise exceeds the substituted 0.93 (never taken if the threshold parsed to NaN)','log (%s)'%L(SO,2859))
s['r5'][2910]=('P: independent of the threshold, fires on a strategy with no family (%s)'%L(SO,2910),'nothing')
s['r5'][2944]=('P: independent of the threshold, fires when no strategy is enabled (%s)'%L(SO,2942),'log (%s)'%L(SO,2943))
s['r5'][3793]=('S: normal completion with 0.93 substituted','log (%s)'%L(SO,2859))
s['r5'][3794]=(unr(SO,3793),'nothing')
s['out']='not enumerated'
s['cs']='The vnMaxVeto parameter default 0.93 (%s) is a second substitute if a caller omits it; the only caller passes it (%s).'%(L(SO,2797),L(SO,2447))

s=sec('C2.2#1')
s['r4']={2409:('R: a MoneyHeldUnavailable logs the reason and returns before sizing','server/core/observability/entry-gate-evidence.ts:244 durable (scan_end money_held_unavailable, only while a window is open; otherwise contained at %s: out of scope)'%L(SO,2781),'log (%s)'%L(SO,2409))}
s['r5']={2407:('T: any non-MoneyHeld error is rethrown to the outer catch (%s)'%L(SO,2777),SO6[2407]),
 2410:('R: money held unavailable: log and return, no sizing this tick',SO6[2410])}
for n in [2469,2557,2609,2611,2624,2626,2651,2670]:
    s['r5'][n]=(div(SO,2406,'money held unavailable: returns (or rethrows) before both symbol loops','return at %s'%L(SO,2410)),SO6[2410])
s['r5'][2783]=('R: the unavailable path returns at %s; only a rethrown error, caught at %s, ends the function here'%(L(SO,2410),L(SO,2777)),'log (%s)'%L(SO,2779))
s['out']='The whole tick forwards no signals when money held is unavailable (%s); xStock sizing uses its own context, not traced here.'%L(SO,2410)
s['cs']='What MoneyHeldUnavailable can be raised for was not traced into getMoneyHeld.'

s=sec('C2.3#1')
def notreach(n): return ('none: not reached on the empty-pool path (%s returns first)'%L(SO,2344),'contained (terminates at %s: out of scope)'%L(SO,2344),'log (%s)'%L(SO,2343))
for n in [2349,2357,2376,2377,2386,2409,2424,2437,2460,2472,2520,2526,2755,2761,2774,2775,2779]: s['r4'][n]=notreach(n)
s['r5'][2344]=('R: empty pool: scanOutcome=empty_fx5, warn and return (both quant and pattern loops are skipped)',SO6[2344])
for n in [2387,2407,2410,2469,2557,2609,2611,2624,2626,2651,2670,2783]:
    s['r5'][n]=(div(SO,2341,'pool empty: warns and returns','return at %s'%L(SO,2344)),SO6[2344])
s['out']='The return at %s also skips getPatternPool and the pattern loop (%s), and the hybrid buffer sweep (%s), even if the pattern pool has entries.'%(L(SO,2344),L(SO,2347),L(SO,2531))
s['cs']='getActivePool was not shown to throw; the throwing form lands in the outer catch at %s.'%L(SO,2777)

s=sec('C2.5#1')
s['r4']={2821:('R: rawPrice 0 takes this branch: logs "Invalid price" and returns the empty list','contained (terminates at %s: dropped)'%L(SO,2823),'log (%s)'%L(SO,2822)),
 2839:('none: not reached when the price is absent (%s returns first)'%L(SO,2821),'contained (terminates at %s: dropped)'%L(SO,2823),'log (%s)'%L(SO,2822))}
s['r5']={2823:('R: absent price takes this exit','log (%s)'%L(SO,2822)),
 2860:(div(SO,2821,'price absent: returns first','return at %s'%L(SO,2823)),'log (%s)'%L(SO,2822)),
 2910:(div(SO,2821,'price absent: returns first','return at %s'%L(SO,2823)),'log (%s)'%L(SO,2822)),
 2944:(div(SO,2821,'price absent: returns first','return at %s'%L(SO,2823)),'log (%s)'%L(SO,2822)),
 3793:(div(SO,2821,'price absent: returns first','return at %s'%L(SO,2823)),'log (%s)'%L(SO,2822)),
 3794:(unr(SO,3793),'nothing')}
s['out']='A symbol with no cached price produces no signals in that tick; pattern-loop pricing uses OHLC close instead (%s), so it is unaffected.'%L(SO,2559)
s['cs']='priceCache staleness behaviour of getCachedPrice was not read.'

s=sec('C2.6#1')
s['r4']={2585:('S: absent volume24h is passed as 0; ignored on a context cache hit (%s)'%L(MC,1270),L(MC,1524)+' decision (global directional-bias weight; crypto only, cache miss)','row (%s pair-scan archive records volume24h 0, on a cache miss)'%L(MC,1563))}
for n in [2609,2611,2624,2626,2651,2670]: s['r5'][n]=soind(n)
s['r5'][2783]=('S: normal end of the tick with volume 0 substituted','log (%s)'%L(SO,2775))
s['out']='computeContext caches the context under (assetClass, symbol) (%s), so a volume-0 context can be served to another caller until it expires.'%L(MC,1270)
s['cs']='Context cache TTL was not read; whether the quant loop computed the context first depends on run-time order.'

s=sec('C2.6#2')
s['r4']={2889:('S: absent volume24h is passed as 0 (ignored on a cache hit, %s)'%L(MC,1270),L(SE,223)+' decision (VWAP volume confirmation reads indicators.volume, %s)'%L(MC,1456),'log (%s)'%L(SE,225))}
for n in [2823]: s['r5'][n]=('P: independent of volume, taken only when the price is absent (%s)'%L(SO,2821),'log (%s)'%L(SO,2822))
s['r5'][2860]=('P: independent of volume, taken on the VolNoise veto (%s)'%L(SO,2858),'log (%s)'%L(SO,2859))
s['r5'][2910]=('P: independent of volume, fires on a strategy with no family (%s)'%L(SO,2910),'nothing')
s['r5'][2944]=('P: independent of volume, fires when no strategy is enabled (%s)'%L(SO,2942),'log (%s)'%L(SO,2943))
s['r5'][3793]=('S: normal completion with volume 0 substituted','log (%s)'%L(SE,225))
s['r5'][3794]=(unr(SO,3793),'nothing')
s['out']='The 0 volume also enters the global directional-bias weight (%s) and the pair-scan archive (%s).'%(L(MC,1524),L(MC,1563))
s['cs']='Strategies other than VWAP that read indicators.volume were not found by the grep used.'

# ----- MCE -----
def mcex(n,why): return (why,'log (%s, %s, %s)'%(L(SO,2755),L(SO,3790),L(VT,6395)))
cacheret=(div(MC,1270,'cache hit: returns before the DBS and config checks','return at %s; on a cache miss the arm below applies'%L(MC,1271)),'nothing')
s=sec('C2.7#1')
s['r5']={1271:('P: cache hit returns the earlier context without looking at propagatedDbs','nothing'),
 1300:mcex(1300,'T: on a cache miss with crypto_spot and absent DBS this throws; on a cache hit %s returns first'%L(MC,1271))}
for n in [1333,1368,1389,1396,1421,1602]:
    s['r5'][n]=mcex(n,div(MC,1299,'absent crypto DBS throws on a cache miss','the throw at %s (a cache hit returns at %s)'%(L(MC,1300),L(MC,1271))))
s['r5'][1603]=(unr(MC,1602),'nothing')
s['out']='On a cache hit the context computed with another caller\'s DBS is reused (%s).'%L(MC,1270)
s['cs']='Which caller computed the cached entry first is run-time order; non-crypto classes take the sentinel branch at %s instead of throwing.'%L(MC,1317)

s=sec('C2.7#2')
s['r5']={1300:mcex(1300,'T: absent crypto DBS throws here')}
for n in [1333,1368,1389,1396,1421,1602]:
    s['r5'][n]=mcex(n,div(MC,1299,'absent crypto DBS throws first','the throw at %s'%L(MC,1300)))
s['r5'][1603]=(unr(MC,1602),'nothing')
s['out']='A throw here keeps the pair out of the context cache, regime-phase tick and pair-scan archive (%s, %s).'%(L(MC,1432),L(MC,1563))
s['cs']='xStock never takes this throw (class branch at %s).'%L(MC,1298)

s=sec('C2.7#3')
s['r5']={3793:('R: returns the empty list, since the DBS-absent throw at %s precedes any signal'%L(MC,1300),'log (%s)'%L(SO,3790)),3794:(unr(SO,3793),'nothing')}
s['out']='Planned entry-gate evaluations are recorded as detector/hybrid/upstream errors in the catch (%s-%s); none are planned yet when the context throws.'%(L(SO,3781),L(SO,3789))
s['cs']='This catch also receives throws unrelated to DBS; the answers are for the DBS-absent form.'

s=sec('C2.8#1')
s['r4']={1409:('S: absent slope is 0.0, so the Path B slope gate admits at the 0.0 seed',L(MC,1409)+' decision (regime classification)','row (%s archives dbs_slope 0)'%L(MC,1589))}
for n in [1389,1396,1421]: s['r5'][n]=mcex(n,'P: independent of the slope, taken only on its own missing config (%s)'%L(MC,n-1))
s['r5'][1602]=('S: the context is returned with slope 0 substituted','row (%s)'%L(MC,1589))
s['r5'][1603]=(unr(MC,1602),'nothing')
s['out']='The substituted slope also reaches the regime-phase store via regimeResult (%s).'%L(MC,1432)
s['cs']='The configured b68_5DbsSlopeMin value was not read.'

miss=div(MC,1300,'absent DBS throws for crypto on a cache miss','the pattern-loop catch at %s and the next symbol (on a cache hit the exit keeps its own condition)'%L(SO,2746))
s=sec('C2.8#2')
s['r4']={2585:('T: undefined propagatedDbs makes computeContext throw for crypto on a cache miss; caught at %s and the symbol is skipped'%L(SO,2746),'contained (terminates at %s: dropped, counted and logged)'%L(SO,2761),'log + counter (%s, %s)'%(L(SO,2755),L(SO,2754))),
 2707:('P: reached only on a cache hit; pairDbsCategory stays undefined',L(SO,1569)+' durable (display context carried on the signal; omitted)','nothing'),
 2708:('P: reached only on a cache hit; pairDbsScore stays undefined',L(SO,1570)+' durable (display context carried on the signal; omitted)','nothing')}
for n in [2609,2611,2624,2626,2651,2670]: s['r5'][n]=(miss,'log + counter (%s, %s)'%(L(SO,2755),L(SO,2754)))
s['r5'][2783]=('R: the symbol\'s pattern evaluation is skipped and the function still completes','log (%s)'%L(SO,2761))
s['out']='A cache hit returns a context computed with another caller\'s DBS (%s).'%L(MC,1270)
s['cs']='Pattern-pool entries lacking DBS were not observed; addPatternPoolSurvivors stores whatever fx5 passes (%s).'%L(F,1418)

s=sec('C2.8#3')
miss3=lambda t: div(MC,1300,'absent DBS throws for crypto on a cache miss',t)
s['r4']={2889:('T: undefined orchestratorDbs makes computeContext throw on a cache miss; caught at %s'%L(SO,3781),'contained (terminates at %s: dropped, empty list)'%L(SO,3793),'log (%s)'%L(SO,3790))}
for n in [3112,3113,3114]:
    s['r4'][n]=('P: reached only on a cache hit; the indicator DBS field is undefined',L(SE,172)+' decision (strategy detect guards read dbsScore ?? 0)','nothing')
for n in [3129,3130]:
    s['r4'][n]=('P: reached only on a cache hit; the sizing-context DBS field is undefined',L(SO,1569 if n==3129 else 1570)+' durable (display context on the signal; omitted)','nothing')
s['r5'][2910]=(miss3('catch %s then return at %s (on a cache hit, taken on its own condition)'%(L(SO,3781),L(SO,3793))),'log (%s)'%L(SO,3790))
s['r5'][2944]=(miss3('catch %s then return at %s (on a cache hit, taken on its own condition)'%(L(SO,3781),L(SO,3793))),'log (%s)'%L(SO,3790))
s['r5'][3793]=('R: returns the empty list after the catch (cache miss); on a cache hit returns normally with DBS undefined','log (%s)'%L(SO,3790))
s['r5'][3794]=(unr(SO,3793),'nothing')
s['out']='A poolEntry that fails the symbol match at %s gives the same undefined DBS; strategies read it as 0 (%s).'%(L(SO,2871),L(SE,172))
s['cs']='Cache-hit frequency is run-time; whether other strategies treat undefined DBS differently was not enumerated.'

s=sec('C2.9#1')
s['r4']={1338:('none: not reached when macroCachedContext is null (%s throws); if only regimeConfig is null it reads normally'%L(MC,1333),'contained (terminates at %s: out of scope)'%L(MC,1338),'nothing')}
s['r5']={1333:mcex(1333,'T: null macro context throws here (a cache hit at %s skips the check)'%L(MC,1270)),
 1368:mcex(1368,'T: with macro present and regimeConfig null this throws'),
 1389:mcex(1389,'T: with macro and regimeConfig present and regimeLookbacksByClass null this throws'),
 1396:mcex(1396,'T: with a class missing from the lookback map this throws'),
 1421:mcex(1421,'T: with phase boundaries null this throws'),
 1602:mcex(1602,div(MC,1332,'macro or regime config absent: throws at %s'%L(MC,1333),'the throw instead of the return')),
 1603:(unr(MC,1602),'nothing')}
s['out']='Until MCE start completes its refresh, every cache-miss call throws for every class, including xStock (server/asset_classes/xstock_spot/eval-cycle.ts:417).'
s['cs']='MCE start ordering against the first scanner and orchestrator ticks was not traced.'

# C2.10
s=sec('C2.10#1')
s['r4']={2446:('S: SMA length is not read from any store here; the literal 20 is the value',L(MC,1276)+' decision (SMA used by strategies)','nothing')}
for n in [2407,2410,2469,2557,2609,2611,2624,2626,2651,2670]: s['r5'][n]=soind(n)
s['r5'][2783]=('S: normal end with the hard-coded smaLength 20','log (%s)'%L(SO,2775))
s['out']='settings is also passed to the strategy detect calls (%s onward), whose SMA strategy would use %s for an absent smaLength.'%(L(SO,3140),L(SE,499))
s['cs']='The absent input cannot occur at this literal; answers treat it as the hard-coded substitute.'

s=sec('C2.10#2')
s['r4']={2891:('none: only formats a log line (regime and weight do not use smaPeriod)','contained (terminates at %s: out of scope)'%L(SO,2891),'log (%s)'%L(SO,2891)),
 2898:('none: allowedStrategies comes from the regime classifier, which takes no SMA period','contained (terminates at %s: out of scope)'%L(SO,2898),'nothing'),
 2943:('none: only formats a log line','contained (terminates at %s: out of scope)'%L(SO,2943),'log (%s)'%L(SO,2943)),
 2955:('none: only formats a log line','contained (terminates at %s: out of scope)'%L(SO,2955),'log (%s)'%L(SO,2955)),
 3106:('S: sma computed with period 20 when smaLength is absent (on a cache hit the cached period is used)',SE+':172 decision (indicators passed to the strategy detect calls)','nothing'),
}
for n in [3105,3107,3108,3109,3110,3111,3123,3128,3357]:
    what={3105:'vwap',3107:'currentPrice',3108:'volume',3109:'high24h',3110:'low24h',3111:'atr',3123:'atr',3128:'regime',3357:'atr'}[n]
    s['r4'][n]=('none: %s does not depend on the SMA period'%what,'contained (terminates at %s: out of scope)'%L(SO,n),'nothing')
s['r5'][2910]=('P: independent of the SMA length, fires on a strategy with no family (%s)'%L(SO,2910),'nothing')
s['r5'][2944]=('P: independent of the SMA length, fires when no strategy is enabled (%s)'%L(SO,2942),'log (%s)'%L(SO,2943))
s['r5'][3793]=('S: normal completion with SMA period 20 substituted','nothing')
s['r5'][3794]=(unr(SO,3793),'nothing')
s['out']='computeContext ignores smaPeriod on a cache hit (%s), and other callers pass undefined so config.smaPeriod applies (%s).'%(L(MC,1270),L(MC,1276))
s['cs']='The value of config.smaPeriod was not read.'

# ---------- assemble ----------
text=open(IN,encoding='utf-8').read()
lines=text.split('\n')
# split into chunks per section
chunks=[[]]
for ln in lines:
    if ln.startswith('## '): chunks.append([ln])
    else: chunks[-1].append(ln)

def refnum(ln):
    m=re.match(r'\s+- (?:\S+ (?:binding write|read) )?(server/[^\s:]+):(\d+)',ln)
    if not m: return None,None
    return m.group(1),int(m.group(2))

open(OUT,'w',encoding='utf-8').close()
done=0
for ci,ch in enumerate(chunks):
    if ci==0:
        with open(OUT,'a',encoding='utf-8') as o: o.write('\n'.join(ch)+'\n')
        continue
    name=ch[0].split()[1]
    s=S[name]
    block=None; out=[]
    for ln in ch:
        m=re.match(r'\*\*(R\d[ab]?)',ln)
        if m: block=m.group(1)
        if '___' in ln:
            path,n=refnum(ln)
            if block in ('R1','R2'):
                t = r12_fx(n) if path==F else r12_so(n) if path==SO else r12_mc(n)
                if path==SO and n==3333: pass
            elif block=='R3': t=(r3(path,n),)
            elif block=='R4a': t=s['r4'][n]
            elif block=='R4b': t=s['r4b'][n]
            elif block=='R5': t=s['r5'][n]
            else: raise Exception('block %s %s'%(name,ln))
            if ln.count('___')!=len(t): raise Exception('count %s %s %s'%(name,block,n))
            parts=ln.split('___'); ln=parts[0]+''.join(a+b for a,b in zip(t,parts[1:]))
        out.append(ln)
    # trailing blank lines
    while out and out[-1]=='': out.pop()
    out.append('')
    out.append('R4 out-of-function: '+s['out'])
    out.append('Cannot see: '+s['cs'])
    out.append('')
    with open(OUT,'a',encoding='utf-8') as o: o.write('\n'.join(out)+'\n')
    done+=1
print('sections',done)
