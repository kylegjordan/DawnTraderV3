# R1 re-pass C/D · part 1 of 5 · 62 items (Langston 1585465971458576556)

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 28
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 31
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
### C04 C7.9#1 server/services/active-execution-engine.ts:1178 · item 1
call: server/services/active-execution-engine.ts:1177 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79)
LANDS: ___ · SINK: ___ · R6: ___

## boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 1
call: server/services/active-execution-engine.ts:5031 · callee throw server/services/active-execution-engine.ts:5031: yes: throw statement (server/services/active-execution-engine.ts:5031)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 2
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 4
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 5
call: server/services/active-execution-engine.ts:5156 · callee server/services/active-execution-engine.ts evaluateTECExit: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 6
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#1 server/services/active-execution-engine.ts:5173 · item 1
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#1 server/services/active-execution-engine.ts:5173 · item 2
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 1
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 2
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 3
call: server/services/active-execution-engine.ts:5156 · callee server/services/active-execution-engine.ts evaluateTECExit: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 4
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 5
call: server/services/active-execution-engine.ts:5444 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___

## boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
### C03 C4.2#2 server/core/filters/signal_quality_evaluator.ts:513 · item 1
call: server/core/filters/signal_quality_evaluator.ts:492 · callee server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N13#1 server/core/filters/signal_quality_evaluator.ts:539 · item 1
call: server/core/filters/signal_quality_evaluator.ts:492 · callee server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig: no: both throw sources are inside try blocks that do not rethrow. getSQEModuleDefaults throw: the catch assigns the static mirror SQE_DEFAULT_THRESHOLDS into mcDefaults, letter S (server/core/filters/signal_quality_evaluator.ts:204-230; compared normal arm server/core/filters/signal_quality_evaluator.ts:205). getScreenerFilters rejection: the catch logs and falls through to return mcDefaults, letter P, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-247)
LANDS: ___ · SINK: ___ · R6: ___
