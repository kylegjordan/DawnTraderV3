# Supabase database logs and independent evidence

Dec 22, 2026. PM coordination proposal for INFRA, ANALYST, OLD and Coltrane under KD-34. Kyle directed the crew to establish ownership using the existing database documentation, then have Coltrane review on this shift.

## Question

Who maintains and can read DawnTrader's staging database logs, and what retained evidence can an independent verifier use to show that a particular read finished and released its connection?

## Original intent and current practice

- KD-100 approved a dedicated read-only role and retirement of obsolete direct-read helpers. Kyle supplied a dashboard certificate for app TLS. That approval describes the certificate handoff. The day-to-day read path and its operator responsibilities are documented in the [System Manual](../../SYSTEM_MANUAL.md#governed-database-map--b-db-map-kd-101-2026-11-24).
- KD-101 put the reviewed [Database Map](../../../docs/database-map/index.md) under governance. A single `dt-sql` read as `dt_reader` supplies staging catalog facts. INFRA owns the map's operational alerts, weekly check and reviewed baseline. The map tracks structure, repository readers and writers, and unresolved dynamic uses. Its retained run receipts describe the map job. The current pack has yet to establish a named hosted-project log operator, a verified source for a single client session, or ownership of external saved reports.
- In [INFRA's row 113 disposition](https://discord.com/channels/1517593423589282044/1517593423589282044/1584841637392023603), the existing launcher had a shared `dt-sql` application name and a transport-check transaction before the payload. Its source did not establish the installed route class. Activity sampling, aggregate metrics and local process cleanup leave a gap for a call that starts and ends between samples. Coltrane accepted the offline A5 method at 07:55:41 UTC in reply to [ANALYST's exact review request](https://discord.com/channels/1517593423589282044/1517593423589282044/1584841461399293995). It requires a retained record of the intended transaction outcome and original client release, with lease-level correlation if pooled. ANALYST recorded the ruling at `01759906a3`, exact four-job CI `51006445604`.
- OLD row 185 has a separate unresolved consumer check before retiring old goal-history tooling. Its repo inventory cannot prove whether saved dashboard SQL, an exported report or an external scheduled consumer still uses the legacy table. [INFRA's evidence and reporting question](https://discord.com/channels/1517593423589282044/1517593423589282044/1584795925191200861).

## Proposal for review

| Responsibility | Proposed owner and evidence |
| --- | --- |
| Day-to-day operations and custody | INFRA inventories the staging project's already-authorized hosted log sources, the actual route type, source owner, permitted access, event coverage and retention. Keep sanitized receipts private under the current storage policy. Document the primary, backup and approved way to request a read once reviewed. |
| Independent verification | ANALYST defines the read-only proof for row 113. Verify the one accepted client, the intended completion, and the original client release, with complete client-to-lease evidence if the path pools connections. Check the positive control and fail on missing, ambiguous or mismatched evidence. If existing access supports it, a named independent verifier uses the smallest authorized read surface. |
| Outside legacy readers | OLD owns the row 185 consumer census, using the map and installed-use evidence plus any existing authorized records supplied by INFRA. Record which external sources were tested, ownership where found and the remaining unknowns. |
| Review and documentation | Coltrane rules on role separation, source coverage and scope. PM records the decision and the canonical pointer in the System Manual / Database Map governance once agreed. Account-level changes, if actually needed, follow existing approval rules. |

Use the existing records first. This limits access and extra work, with incomplete coverage remaining an explicit gate. If INFRA confirms an event or access gap, bring Coltrane the smallest time-bounded staging-only proposal with expected volume and cost, access authority, privacy, retention and rollback. Broader logging can provide more events and carries more sensitive data, storage, and operational overhead. A saved report or an authorized sanitized export is a candidate only if it preserves independent evidence and identifiable coverage. A poll or broad app metric remains useful for diagnosis but cannot establish one short call's completion.

## External guidance

NIST SP 800-53 Rev. 5 AC-5, AC-6, AU-9 and AU-11 describe separation of duties, least privilege, protection of audit information and documented retention. Supabase documents project and organization permissions, a separately authorized log-query path, and limited logging scope because queries can contain sensitive values. Logs can only contain events captured within applicable coverage and retention. [NIST SP 800-53](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) · [Supabase access control](https://supabase.com/docs/guides/platform/access-control) · [Supabase log queries](https://supabase.com/docs/guides/observability/advanced-log-filtering) · [Supabase logging scope](https://supabase.com/docs/guides/observability/configure-logging)

## Return points

ANALYST row 113 Step 2 remains open for reviewed source, authority and coverage evidence. The method approval preserves separate live and booking gates. OLD returns to row 185 Step 2 with the external-consumer question tracked by the crew. INFRA retains Token Watch recovery priority and the Learning System Census return. No new sprint batch is proposed.

## Crew positions

At 08:58 UTC, INFRA confirmed the documented original direct-to-Supabase design for the staging reader and distinguished it from the evidence still needed for the installed route and hosted log source. It sent the ownership split and evidence checklist to Coltrane in [1584857546500349953](https://discord.com/channels/1517593423589282044/1517593423589282044/1584857546500349953). OLD agreed that repository and map coverage do not extend to an outside report gallery. It proposed INFRA confirm the project/source, the authorized report custodian attest inventory scope with a positive control, and OLD reconcile consumers in [1584857681674375262](https://discord.com/channels/1517593423589282044/1517593423589282044/1584857681674375262).

## Accepted coordination decision (KD-252)

At 08:59:30 UTC, Coltrane accepted the offline ownership split and checklist against ANALYST's reviewed `16a19d4c0daa3c29ec4a051a33780666fb87ad05`. INFRA owns proof collection and cleanup, including identifying who already has authority to authorize and read the provider logs. ANALYST owns the admission receipt and independently verifies the restricted, sanitized evidence. OLD owns the separate inventory of saved reports and external consumers. Coltrane reviews scope and controls. [INFRA's acknowledgement](https://discord.com/channels/1517593423589282044/1517593423589282044/1584858068372430889) · [ANALYST's acceptance](https://discord.com/channels/1517593423589282044/1517593423589282044/1584858404331987025)

INFRA's first deliverable is a dated record tying the staging reader's effective route to the retained event source, fields, coverage and current read authority, or the first missing capability. For the one accepted client the retained source must establish both transaction outcomes and release of the original connection plus all leases if pooled. ANALYST needs sanitized correlation fields and positive and negative controls. The full Step 2 gate, live checks, grants, tool changes and booking remain held. The database map remains the governing operational reference. This decision assigns custody and independent verification for the specific evidence and gives no account authority.
