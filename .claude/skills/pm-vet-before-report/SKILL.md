---
name: pm-vet-before-report
description: PM ONLY - before PM tells Kyle about ANY problem (missing or unrecorded data, a database or feed outage, something the system stopped recording, a storage or system alert, a suspected defect), PM researches it first and routes it to the owner and the group. NOT for an immediate risk to money or live data, which is announced at once.
---

# PM vet before report (KD-222, KD-223)

Kyle, 2026-12-06: "anytime you are going to report a problem [...] that you do real research on that before you come reporting it to me as if we have a serious problem [...] I need you to vet all of these things before you throw them at me reflexively and in a panic." After a year of building, assume the system was built to record it, and find where, before you assume it was not.

## Exception
An open position at risk, a money loss, or live or training data being corrupted right now: announce at once (CONDUCT §8). Everything else goes through this skill.

## Steps before Kyle hears anything
1. **Symptom, exactly.** What was observed, where, at what UTC time, measured how. A symptom is not yet a cause.
2. **What was built for it.** Search the record first: System Manual, System Impact Map, the database map, `BATCH_CATALOG`, `RUNNING_ISSUES` (an existing issue?), completion reports, `DECISIONS.md`. Name the component that records or handles it and the batch that built it.
3. **Where the data actually goes.** Check the table or store it lands in, and whether it moved to warm storage or an archive by design. Use `dt-sql` reads, the alert's metadata and the retention settings. A count of zero needs a positive control: show the same read returning a known row. **Name the window** the read covered and an occurrence you expected inside it; if the window cannot hold the event, the zero is `unreadable — outside the window`, not `absent`. Staging keeps app stdout about 2 days and stderr about 14 (Langston 1579139397377589259).
4. **Storage and growth alerts specifically:** explain the growth. What is filling hot storage, at what rate, which data is held longer than its intended days, and what is not moving to warm storage that should be. Find the retention rule and whether its job ran. Compare against the storage policy (`STORAGE_POLICY.md`).
5. **The alert's own history.** Has it fired before? How was it resolved? Is it a known false alarm (for example after a reboot)?
6. **Route it.** Send the evidence to the owning session (alert owner, or the System Impact Map owner) and, when it is a cross-cutting question, to the group (owner + Langston + Coltrane, `DECISION_PROTOCOL.md`).

## What Kyle then gets
Only one of these: (a) nothing, because it was working as designed or already handled; (b) a confirmed problem, in plain language, with the group's fix and what it displaces; (c) a decision that is genuinely his, framed with the group's recommendation. Never a raw alert, never "we may not be recording X".

## Record
`SESSION_LOG.md` row: symptom, what the research found, outcome (a, b or c), sources.
