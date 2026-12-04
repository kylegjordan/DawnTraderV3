# Helsinki agent host config — Langston and Coltrane

> **These are EXACT copies taken off `204.168.141.77` on 2026-09-11 with `tar`, not retyped.**
> Retyping is how the record and the running system drift apart. Edit here, then install;
> after installing, re-run `comms-infra/tools/verify-agent-artifacts.py`.

## Install map

| repo | host |
|---|---|
| `systemd/*.service`, `systemd/*.timer` | `/etc/systemd/system/` |
| `systemd/onfailure.conf` | `/etc/systemd/system/<unit>.service.d/onfailure.conf` for each SCHEDULED job below |
| `systemd/coltrane-bot.service.d/onfailure.conf` | `/etc/systemd/system/coltrane-bot.service.d/onfailure.conf` |
| `systemd/reviewer-staging-access.{service,timer}` | `/etc/systemd/system/`; the service also gets `systemd/onfailure.conf` as its drop-in |
| `tools/agent-unit-failure-alert` | `/usr/local/bin/agent-unit-failure-alert` (755) |
| `tools/agent-work-sync` | `/usr/local/bin/agent-work-sync` (755) |
| `langston-memory/bin/langston-memory-write` | `/usr/local/bin/langston-memory-write` (**750 root:langston** — runnable by root and langston only, the plan's condition; no unit, it is invoked per write) |
| `langston-memory/bin/langston-privacy-check` | `/usr/local/bin/langston-privacy-check` (**750 root:root** — a root-only tool; installed that way 2026-09-11, and 755 would be a needless reader class. Langston Step-6 FINDING-8: this cell said 755 while the live file and the SIM said 750); its `.service` also gets `onfailure.conf` |
| *(install root, no repo file)* | `/opt/langston-memory` (**750 root:langston** — the privacy fence: other=none, langston keeps r-x to traverse, and only ROOT may create, rename or remove its entries. Was langston:langston until 2026-09-11: owning the parent let langston swap `bin` wholesale, which a chown of `bin` alone does not stop (Langston 20:09Z BLOCKER-1). `index/ usage/ corpus/ exports/` stay langston-owned. ⚠️ The reader's `os.makedirs(..., exist_ok=True)` for `index/` and `usage/` is a no-op while they exist and FAILS LOUD if either is ever deleted — recreate them as langston, never let root recreate them) |
| `langston-memory/bin/langston_memory.py` | `/opt/langston-memory/bin/langston_memory.py` (**755 root:root, in a `bin` that is 755 root:root** — READ and run by langston through `langston-memory-index.service` and `langston-recall`, WRITTEN only by root, because the root-run `langston-memory-write` IMPORTS it. Was langston:langston until 2026-09-11: a langston -> root code path, `#1046` amendment D. ⛔ **Never chown `bin/__pycache__` to langston** — a header-matched `.pyc` is executed in place of clean source, and no source hash sees it) |
| `langston-memory/bin/langston-selfmemory-backup` | `/usr/local/bin/langston-selfmemory-backup` (**750 root:root** — a root-only scheduled job: its unit has no `User=` and no langston unit or cron calls it, so 755 was a needless reader class. Was 755 until 2026-09-11, Langston Step-6 HOLE-2); its `.service` also gets `onfailure.conf` |
| `langston-memory/bin/langston-promote-patterns` | `/usr/local/bin/langston-promote-patterns` (**750 root:root** — run by hand to produce a PROPOSAL; it refuses a non-root caller itself and drops to langston only for the read, so no other account needs to read it. Was 755 until 2026-09-11) |
| `langston-memory/bin/langston-size-watch` | `/usr/local/bin/langston-size-watch` (**755 root:root, DELIBERATELY** — the scheduled measurement is root, but `--status` records nothing and is runnable by langston (measured exit 0 as langston, 2026-09-11), and `LANGSTON_ARCHITECTURE.md` names it as how the live ceiling is read. A reader class that is used, not a needless one); its `.service` also gets `onfailure.conf` |
| `helsinki/helsinki-disk-gauge` + `systemd/helsinki-disk-gauge.{service,timer}` | `/usr/local/bin/helsinki-disk-gauge` (**750 root:root** — a root-only scheduled job) + `/etc/systemd/system/`; the service gets `onfailure.conf` (B-HELSINKI-DISK-RETENTION P1) |
| `helsinki/helsinki-tmp-retention` + `systemd/helsinki-tmp-retention{,-retry}.{service,timer}` | `/usr/local/bin/helsinki-tmp-retention` (**750 root:root**) + `/etc/systemd/system/`; both services get `onfailure.conf` (B-HELSINKI-DISK-RETENTION P2+P8). ⛔ **Install together with the tmpfiles drop-in below, never one without the other** |
| `helsinki/tmpfiles.d/tmp.conf` | `/etc/tmpfiles.d/tmp.conf` (644 root:root; shadows `/usr/lib/tmpfiles.d/tmp.conf`, switches off the distro's `/tmp` aging). Verify with `systemd-tmpfiles --cat-config` only — ⛔ **never `--remove` or `--create --remove`** |
| `security/reviewer-staging-access/reviewer_staging_access.py` | `/usr/local/sbin/reviewer-staging-access` (**755 root:root** — root verifies both reviewer-owned private keys without exposing their bodies; the remote half runs from the same reviewed source over stdin, so staging has no second installed copy to drift) |

Then `systemctl daemon-reload`.

`coltrane-repo-refresh.service` runs as `coltrane`, not root. The mirror is
Coltrane-owned, and every scheduled fetch must preserve that ownership so a later review pin
or recovery fetch can still run through the restricted account. After installing the unit,
run one real service refresh and require zero paths under `/srv/coltrane-repo.git` owned by
any other account.

⛔ **Five of these files are ALSO watched by the daily `dt-install-drift` check** (B-CREDENTIALS-PRIVATE-REPO, `comms-infra/staging/README.md`): `systemd/agent-staging-session.{service,timer}`, `systemd/onfailure.conf`, `systemd/agent-unit-failure@.service` and `tools/agent-unit-failure-alert`. It compares each installed file with its blob at the sha it was installed from. **After installing any of them here, append `<the full sha you installed from> <repo path>` to `/var/lib/dt-install-drift/installed.sha`** (one line per file; the last line for a path wins). Otherwise the next daily check reports your install as DRIFT against the sha the credentials batch recorded.

---

## ⛔⛔ HOST CONFIG THAT IS NOT A FILE HERE — AND IT IS THE ONE THAT BROKE

```
git config --system --add safe.directory /srv/dawntrader-backup.git
git config --system --add safe.directory /srv/coltrane-repo.git
```

**`--system`, never `--global`.** On 2026-09-08 this was set with `--global`, which writes
`~/.gitconfig`. A hand-run from an SSH shell has `HOME=/root` and read it; **the systemd unit has
no HOME and never did.** So `coltrane-repo-refresh` succeeded once, by hand, and then **failed on
every scheduled run for three days** with `detected dubious ownership`.

Nothing announced it. `coltrane-review` correctly **refused** to read a tree 4,429 minutes stale —
the guard worked — and nobody invoked it, so the refusal was seen by no one. Found only when Kyle
asked whether Coltrane could read the repo and the answer was re-measured instead of recalled.

★ **Reproduce a scheduled failure under the unit's conditions, not your shell's:**
`env -i PATH=/usr/bin:/bin <command>` failed with exit 128 before the fix and passed after it.

---

## Failure pages — two mechanisms, deliberately, and why they differ

| covers | template | where it posts | pages Kyle's phone? |
|---|---|---|---|
| **Long-running bots** — `coltrane-bot`, `discord-langston-bridge`, `discord-cc-bridge` | `discord-bridge-failed-notify@.service` (pre-existing, #462) | crew channel, 🚨 | **yes** (`--notify`) |
| **Scheduled jobs** — the existing timers, `agent-work-sync`, and `reviewer-staging-access` | `agent-unit-failure@.service` → `agent-unit-failure-alert` | crew channel | no |

**The split is urgency, not history.** A bot only reaches `failed` after crash-looping past its
start limit and **stopping** — the agent is now unreachable, which is worth waking someone for. A
missed scheduled job is worth knowing about and is not worth a phone push at 05:40Z.

**Proof, and what was deliberately NOT done:**
- **Scheduled-job page:** drilled end to end on 2026-09-11. A unit running `/bin/false` triggered
  it, and **Discord itself returned the message** (id `1547952129770131539`), checked alongside a
  known-delivered control message. ⚠️ My first check of the channel log found **zero** rows. The row
  existed; my filter didn't. The log stamps `12:49:07.426874+00:00`, I compared against
  `12:49:07Z`, and at that character `.` sorts before `Z` — so the filter excluded the exact row.
- **Bot page:** **NOT drilled.** It @-mentions Kyle and pushes to his phone, so a drill is a fake
  page. It **fired for real on 2026-07-13** for `discord-cc-bridge` and delivered
  (`sent id=1526170990906966116`) — that is the proof.
- Adding `OnFailure=` to the running bot did **not** restart it: restarts 0 → 0, up-since unchanged.
  It is a `[Unit]` property and applies on `daemon-reload`.

## `SuccessExitStatus=0 1` on both size watches

Both watches **exit 1 on a BREACH by design** — the watch ran correctly and found something.
Without this line systemd marks every breach day `failed`, **so a genuine crash and a correct
breach read identically in `systemctl`** — which is exactly why a status table on 2026-09-11 could
not tell them apart. `coltrane-size-watch` had it from the start; `langston-size-watch` gained it
2026-09-11. **Proven on a transient unit with the same setting:** `exit 1` → `success`,
`exit 2` → still `exit-code`. ⚠️ Only after this line exists is it safe to put `OnFailure=` on a size
watch — otherwise every breach day pages.

## `agent-work-sync` — the agents' authoring base

Keeps `DawnTraderV3-agent-work:migration/aws-supabase` **equal** to
`DawnTraderV3:migration/aws-supabase`, every 15 minutes, as `coltrane`.

- **Fast-forward only.** If the work branch has commits the real one lacks it **refuses, exit 3**,
  and the failure page fires. The agents are told never to push there, so divergence means
  something is wrong — overwriting would destroy the evidence.
- **Why it exists:** on 2026-09-11 Coltrane's clone was **three days behind** the real code and
  parked on a leftover test branch. Nothing kept the two repos in step. **Coltrane flagged the
  mismatch itself** when asked to verify, and said pull alone did not establish sync.
- **`Environment=HOME=/home/coltrane` is explicit** — the lesson from the refresh failure above.
- **Proven on throwaway local repos, nothing on GitHub touched:** identical → `IN SYNC`;
  real ahead → `ADVANCED` to equal; diverged → `DIVERGED`, exit 3, **and the work-only commit
  survived**.

## `reviewer-staging-access` — both Step-8 evidence paths

Runs the canonical verifier daily at 06:20 UTC and pages through the scheduled-job failure
path if either reviewer key, certificate boundary, effective authorization population, source
restriction, staging host identity, log read, database read or explicit wrong-key denial fails.
The remote half is the same installed Helsinki source sent over standard input, so no staging
verifier copy can drift. Installation is complete only
after the installed file hash matches the reviewed repository blob, the service is run by
hand once, the timer is active/enabled, and both JSON rows name separate fingerprints and a
explicitly denied wrong-key control.

**Time limits (B-CREW-ACCESS-HARDEN F-2 C-3).** The unit's `TimeoutStartSec=2400` sits above the
verifier's `--actor all` worst case (2,140 s, derived in the script as `UNIT_WORST_CASE_S`; the
self-test checks the unit holds that value). Every local command inside it has its own bound;
the two `dt-sql` calls deliberately do not, because a client timeout would kill `dt-sql`
mid-attempt and lock it. Instead the remote half refuses before starting `dt-sql` if its
earlier checks took more than 30 s.

## ⚠️ Honest limits

- The six scheduled pages prove **delivery**, not that every job's failure mode reaches `failed` —
  a job that exits 0 while doing the wrong thing pages nobody. Each tool's own refusals are what
  cover that.
- `langston-size-watch`'s unit change is confirmed by its property and the transient proof; its
  first real `success`-while-`BREACH` run is the next 05:40Z timer.
- `AGENT_CLONE_README.md` in each authoring clone is excluded via `.git/info/exclude` — local
  only, so it cannot be committed into the work repo and carried into the real one by a merge.

## Coltrane's tools are readable by Coltrane — parity with Langston's (2026-10-17, B-LANGSTON-RELIEF Step 8)

`/usr/local/bin/coltrane-size-watch`, `/usr/local/bin/coltrane-load-canary` and
`/usr/local/sbin/coltrane-telegram-corpus-install` are **755 root:root**, as `langston-size-watch` and
`langston-load-canary` already were. They were 750, so Coltrane's Step-8 verification could not run
`--status`, read the canary or byte-compare the installer against its reviewed blob — inside his sandbox
root-owned files appear as `nobody:nogroup`. None holds a secret (the canary names `PROBE_TOKEN` but reads
its value at runtime from `/etc/coltrane/probe-decoy.md`, which stays unreadable to him — that is the
canary's negative control). Measured after the change: `coltrane-size-watch --status` as coltrane, exit 0.
⚠️ The two scheduled measurements still run as root; readability lets him CHECK them, not change them.
