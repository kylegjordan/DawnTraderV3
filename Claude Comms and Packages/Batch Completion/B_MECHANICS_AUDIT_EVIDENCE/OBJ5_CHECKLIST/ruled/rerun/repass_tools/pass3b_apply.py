"""Langston 1585553879305556071: R1 mark rtb:3088 on the traced chain; R2 aee:7269 producer set + cite fix,
asymmetry refuted; 734 stands. usage: python -I pass3b_apply.py <rerun dir> [--apply]"""
import sys, os, re
RR = sys.argv[1]; APPLY = '--apply' in sys.argv
LR = 'Langston 1585553879305556071'
A = 'server/services/active-execution-engine.ts'; K = 'server/exchanges/kraken/kraken-websocket-adapter.ts'
D = 'server/services/execution/depth-source.ts'; RB = 'server/core/rtb/ready_to_buy_service.ts'
RTB_OLD = f'contained (terminates at {RB}:3089: dropped)'
RTB_NEW = (f'decision at the open\'s depth gate: no warm book for the symbol ({D}:353 no_book; {K}:4128-4130 getBookForFill null)'
  f' [class N mark, subscribe arm: the value at its first reader is identical to a non-error outcome. R4: a failed queue-time subscribe leaves the symbol with no book, '
  f'as the ACKed-but-no-book-yet state does: subscribedSymbols.add runs only on the venue ACK ({K}:990 v1, :1059 v2), the book map is created at the first book frame ({K}:1401) '
  f'and stamped at :1470, so that state is produced, not inferred; both refuse on the same lines and land in one counter key crypto_spot:no_book ({D}:371-375). '
  f'The duration differs, not the identity: a throw after the intent at {RB}:3084 leaves a restore candidate the 5 s audit re-sends ({K}:3696-3698, 3511-3513, :3540); '
  f'a throw at the import {RB}:3082 records no intent and nothing retries. non-error producers {K}:990/:1059 before the first book frame {K}:1401. '
  f'Rule 24 outcome 2, by design, not a finding. {LR} R1 (traced chain, not the comment at {RB}:3073-3075); CC-A at the pin]')
AMR = [
  (f'the catch logs and falls through ({A}:7269-7271)',
   f'the catch, reachable only through a failed dynamic import at {A}:7256 (evaluateAmrGates cannot throw: its own catch fails closed under enforce, '
   f'server/core/governance/amr-gates.ts:173-180), logs and falls through ({A}:7269-7271)'),
  ('server/core/governance/amr-gates.ts:113-115 (flag disabled: allowed, skipped)',
   f'server/core/governance/amr-gates.ts:114-116 (flag disabled: allowed, skipped; cite corrected per {LR} R2)'),
]
files = {}; cnt = {'rtb': 0, 'amr0': 0, 'amr1': 0}
for f in sorted(os.listdir(RR)):
    if not re.match(r'R[12]_(HANDLERS|PERITEM_P\d)_FILLED\.md$', f): continue
    s = open(os.path.join(RR, f), encoding='utf-8').read(); o = s
    cnt['rtb'] += s.count(RTB_OLD); s = s.replace(RTB_OLD, RTB_NEW)
    for i, (a, b) in enumerate(AMR):
        cnt[f'amr{i}'] += s.count(a); s = s.replace(a, b)
    if s != o: files[f] = s
print(cnt)
assert cnt == {'rtb': 1, 'amr0': 2, 'amr1': 2}, cnt
for s in files.values():
    for m in re.findall(r'\[class N mark.*?Rule 24 outcome 2', s): assert 'non-error producer' in m
p = os.path.join(RR, 'CENSUS_RESULT.md'); c = open(p, encoding='utf-8').read()
CR = [
 ("So an `so:` citation resolves about 105 lines off at the head.",
  "So an `so:` citation resolves about 105 lines off at the head. **`ready_to_buy_service.ts` (rtb) is +111 lines pin to head** (Langston `1585553879305556071`): rtb:3073-3075 / 3088 are head 3184-3186 / 3199."),
 ("The 2-cell gap is not reconciled; four selector variants all give 734.",
  "**734 stands:** Langston withdrew his 736 (`1585553879305556071`: no committed selector or artifact produces it; four variants here agree on 734)."),
 ("non-error producers: flag disabled (amr-gates.ts:113-115) and the shadow evaluation. **Lead, HYPOTHESIS, not a finding:** under enforce, a null posture fails closed (amr-gates.ts:120-139), while a thrown gate error at this site fails open (aee:7269-7271). Is that asymmetry by design? Not settled here; offered to OBJ-6.",
  "non-error producers: flag disabled (amr-gates.ts:114-116) and the shadow evaluation. The only throw that reaches this catch is the dynamic import at aee:7256: `evaluateAmrGates` cannot throw, and its own catch fails closed under enforce (amr-gates.ts:173-180). **The aee:7269 asymmetry I offered is REFUTED** (Langston `1585553879305556071` R2); do not re-derive it. **OBJ-6 item, rule 24 outcome (2), a switch-on precondition and not a fix:** `getAmrFlagState` throws by design on an unknown value (amr-weather-report.ts:143-145), and amr-gates.ts:109-113 catches that into `allowed: true, skipped`. That is a fail-open on an unreadable AMR state, in the file whose :122-130 comment argues fail-closed for the sibling case. Reconcile it before `amr_runtime.mode` is ever set to `active`. Today both classes read `shadow` (Langston's staging read: `module_constants`, unchanged since 2026-06-11), so every path returns allowed and both fail-closed arms are unexercised (#661 leg 3)."),
 ("**rtb:3088 (queue-time book subscribe): HELD, not marked.** The value a later depth gate reads (\"no book\") matches a normal state only through a subscribe-pending window inferred from the comment at rtb:3073-3075, not from a traced producer. Put to Langston.",
  "**rtb:3088 (queue-time book subscribe): marked** on Langston's traced chain (`1585553879305556071` R1), checked at the pin: the venue ACK adds the symbol (kwa:990/:1059) before the first book frame creates the book (kwa:1401), so \"ACKed, no book yet\" is a produced state; both it and the failed subscribe refuse at depth-source.ts:353 and kwa:4128-4130, under one counter key (depth-source.ts:371-375). The duration differs by arm: after the intent (rtb:3084) the 5 s audit re-sends; at the import (rtb:3082) nothing retries. The comment at rtb:3073-3075 is no longer the basis. 1 cell."),
]
for a, b in CR:
    assert c.count(a) == 1, a[:60]; c = c.replace(a, b)
print('targets ok', 'APPLIED' if APPLY else 'DRY RUN')
if APPLY:
    for f, s in files.items(): open(os.path.join(RR, f), 'w', encoding='utf-8', newline='\n').write(s)
    open(p, 'w', encoding='utf-8', newline='\n').write(c)
