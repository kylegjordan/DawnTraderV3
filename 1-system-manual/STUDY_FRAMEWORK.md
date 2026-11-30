# DawnTrader Study Framework

**Canonical starting point for DawnTrader studies and planned testing.** Open this before drafting a study, evaluating a system or method, or calibrating a strategy. Use the study's existing scope, audit and plan, progress report, and completion report as homes for the records below. Standalone research keeps the same records together under its study ID. The owner designs and runs the test. The reviewer challenges methods and decision-grade conclusions through the applicable workflow.

## 1. Write the plan before looking at the result

Give the study an ID, an owner, a reviewer, a version and a decision it will inform. Use this checklist in the plan.

| Record | What to specify |
| --- | --- |
| Question and decision | What is supposed to happen, why it matters, the current baseline, what would change the decision, and what evidence would overturn the leading explanation. State where the conclusion will apply. |
| Population and source | Exact environment, system version and configuration, market and mode where relevant, eligible dates and cases, unit of analysis, exclusions and their rationale, and the time each input becomes available. Pin or identify the source data and its coverage. Record sample design, gaps, excluded counts and expected differences between groups. |
| Design and controls | The comparison, controls and known cases that should pass and fail. List plausible alternative explanations and how to distinguish them. Choose representative cases and meaningful edge cases based on mechanism and risk. Randomize when feasible, or document how timing, group differences and other competing effects will be handled. |
| Measures and decision rules | Primary and secondary measures, denominators, minimum results that matter in practice, acceptable downside and the evidence or precision needed. Specify how to analyze missing data, correlated observations, repeated tests and uncertainty where applicable. Set start, stop, pause and extension conditions and when results may be inspected. Define what qualifies as inconclusive. |
| Run and recovery | Code ref, commands or procedure, permissions, dependencies, seed or run environment when relevant, and reasons to stop. Name who checks completeness, the approved evidence store, review dates or completion triggers, and the person who will decide or act. Protect applicable staging and observation windows. |

For a routine bounded correctness check, the expected behavior, one control that could expose a regression, and a reproducible receipt can fit in the existing test or workflow evidence. Use the full plan for consequential decisions, unresolved mechanisms, comparative testing, calibration and extended observation. Scale effort to the consequence and uncertainty of the decision.

## 2. Design both the baseline and the investigation

Start with the simplest credible comparison and verify that the measurement itself can fail. For a system, trace the input through the real entry point to each decision and observable output. Test representative operation, missing or stale inputs, recovery and applicable boundaries. For a strategy, measure the opportunity as well as the outcome, and verify that the proposed entry and exit could have occurred in the intended venue and mode. For a methodology, replay the current and proposed procedures on comparable cases and check reproducibility, error detection and implementation cost.

Use a short table of candidate explanations or improvements with their predicted effect, discriminating test, required data and priority. Look across time, populations, operating conditions, dependencies, configuration, measurement artifacts, practical costs, and adverse conditions. Change one factor to diagnose a cause, then test justified combinations when factors may interact. Rank extensions by plausibility, consequence, information gained and effort. Record why you deferred or stopped a line of inquiry.

Label results as exploratory or confirmatory according to how the test was planned. Use exploratory data to discover promising patterns, including near misses, unusual groups and plausible alternative settings. Confirm a frozen candidate with suitably independent evidence. For chronological data use later dates, respect information availability and keep linked outcomes together across splits. If you must use observational comparisons, say what they can establish and which competing explanations remain viable.

### Trading and calibration

Record the strategy and asset class, baseline and proposed rules, current fee schedule, position and portfolio constraints, spread, achievable size, fill and latency assumptions, and funding or borrowing where relevant. Keep signal availability, execution feasibility and realized or simulated P&L identifiable. Report after-cost expectancy, downside, sample coverage and uncertainty with win rate and payoff size. Compare outcomes across regimes and adjacent settings and test survivors together at comparable risk. Register how multiple trials and shared market days affect the confidence you assign to results. If coverage cannot support a realistic fill, state what the evidence supports and leave execution unproved. A study recommendation follows the normal approval gates for the next mode or stage.

## 3. Freeze, amend and preserve the history

Commit or otherwise durably register the initial plan with a UTC timestamp before decision-grade results are inspected. Pin the data cutoff and confirmatory rules. For a study already under way, record what was already collected and which outcomes people saw before each rule was frozen.

Append an amendment rather than rewriting the original. Give it an ID, UTC timestamp, author and reviewer, old and new plan revisions, the evidence that prompted it, which results were already visible, what will change and when it takes effect. A pre-result change can apply to the registered test if the reviewer accepts its rationale and the record establishes that outcomes were still unseen. A change prompted by inspected results is exploratory on those data. Freeze the revised rule and use fresh evidence if it is to support a confirmatory decision. Follow the original stopping rule, or record any required operational interruption, safety stop or approved amendment with its effect on what can be concluded.

## 4. Record observations as they happen

Keep a durable study record reachable from the planned work. Commit the plan, dated amendments, run index and conclusions in Git. Keep raw feeds, restricted extracts and large evidence in the approved store with versioned references and integrity information. Keep access and retention consistent with the source rules. A dashboard can summarize the record and link to its sources.

| Entry | Required contents |
| --- | --- |
| Trial or run | Stable run ID, UTC start/end, plan and amendment IDs, hypothesis or test ID, code and data refs, parameters, environment, expected result, output reference and outcome. Record failed, skipped and abandoned runs and why they failed or were skipped. |
| Observation | UTC time or interval, eligible and seen populations, measurements and denominators, missing or delayed evidence, comparison or control, and the linked source. Add observations on the planned cadence, including no-event intervals if they matter. |
| Deviation or correction | What happened, reason, when it was known, affected evidence and disposition. Append a correction linked to the original entry so both can be reconstructed. |
| Readout and decision | Registered criterion and actual result, estimate and uncertainty where applicable, sensitivity to reasonable alternatives, evidence gaps, reviewer disposition, decision, responsible owner and next action or return trigger. |

Before judging the outcome, reconcile expected opportunities, runs and observations against what was recorded. Reproduce the key result from the pinned evidence. Publish failed and contradictory evidence alongside successes. Close with a decision and its approved action, or a specific open evidence requirement that states who will return to it and when. Use a fresh reader for load-bearing claims as required by the [Workflow Shared Contract](WORKFLOW_SHARED_CONTRACT.md).

## Worked applications

- **Opening Range.** The original rule uses the first 15 minutes of the US cash session. An apparent advantage on high-volume opens can justify a new trial. Record where it was discovered, fix the volume rule and costs, and check new dates. Include eligible sessions with missing quotes or no trade in the coverage report. The [Opening Range and Calibration application](pm/reviews/2026-11-30_OPENING_RANGE_AND_CALIBRATION_FRAMEWORK.md) contains the proposed comparisons.
- **Restart recovery.** Before the test, specify which saved positions should reappear, expected ordering and permitted time. Capture the starting record, perform an authorized restart and reconcile the resulting state. A known missing record in a controlled fixture tests whether the check would catch a failure. A surprise duplicate can justify a new test aimed at retries while the original failure remains in the record.
- **Phase 25 Calibration.** Register each strategy's decision and the evidence required at current costs. Preserve the outcomes of all tried variants. Test shortlisted versions on untouched dates and compare their contribution to the combined portfolio under shared capital and risk limits.

## Method references

- [NIST/SEMATECH Engineering Statistics Handbook](https://www.nist.gov/programs-projects/nistsematech-engineering-statistics-handbook)
- [National Academies, Reproducibility and Replicability in Science](https://www.ncbi.nlm.nih.gov/books/NBK547525/)
- [Arnott, Harvey and Markowitz, A Backtesting Protocol in the Era of Machine Learning](https://people.duke.edu/~charvey/Research/Published_Papers/SSRN-id3275654.pdf)
- [FINRA, algorithmic trading development and testing practices](https://www.finra.org/rules-guidance/notices/15-09)
