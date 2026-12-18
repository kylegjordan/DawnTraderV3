# KD-248 — Preserve the current predictive weights through a deployment

## Question

Should ANALYST bring the existing #686 fix forward so Entry Gate D can preserve the current predictive weights on both deployment and rollback?

## Intent and evidence

The original recalibration work (Directive 11.7D, System Impact Map §8.4) uses seven days of VTS performance and the previously learned weights for smoothing. The staging application currently writes that state inside the Git checkout. On Dec 18 PM read the tracked path on staging without writing. It was modified and contained the same 857 bytes and SHA-256 recorded by INFRA on Dec 17. The source copy was 763 bytes and had the five legacy regime names. In the next-snapshot rehearsal, the source copy matched none of five current regimes, while the retained runtime file matched five of five. This establishes a recalibration risk. Older archival scheduling is dormant. No immediate trading impact was established.

The normal deploy guard refuses a modified checkout before reset. A fresh checkout or hard reset can restore the historical weights. The previous manual preserve/stash/deploy/pop proved recovery after deploy, with an interval before restore and a modified checkout again afterward. The old P19-B-FEEVIABILITY close-out placement would leave Entry Gate D blocked meanwhile. The hot, warm and cold policy continues to govern historical datasets. The proposal covers the small current runtime weights file and its retained backups.

- Sources: RUNNING_ISSUES #686, the System Impact Map, `scripts/dt-deploy.sh:333`, and `server/scripts/recalibrate-predictive-weights.ts:213`. [INFRA evidence and Coltrane review request](https://discord.com/channels/1517593423589282044/1517593423589282044/1583224853371166803).
- [ANALYST agrees on the technical route and pre-D sequencing, subject to approval](https://discord.com/channels/1517593423589282044/1517593423589282044/1583226320454684834). [PM sequencing request](https://discord.com/channels/1517593423589282044/1517593423589282044/1583238882353479872).

## Decision and handoff boundary

On Dec 18 Kyle approved doing #686 ahead of D if PM, ANALYST and Coltrane agreed. Coltrane's Dec 17 20:51:47 UTC ruling requires a reviewed preservation fix on both exact versions before D. ANALYST and PM support the earlier placement. Start with offline preparation. Preserve the existing 124b capacity-only preflight at 14:27 and 14:30–15:30 UTC slot, the separate #1263 gates and the joint 8a/8b return.

ANALYST and INFRA must show whether an existing durable runtime-data location meets the need and explain any exception to the established storage plan. Before cutover, account for direct and indirect references in the app, services, tools, scripts, configuration, backup and restore, and database-dependent workflows. Trace at least the archival reader, scheduled and manual recalibration, backup path and status route. Demonstrate that every affected path uses the same verified active bytes on both exact builds, that missing or stale state cannot select the historical copy, and that recovery preserves the file and backups. Obtain Coltrane's exact review and separate staging authorization, with the original D and return builds still held.

See the [slot comparison](../slot-checks/20261218T095358Z_CC-C_existing-issue-686-learned-weights-prese.md) and [Decision ledger](../DECISIONS.md).
