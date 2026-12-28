/**
 * B-MEASUREMENT-BUILD-STAMP (KD-284) P-8 — one checkpoint segment per process boot, for an in-memory counter set.
 *
 * WHY (pre-audit A-3.4): before this, each tracker kept ONE checkpoint file that every boot reloaded and then
 * overwrote. When an old and a new process overlap at a deploy, the new one reloads the file, the old one's final
 * write overwrites it, and the new one's next write overwrites that with a view that never saw the old process's
 * last counts. And nothing in the file said which build produced which counts.
 *
 * HOW:
 *   - each process writes ONLY its own segment, `<dir>/<bootId>.json`:
 *       { keySchema, buildSha, bootId, segmentStartedAt, savedAt, counts }
 *   - everything else on disk is FROZEN input: other boots' segments, per-build merged files, and the single
 *     pre-P-8 checkpoint file (`legacyPath`). Frozen input is folded into an in-memory BASE — at load, and again
 *     by the checkpoint timer when the folder or the legacy file changes (a late flush from an overlapping old
 *     process). No request reads disk: the cumulative view is BASE plus this boot's LIVE counts, in memory.
 *   - each input row goes through the tracker's own normaliser (orphan-key discard, merge over blank, legacy-key
 *     move), so a raw sum can never skip those guards (A-3.5).
 *   - a SEGMENT or MERGED file with a DIFFERENT key schema, or one that will not parse, is QUARANTINED (by the server
 *     only; the legacy file is skipped in place, see below): moved to `<dir>/quarantine/`,
 *     logged loudly, kept on disk, and contributes neither counts nor its start time (Langston, Step 2 r2 C-1).
 *   - `startedAt()` is the earliest segmentStartedAt across the folded, non-quarantined set (the legacy file's own
 *     `startedAt` included), or this boot's first count when nothing is folded — so a restart never reads as a
 *     fresh window (#373).
 *   - at LOAD ONLY, frozen segments whose savedAt is older than FROZEN_AFTER_MS are merged into one file per build,
 *     `<dir>/build-<sha|unknown>.json`, holding ONE ROW PER BOOT (keyed by bootId; never summed across boots), and
 *     the segment files are then removed — so the folder stays bounded while which-build-produced-which-counts
 *     survives (Langston, Step 2 r2 C-2). A row present in both a merged file and a segment (a crash between the
 *     rename and the unlink) is folded once: the segment wins.
 *
 * ONLY THE SERVER WRITES (P-8b, Langston Step 4 gate B C-1): writing this boot's segment, merging frozen segments and
 * quarantining a file all happen only in the process `server/index.ts` marked (`core/process-role.ts`). Any other
 * process that loads a tracker from the app folder — a harness, a test run — folds read-only: it sees the server's
 * counts and adds nothing to them, so its own evaluations never enter the server's view and it never moves a file.
 *
 * THE LEGACY FILE IS NEVER WRITTEN (gate B C-3): a legacy file that is unreadable or carries another key schema is
 * logged loudly and skipped on every fold — never quarantined — because an overlapping old build may still be
 * rewriting it, and moving it would mint one copy per fold. Quarantine applies to segments and merged files only.
 *
 * WHAT IT DOES NOT DO: two servers booting at the same instant could both merge; PM2 runs one instance, and an
 * overlapping OLD server never merges (it folded at its own load, long before). Declared, not guarded.
 */
import fs from 'fs';
import path from 'path';
import { bootId as processBootId, buildSha as processBuildSha } from '../process-identity.js';
import { isServerProcess } from '../process-role.js';

/** 60 s checkpoint cadence + PM2 kill_timeout 10 s (`ecosystem.config.cjs:36`) + 50 s margin. A live process
 *  rewrites its segment at least every 60 s, so a segment older than this belongs to a process that has exited. */
export const FROZEN_AFTER_MS = 120_000;

export interface BootSegmentStoreSpec<R> {
  /** log tag, e.g. 'active-funnel-tracker' */
  name: string;
  keySchema: string;
  /** the single pre-P-8 checkpoint file; still folded (it is frozen input), never written */
  legacyPath: string;
  dir: string;
  /** one stored bucket → a full record, or null to discard it (the normaliser logs its own reason) */
  normalise(key: string, raw: unknown): R | null;
  /** add `from`'s counts into `into` */
  add(into: R, from: R): void;
  blank(): R;
  /** test seams */
  bootId?: string;
  buildSha?: string | null;
  now?: () => number;
  log?: (msg: string, err?: unknown) => void;
  /** may this process write, merge or quarantine? Default: only the marked server (P-8b). */
  isWriter?: () => boolean;
}

interface Row { bootId: string | null; buildSha: string | null; segmentStartedAt: unknown; savedAt: unknown; counts: unknown }

const QUARANTINE = 'quarantine';

export class BootSegmentStore<R> {
  readonly bootId: string;
  readonly buildSha: string | null;
  private readonly now: () => number;
  private readonly log: (msg: string, err?: unknown) => void;
  private readonly isWriter: () => boolean;
  private readOnlyLogged = false;
  private base = new Map<string, R>();
  private foldedStartedAt: string | null = null;
  private foldStamp = '';
  /** this boot's counts — the trackers' writers mutate these records in place */
  readonly live = new Map<string, R>();
  private liveStartedAt: string | null = null;

  constructor(private readonly spec: BootSegmentStoreSpec<R>) {
    this.bootId = spec.bootId ?? processBootId;
    this.buildSha = spec.buildSha === undefined ? processBuildSha : spec.buildSha;
    this.now = spec.now ?? Date.now;
    this.log = spec.log ?? ((m, e) => (e === undefined ? console.error(m) : console.error(m, e)));
    this.isWriter = spec.isWriter ?? isServerProcess;
  }

  /** Once per store: say that this process is folding read-only, so a missing segment is explained in the log. */
  private noteReadOnly(): void {
    if (this.readOnlyLogged) return;
    this.readOnlyLogged = true;
    this.log(`[${this.spec.name}] not the server process: checkpoint segments are read, never written or merged, here.`);
  }

  private get ownFile(): string { return path.join(this.spec.dir, `${this.bootId}.json`); }

  /** The live record for a key, created blank; stamps this boot's segment start on first use. */
  liveRecord(key: string): R {
    if (this.liveStartedAt === null) this.liveStartedAt = new Date(this.now()).toISOString();
    let r = this.live.get(key);
    if (!r) { r = this.spec.blank(); this.live.set(key, r); }
    return r;
  }

  /** Base plus live for one key — a new object, or undefined when neither holds it. */
  view(key: string): R | undefined {
    const b = this.base.get(key);
    const l = this.live.get(key);
    if (!b && !l) return undefined;
    const out = this.spec.blank();
    if (b) this.spec.add(out, b);
    if (l) this.spec.add(out, l);
    return out;
  }

  keys(): string[] { return [...new Set([...this.base.keys(), ...this.live.keys()])]; }

  startedAt(): string | null {
    const c = [this.foldedStartedAt, this.liveStartedAt].filter((x): x is string => x !== null);
    if (c.length === 0) return null;
    return c.reduce((a, b) => (Date.parse(b) < Date.parse(a) ? b : a));
  }

  private stamp(): string {
    const parts: string[] = [];
    try { parts.push(`L${fs.statSync(this.spec.legacyPath).mtimeMs}`); } catch { parts.push('L-'); }
    try {
      for (const f of fs.readdirSync(this.spec.dir).sort()) {
        if (!f.endsWith('.json') || f === `${this.bootId}.json`) continue;
        try { parts.push(`${f}:${fs.statSync(path.join(this.spec.dir, f)).mtimeMs}`); } catch { parts.push(`${f}:-`); }
      }
    } catch { parts.push('D-'); }
    return parts.join('|');
  }

  private quarantine(file: string, why: string): void {
    if (file === this.spec.legacyPath) {
      this.log(`[${this.spec.name}] legacy checkpoint ${file} skipped (${why}) — left in place, never moved; it contributes no counts and no start time.`);
      return;
    }
    if (!this.isWriter()) {
      this.noteReadOnly();
      this.log(`[${this.spec.name}] checkpoint ${file} skipped (${why}) — left in place; only the server quarantines.`);
      return;
    }
    const qdir = path.join(this.spec.dir, QUARANTINE);
    const dest = path.join(qdir, `${path.basename(file)}.${new Date(this.now()).toISOString().replace(/[:.]/g, '-')}`);
    try {
      fs.mkdirSync(qdir, { recursive: true });
      fs.renameSync(file, dest);
      this.log(`[${this.spec.name}] checkpoint ${file} QUARANTINED (${why}) — kept at ${dest}; it contributes no counts and no start time.`);
    } catch (err) {
      this.log(`[${this.spec.name}] checkpoint ${file} could not be quarantined (${why}); it is skipped this fold:`, err);
    }
  }

  /** Read one file; null after quarantining it (or when it vanished). */
  private read(file: string): Record<string, unknown> | null {
    let d: unknown;
    try {
      d = JSON.parse(fs.readFileSync(file, 'utf-8'));
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') return null;
      this.log(`[${this.spec.name}] checkpoint ${file} unreadable (possible window WIPE):`, err);
      this.quarantine(file, 'unreadable');
      return null;
    }
    const o = d as Record<string, unknown> | null;
    if (!o || o.keySchema !== this.spec.keySchema) {
      this.log(`[${this.spec.name}] checkpoint ${file} keySchema mismatch (got ${String(o?.keySchema ?? 'UNVERSIONED')}, expected ${this.spec.keySchema}).`);
      this.quarantine(file, 'keySchema mismatch');
      return null;
    }
    return o;
  }

  /** Rebuild the base from every frozen input. `merge` (load only) folds old segments into per-build files. */
  fold(merge: boolean): void {
    this.foldStamp = this.stamp();
    const rows = new Map<string, Row>();   // bootId (or file) -> row; a segment overrides a merged row
    const segmentsToMerge: { file: string; row: Row }[] = [];
    const mergedByBuild = new Map<string, { file: string; rows: Row[] }>();

    const legacy = this.read(this.spec.legacyPath);
    if (legacy) rows.set(`legacy:${this.spec.legacyPath}`, { bootId: null, buildSha: null, segmentStartedAt: legacy.startedAt, savedAt: legacy.savedAt, counts: legacy.stats });

    let entries: string[] = [];
    try { entries = fs.readdirSync(this.spec.dir); } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') this.log(`[${this.spec.name}] segment folder unreadable:`, err);
    }
    const merged = entries.filter((f) => f.startsWith('build-') && f.endsWith('.json'));
    const segments = entries.filter((f) => f.endsWith('.json') && !f.startsWith('build-') && f !== `${this.bootId}.json`);
    for (const f of merged) {
      const file = path.join(this.spec.dir, f);
      const d = this.read(file);
      if (!d) continue;
      const buildSha = typeof d.buildSha === 'string' ? d.buildSha : null;
      const list: Row[] = Array.isArray(d.segments) ? (d.segments as Row[]).map((s) => ({ ...s, buildSha })) : [];
      mergedByBuild.set(buildSha ?? 'unknown', { file, rows: list });
      for (const r of list) rows.set(`boot:${r.bootId}`, r);
    }
    for (const f of segments) {
      const file = path.join(this.spec.dir, f);
      const d = this.read(file);
      if (!d) continue;
      const row: Row = { bootId: typeof d.bootId === 'string' ? d.bootId : f.replace(/\.json$/, ''), buildSha: typeof d.buildSha === 'string' ? d.buildSha : null, segmentStartedAt: d.segmentStartedAt, savedAt: d.savedAt, counts: d.counts };
      rows.set(`boot:${row.bootId}`, row);
      const saved = typeof d.savedAt === 'string' ? Date.parse(d.savedAt) : NaN;
      if (merge && Number.isFinite(saved) && this.now() - saved > FROZEN_AFTER_MS) segmentsToMerge.push({ file, row });
    }

    const base = new Map<string, R>();
    let started: string | null = null;
    for (const row of rows.values()) {
      if (row.counts && typeof row.counts === 'object') {
        for (const [k, v] of Object.entries(row.counts as Record<string, unknown>)) {
          const r = this.spec.normalise(k, v);
          if (!r) continue;
          let into = base.get(k);
          if (!into) { into = this.spec.blank(); base.set(k, into); }
          this.spec.add(into, r);
        }
      }
      if (typeof row.segmentStartedAt === 'string' && Number.isFinite(Date.parse(row.segmentStartedAt))) {
        if (started === null || Date.parse(row.segmentStartedAt) < Date.parse(started)) started = row.segmentStartedAt;
      }
    }
    this.base = base;
    this.foldedStartedAt = started;

    if (segmentsToMerge.length > 0) {
      if (this.isWriter()) this.mergeFrozen(segmentsToMerge, mergedByBuild);
      else this.noteReadOnly();
    }
  }

  private mergeFrozen(segs: { file: string; row: Row }[], mergedByBuild: Map<string, { file: string; rows: Row[] }>): void {
    const byBuild = new Map<string, { file: string; row: Row }[]>();
    for (const s of segs) {
      const k = s.row.buildSha ?? 'unknown';
      (byBuild.get(k) ?? byBuild.set(k, []).get(k)!).push(s);
    }
    for (const [build, list] of byBuild) {
      const target = path.join(this.spec.dir, `build-${build}.json`);
      const keep = new Map<string, Omit<Row, 'buildSha'>>();
      for (const r of mergedByBuild.get(build)?.rows ?? []) keep.set(String(r.bootId), { bootId: r.bootId, segmentStartedAt: r.segmentStartedAt, savedAt: r.savedAt, counts: r.counts });
      for (const { row } of list) keep.set(String(row.bootId), { bootId: row.bootId, segmentStartedAt: row.segmentStartedAt, savedAt: row.savedAt, counts: row.counts });
      try {
        const tmp = `${target}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify({ keySchema: this.spec.keySchema, buildSha: build === 'unknown' ? null : build, segments: [...keep.values()] }));
        fs.renameSync(tmp, target);
      } catch (err) {
        this.log(`[${this.spec.name}] merging ${list.length} frozen segment(s) into ${target} failed; they stay as segments:`, err);
        continue;
      }
      for (const { file } of list) { try { fs.unlinkSync(file); } catch { /* folded once by bootId either way */ } }
    }
    this.foldStamp = this.stamp();
  }

  /** The timer's re-fold: only when a frozen input changed since the last fold. Never merges. */
  refoldIfChanged(): void {
    if (this.stamp() !== this.foldStamp) this.fold(false);
  }

  /** Write this boot's segment, synchronously. Throws on failure (the caller decides how loudly). Not the server:
   *  nothing is written (P-8b). */
  writeLive(): void {
    if (this.live.size === 0 && this.liveStartedAt === null) return;
    if (!this.isWriter()) { this.noteReadOnly(); return; }
    fs.mkdirSync(this.spec.dir, { recursive: true });
    const tmp = `${this.ownFile}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({
      keySchema: this.spec.keySchema,
      buildSha: this.buildSha,
      bootId: this.bootId,
      segmentStartedAt: this.liveStartedAt,
      savedAt: new Date(this.now()).toISOString(),
      counts: Object.fromEntries(this.live),
    }));
    fs.renameSync(tmp, this.ownFile);
  }

  /** The 60 s timer: pick up any late flush, then save. Best-effort, as before: a missed write loses < one cadence. */
  tick(): void {
    try { this.refoldIfChanged(); } catch (err) { this.log(`[${this.spec.name}] re-fold failed:`, err); }
    try { this.writeLive(); } catch { /* best-effort */ }
  }

  /** Test-only: forget everything and remove every file this store owns. NOT called on any production path, and
   *  REFUSES outside vitest (gate B C-2; the repo's shape, `core/metrics/regime-phase.ts:311`): it deletes the folder
   *  and the legacy file, and a harness run from the app folder would otherwise delete the server's counts. */
  resetForTest(): void {
    if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
      throw new Error(`[${this.spec.name}] resetForTest() is test-only and refuses outside vitest: it would delete ${this.spec.dir} and ${this.spec.legacyPath}.`);
    }
    this.live.clear();
    this.liveStartedAt = null;
    this.base = new Map();
    this.foldedStartedAt = null;
    this.foldStamp = '';
    try { fs.rmSync(this.spec.dir, { recursive: true, force: true }); } catch { /* nothing to remove */ }
    try { fs.unlinkSync(this.spec.legacyPath); } catch { /* nothing to remove */ }
  }
}
