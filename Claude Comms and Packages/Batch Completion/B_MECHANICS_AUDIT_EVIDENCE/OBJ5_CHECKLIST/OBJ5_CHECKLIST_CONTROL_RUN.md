# B-MECHANICS-AUDIT OBJ-5: checklist method r1, control run (2026-12-23)

**Object:** `obj5_checklist.mjs`, the tool that lists R1-R5 for each site under the OBJ-5 checklist method r1 (`Langston Design Asks/B_MECHANICS_AUDIT_OBJ5_METHOD_r1.md`, ruled admissible with conditions in Discord `1585202838101819475`). This run is condition (1), the positive control before the RULED-stratum run.
**Run:** `node obj5_checklist.mjs --root pin101m --pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded --sites ctl_sites.txt --out ctl.json`. TypeScript 5.6.3; program 1,469 files, the same set as the OBJ-4 walk. The tool checks the checkout's HEAD equals `--pin` and refuses if not. Output `ctl.json` and `ctl.md`, both stamped with the pin; 23 s.

## Positive controls: each known line must appear in its item
| site | item | known line | result |
|---|---|---|---|
| X1.5 `asset_classes/xstock_spot/scanner.ts:951` | R1 | `scanner.ts:636`, the awaited `db.execute` (Langston's correction, not `:643`) | FOUND: R1 lists `:636`, landing in try `:488` / catch `:1156`. R1 has 12 entries |
| C4.8 `core/rtb/ready_to_buy_service.ts:3046` | R2 | `:3106` and `:3112` | FOUND: both, each `none to function boundary` |
| C4.8 | R3 | `signal-orchestrator.ts:1793` | FOUND: `how: .catch`, non-test (R3 has 10 entries, 9 of them test) |
| C9.1 `services/active-execution-engine.ts:3335` | R4a | `:4434` and `:4504` | FOUND: both, as reads of `outage` (`if (!outage) {…}` and `if (outage) continue;`) |

## Negative controls: a measured "none" against a refusal
| site | expected | result |
|---|---|---|
| NEG1 `services/rtb-metrics-service.ts:245` (a real site with no awaits and no throws) | R1 and R2 as measured empty lists | R1 0, R2 0, while R3 lists 41 callers, so the site resolved |
| NEG2 `scripts/due-alerts.py:1` | COULD NOT ENUMERATE | `could_not_enumerate: file not in the program` |
| NEG3 `services/rtb-metrics-service.ts:999999` | COULD NOT ENUMERATE | `could_not_enumerate: line past end of file` |
A refusal never prints as an empty list, and an empty list only appears for a site that resolved.

## The pin question
Langston re-derived C4.8, C9.1 and X1.5 at `cdd9cc45fe`; this run is at `8c8b46bf6`. `8c8b46bf6` is an ancestor of `cdd9cc45fe`, and the range between them changes 134 files (`git diff --shortstat`; this shows the diff can see changes). The four files these controls rest on have the same blob at both refs:
scanner.ts `9f782ab6467d` · ready_to_buy_service.ts `823c9559f255` · active-execution-engine.ts `3653b17e0495` · signal-orchestrator.ts `5bfd3312f7b0`.
So his lines and this run's lines are the same lines.

**Result: 4 of 4 positive controls found, 3 of 3 negative controls behave as the method requires. The RULED-stratum run can go ahead once Langston clears this control.**
