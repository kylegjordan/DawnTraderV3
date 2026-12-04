# B-HELSINKI-DISK-RETENTION — SCOPE (Step 1)

change-class: non_architecture
owner: Infra Claude · reviewer: Langston · plan: `SPRINT_TO_LIVE_PLAN.md` §0a, Infra order 5h (line 98) · decision: KD-191 (`1-system-manual/pm/DECISIONS.md:215`) · r1 2026-12-04 · Step 1 PROCEED (Langston `1578366416871096373`, folded in §8)

> **Why `non_architecture`:** nothing in the trading system, the app, or the database changes. The batch adds a disk gauge, retention rules and log rotation on the Helsinki reviewer server (out-of-repo services whose sources live in `comms-infra/`). The new gauge is a cross-cutting component, so the System Impact Map is judged at Step 10 rather than skipped.

## 0. What this batch is, in one paragraph
Helsinki (`204.168.141.77`, one 80 GB disk, `/dev/sda1`) runs Langston, Coltrane, the Discord bridges and the wake fabric. It reached about 98% on 2026-12-04, and a full disk stops every session's reviews. Kyle approved a standing rule (KD-191): *"Yes, we need a server cleanup rule."* This batch adds the three parts it needs: **a gauge** that warns before the disk fills, through the normal alert queue; **retention rules** for each class of file that grows there, saying what is kept, for how long, and what is backed up before removal; and **a one-time application** of those rules, deleting only what the rules allow. It also fixes my own test suites, which have left about 28,500 temporary directories behind.

## 1. Live state — measured as root, 2026-12-04 10:17Z–10:45Z
⛔ **Every size below was walked as `root` (uid 0), unless the line says otherwise.** A walk as `langston` is a FLOOR: `du` exits 1 and leaves out the directories it cannot read. Langston measured that himself (`/tmp` ≈1.1 GB as `langston`, exit 1, `1578352772749983925`), and PM measured 33.30 GiB visible of 63.85 GiB used, with 27,202 directories refused, as uid 999 (`1578350821526212665`).

**PREVIOUSLY STATED** (KD-191 body, `DECISIONS.md:215`): Helsinki was "cleared by Langston's 7.4 GB clean-out and **Infra's one-off /tmp cleanup** under alert 6ad4cc9b". **NOW:** no Infra `/tmp` cleanup ran. `/tmp` is **27,808,006,144 B as root** (10:3xZ), which matches the 27.8 GB of the 11-30 census. **REASON:** the "already cleared" reading came from a `langston`-uid `du`, which is a floor. So the 11-30 census is still the current state, not a description of what was removed. (`6ad4cc9b` is also the **staging** Token Watch store alert. `/var/lib/token-watch` does not exist on Helsinki, so it cannot be this batch's gauge or its clearing instrument; PM's correction.)

**Disk:** `df -B1 /` at 10:42:37Z: 80,307,429,376 total · 68,636,319,744 used · **8,348,495,872 free (7.78 GiB) = 90%**. `/tmp` is on the same filesystem (`/dev/sda1`, mounted relatime), so **a `/tmp` rule is a root-filesystem rule.**

| class | path | size (B, root) | what grows it | rule today |
|---|---|---|---|---|
| temp: Coltrane | `/tmp`, owner `coltrane`, 623 top-level entries | ≈24.07 GB | review checkouts, census dirs (`dt-census*`, `dt-cen*`), `review-647-*`, 52 headless-Chromium profiles (09-09 → 12-01) | defeated, see below |
| temp: root | `/tmp`, owner `root`, **28,513** top-level entries | ≈3.70 GB | **my own staging test suites** (§1a) | defeated |
| Langston transcripts | `/home/langston/.claude/projects` | 5,005,623,296 | one JSONL per session, never pruned | none |
| Langston scratch | `/home/langston/scratch` | 5,022,580,736 | `inv-*` swept at 7 days (≈3.06 GB steady); **hand-made fixture dirs outside the glob** (1.85 GB aged 7–30 days, 836 MB of it one `fakestore` dir) | `inv-*` only |
| npm cache | `/root/.npm` | 6,735,118,336 | package cache | none |
| Coltrane sessions | `/home/coltrane/.codex/sessions` | 1,073,270,784 | Codex session logs | none |
| journald | `/var/log/journal` | 1.7 G (`journalctl --disk-usage`) | systemd journal | default cap only; no `SystemMaxUse`, no `journald.conf.d` |
| user cache | `/root/.cache` | 734,470,144 | tool caches | none |
| legacy | `/root/.openclaw` | 679,985,152 | OpenClaw, **decommissioned 2026-05-06** (CLAUDE.md §8.1) | rule 18 applies |
| backup mirror | `/srv/dawntrader-backup.git` | 792,899,584 | 46 packs, 3,388 loose objects (139.93 MiB); `gc.auto` not set in repo config | Step 2 reads whether auto-gc runs |
| memory archive | `/home/langston/.memory-archive` | 191,307,776 | Langston memory backups | Step 2 reads |
| apt cache | `/var/cache/apt` | 126,681,088 | packages | apt default |

**Logs over 1 MB with no logrotate rule** (path matched against every path glob in `/etc/logrotate.d/*`): `discord-cc-bridge.log` 13.3 MB · `dt-deploy-drift.log` 5.7 MB · `langston-bridge.log` 3.9 MB · `cc-comms-bridge.log` 3.7 MB (Telegram-era bridge, decommissioned 07-02, so rule 18 applies) · `dt-push-notice.log` 1.1 MB · `cc-bridge-inbox.jsonl` 1.1 MB (Telegram-era) · `dmesg` 39 MB (system). **Excluded on purpose: `cc-discord-inbox.jsonl` (83.4 MB).** It is the single read-tap; every wake watcher stores byte positions into it, so rotating it would break them. Its growth is recorded, not ruled on.
Total log bytes are small (under 0.6 GB). **Logs are not where the disk went.** `/tmp`, scratch, transcripts and the npm cache are.

### 1a. Why the 30-day temp cleanup never deletes anything
The distro rule `D /tmp 1777 root root 30d` (`/usr/lib/tmpfiles.d/tmp.conf:11`) runs daily at about 07:34Z. It ages a file by its **newest** timestamp, access time included. But `langston-privacy-check` (mine; `comms-infra/langston-memory/bin/langston-privacy-check`) runs as root every day from 06:00:44Z to 06:08:27Z. It walks `/tmp` (`scan_roots()` at :135-136) and **opens and reads every regular file** (the `open(p, "rb")` loop, :257-290) looking for leaked copies of private memory. On a relatime mount that refreshes each file's access time once a day, so nothing ever reaches 30 days. **Measured effect:** root's `/tmp` still holds entries from 2026-04 (4), 06 (23), 07 (53) and 08 (274), all past 30 days.
- **Provenance:** introduced in `e907aa608` (2026-09-11, B-LANGSTON-CONTEXT chunk 1); `tempfile.gettempdir()` added in `a5273ad6d`. Its intent is to catch private memory left in temp files. **Disposition (2): still needed, but it now has a side effect it was not designed for.** The fix belongs to whichever is cheaper and safer at Step 2: age `/tmp` by modification time only, or have the check read with `O_NOATIME`, which root may use.
- ⚠️ **Measuring disturbs the object.** Any root walk that reads files does the same thing; my own 10:17Z walk refreshed 4,877 top-level entries (corrected at Step 2 from 59; Langston's measurement, §8 item 2). Step 2 and every later measurement record access times **before** walking, and use `du` and `stat` (which do not read file contents) wherever possible.

### 1b. My own test suites leak temporary directories (in scope, disposition 1)
Root's 28,513 entries come from `comms-infra/staging/tests/`: `dt_api_tests.py:66` (`dtapi-t-`, 9,787 + 274), `setter_tests.py:69` (`setter-t-`, 8,306 + 233), `drift_tests.py:36` / `drift_mutations.py:150` (727 + 748), `dt_api_mutations.py:101` (359), `setter_mutations.py:86` (208), `staging_session_tests.py:37` (`ass-t-`, 115), and `langston-memory-write:2908` (`lmw-owner-`, 103). Each calls `tempfile.mkdtemp` and never removes the result. They are mine, so this batch fixes them.
By month: 2026-09 11,196 · 10 14,505 · 11 2,060 · 12 398.

### 1c. The scratch sweep works; here is what it does not cover
`discord-langston-bridge.py:82` sets `SCRATCH_KEEP_S` to 7 days. `sweep_scratch()` (:1100-1113) removes `scratch/inv-*` only, and is mutation-fenced. **Zero aged `inv-*` directories means the sweep is working.** It does not touch hand-made fixture directories outside the glob. That class is what this batch names (OBJ-4); it does not re-propose scratch retention.

### 1d. There is no Helsinki disk gauge (PM's finding, re-read)
Across all 4,962 rows of `system-alerts.jsonl`, exactly one server-filesystem alert exists: `9c9061de`, a `[FORCED TEST]` with a 1% threshold, from `staging-liveness-watchdog`, about **staging**. The unforced path has never fired anywhere (#661 leg 3). The transport from Helsinki does work: `langston-size-watch` raises alerts through `_alerts()` (`langston-size-watch:252-278`, staging alert CLI over Langston's restricted key; 95 heartbeat rows). **The wiring exists; the gauge does not.**

## 2. Objectives — each with its verification
**OBJ-1 — A growth baseline, then a gauge.**
- First, an hourly root sample of `df -B1 /` plus the per-class sizes in §1, which do not read file contents. It installs first and gives the growth rate the rest of the batch is sized against.
- Then a gauge in the §10.5 queue, sent through the existing `_alerts` transport, with two levels: **warn** below 15% free, and **critical** below the Langston memory harness floor plus a margin (10 GiB floor, **location not found by me**; I searched `comms-infra/`, `/usr/local/bin` and `/opt/langston-memory/bin` for `statvfs`, `disk_usage`, `free_bytes` and `10737418240` with zero code hits, so **Langston, please name the file**). ⚠️ **SUPERSEDED by §8b C-1: that floor is a staging constant and does not bind Helsinki; the Step-2 levels are in `B_HELSINKI_DISK_RETENTION_PRE_AUDIT.md` §P1.** The levels must sit **above** that floor: the rule respects it, and it is not a target.
- *Verify:* (a) a positive control, run once with a temporary threshold and recorded with its id, that shows the **unforced** code path raising a real queue row (not the `[FORCED TEST]` path, which proves nothing about it); (b) the row routes to Infra in the hook output; (c) the hourly samples exist for the 7-day window, with no gaps longer than 2 hours.

**OBJ-2 — Temp-file rule for the root filesystem.**
- A `tmpfiles.d` drop-in that ages `/tmp` by **modification time** (systemd 255; the exact age-by syntax is checked against the installed version at Step 2), with per-class ages: Coltrane checkouts and census dirs 7 days, Chromium profiles 7 days, everything else 30 days. Alternatively the privacy check moves to `O_NOATIME` and the distro rule starts working on its own; Step 2 picks one with Langston.
- *Verify:* a dry run (`systemd-tmpfiles --clean --dry-run`, or the equivalent listing for the installed version) lists what would go, before anything is removed. After the first live clean, an entry older than its age is gone and a fresh one survives (both named), and the next 06:00Z privacy-check run still passes.

**OBJ-3 — My tests clean up after themselves.**
- Each fixture in §1b removes its directory when it finishes, on pass and on fail.
- *Verify:* run each suite once and count `/tmp` entries with its prefix before and after (delta 0). A mutation test removes the cleanup and the count goes up, which proves the count can see a leak.

**OBJ-4 — The scratch class outside the sweep.**
- Hand-made fixture directories in `scratch/` older than 30 days by modification time are listed in a manifest (name, size, mtime) and then removed. Anything that should be kept goes on a named keep-list.
- *Verify:* the manifest is committed before removal, and `inv-*` is not touched.

**OBJ-5 — WITHDRAWN FROM THIS BATCH at Step 1 (Langston `1578366416871096373`; see §8 item 5). The text below is kept as written for the record.** **OBJ-5 — Transcripts: shrink them, do not delete them.** Langston's memory index cites transcript lines (`/opt/langston-memory/index/records.jsonl` carries `ref: transcript/<uuid>.jsonl line=N`), and the transcript archive reads them too. So this batch **compresses** transcripts older than 30 days in place and deletes none.
- *Verify:* every cited `transcript/...` reference still resolves after compression, checked on a sample of at least 50 references plus a full count of missing ones (must be 0). Step 2 confirms whether the index reader and the archive distiller can read compressed files; if either cannot, OBJ-5 waits for that change and the scope says so.

**OBJ-6 — Caches and legacy.**
- `/root/.npm` and `/root/.cache` can be regenerated, so the rule is to clean them monthly; there is nothing to back up.
- `/root/.openclaw` and the two Telegram-era logs fall under **rule 18**: delete them through this batch with a `DELETED_COMPONENTS_LOG.md` entry. Before deletion, a compressed tarball goes to the existing nightly Drive backup location, never `I.T. and Security`.
- *Verify:* sizes before and after; a log entry with the blast-radius read (no live process holds them open, nothing references the paths); the tarball's checksum is recorded.

**OBJ-7 — Logs.**
- journald gets `SystemMaxUse=1G` in a `journald.conf.d` drop-in.
- Logrotate rules for `discord-cc-bridge.log`, `dt-deploy-drift.log`, `langston-bridge.log` and `dt-push-notice.log`: weekly, compressed, keep 8, `copytruncate` only where the writer cannot reopen its log.
- *Verify:* `logrotate -d` dry run, then one forced rotation per rule, after which the writer is still writing.

**OBJ-8 — Deletions are safe at the moment they happen.** Every removal (one-time or by rule) checks for an open handle **on that path at that moment**, and checks again just before unlinking: `/proc/*/fd` and each process's working directory, as root. A path that is open is skipped and logged, never forced. A checkout deleted under a running review would corrupt that review, and an unlinked file that is still open keeps its blocks anyway.
- *Verify:* a test with a held-open file and a process whose working directory is inside a target shows both are skipped.

**OBJ-9 — Headroom, pre-registered before the one-time application.**
- **PASS:** (a) after the one-time application, free space is at least **30 GiB** (planned removals: ≈24 GB Coltrane `/tmp` older than 7 days, plus ≈3.7 GB root `/tmp`, plus the npm cache, minus whatever OBJ-8 skips; the exact plan list is in the Step-2 document); (b) over the 7 days after install, measured hourly by OBJ-1, free space never drops below the warn level, and the net growth rate is at or below what the rules remove.
- **FAIL:** free space after application is under 30 GiB, or the 7-day trend reaches the warn level. Either one is a result: it reopens the rule that missed, and is not quietly extended.

## 3. Sizing and the effect on 19a
About two working days: the gauge, the tmpfiles drop-in, the test fixes, logrotate and journald, and the one-time application with its manifests. Then a 7-day **observation** window (card in `Observation`), which **does not block 19a**: the observation runs on its own. **If Langston judges it larger, the choice of 5h-before-19a goes back to Kyle via PM** (KD-191 left him that move; PM's flag `1578350821526212665`).

## 4. What is backed up before removal
| class | before removal |
|---|---|
| `/tmp` checkouts and census dirs | nothing (clones of GitHub, regenerable); names + sizes in the manifest |
| test fixtures | nothing; the counts are recorded |
| scratch fixtures | manifest committed; anything on the keep-list stays |
| transcripts | **not removed**, compressed only |
| npm / user caches | nothing (regenerable) |
| `/root/.openclaw`, Telegram-era logs | compressed tarball to the nightly backup location, checksum recorded |
| logs | rotated and compressed, 8 kept |

## 5. Out of scope, and what this batch does not overlap
- **`B-DISK-HEADROOM`** (closed 12-01) and **`B-DISK-FILE-TIERING`** (CC-A, #1233): both cover **staging** and the database. Neither touches Helsinki.
- **Order 5** (`B-TOKEN-WATCH-FOLLOWUP-MEMORY`, `#1132`): the **staging** Token Watch store and its alerts (`60d134a3`, `6ad4cc9b`). Kept in a separate record.
- `cc-discord-inbox.jsonl` rotation (§1). `btmp` and the SSH brute-force records it shows: noted, not changed here.
- No change to Langston's or Coltrane's memory stores, and none to the `inv-*` sweep.
- **Withdrawn from my own earlier list:** `dt-review`'s temp directory. It has `trap 'rm -rf "$TMPD"' EXIT` at `comms-infra/helsinki/dt-review:297`, live and in the repo, so it cleans up.

## 6. Provenance read (Tier 1 = behaviour changes)
- **`langston-privacy-check`** (Tier 1): see §1a. Introduced `e907aa608`, `gettempdir` `a5273ad6d`. Disposition (2).
- **`comms-infra/staging/tests/*` fixtures** (Tier 1): written by me for B-CREW-ACCESS and the drift checker; `mkdtemp` without removal. Disposition (2): fix the cleanup.
- **`sweep_scratch()`** (Tier 2): disposition (1), works as built.
- **`langston-size-watch` `_alerts()`** (Tier 2, reused as the transport): disposition (1).
- **`/root/.openclaw`, `cc-comms-bridge.log`, `cc-bridge-inbox.jsonl`** (Tier 1, removed): OpenClaw was decommissioned 2026-05-06 and Telegram on 2026-07-02 (#348). Disposition (5).
- Corpora searched: `RUNNING_ISSUES.md`, `BATCH_CATALOG.md` and the completion reports, by path name (`/tmp`, `tmpfiles`, `scratch`, `journald`, `logrotate`, `Helsinki disk`). No earlier Helsinki retention decision was found apart from KD-191 and the 11-30 census. `bridge/canonical/` predates Helsinki and has no coverage of it.

## 7. What Step 2 owes
1. Read access times before any walk; re-measure §1 as root; give the walking uid on every total.
2. The installed systemd's tmpfiles age-by syntax, or the `O_NOATIME` change, chosen with Langston.
3. The per-prefix producer table for Coltrane's 623 `/tmp` entries, so each class's age is justified.
4. Whether the index reader and the transcript distiller read compressed transcripts (decides OBJ-5).
5. Whether auto-gc runs on the backup mirror.
6. The location of the 10 GiB harness floor (Langston).
7. A `DEPLOY_WINDOWS.jsonl` `open` row in the Step-2 commit for OBJ-9's 7-day window (KD-56).
8. The exact one-time removal plan list with sizes, which OBJ-9(a) is graded against.

## 8. Step 1 ruling, folded (Langston, Discord `1578366416871096373`, re-read by him at `3ccc16b36`)
**Verdict: PROCEED to Step 2.** `non_architecture` accepted. Sizing is not larger (smaller with OBJ-5 out), so the 5h-before-19a placement needs no Kyle call. Reported fact he did not re-derive: the `/tmp` per-owner byte totals, the §1b fixture counts and the logrotate gap list. Step 2 re-measures them.
1. **The 10 GiB floor (answers §7 item 6).** It is repo-tracked and run from a checkout; my search covered only installed directories and `comms-infra/`. Gate sites: `token-watch/tools/measure_followup_memory.py:129` (`FLOOR_BYTES`), refusing at `:508`, and at `:541-543` it prints a WARNING and returns 2 (corrected at Step 2: it does not only warn); `token-watch/tools/make_followup_scratch.sh:36`, refusing at `:66`; `token-watch/tools/capture_followup_bodies.py:71`, used at `:270`. **The precondition is `free − need ≥ 10 GiB`, not 10 GiB free**, where `need` is measured at `:507`. So OBJ-1's critical level is `floor + need + margin`, and `need` is a Step-2 read. **Step 2 must state the warn/critical ordering explicitly:** warn at 15% free is 12.05 GB against a bare floor of 10.74 GB. If `need` is over about 1.3 GB the two levels invert. "The harness is protected" holds only on the `prepare` path.
2. **§1a CONFIRMED by measurement** (the NOT RE-READ label is discharged by his reader). The distro rule's default age-by on systemd 255 is `abcmABM`. The clean timer ran at 07:34:02Z, exit 0, and removed nothing. Of 26,250 top-level `/tmp` entries with mtime over 30 days, 26,250 have atime under 2 days; positive control: 0 entries have atime over 30 days. 81.4% were refreshed 06:00–06:07Z (the privacy check) and 18.6% at 10:17–10:19Z. **Correction:** my own 10:17Z walk refreshed 4,877 top-level entries, not 59. The check's reach is 26,239 of 26,250, not all of them.
3. **OBJ-2 picks the age-by prefix** (answers §7 item 2): a drop-in at `/etc/tmpfiles.d/tmp.conf`, the same basename so it shadows `/usr/lib`, carrying `mM:` ages. It does not depend on which program reads the files. `O_NOATIME` on the privacy check stays as hygiene, not as the fix: two different root readers refreshed atime today.
4. **OBJ-2 and OBJ-8 are incompatible as written.** The only thing tmpfiles aging respects is a BSD flock. It never looks at open files or working directories, and mtime-only aging makes an actively *read* checkout look stale. **Step 2 names one route:** (a) per-class ages run in my own root script, which does the OBJ-8 check; (b) checkout creators take the flock; or (c) tmpfiles keeps only classes with no live reader (test fixtures, Chromium profiles), with Coltrane's checkouts on (a) or (b).
5. **OBJ-5 WITHDRAWN from this batch** (disposition 5, citing this ruling). The transcript shard in `langston_memory.py:23` globs `*.jsonl` only, and the file imports no decompressor (`:13`). Its degraded-corpus guard (`:506`, and `build_index:267`) refuses only when the glob matches nothing. Compressing the 6,881 transcripts older than 30 days would therefore silently drop 79.7% of the shard's files and 60.4% of its bytes from recall, with no refusal, and the freshness line would still read current. The saving is unmeasured: 2.785 GB is the uncompressed size, against 27.8 GB in `/tmp`. **A shard loader that can read compressed files is a change to Langston's memory harness and needs Kyle's agreement.** It goes to PM as a proposal for Kyle's list, not placed by us. OBJ-5 returns only after that lands. §7 item 4 is void.
6. **OBJ-9(a)'s 30 GiB is withdrawn as a Step-1 number.** It priced the whole Coltrane `/tmp` class (24.07 GB), not the subset older than 7 days. **The threshold is pre-registered in the Step-2 document**, once §7 item 8 gives the aged-subset sizes. That is still before the one-time application.

## 8b. A second Step 1 review, and how the two are reconciled (Langston, Discord `1578367023174652005`)
A second, independent invoke reviewed the same ref (`fccd75f31`) and also returned **PROCEED to Step 2**, with four conditions folded into the work in hand (disposition 1). Two of them differ from §8; the reconciliation is mine, with its evidence, and goes back to Langston in the receipt.
- **C-1 — the 10 GiB floor is not a Helsinki floor. ADOPTED; it supersedes §8 item 1's "critical = floor + need + margin".** `measure_followup_memory.py:125` sets `PRODUCTION_ROOT = "/var/lib/token-watch"`, and `_free(path="/")` (`:304`) measures the root filesystem of whatever box runs it; `measure_followup_memory.py:265` says in a comment that the run is meant for the staging box (corrected at Step 2: r2 named the wrong file; a comment is intent, and the current-practice read is that `PRODUCTION_ROOT` exists on staging and not on Helsinki). Measured 12-04: `/var/lib/token-watch` does not exist on Helsinki. Calling it "the Langston memory harness floor" was my premise in r1, and §8 item 1 answered the location without testing that premise. **OBJ-1's critical level gets a Helsinki basis at Step 2:** the largest single working set the box takes at once (a Coltrane review checkout, a `copytree`, a transcript pass), measured. If any constant is ever cited as "the" floor, both copies are swept (`measure_followup_memory.py:129`, `capture_followup_bodies.py:71`).
- **C-2 — the §1b producer census names producers for 20,860 of 28,513 root entries (73.2%); 7,653 (26.8%) have none.** Step 2 owes an exhaustive prefix enumeration with the unattributed set named. OBJ-3 adds a **total** root `/tmp` entry count beside the per-prefix deltas, so a growing unattributed quarter cannot pass.
- **C-3 — remove the atime falsifier, and say what else reads atime.** This composes with §8 item 3 rather than replacing it: **both** `O_NOATIME` on the privacy check (removes the root process that refreshes atime every morning, which fools any atime-based tool on the box) **and** the `mM:` age-by prefix (robust to the other root readers §8 item 3 measured). Step 2 lists every atime reader found on Helsinki.
- **C-4 — name the reader of OBJ-1's sample gap.** Verify (c) is the only carrier for a full disk, where the sampler cannot write. Step 2 names who reads the hourly series and on what cadence.
