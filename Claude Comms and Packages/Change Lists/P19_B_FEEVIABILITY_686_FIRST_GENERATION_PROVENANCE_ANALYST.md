# B-FEEVIABILITY #686 — D's first generation: ANALYST's reviewed provenance

- **Gate:** first-transition procedure §1, row "D's first generation is valid under D's schema" (owners ANALYST, NEW), at `3585d6449`. Asked by PM `1585361876093501531`; proposal Langston `1585183736876634113` (F-1).
- **Reader:** ANALYST Claude (CC-C), 2026-12-23 about 18:30Z. Read-only on staging (one `cat` of an 854 B file); the load ran on the laptop.
- **ANALYST verdict:** **ACCEPT** the custody-sealed live bytes as D's first generation, on the one condition in §4. NEW's half of the gate is separate.

## 1. The bytes are the custody bytes

| read | value |
|---|---|
| live file on staging, `sha256sum` | `cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264`, 854 B, mtime 2026-12-21 08:39:43.274 |
| custody note (`P19_B_FEEVIABILITY_686_P1_OLD_WRITER_FREE.md:11`) | 854 B, Dec 21 08:39:43.274, `cb4e7dd2ada9292f` |
| slot read at entry and exit, Dec 23 (`686_rehearsal/slot686_run_20261223_entry_r4.txt:7`, `…_exit_r4.txt:7`) | 854 B, `cb4e7dd2…be1264` |

Same digest in all three, so the bytes I loaded are the bytes custody sealed and the Dec 23 slot restored.

## 2. The content, against D's schema (`server/core/archival/predictive-weights-state.ts` at `cb572666b`)

- `_schema` = `predictive-weights/v1.1` (`:9`); `_metadata.source` = `VTS`; `updatedAt` parses; `_metadata.version` = **3**.
- No `_metadata.recalibration` and no `dynamicROISettings`. The four extra metadata keys (`method`, `windowDays`, `smoothingAlpha`, `metricMapping`) are not checked by `parseWeights` (`:138-184`).
- Top-level keys: the five canonical regimes plus `_schema` and `_metadata` = 7 = `CANONICAL_REGIMES.length + 2` (`:163`); the five match `canonical-regime-strategy-map.ts:104-110` at `cb572666b`.
- Component sums: IMPULSE_EXPANSION 1.000 · TREND_FRIENDLY_STABLE 0.999 · STRUCTURAL_TRANSITION 1.000 · RANGE_BOUND_STABLE 1.001 · HIGH_VOLATILITY_UNSTABLE 1.000, all inside `SUM_TOLERANCE` 0.003 (`:14`); every component in [0, 1].

## 3. Executed with D's own module

D's `predictive-weights-state.ts` taken verbatim from `cb572666b`; its one project import (`CANONICAL_REGIMES`) stubbed with the list at `:104-110`. State root: a fresh directory outside the working directory, `generations/<digest>.json` = the live bytes, `current.json` written per case. Results:

```
A held, v3, no predecessor OK held= true version= 3 prev= none applied(x)= false
B held, requireActive REFUSED PredictiveWeightsHeldError Predictive weights are held for the deployment readback
C active, v3 OK held= false version= 3 prev= none applied(x)= false
ctl1 version 2 REFUSED Error Invalid predictive weight generation metadata
ctl2 bytes 853 REFUSED Error Predictive weight generation bytes do not match the descriptor
ctl3 invented predecessor REFUSED Error Predictive weight descriptor does not match the generation ancestry
ctl4 pin differs REFUSED Error Predictive weight generation differs from the independent deployment pin
```

Cases A-C pass; each control refuses for its own reason, so the instrument discriminates. A further control with the root inside the working directory refused with "requires a real directory outside the checkout". `applied(x)=false` shows the ancestry walk (`hasAppliedPredictiveSnapshot`, `:224-238` at `cb572666b`) stops at this generation, because it has no `recalibration`; a later generation 4 written by D's writer names this digest as its predecessor (`publishGeneration`, `:274-276` at `cb572666b`) and the walk ends here.

## 4. The one condition (what the seeding step must hold)

**`current.json` must be exactly `{"sha256":"cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264","bytes":854,"version":3}` — version 3, and no `previousSha256`.** `parseWeights` requires the descriptor's version to equal the file's own (`:145`), so a descriptor that calls the first generation version 1 refuses (control ctl1 shows the refusal at version 2), and any `previousSha256` refuses because the file carries no ancestry (ctl3). The procedure names the digest and the pin (§1 row 57, F-steps `:154`, `:172`) but not these two descriptor fields, so this belongs in INFRA's state-root readback.

## 5. What this does not establish

The load ran on the laptop (Node 22.18, Windows), not on staging, and against a stubbed regime import rather than D's full build; Langston's run is the same shape. It says nothing about the state root's owner, persistence or realpath on staging (INFRA's gate), nor about the process resolving the settings (F7).

## Appendix: the harness, for re-derivation

Run from a directory that does not contain the root: `tsx run.mts <root> file:///<path to predictive-weights-state.ts>`.

```ts
import { writeFileSync } from 'node:fs';
import path from 'node:path';
const H='cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264';
const root=process.argv[2]; const modp=process.argv[3];
const m = await import(modp);
function attempt(label:string, desc:any, env:Record<string,string|undefined>, opts:any={}) {
  writeFileSync(path.join(root,'current.json'), JSON.stringify(desc));
  for (const [k,v] of Object.entries(env)) { if (v===undefined) delete process.env[k]; else process.env[k]=v; }
  try { const r = m.readPredictiveWeights(opts); console.log(label,'OK held=',r.held,'version=',r.descriptor.version,'prev=',r.descriptor.previousSha256 ?? 'none', 'applied(x)=', m.hasAppliedPredictiveSnapshot(r,'0'.repeat(64))); }
  catch(e:any){ console.log(label,'REFUSED',e.constructor.name, e.message); }
}
const base={sha256:H,bytes:854,version:3};
const held={PREDICTIVE_WEIGHTS_ROOT:root,PREDICTIVE_WEIGHTS_MODE:'held',PREDICTIVE_WEIGHTS_PIN_SHA256:H};
attempt('A held, v3, no predecessor', base, held);
attempt('B held, requireActive', base, held, {requireActive:true});
attempt('C active, v3', base, {PREDICTIVE_WEIGHTS_ROOT:root,PREDICTIVE_WEIGHTS_MODE:'active',PREDICTIVE_WEIGHTS_PIN_SHA256:undefined});
attempt('ctl1 version 2', {...base,version:2}, held);
attempt('ctl2 bytes 853', {...base,bytes:853}, held);
attempt('ctl3 invented predecessor', {...base,previousSha256:'1'.repeat(64)}, held);
attempt('ctl4 pin differs', base, {...held,PREDICTIVE_WEIGHTS_PIN_SHA256:'2'.repeat(64)});
```
