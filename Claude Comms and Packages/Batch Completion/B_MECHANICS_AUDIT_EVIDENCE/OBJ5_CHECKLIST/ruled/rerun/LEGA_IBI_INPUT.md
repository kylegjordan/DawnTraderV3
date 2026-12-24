# Item-by-item reads · 56 items

**The fresh reader stood at the pin `8c8b46bf6`** (a checkout of that commit, read only); every path:line in this file refers to it, never to the branch head.

## I001 · FAIL C-R6
card C02 C3.3#2 server/services/signal-orchestrator.ts:807 · read A9 server/services/signal-orchestrator.ts:883
CARD: ARRIVES not reached: server/services/signal-orchestrator.ts:808 · ARM P · SINK contained (terminates at server/services/signal-orchestrator.ts:808: the apply-arm price write does not run; unrounded prices stay) · R6 log (server/services/signal-orchestrator.ts:809)
CARD stopping exit: E1 server/services/signal-orchestrator.ts:858 · taken [F2,F3]: R: null; signal refused on the grid reject · R6 log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)
FILL: ARM none: not reached when tick is absent (only the apply arm uses these; reject returns at signal-orchestrator.ts:858, passthrough skips the branch) · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I002 · FAIL C-R6
card C02 C3.3#2 server/services/signal-orchestrator.ts:807 · read A10 server/services/signal-orchestrator.ts:884
CARD: ARRIVES not reached: server/services/signal-orchestrator.ts:808 · ARM P · SINK contained (terminates at server/services/signal-orchestrator.ts:808: the apply-arm price write does not run; unrounded prices stay) · R6 log (server/services/signal-orchestrator.ts:809)
CARD stopping exit: E1 server/services/signal-orchestrator.ts:858 · taken [F2,F3]: R: null; signal refused on the grid reject · R6 log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)
FILL: ARM none: not reached when tick is absent (only the apply arm uses these; reject returns at signal-orchestrator.ts:858, passthrough skips the branch) · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I003 · FAIL C-R6
card C02 C3.3#2 server/services/signal-orchestrator.ts:807 · read A11 server/services/signal-orchestrator.ts:885
CARD: ARRIVES not reached: server/services/signal-orchestrator.ts:808 · ARM P · SINK contained (terminates at server/services/signal-orchestrator.ts:808: the apply-arm price write does not run; unrounded prices stay) · R6 log (server/services/signal-orchestrator.ts:809)
CARD stopping exit: E1 server/services/signal-orchestrator.ts:858 · taken [F2,F3]: R: null; signal refused on the grid reject · R6 log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)
FILL: ARM none: not reached when tick is absent (only the apply arm uses these; reject returns at signal-orchestrator.ts:858, passthrough skips the branch) · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I004 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A9 server/services/active-position-sizing.ts:262
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I005 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A10 server/services/active-position-sizing.ts:265
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I006 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A13 server/services/active-position-sizing.ts:287
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I007 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A14 server/services/active-position-sizing.ts:287
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I008 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A19 server/services/active-position-sizing.ts:297
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I009 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A20 server/services/active-position-sizing.ts:297
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I010 · FAIL C-R6
card C02 C3.5#1 server/services/active-position-sizing.ts:192 · read A21 server/services/active-position-sizing.ts:326
CARD: ARRIVES not reached: server/services/active-position-sizing.ts:194 · ARM R · SINK contained (terminates at server/services/active-position-sizing.ts:194: dropped) · R6 log (server/services/active-position-sizing.ts:193)
CARD stopping exit: E1 server/services/active-position-sizing.ts:194 · taken [F1]: R: invalidResult (zero size) · R6 log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller
FILL: ARM none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I011 · FAIL C-R6
card C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · read A6 server/services/signal-orchestrator.ts:1602
CARD: ARRIVES not reached: server/services/signal-orchestrator.ts:1601 · ARM R · SINK contained (terminates at server/services/signal-orchestrator.ts:1601: the liquidity stamp is not written) · R6 nothing
CARD stopping exit: E9 server/services/signal-orchestrator.ts:2296 · taken [F9,F10]: P: sizedSignal; queue input carries null di/dbs/volume · R6 row (server/core/rtb/ready_to_buy_service.ts:3048)
FILL: ARM none: diverted at signal-orchestrator.ts:1601 (fx5Data?.volume24h ?? 0 is not > 0) · SINK none (read does not change) · R6 nothing
VERDICT: ___

## I012 · FAIL C-R6
card C03 C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185 · read A2 server/core/rtb/ready_to_buy_service.ts:1195
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:1194 · ARM R: the retire branch is not entered because the decision is 'unpriced' · SINK server/core/rtb/ready_to_buy_service.ts:1194 decision · R6 counter (server/core/rtb/ready_to_buy_service.ts:1193)
CARD stopping exit: E3 server/core/rtb/ready_to_buy_service.ts:1346 · taken [F1,F3]: P: the SQE judges the row with no price (EntryWindow skipped as skip_price_refused) and it is deleted on some other failure · R6 row (server/core/rtb/ready_to_buy_service.ts:1314) + log (server/core/rtb/ready_to_buy_service.ts:1303) + counter (server/core/rtb/ready_to_buy_service.ts:1193)
FILL: ARM none: inside the retire branch, not reached because the action is unpriced · SINK contained (terminates at server/core/rtb/ready_to_buy_service.ts:1194: out of scope) · R6 nothing
VERDICT: ___

## I013 · FAIL F-SINK, F-R6, C-R6
card C03 C5.4#1 server/core/rtb/ready_to_buy_service.ts:768 · read A4 server/core/rtb/ready_to_buy_service.ts:780
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:779 · ARM R: the miss record is skipped · SINK contained (terminates at server/core/rtb/ready_to_buy_service.ts:779: the record is not made) · R6 log (server/core/rtb/ready_to_buy_service.ts:1140)
CARD stopping exit: E2 server/core/rtb/ready_to_buy_service.ts:926 · taken [F1,F2]: R: returns refreshedRegimeWeight null, which the caller must branch on and reject · R6 counter (server/core/rtb/ready_to_buy_service.ts:780 on F2) + log (server/core/rtb/ready_to_buy_service.ts:823 on F1, server/core/rtb/ready_to_buy_service.ts:1140)
FILL: ARM R: miss recorded for the valid class · SINK server/core/metrics/regime-inputs.ts:240 (alert on threshold), durable · R6 counter (regime-inputs.ts:231) + row (alert at regime-inputs.ts:240)
VERDICT: ___

## I014 · FAIL F-SINK
card C04 C7.6#1 server/services/active-execution-engine.ts:9377 · read A1 server/services/active-execution-engine.ts:9380
CARD: ARRIVES not reached: server/services/active-execution-engine.ts:9379 · ARM P: the write does not run and the count stays undefined · SINK decision server/core/governance/amr-gates.ts:167 (open count defined test) · R6 log (server/services/active-execution-engine.ts:9382)
CARD stopping exit: E1 server/services/active-execution-engine.ts:9395 · taken [F1]: P: the undefined count skips the slot gate; another rule blocks · R6 log (server/services/active-execution-engine.ts:9382, server/services/active-execution-engine.ts:9394)
FILL: ARM none: the filter runs only when the positions read returned · SINK server/services/active-execution-engine.ts:9391 decision (slot-cap input) · R6 nothing
VERDICT: ___

## I015 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A1 server/services/active-execution-engine.ts:6087
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: rawExitFill is null on a flatten or outage close (set only by paperXstockExitQuote), so the test is false · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I016 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A2 server/services/active-execution-engine.ts:6087
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: rawExitFill is null on a flatten or outage close (set only by paperXstockExitQuote), so the test is false · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I017 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A3 server/services/active-execution-engine.ts:6088
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: second line of the rawExitFill test; rawExitFill is null here · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I018 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A4 server/services/active-execution-engine.ts:6088
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: second line of the rawExitFill test; rawExitFill is null here · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I019 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A5 server/services/active-execution-engine.ts:6089
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: rawExitFill test; rawExitFill is null here · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I020 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A6 server/services/active-execution-engine.ts:6089
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: rawExitFill test; rawExitFill is null here · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I021 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A7 server/services/active-execution-engine.ts:6090
CARD: ARRIVES not reached: active-execution-engine.ts:6087 · ARM P: not evaluated; rawExitFill is null on a flatten or outage, so the && short-circuits · SINK contained (terminates at active-execution-engine.ts:6087: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E11 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted clo · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
FILL: ARM none: rawExitFill test; rawExitFill is null here · SINK contained (terminates at active-execution-engine.ts:6087: out of scope) · R6 nothing
VERDICT: ___

## I022 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A9 server/services/active-execution-engine.ts:6100
CARD: ARRIVES not reached: active-execution-engine.ts:6094 · ARM P: not evaluated; the non-filled branch is not entered on the flatten or outage fills (on F5 it only formats the refusal log) · SINK contained (terminates at active-execution-engine.ts:6094: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E4 server/services/active-execution-engine.ts:6102 · taken [F5]: R: the placer typed rejection is counted and the position is left open · R6 log active-execution-engine.ts:6100 + counter active-execution-engine.ts:5596 + row active-execution-engine.ts:5634 (alert at the cap or flatten)
FILL: ARM none: inside the non-filled arm, not entered · SINK contained (terminates at active-execution-engine.ts:6094: out of scope) · R6 nothing
VERDICT: ___

## I023 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A10 server/services/active-execution-engine.ts:6100
CARD: ARRIVES not reached: active-execution-engine.ts:6094 · ARM P: not evaluated; the non-filled branch is not entered on the flatten or outage fills (on F5 it only formats the refusal log) · SINK contained (terminates at active-execution-engine.ts:6094: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E4 server/services/active-execution-engine.ts:6102 · taken [F5]: R: the placer typed rejection is counted and the position is left open · R6 log active-execution-engine.ts:6100 + counter active-execution-engine.ts:5596 + row active-execution-engine.ts:5634 (alert at the cap or flatten)
FILL: ARM none: inside the non-filled arm, not entered · SINK contained (terminates at active-execution-engine.ts:6094: out of scope) · R6 nothing
VERDICT: ___

## I024 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A11 server/services/active-execution-engine.ts:6100
CARD: ARRIVES not reached: active-execution-engine.ts:6094 · ARM P: not evaluated; the non-filled branch is not entered on the flatten or outage fills (on F5 it only formats the refusal log) · SINK contained (terminates at active-execution-engine.ts:6094: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E4 server/services/active-execution-engine.ts:6102 · taken [F5]: R: the placer typed rejection is counted and the position is left open · R6 log active-execution-engine.ts:6100 + counter active-execution-engine.ts:5596 + row active-execution-engine.ts:5634 (alert at the cap or flatten)
FILL: ARM none: inside the non-filled arm, not entered · SINK contained (terminates at active-execution-engine.ts:6094: out of scope) · R6 nothing
VERDICT: ___

## I025 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A12 server/services/active-execution-engine.ts:6101
CARD: ARRIVES not reached: active-execution-engine.ts:6094 · ARM P: not evaluated; the non-filled branch is not entered on the flatten or outage fills (on F5 the code goes to the refusal counter as a typed rejection) · SINK contained (terminates at active-execution-engine.ts:6094: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E4 server/services/active-execution-engine.ts:6102 · taken [F5]: R: the placer typed rejection is counted and the position is left open · R6 log active-execution-engine.ts:6100 + counter active-execution-engine.ts:5596 + row active-execution-engine.ts:5634 (alert at the cap or flatten)
FILL: ARM none: inside the non-filled arm, not entered · SINK contained (terminates at active-execution-engine.ts:6094: out of scope) · R6 nothing
VERDICT: ___

## I026 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A13 server/services/active-execution-engine.ts:6101
CARD: ARRIVES not reached: active-execution-engine.ts:6094 · ARM P: not evaluated; the non-filled branch is not entered on the flatten or outage fills (on F5 the code goes to the refusal counter as a typed rejection) · SINK contained (terminates at active-execution-engine.ts:6094: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E4 server/services/active-execution-engine.ts:6102 · taken [F5]: R: the placer typed rejection is counted and the position is left open · R6 log active-execution-engine.ts:6100 + counter active-execution-engine.ts:5596 + row active-execution-engine.ts:5634 (alert at the cap or flatten)
FILL: ARM none: inside the non-filled arm, not entered · SINK contained (terminates at active-execution-engine.ts:6094: out of scope) · R6 nothing
VERDICT: ___

## I027 · FAIL C-R6
card C06 C10.3#1 server/services/active-execution-engine.ts:6072 · read A14 server/services/active-execution-engine.ts:6101
CARD: ARRIVES not reached: active-execution-engine.ts:6094 · ARM P: not evaluated; the non-filled branch is not entered on the flatten or outage fills (on F5 the code goes to the refusal counter as a typed rejection) · SINK contained (terminates at active-execution-engine.ts:6094: the function leaves or short-circuits before this read) · R6 log order-placer.ts:139
CARD stopping exit: E4 server/services/active-execution-engine.ts:6102 · taken [F5]: R: the placer typed rejection is counted and the position is left open · R6 log active-execution-engine.ts:6100 + counter active-execution-engine.ts:5596 + row active-execution-engine.ts:5634 (alert at the cap or flatten)
FILL: ARM none: inside the non-filled arm, not entered · SINK contained (terminates at active-execution-engine.ts:6094: out of scope) · R6 nothing
VERDICT: ___

## I028 · FAIL F-SINK
card C06 C10.3#2 server/services/active-execution-engine.ts:6140 · read A3 server/services/active-execution-engine.ts:6186
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the diverged-walk branch needs a walked book · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6326
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with learning fenc · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: the walk_above_reference branch is not reached; the no-walk arm :6150 is taken · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I029 · FAIL F-SINK
card C06 C10.3#3 server/services/active-execution-engine.ts:6146 · read A3 server/services/active-execution-engine.ts:6155
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the walked-book branches are skipped when no book was walked · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6202
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm  · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: the warm-walk arm is not reached; :6150 is taken · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I030 · FAIL F-SINK
card C06 C10.3#3 server/services/active-execution-engine.ts:6146 · read A4 server/services/active-execution-engine.ts:6175
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the walked-book branches are skipped when no book was walked · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6202
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm  · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: witness-vouching arm sits in the else branch not reached · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I031 · FAIL F-SINK
card C06 C10.3#3 server/services/active-execution-engine.ts:6146 · read A5 server/services/active-execution-engine.ts:6179
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the walked-book branches are skipped when no book was walked · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6202
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm  · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: witness-vouching arm not reached · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I032 · FAIL F-SINK
card C06 C10.3#3 server/services/active-execution-engine.ts:6146 · read A6 server/services/active-execution-engine.ts:6181
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the walked-book branches are skipped when no book was walked · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6202
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm  · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: walkAboveReference gate not reached · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I033 · FAIL F-SINK
card C06 C10.3#3 server/services/active-execution-engine.ts:6146 · read A7 server/services/active-execution-engine.ts:6185
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the walked-book branches are skipped when no book was walked · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6202
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm  · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: flatten_walk_diverged arm not reached · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I034 · FAIL F-SINK
card C06 C10.3#3 server/services/active-execution-engine.ts:6146 · read A8 server/services/active-execution-engine.ts:6197
CARD: ARRIVES not reached: active-execution-engine.ts:6151 · ARM P: not evaluated; the walked-book branches are skipped when no book was walked · SINK contained (terminates at active-execution-engine.ts:6151: the function leaves or short-circuits before this read) · R6 row active-execution-engine.ts:6638 + log active-execution-engine.ts:6202
CARD stopping exit: E7 server/services/active-execution-engine.ts:6964 · taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm  · R6 row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
FILL: ARM none: walk_yield arm not reached · SINK contained (terminates at active-execution-engine.ts:6150: out of scope) · R6 nothing
VERDICT: ___

## I035 · FAIL F-SINK
card C06 C10.10#1 server/services/active-execution-engine.ts:6627 · read A3 server/services/active-execution-engine.ts:6638
CARD: ARRIVES not reached: active-execution-engine.ts:6628 · ARM P: not evaluated; the close returns first (this is also the sibling crypto branch) · SINK contained (terminates at active-execution-engine.ts:6628: the function leaves or short-circuits before this read) · R6 nothing at the refusal itself (no log or alert at active-execution-engine.ts:6628; earlier log active-execution-engine.ts:6202)
CARD stopping exit: E1 server/services/active-execution-engine.ts:6628 · taken: R: typed committed false; nothing is booked and the position is kept · R6 nothing at the refusal itself (no log or alert at active-execution-engine.ts:6628; earlier log active-execution-engine.ts:6202)
FILL: ARM none: sibling branch: the non-guarded write is not reached on the guarded path · SINK contained (terminates at active-execution-engine.ts:6625: out of scope) · R6 nothing
VERDICT: ___

## I036 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A1 server/services/trade-safety.ts:283
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I037 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A2 server/services/trade-safety.ts:283
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I038 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A3 server/services/trade-safety.ts:290
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I039 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A4 server/services/trade-safety.ts:302
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I040 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A5 server/services/trade-safety.ts:302
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I041 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A6 server/services/trade-safety.ts:307
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I042 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A7 server/services/trade-safety.ts:313
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I043 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A8 server/services/trade-safety.ts:318
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I044 · FAIL F-SINK
card C06 C10.12#2 server/services/trade-safety.ts:280 · read A9 server/services/trade-safety.ts:325
CARD: ARRIVES not reached: trade-safety.ts:245 · ARM P: not evaluated; the read throws before the site · SINK contained (terminates at trade-safety.ts:245: the function leaves or short-circuits before this read) · R6 log trade-safety.ts:339
CARD stopping exit: E4 server/services/trade-safety.ts:340 · taken: R: typed GUARDRAIL_READ_FAIL, the trade is refused · R6 log trade-safety.ts:339
FILL: ARM none: not reached: an absent guardrails row or value returns at :255 (assumed absent input) · SINK contained (terminates at trade-safety.ts:255: out of scope) · R6 nothing
VERDICT: ___

## I045 · FAIL F-SINK, F-R6, C-R6
card C07 X2.3#1 server/services/market-context-engine.ts:1351 · read A2 server/services/market-context-engine.ts:1357
CARD: ARRIVES not reached: market-context-engine.ts:1357 · ARM S: on undefined the typeof test short-circuits and isFinite never runs (in F3 with a NaN or infinite number it runs and rejects it); either way 1.0 goes into the slot · SINK market-context-engine.ts:1410 into calculatePairRegime, then market-regime.ts:360, decision · R6 row: market-context-engine.ts:1588 (pair-scan archive, modulators.macro_modifier_value 1.0, queued at :1563)
CARD stopping exit: E1 server/services/market-context-engine.ts:1368 · taken [F4]: P: the throw concerns another missing config; the 1.0 does not leave through it · R6 log + counter: eval-cycle.ts:418-419 (the xStock caller catches the throw); the thrown message names regime config
FILL: ARM S: v undefined (no row) or non-finite -> 1.0 substituted (a cold-cache throw gives 1.0 through the catch at server/services/market-context-engine.ts:1358-1360) · SINK decision: server/core/metrics/market-regime.ts:359 (confidence * macroModifier); also durable pair-scan row, server/services/market-context-engine.ts:1588 · R6 row (server/services/market-context-engine.ts:1588 records macro_modifier_value = 1.0); no log or counter at the site
VERDICT: ___

## I046 · FAIL F-SINK, F-R6, C-R6
card C07 X2.3#1 server/services/market-context-engine.ts:1351 · read A3 server/services/market-context-engine.ts:1357
CARD: ARRIVES not reached: market-context-engine.ts:1357 · ARM S: the true branch that reads v is not taken; the false branch puts 1.0 into the slot · SINK market-context-engine.ts:1410 into calculatePairRegime, then market-regime.ts:360, decision · R6 row: market-context-engine.ts:1588 (pair-scan archive, modulators.macro_modifier_value 1.0, queued at :1563)
CARD stopping exit: E1 server/services/market-context-engine.ts:1368 · taken [F4]: P: the throw concerns another missing config; the 1.0 does not leave through it · R6 log + counter: eval-cycle.ts:418-419 (the xStock caller catches the throw); the thrown message names regime config
FILL: ARM S: v undefined (no row) or non-finite -> 1.0 substituted (a cold-cache throw gives 1.0 through the catch at server/services/market-context-engine.ts:1358-1360) · SINK decision: server/core/metrics/market-regime.ts:359 (confidence * macroModifier); also durable pair-scan row, server/services/market-context-engine.ts:1588 · R6 row (server/services/market-context-engine.ts:1588 records macro_modifier_value = 1.0); no log or counter at the site
VERDICT: ___

## I047 · FAIL F-SINK, F-R6
card C08 X4.9#1 server/core/trading/exit-trigger.ts:76 · read A2 server/core/trading/exit-trigger.ts:86
CARD: ARRIVES not reached: server/core/trading/exit-trigger.ts:85 · ARM R: the bid branch is skipped when the bid is unusable · SINK decision server/services/tec-evaluator.ts:339 · R6 counter (server/services/active-execution-engine.ts:5368)
CARD stopping exit: E3 server/core/trading/exit-trigger.ts:85 · taken [F1]: R: {price null, basis none, reason bidRefusal or no_bid_side}, a typed refusal · R6 counter (server/services/active-execution-engine.ts:5368)
FILL: ARM R: bid null -> {price:null, basis:'none', reason: bidRefusal or 'no_bid_side'} (assumes armed xStock) · SINK active-execution-engine.ts:5171 decision (triggerPrice into evaluateTECExit; vts-runner.ts:4136 on VTS) · R6 counter + log
VERDICT: ___

## I048 · FAIL C-R6
card C08 N5#1 server/services/fx5-scanner.ts:1019 · read A1 server/services/fx5-scanner.ts:1024
CARD: ARRIVES not reached: server/services/fx5-scanner.ts:1022 · ARM S: the branch is skipped and the slot keeps the 0.001 default · SINK decision server/core/cache/cost-cache.ts:159 · R6 nothing: server/services/fx5-scanner.ts:1019 is silent
CARD stopping exit: E1 server/services/fx5-scanner.ts:1112 · taken: P: the returned object spreads `s` as it came and has no computed spread field; the 0.001 stand-in does not leave through the return · R6 row: nothing; the in-memory cost cache takes 0.001 at server/services/fx5-scanner.ts:1038 with no log
FILL: ARM none: branch not taken without both ask and bid · SINK none (no value from this input reaches it) · R6 nothing
VERDICT: ___

## I049 · FAIL F-SINK, C-R6
card C08 N5#1 server/services/fx5-scanner.ts:1019 · read A2 server/services/fx5-scanner.ts:1027
CARD: ARRIVES not reached: server/services/fx5-scanner.ts:1025 · ARM S: the branch is skipped and the slot keeps the 0.001 default · SINK decision server/core/cache/cost-cache.ts:159 · R6 nothing: server/services/fx5-scanner.ts:1019 is silent
CARD stopping exit: E1 server/services/fx5-scanner.ts:1112 · taken: P: the returned object spreads `s` as it came and has no computed spread field; the 0.001 stand-in does not leave through the return · R6 row: nothing; the in-memory cost cache takes 0.001 at server/services/fx5-scanner.ts:1038 with no log
FILL: ARM S: uses s.spread if present, else falls to the next branch · SINK fx5-scanner.ts:1038 decision (cost cache) · R6 nothing
VERDICT: ___

## I050 · FAIL F-SINK, C-R6
card C08 N5#1 server/services/fx5-scanner.ts:1019 · read A3 server/services/fx5-scanner.ts:1033
CARD: ARRIVES not reached: server/services/fx5-scanner.ts:1028 · ARM S: the branch is skipped and the slot keeps the 0.001 default · SINK decision server/core/cache/cost-cache.ts:159 · R6 nothing: server/services/fx5-scanner.ts:1019 is silent
CARD stopping exit: E1 server/services/fx5-scanner.ts:1112 · taken: P: the returned object spreads `s` as it came and has no computed spread field; the 0.001 stand-in does not leave through the return · R6 row: nothing; the in-memory cost cache takes 0.001 at server/services/fx5-scanner.ts:1038 with no log
FILL: ARM S: uses bidAskSpread/100 if present, else spread stays 0.001 · SINK fx5-scanner.ts:1038 decision (cost cache) · R6 nothing
VERDICT: ___

## I051 · FAIL C-R6
card C09 N15#1 server/core/rtb/ready_to_buy_service.ts:2800 · read A2 server/core/rtb/ready_to_buy_service.ts:2822
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:2801 · ARM P: the holder lookup does not run because the duplicate branch is skipped · SINK contained (terminates at server/core/rtb/ready_to_buy_service.ts:2801: branch not entered) · R6 row: server/core/rtb/ready_to_buy_service.ts:3048 (queue row) + log: server/core/rtb/ready_to_buy_service.ts:3108
CARD stopping exit: E2 server/core/rtb/ready_to_buy_service.ts:2879 · taken [F1]: P: null returned for the inactive class; no substitute leaves, the empty duplicate check only let the path reach here · R6 log: server/core/rtb/ready_to_buy_service.ts:2873
FILL: ARM none: a separate storage call, not the hasActivePair read; not reached if server/core/rtb/ready_to_buy_service.ts:2800 throws · SINK contained (terminates at server/core/rtb/ready_to_buy_service.ts:2822: no effect changed by this input) · R6 nothing
VERDICT: ___

## I052 · ARM-OUTSIDE
card C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · read A4 server/services/signal-orchestrator.ts:1594
CARD: ARRIVES not reached: server/services/signal-orchestrator.ts:1594 · ARM R · SINK contained (terminates at server/services/signal-orchestrator.ts:1594: the pool stamp is not written) · R6 nothing
CARD stopping exit: none resolved
FILL: ARM P: no pool key stamped · SINK rtb signal metadata via queueSQESignal (signal-orchestrator.ts:1793) durable · R6 row
VERDICT: ___

## I053 · ARM-OUTSIDE
card C03 C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185 · read A6 server/core/rtb/ready_to_buy_service.ts:1210
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:1210 · ARM R: the priced-true arm is not built · SINK server/core/filters/signal_quality_evaluator.ts:357 decision · R6 log (server/core/filters/signal_quality_evaluator.ts:394)
CARD stopping exit: none resolved
FILL: ARM P: _rpPriced = {ok:false, reason} carried into sqeInput.priced · SINK server/core/filters/signal_quality_evaluator.ts:357 (EntryWindow outcome skip_price_refused), decision · R6 counter (server/core/filters/signal_quality_evaluator.ts:389) + log (server/core/filters/signal_quality_evaluator.ts:394)
VERDICT: ___

## I054 · ARM-OUTSIDE
card C03 C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185 · read A7 server/core/rtb/ready_to_buy_service.ts:1210
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:1210 · ARM R: the priced-true arm is not built · SINK server/core/filters/signal_quality_evaluator.ts:357 decision · R6 log (server/core/filters/signal_quality_evaluator.ts:394)
CARD stopping exit: none resolved
FILL: ARM P: _rpPriced = {ok:false, reason} carried into sqeInput.priced · SINK server/core/filters/signal_quality_evaluator.ts:357 (EntryWindow outcome skip_price_refused), decision · R6 counter (server/core/filters/signal_quality_evaluator.ts:389) + log (server/core/filters/signal_quality_evaluator.ts:394)
VERDICT: ___

## I055 · ARM-OUTSIDE
card C03 C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185 · read A8 server/core/rtb/ready_to_buy_service.ts:1210
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:1210 · ARM R: the priced-true arm is not built · SINK server/core/filters/signal_quality_evaluator.ts:357 decision · R6 log (server/core/filters/signal_quality_evaluator.ts:394)
CARD stopping exit: none resolved
FILL: ARM P: _rpPriced = {ok:false, reason} carried into sqeInput.priced · SINK server/core/filters/signal_quality_evaluator.ts:357 (EntryWindow outcome skip_price_refused), decision · R6 counter (server/core/filters/signal_quality_evaluator.ts:389) + log (server/core/filters/signal_quality_evaluator.ts:394)
VERDICT: ___

## I056 · ARM-OUTSIDE
card C03 C5.4#1 server/core/rtb/ready_to_buy_service.ts:768 · read A2 server/core/rtb/ready_to_buy_service.ts:777
CARD: ARRIVES not reached: server/core/rtb/ready_to_buy_service.ts:776 · ARM R: the fresh compute is not called for a null class · SINK server/core/rtb/ready_to_buy_service.ts:779 decision · R6 log (server/core/rtb/ready_to_buy_service.ts:1140)
CARD stopping exit: none resolved
FILL: ARM P: a null class gives {inputs:null, miss:'mce_context_absent'} without computing; a compute miss also passes inputs:null on, making refreshedRegimeWeight null (server/core/rtb/ready_to_buy_service.ts:924) · SINK server/core/rtb/ready_to_buy_service.ts:1139 (`refreshedRegimeWeight === null`), decision · R6 log (server/core/rtb/ready_to_buy_service.ts:1141)
VERDICT: ___
