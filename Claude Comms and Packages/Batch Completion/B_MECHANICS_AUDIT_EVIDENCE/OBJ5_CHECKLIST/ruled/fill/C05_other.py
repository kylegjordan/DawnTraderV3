# -*- coding: utf-8 -*-
import re
A='server/services/active-execution-engine.ts'
T='server/services/tec-evaluator.ts'
V='server/services/vts-runner.ts'
X='server/services/trailing-exit-controller.ts'
O='server/services/execution/order-placer.ts'
E='server/core/trading/exit-trigger.ts'
I='server/services/input-provenance.ts'
TAIL=' · '
def d(LANDS=None,SINK=None,R6=None,ARM=None):
    return {k:v for k,v in dict(LANDS=LANDS,SINK=SINK,R6=R6,ARM=ARM).items() if v is not None}
def un(at,why=''):
    return f'unreachable from the site: {at}' + (f' ({why})' if why else '')
# throw inside checkExitConditions -> per-position catch
def pp(extra=''):
    return d(LANDS=f'R: leaves checkExitConditions, caught by the per-position catch ({A}:4722){extra}',
             SINK=f'contained (terminates at {A}:4723: logged, dropped)', R6=f'log {A}:4723')
def cyc():
    return d(LANDS=f'T: leaves checkOpenPositions, caught {A}:2561',
             SINK=f'{A}:2568 durable (error row, best effort)', R6=f'log {A}:2562 + row {A}:2568')
def skip(site):
    return d(LANDS=f'{un(site)}', SINK='contained (not executed)', R6='nothing')
def none_arm(why,sink='contained (not reached)',r6='nothing'):
    return d(ARM=f'none: {why}', SINK=sink, R6=r6)
R3_2557=f'R: caught {A}:2561 (log {A}:2562; error row attempted {A}:2568); cycle ends'
R3_4445=f'R: caught {A}:4722, logged {A}:4723; this position skipped, loop continues'

def a_c81(sec,grp,fil,n,line):
    if grp=='R3':
        if '[test]' in line: return d(LANDS='test caller')
        if n==187: return d(LANDS='P: reference only, no call and no rejection lands here')
        if n==8314: return d(LANDS='P: reference only, no call and no rejection lands here')
        if n==8316: return d(LANDS=f'R: an absent book does not reject (returns status rejected, refused {A}:8333-8336, log {A}:8334, counter {A}:8335); a fee-leaf rejection would land at {A}:8326 (refusal)')
        return None
    first=67 if sec=='C8.1#2' else 71
    if grp=='R5':
        if sec=='C8.1#2':
            if n==67: return d(ARM='R: returns status rejected DEPTH_UNAVAILABLE', R6=f'nothing inside openOrder; caller log {A}:8334 + counter {A}:8335 + row {A}:585')
        else:
            if n==67: return d(ARM=un(f'{O}:71','an absent book exits at :67 before this point; the assumed state here is asks present with no fillable quantity'), R6='nothing')
            if n==71: return d(ARM='R: returns the rejected result for no fillable quantity', R6=f'nothing inside openOrder; caller log {A}:8334 + counter {A}:8335 + row {A}:585')
        return d(ARM=un(f'{O}:{first}','returns before reaching this exit'), R6='nothing')
    return None

def a_c821(sec,grp,fil,n,line):
    if grp=='R3':
        return d(LANDS=f'R: arrow handed to PaperOrderPlacer; a throw reaches openOrder ({O}:76) then catch {A}:8326 (FEE_UNPRICED refusal) and closeOrder ({O}:153) then catch {A}:6074 (position left open, log {A}:6076, counted {A}:6077)')
    if grp=='R5':
        if n==1161: return d(ARM='T: throws FeeUnpricedError', R6=f'nothing at the throw; open side {A}:8326 refusal log + row {A}:585; close side log {A}:6076 + refusal count {A}:6077')
        return d(ARM=un(f'{A}:1161','the throw ends the arm'), R6='nothing')
    return None

def a_c873(sec,grp,fil,n,line):
    if grp=='R3':
        if '[test]' in line: return d(LANDS='test caller')
        if n==308: return d(LANDS='P: reference/import only, no rejection')
        if n==8877: return d(LANDS='P: cannot throw; returns {} so atr_at_open is not spread into the record')
        if n==8889: return d(LANDS="S: cannot throw; returns {} and the caller records atr_provenance 'missing' (try %s:8578, catch %s:9161)"%(A,A))
        return None
    if grp=='R5':
        if n==53: return d(ARM='P: returns {} (atr_at_open omitted)', R6=f"row {A}:8811 carries atr_provenance 'missing'; no log or counter in the function")
        return d(ARM=un('server/services/atr-record.ts:53'), R6='nothing')
    return None

def a_c911(sec,grp,fil,n,line):
    if grp=='R3': return d(LANDS=f'T: a rethrow at {A}:3270 leaves the catch at {A}:3328 and checkOpenPositions, caught {A}:2561')
    if grp=='R5':
        if n==3270: return d(ARM='T: rethrows a non-connection read error', R6=f'cycle log {A}:2562 + error row {A}:2568')
        if n==3273: return d(ARM='R: returns null (no earlier good list); caller returns at :3330', R6=f'log {A}:3272')
        if n==3275: return d(ARM='S: returns the last good position list', R6=f'nothing in this function; the outage posture is logged by the caller path ({A}:3334 onward)')
        return d(ARM=un(f'{A}:3273','both earlier arms return'), R6='nothing')
    return None

def outageblock(n):
    return d(LANDS=un(f'{A}:4504','positions read failed means outage, and the loop continues there'), SINK='contained (not executed)', R6='nothing')

def a_c912(sec,grp,fil,n,line):
    if grp=='R2':
        if n==3327: return d(LANDS=f'R: the absent-input arm itself, caught {A}:3328 (fallback list or return)', SINK=f'{A}:3332 decision (positionsReadFailed)', R6=f'log {A}:3272 when no earlier list; nothing else at this point')
        if n==3334: return cyc()
        if n in (3721,3722): return d(LANDS=f'R: caught {A}:3730', SINK=f'contained (terminates at {A}:3730: logged)', R6=f'log at {A}:3730')
        if n in (4103,4119): return d(LANDS=f'R: caught {A}:4166 (classified, skip recorded {A}:4174)', SINK=f'contained (terminates at {A}:4171: logged; skip counted {A}:4174)', R6=f'log {A}:4171 + counter {A}:4172')
        if n==4381: return d(LANDS=f'S: caught {A}:4382, counted and the loop body goes on', SINK=f'contained (terminates at {A}:4382: logged)', R6=f'log {A}:4382 + counter ladderErrors')
        if n in (4563,4583,4605,4664,4706): return outageblock(n)
        if n==4435: return skip(f'{A}:4434')
        return pp()
    if grp=='R3': return d(LANDS=R3_2557)
    if grp=='R4a':
        if n==3332: return d(ARM='S: sets the failed-read flag true in the catch', SINK=f'{A}:3334 decision', R6='nothing')
        if n==3334: return d(ARM='S: true switches the cycle into outage posture inside _outageCycleTransition', SINK=f'{A}:3335 decision (outage flag)', R6=f'outage copy written and logged inside {A}:3284 onward')
        return d(ARM='none: !positionsReadFailed is false, the cleanup block is skipped', SINK=f'contained (terminates at {A}:{n}: block not run)', R6='nothing')
    if grp=='R5':
        if n==3330: return d(ARM='R: returns from the cycle when there is no earlier good list', R6=f'log {A}:3272')
        if n==4207: return d(ARM='S: outage posture skips the pending-maker pre-pass for this row', R6='nothing')
        if n==4504: return d(ARM='S: outage posture ends the iteration after the exit check (hits only held)', R6=f'nothing at this line')
        if n==4782: return d(ARM='P: cycle completes on the last good list', R6=f'log {A}:4728')
        if 4504<n<4782: return d(ARM=un(f'{A}:4504','outage posture'), R6='nothing')
        return d(ARM='P: taken per this position\'s own condition; the last good list is walked as if read', R6='as the skip recorded at this exit (price-skip log/counter where it calls _recordPriceSkip), else nothing')
    return None

def a_c921(sec,grp,fil,n,line):
    if grp=='R2':
        if n in (1470,1471): return d(LANDS=f'R: caught {A}:1478, logged {A}:1479, then return {A}:1482', SINK=f'contained (terminates at {A}:1479: logged, dropped)', R6=f'log {A}:1479 (the loud line {A}:1468 already written)')
        return d(LANDS=un(f'{A}:1482','the absent-stamp arm returns there'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3':
        return d(LANDS=f'P: the absent-stamp arm contains its awaits ({A}:1469-1480) and returns at :1482, so no rejection leaves; the caller proceeds (a rejection from other paths would land {"at "+A+":4166" if n==4119 else "at "+A+":4722" if n!=5094 else "out of checkExitConditions to "+A+":4722"})')
    if grp=='R4a':
        if n==1479: return d(ARM='none: log of an alert-raise failure only', SINK=f'contained (terminates at {A}:1479: logged)', R6=f'log {A}:1479')
        return d(ARM=f'none: not reached (return {A}:1482)', SINK='contained (not reached)', R6='nothing')
    if grp=='R5':
        if n==1482: return d(ARM='R: returns without judging the skip streak for this row', R6=f'log {A}:1468 + critical alert row {A}:1471 (once per position, set at {A}:1467); counter _priceSkipStreak {A}:1452')
        return d(ARM=un(f'{A}:1482'), R6='nothing')
    return None

def a_c922(sec,grp,fil,n,line):
    if grp=='R2':
        if n==3507: return d(LANDS=f'R: _recordPriceSkip awaited here; a rejection is caught {A}:4722', SINK=f'contained (terminates at {A}:4723: logged)', R6=f'log {A}:4723; normally the STAMP_MISSING log {A}:1468')
        return d(LANDS=un(f'{A}:3508','this position continues there'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3': return d(LANDS=R3_2557)
    if grp=='R4a':
        if n==3506: return d(ARM='R: a null class takes the skip branch (record skip, continue)', SINK=f'{A}:1471 durable (alert row)', R6=f'log {A}:1468 + alert row {A}:1471')
        return d(ARM=f'none: not reached for this position (continue {A}:3508)', SINK='contained (not reached)', R6='nothing')
    if grp=='R5':
        if n==3508: return d(ARM='R: continue, this position is not evaluated', R6=f'log {A}:1468 + alert row {A}:1471 (once per position)')
        if n==4782: return d(ARM='P: cycle completes for the other positions', R6=f'log {A}:4728')
        return d(ARM=un(f'{A}:3508','per position; this exit belongs to other rows'), R6='nothing')
    return None

def a_c923(sec,grp,fil,n,line):
    if grp=='R2': return d(LANDS=un(f'{A}:5031','throws first'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3': return d(LANDS=R3_4445)
    if grp=='R4a': return d(ARM=f'none: not reached ({A}:5031 throws)', SINK='contained (not reached)', R6='nothing')
    if grp=='R5':
        if n==5031: return d(ARM='T: throws TEC_PE_MISSING_ASSET_CLASS', R6=f'log {A}:4723 at the per-position catch')
        return d(ARM=un(f'{A}:5031'), R6='nothing')
    return None

def a_c931(sec,grp,fil,n,line):
    if grp=='R2': return d(LANDS=un(f'{E}:72','the crypto case returns there'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3':
        if '[test]' in line: return d(LANDS='test caller')
        if n in (106,754): return d(LANDS='P: reference/import only, no rejection')
        if n in (4115,4921): return d(LANDS=f'P: xStock arm is passed armed literal true, so {E}:81 is not reached from here; a null price is returned (not thrown) and passed on as triggerPrice')
        if n==5058: return d(LANDS=f'P: a null crypto price is returned (not thrown) and passed as triggerPrice ({A}:5171); a throw from {E}:81 would land {A}:4722')
        return None
    if grp=='R5':
        if n==72: return d(ARM="R: returns price null, basis none, reason bidRefusal or 'no_bid_side'", R6='nothing in the function; the consumers record it (' + A + ':5369 counter, ' + V + ':4157)')
        return d(ARM=un(f'{E}:72','the crypto case returns there'), R6='nothing')
    return None

def refused_r6():
    return f'counters {A}:5368-5369; at streak threshold log {A}:5393 + alert row {A}:5398'

def a_c932(sec,grp,fil,n,line):
    if grp=='R1':
        if n==5094: return pp('; outage arm only')
        return pp()
    if grp=='R2': return d(LANDS=un(f'{A}:5435','the refusal branch returns there'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3': return d(LANDS=R3_4445)
    if grp=='R4a': return none_arm(f'not reached (refusal branch returns at {A}:5435)')
    if grp=='R4b':
        if '_noTriggerRefusals read' in line or '_exitEvalByClass read' in line:
            if n==4743: return d(ARM='none: the refusal is subtracted from invoked, so the partition still closes', SINK=f'contained (terminates at {A}:4744: compared, dropped)', R6=f'log {A}:4745 only if residual is non-zero')
            if n==4746: return d(ARM='none: printed only inside the residual branch', SINK=f'contained (terminates at {A}:4746: log text)', R6=f'log {A}:4745')
            if n in (4752,4753): return d(ARM='none: compares emitted frames with invoked counts; the refused field is not read', SINK=f'contained (terminates at {A}:{n}: dropped)', R6=f'log {A}:4753 only on mismatch')
            if n==4760: return d(ARM='none: gates and prints the size line on xstock invoked, not on refusals', SINK=f'contained (terminates at {A}:4760: log text)', R6=f'log {A}:4760')
            return d(ARM='none: printed into the cycle summary line', SINK=f'contained (terminates at {A}:4728: log text)', R6=f'log {A}:4728')
        if n in (4766,4768): return d(ARM='none: per-cycle reset', SINK=f'contained (terminates at {A}:{n}: overwritten)', R6='nothing')
        return d(ARM='none: field declaration', SINK=f'contained (terminates at {A}:{n}: declaration)', R6='nothing')
    if grp=='R5':
        if n==5435: return d(ARM='R: returns null, no exit decision this cycle', R6=refused_r6())
        return d(ARM=un(f'{A}:5435','this arm has returned'), R6='nothing')
    return None

def r3_tec(n,line,why):
    if '[test]' in line: return d(LANDS='test caller')
    if n in (66,77,4123,4934): return d(LANDS='P: reference/type use only, no rejection lands')
    if n==4125: return d(LANDS=f'P: {why}; a rejection would be caught {V}:4242 (logged, trade skipped)')
    if n==4936: return d(LANDS=f'P: {why}; a rejection would be caught {V}:4964 (logged, trade skipped)')
    if n==5156: return d(LANDS=f'P: {why}; a rejection would leave checkExitConditions to {A}:4722')
    return None

def a_c933(sec,grp,fil,n,line):
    if grp=='R3': return r3_tec(n,line,'returns a no_transactable_side decision, no rejection')
    if grp=='R4a': return none_arm(f'not reached (returns at {T}:340)')
    if grp=='R5':
        if n==340: return d(ARM='R: returns shouldExit false, noDecisionReason no_transactable_side', R6=f'paper: {refused_r6()}; VTS counter {V}:4157 / {V}:4973')
        return d(ARM=un(f'{T}:340'), R6='nothing')
    return None

def a_c94eng(sec,grp,fil,n,line):
    if grp in ('R1','R2'):
        if sec=='C9.4#2' and n==5156:
            return d(LANDS='P: returns normally with no_usable_mark for an absent mark; a rejection would be caught ' + A + ':4722', SINK=f'{A}:5156 decision (result bound)', R6='nothing at the call')
        if n in (5040,5153,5156): return pp()
        if n==5330: return d(LANDS=un(f'{A}:5329','no newStopPrice on a no-mark decision; if it did run and threw: ' + A + ':4722'), SINK='contained (not executed)', R6='nothing')
        if n in (5397,5398): return d(LANDS=un(f'{A}:5367','refusal branch not taken for no_usable_mark'), SINK='contained (not executed)', R6='nothing')
        if n==5444: return d(LANDS=un(f'{A}:5443','modeChanged undefined'), SINK='contained (not executed)', R6='nothing')
        return pp()
    if grp=='R3': return d(LANDS=R3_4445)
    if grp=='R4a':
        if sec=='C9.4#1':
            if n==5210: return none_arm('noDecisionReason is set, the release block is skipped')
            if n==5251: return none_arm('shouldExit false, size counter not taken')
            if n==5260: return d(ARM='S: shouldExit false lets the divergence condition turn on the bid alone when the xStock trigger is unarmed', SINK=f'contained (terminates at {A}:5263: in-memory map)', R6=f'log {A}:5264 on start')
            if n==5273: return d(ARM="S: shouldExit false labels a run's end converged or frame_lost", SINK=f'contained (terminates at {A}:5273: log text)', R6=f'log {A}:5273 when a run was open')
            if n in (5297,5299): return d(ARM='S: frame line records markExit false, exitReason null', SINK=f'contained (terminates at {A}:5294: telemetry line)', R6=f'telemetry log built at {A}:5294')
            if n in (5329,5331,5340,5347,5348,5352): return none_arm('newStopPrice undefined, stop write and invariant check skipped')
            if n==5367: return none_arm('reason is no_usable_mark, not no_transactable_side')
            if n==5441: return d(ARM='R: rail marking refused for a defined reason (returns false at %s:1631)'%A, SINK=f'contained (terminates at {A}:1631: returned)', R6='nothing')
            if n==5443: return none_arm('modeChanged undefined')
            if n in (5454,5455):
                if n==5455: return d(ARM='S: counted as no usable mark instead of no hit', SINK=f'contained (terminates at {A}:4728: printed)', R6=f'counter {A}:5455')
                return none_arm('the no-hit condition is false (reason is defined)')
            if n==5457: return none_arm('shouldExit false, exit switch skipped')
            return none_arm(f'not reached (shouldExit false at {A}:5457)')
        # C9.4#2
        if n==5457: return d(ARM='R: shouldExit false, exit switch skipped', SINK=f'contained (terminates at {A}:5457: branch not taken)', R6='nothing')
        if n in (5554,5561): return none_arm('reads position metadata and the max-hold switch, not the decision', f'{A}:{n} decision', 'nothing')
        return none_arm(f'not reached (shouldExit false at {A}:5457)')
    if grp=='R4b':
        if n==4743: return d(ARM='none: the no-mark count is one term of the partition, which still closes', SINK=f'contained (terminates at {A}:4744: compared, dropped)', R6=f'log {A}:4745 only if residual non-zero')
        if n==4746: return d(ARM='none: printed only in the residual branch', SINK=f'contained (terminates at {A}:4746: log text)', R6=f'log {A}:4745')
        if n==4728: return d(ARM='none: printed into the cycle summary', SINK=f'contained (terminates at {A}:4728: log text)', R6=f'log {A}:4728')
        if n in (4769,4771): return d(ARM='none: per-cycle reset', SINK=f'contained (terminates at {A}:{n}: overwritten)', R6='nothing')
        return d(ARM='none: field declaration', SINK=f'contained (terminates at {A}:{n}: declaration)', R6='nothing')
    if grp=='R5':
        if n==5435: return d(ARM=un(f'{A}:5367','branch not taken for no_usable_mark'), R6='nothing')
        if n in (5481,5489,5509,5517,5527): return d(ARM=un(f'{A}:5457','shouldExit false'), R6='nothing')
        if n==5568: return d(ARM='P: if the row has maxHoldingMs and the switch is on, returns a max-hold exit whose price is the absent mark', R6=f'no log or counter at this exit; consumer {A}:4445 onward')
        if n==5576: return d(ARM='R: returns null, no exit this cycle', R6=f'counter {A}:5455 (no mark)')
        return d(ARM=un(f'{A}:5576'), R6='nothing')
    return None

def a_c943(sec,grp,fil,n,line):
    if grp=='R3': return r3_tec(n,line,'returns a decision (no_usable_mark, or stale_timeout past max hold), no rejection')
    if grp=='R4a': return none_arm(f'not reached (the absent-mark branch returns at {T}:287 or :303)')
    if grp=='R5':
        if n==287: return d(ARM='S: past max hold, returns stale_timeout booked at entryPrice (paper passes maxHold Infinity)', R6='nothing in the function')
        if n==303: return d(ARM='R: returns shouldExit false, noDecisionReason no_usable_mark', R6=f'paper counter {A}:5455')
        return d(ARM=un(f'{T}:285','that branch always returns'), R6='nothing')
    return None

def a_c961(sec,grp,fil,n,line):
    if grp=='R2':
        if n in (5397,5398): return d(LANDS=f'R: caught {A}:5425', SINK=f'contained (terminates at {A}:5426: logged)', R6=f'log {A}:5426')
        if n==5094: return pp('; outage arm only')
        return pp()
    if grp=='R3': return d(LANDS=R3_4445)
    if grp=='R4a':
        if n==5083: return d(ARM=f'none: the outage evaluator does not read atr ({T}:610 onward)', SINK=f'contained (terminates at {A}:5083: passed, unused)', R6='nothing')
        return d(ARM=f'S: the stand-in 0 is passed as atr, which takes the ATR floor branch at {T}:366', SINK=f'{T}:366 decision', R6=f'warn at {T}:370/:379 only on a floor hit')
    if grp=='R5':
        if n==5031: return d(ARM='P: class check, not affected by atr', R6=f'log {A}:4723')
        if n in (5095,5097,5106): return d(ARM=f'P: outage arm; the outage evaluator ignores atr', R6=f'as the outage path: skip log via {A}:5094, or nothing')
        if n==5148: return d(ARM='P: outage hit held; the outage evaluator ignores atr', R6=f'log {A}:5146 + outage file {A}:5147')
        if n==5435: return d(ARM='P: trigger refusal, not affected by atr', R6=refused_r6())
        if n in (5481,5489): return d(ARM='S: reached through the ATR-zero floor (hard stop/target) instead of the trailing engine', R6=f'log {A}:{n-1} + floor warn {T}:370 or :379')
        if n in (5509,5517,5527): return d(ARM=un(f'{T}:393','with atr 0 the trailing engine is not engaged, so this reason is not produced'), R6='nothing')
        if n==5568: return d(ARM='P: max-hold test reads metadata and the switch, not atr', R6='nothing at this exit')
        if n==5576: return d(ARM='P: no hit at the floor, returns null', R6=f'counter {A}:5454')
        return d(ARM=un(f'{A}:5576'), R6='nothing')
    return None

def a_c962(sec,grp,fil,n,line):
    if grp=='R3':
        if n==309: return d(LANDS='P: reference/import only; the function does not throw')
        if n==5016: return d(LANDS='S: does not throw; returns the stand-in 0 as atrAtOpen')
        return d(LANDS='P: reads a different metadata key (di_at_open / vol_noise_at_open), unaffected by an absent atr_at_open')
    if grp=='R5':
        if n==45: return d(ARM='S: returns the stand-in', R6='nothing')
        return d(ARM=un(f'{I}:45','an absent value returns there'), R6='nothing')
    return None

def a_c963(sec,grp,fil,n,line):
    if grp=='R3': return r3_tec(n,line,'no rejection; an absent atr only selects a branch')
    if grp=='R4a':
        if n==367: return d(ARM='S: takes the hard stop/target floor block', SINK=f'{T}:369 decision', R6=f'warn {T}:370/:379 on a floor hit')
        return d(ARM='S: viaAtrFloor true when useTrailing', SINK=f'{T}:370 decision', R6=f'warn {T}:370/:379 on a floor hit')
    if grp=='R5':
        if n==371: return d(ARM='S: floor returns stop_hit at stopPrice', R6=f'warn {T}:370')
        if n==380: return d(ARM='S: floor returns target_hit at targetPrice', R6=f'warn {T}:379')
        if n in (466,481,525,540): return d(ARM=un(f'{T}:393','atr is not above 0, trailing block skipped'), R6='nothing')
        if n==558: return d(ARM='S: no floor hit, returns no exit; trailing not engaged', R6='nothing')
        return d(ARM=un(f'{T}:558'), R6='nothing')
    return None

def a_c981(sec,grp,fil,n,line):
    if grp=='R1':
        if n==3327: return d(LANDS=f'R: caught {A}:3328 (fallback list or return)', SINK=f'{A}:3332 decision', R6=f'log {A}:3272 when no earlier list')
        return cyc()
    if grp=='R3': return d(LANDS=R3_2557)
    if grp=='R4a':
        if n==4728: return d(ARM=f'none: print only; the failing row is in positionsEvaluated ({A}:4413) but in no exit-evaluator arm (throw precedes {A}:5284)', SINK=f'contained (terminates at {A}:4728: log text)', R6=f'log {A}:4728')
        if n==4745: return d(ARM='none: printed only if the partition fails; the failing row adds to no term', SINK=f'contained (terminates at {A}:4745: log text)', R6=f'log {A}:4745')
        if n==4753: return d(ARM='none: the failing row emits no frame and is not invoked, so the two counts stay equal', SINK=f'contained (terminates at {A}:4753: log text)', R6=f'log {A}:4753 on mismatch')
        if n==4760: return d(ARM='none: the failing row is not counted in xstock invoked', SINK=f'contained (terminates at {A}:4760: log text)', R6=f'log {A}:4760')
        return d(ARM='none: per-cycle reset', SINK=f'contained (terminates at {A}:{n}: overwritten)', R6='nothing')
    if grp=='R4b':
        sink=f'contained (terminates at {A}:{n}: in-memory state or status read)'
        if n in (5217,5218,5219):
            return d(ARM=f'none: this line follows the evaluator at {A}:5156, so it is not reached for the failing row', SINK=f'contained (not reached)', R6='nothing')
        if n in (2311,2464,2497,9524,9540,9552,9562,9565,2463):
            why='none: read-back of the field; the exit-check push at %s:4494 is skipped for the failing row'%A if n==2311 else 'none: status/reset read, independent of the evaluation throw'
            return d(ARM=why, SINK=sink, R6=f'log {A}:2497' if n==2497 else 'nothing')
        return d(ARM='none: field state written or read apart from the TEC evaluation that throws', SINK=sink, R6='nothing')
    if grp=='R5':
        if n==4782: return d(ARM='P: cycle completes; the throw was contained per position', R6=f'log {A}:4728')
        if n<4445: return d(ARM='P: taken before the evaluator is called, per this row\'s own condition; a per-class settings row is not consulted', R6='as the skip recorded at this exit, else nothing')
        return d(ARM=un(f'{A}:4445','the throw leaves the try there, to :4722'), R6=f'log {A}:4723')
    return None

def a_c982(sec,grp,fil,n,line):
    bg=f'contained (terminates at {X}:323: logged, counted in tecRefreshFailCount)'
    if grp=='R1': return d(LANDS=f'T: leaves refreshTECConfigForClass; background caller catches {X}:317, boot caller {X}:1471', SINK=bg+f' or boot exit server/index.ts:358', R6=f'log {X}:323 (background) / server/index.ts:356 (boot)')
    if grp=='R2': return d(LANDS=un(f'{X}:431','throws first'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3':
        if n==314: return d(LANDS=f'S: caught {X}:317 (logged); the cached snapshot is left in place until the staleness ceiling then fails closed ({X}:354)')
        return d(LANDS=f'T: caught {X}:1471; not transient so rethrown ({X}:1476), aggregated by primeTECConfig, boot exits server/index.ts:358')
    if grp=='R5':
        if n==431: return d(ARM='T: throws TEC_MISSING_PER_CLASS_ROW', R6=f'log {X}:323 + fail counter {X}:319 (background); server/index.ts:356 (boot)')
        return d(ARM=un(f'{X}:431'), R6='nothing')
    return None

def a_c1011(sec,grp,fil,n,line):
    if grp=='R3': return d(LANDS=f'P: cannot reject (console line, then try/catch {A}:3106-3124); resolves and the caller goes on to its next line')
    if grp=='R5': return d(ARM='R: returns void after raising the alert; the position is kept', R6=f'log {A}:3105 + critical alert row {A}:3108 (log {A}:3123 if it fails)')
    return None

def a_c1012(sec,grp,fil,n,line):
    if grp=='R1': return d(LANDS=f'T: leaves closePosition; callers catch: {A}:4722 (calls {A}:4583/:4706), {A}:2442 (call :2419), {A}:5752 (call :5714)', SINK=f'contained (terminates at {A}:4723, :2443 or :5757: logged)', R6=f'log at the catching caller')
    if grp=='R2':
        if n==5904: return d(LANDS=f'P: the refusal call cannot reject ({A}:3106-3124)', SINK=f'{A}:3108 durable (alert row)', R6=f'log {A}:3105 + alert row {A}:3108')
        return d(LANDS=un(f'{A}:5905','an invalid class returns there'), SINK='contained (not executed)', R6='nothing')
    if grp=='R3':
        if n==5808: return d(LANDS='P: type reference only, no rejection lands')
        return d(LANDS=f'P: passes through withPositionClose (latch released in finally) to the closePosition caller; this arm itself does not reject')
    if grp=='R4a':
        if n==5903: return d(ARM='R: a null class takes the refusal branch and returns', SINK=f'{A}:3108 durable (alert row)', R6=f'log {A}:3105 + alert row {A}:3108')
        return d(ARM=f'none: not reached (return {A}:5905)', SINK='contained (not reached)', R6='nothing')
    if grp=='R5':
        if n==5905: return d(ARM='R: returns; position kept and retried next cycle', R6=f'log {A}:3105 + alert row {A}:3108')
        return d(ARM=un(f'{A}:5905'), R6='nothing')
    return None

H={'C8.1#2':a_c81,'C8.1#3':a_c81,'C8.2#1':a_c821,'C8.7#3':a_c873,'C9.1#1':a_c911,'C9.1#2':a_c912,
'C9.2#1':a_c921,'C9.2#2':a_c922,'C9.2#3':a_c923,'C9.3#1':a_c931,'C9.3#2':a_c932,'C9.3#3':a_c933,
'C9.4#1':a_c94eng,'C9.4#2':a_c94eng,'C9.4#3':a_c943,'C9.6#1':a_c961,'C9.6#2':a_c962,'C9.6#3':a_c963,
'C9.8#1':a_c981,'C9.8#2':a_c982,'C10.1#1':a_c1011,'C10.1#2':a_c1012}

def answer(sec,grp,fil,n,line):
    f=H.get(sec)
    return f(sec,grp,fil,n,line) if f else None

def F(r4,cs): return f'R4 out-of-function: {r4}\nCannot see: {cs}'
OUTF={
'C8.1#2':F(f'the rejected result is read by the caller ({A}:8333-8336) and recorded at {A}:7422-7437','whether an empty book can reach openOrder past the earlier depth gate at run time.'),
'C8.1#3':F(f'as C8.1#2: {A}:8333-8336, {A}:7422-7437','assumed: asks present but no fillable quantity (null or empty book exits at order-placer.ts:67).'),
'C8.2#1':F(f'fee leaf consumers: open ({A}:8326), close ({A}:6074)','which fee row is absent at run time (the leaf is read from live settings).'),
'C8.7#3':F(f'atr_at_open read back at {A}:5016 (stand-in 0) and archived via input-provenance.ts:74','assumed: the input is the ATR value being absent or non-positive.'),
'C9.1#1':F(f'lastGoodPositions is refreshed by the good-read path inside _outageCycleTransition ({A}:3284 onward)','assumed: the positions read itself failed; the non-connection and connection arms are both answered.'),
'C9.1#2':F(f'positionsReadFailed drives outageCycle ({A}:3335) read by many lines of the loop (e.g. {A}:4207, :4434, :4504, :4731)','assumed: the read failed with a connection error and an earlier good list exists; with none, only the return at :3330 applies.'),
'C9.2#1':F(f'escalation flag _priceSkipEscalated cleared at {A}:1658 and {A}:4182','whether any open row lacks a class stamp at run time.'),
'C9.2#2':F(f'_posClass is read by later pricing and evaluation blocks of the same iteration only','assumed: the position row has no valid assetClass.'),
'C9.2#3':F('not enumerated','the loop already skips an unstamped row at %s:3508, so reaching :5031 through :4445 with a null class is not shown from the code read.'%A),
'C9.3#1':F(f'selection price/basis read at {A}:5066, :5171 and {V}:4122, :4136','assumed: crypto class with a null or non-finite bid.'),
'C9.3#2':F(f'the refusal streak and rail rows are read by {A}:1640 sweep and server/services/paper-no-trigger-clear.ts','assumed: crypto with no bid, so the decision is no_transactable_side; alert rows are durable only at the streak threshold.'),
'C9.3#3':F(f'noDecisionReason read at {A}:5367, {V}:4155, {V}:4971','assumed: a null or non-positive triggerPrice with a usable currentPrice.'),
'C9.4#1':F(f'not enumerated','assumed: currentPrice null or non-finite reaches the call; the paper loop continues earlier on an unpriced row ({A}:4120, :4175), so how often that happens is not shown.'),
'C9.4#2':F(f'_exitEvalNoMark is read by the cycle summary and fence ({A}:4728-4748)','assumed as C9.4#1; absent current price means no_usable_mark.'),
'C9.4#3':F(f'noDecisionReason read at {A}:5454-5455, {V}:4155 onward, {V}:4975','assumed: currentPrice absent or non-positive.'),
'C9.6#1':F(f'atrAtOpen is also written into the outage and evaluator inputs ({A}:5083, :5172)','assumed: metadata.atr_at_open absent or unparseable.'),
'C9.6#2':F(f'stand-in consumers: {A}:5016-5018','assumed: atr_at_open; an unparseable string takes :47 and also returns the stand-in.'),
'C9.6#3':F(f'exit reasons flow to {A}:5457-5530 and {V}:4155 onward','assumed: atr absent is passed as 0 (or non-positive); useTrailing true.'),
'C9.8#1':F(f'resolveTECConfig throws on a cache miss or stale snapshot ({X}:354-378) for every consumer of the class','assumed: the per-class TEC settings row is absent, so the throw is resolveTECConstants inside evaluateTECExit; boot would normally exit first (server/index.ts:358).'),
'C9.8#2':F(f'the cached snapshot is read by resolveTECConfig ({X}:338)','whether the failure counter or staleness is surfaced elsewhere was not traced.'),
'C10.1#1':F('alert row read by the alert queue; not enumerated','assumed: the position has no valid asset class; instrumentAlertKey does not throw on that (instrument-alert-keys.ts:57-67).'),
'C10.1#2':F(f'as C10.1#1: the kept position is retried by the next cycle ({A}:4706)','assumed: the position row has no valid assetClass.'),
}
