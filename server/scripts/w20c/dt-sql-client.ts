/**
 * T-W20C-SCALAR-LEG (row 107, #206) P1 — the replay harness's ONLY database read path: `dt-sql` on staging, reached by
 * ssh as `deploy` with the SQL on stdin (pre-audit §8 P1, Langston Step-2 C-1/C-2). No database client exists here and
 * none may be added (KD-100: the retired harness was removed for opening its own `pg` client).
 *
 * The exit table is dt-sql's own (`comms-infra/staging/dt-sql`, EXIT CODES). ANY non-zero exit means NO RESULT — never
 * zero rows. Exit 1 can leave partial output that still parses, so its output is discarded, never returned.
 *
 * Not CAUSING a lock (C-2): a `--status` precheck before the first call and between calls — anything but the clean
 * shape stops the run and is reported, never unlocked; one call at a time, never in parallel; no client-side timeout
 * shorter than dt-sql's own CALL_TIMEOUT_S=300 and no signal sent to a running call (a call killed mid-attempt leaves
 * INTENT, which locks every crew session 'ambiguous'). BUSY (5) is the only retried exit, bounded.
 */

/** How the runner reaches staging. Injected so the tests can drive every exit without a server. */
export interface DtSqlTransport {
  /** Run `dt-sql <args>` as deploy on staging with `stdin` as its standard input. Never times out before dt-sql does. */
  run(args: string[], stdin: string | null): Promise<{ code: number; stdout: string; stderr: string }>;
  /** Wait between BUSY retries (injected so tests do not sleep). */
  sleep(ms: number): Promise<void>;
}

export type DtSqlExitAction = 'proceed' | 'stop' | 'stop-page' | 'retry';

export interface DtSqlExitMeaning {
  action: DtSqlExitAction;
  meaning: string;
}

/** dt-sql's exit table, mapped to what this runner does (pre-audit §2). An unknown code stops. */
export function classifyDtSqlExit(code: number): DtSqlExitMeaning {
  switch (code) {
    case 0: return { action: 'proceed', meaning: 'the query ran' };
    case 1: return { action: 'stop', meaning: 'logged in, but the SQL failed (syntax, read-only refusal, timeout); output discarded — a timeout can leave a partial file that parses' };
    case 2: return { action: 'stop', meaning: 'refused before any login attempt; nothing is locked' };
    case 3: return { action: 'stop-page', meaning: 'Connection refused: the address may be BANNED — do not retry; tell the operator' };
    case 4: return { action: 'stop-page', meaning: 'LOCKED: the only read path is gone for every session until unlocked by hand after the cause is found (dt-sql --status)' };
    case 5: return { action: 'retry', meaning: 'BUSY: another dt-sql call is running' };
    case 6: return { action: 'stop-page', meaning: 'TRANSPORT: TLS check failed; dt-sql raised a critical alert itself' };
    default: return { action: 'stop', meaning: `unexpected dt-sql exit ${code}` };
  }
}

/**
 * A run's limits. Row 107 r4: the call budget has NO default — the caller states it (`--max-calls`), because it scales
 * with the window (5 + 3 × slices, plus the retry allowance; `extract.ts` checks it before any call). BUSY is retried
 * at most 5 times, 30 s apart, every retry counted against the budget.
 */
export interface DtSqlLimits { maxQueryCalls: number; busyRetries: number; busyWaitMs: number }
export const DT_SQL_BUSY_DEFAULTS = { busyRetries: 5, busyWaitMs: 30_000 } as const;

/** One query attempt as the client saw it: its wall-clock time is measured HERE (dt-sql's own log records no duration). */
export interface DtSqlAttempt { label: string; attempt: number; exit: number; wallMs: number }

export class DtSqlRefusal extends Error {
  constructor(readonly code: number | null, readonly action: DtSqlExitAction | 'precheck' | 'budget' | 'sql', message: string) {
    super(message);
    this.name = 'DtSqlRefusal';
  }
}

/** The clean `--status` shape, tested for the GOOD form (a guard on an external contract tests for the good shape). */
export function isCleanStatus(code: number, stdout: string): boolean {
  return code === 0 && stdout.trimStart().startsWith('OK — not locked');
}

export class DtSqlClient {
  private queryCalls = 0;
  readonly log: string[] = [];
  /** Every attempt, BUSY retries included, with its wall-clock time (client stopwatch: login, TLS check and transfer included). */
  readonly attempts: DtSqlAttempt[] = [];

  constructor(private readonly transport: DtSqlTransport, private readonly limits: DtSqlLimits, private readonly nowMs: () => number = () => Date.now()) {
    if (!Number.isInteger(limits.maxQueryCalls) || limits.maxQueryCalls <= 0) throw new Error(`the call budget must be a positive whole number, got ${limits.maxQueryCalls}`);
  }

  get callsUsed(): number { return this.queryCalls; }
  get maxQueryCalls(): number { return this.limits.maxQueryCalls; }
  /** The wall-clock time of the last attempt made (the one that returned, for a call that succeeded). */
  get lastWallMs(): number | null { return this.attempts.length ? this.attempts[this.attempts.length - 1].wallMs : null; }

  /** `dt-sql --status`; anything but the clean shape stops the run. Never unlocks. */
  async precheck(): Promise<void> {
    const r = await this.transport.run(['--status'], null);
    this.log.push(`status exit=${r.code} ${r.stdout.trim().split('\n')[0] ?? ''}`);
    if (!isCleanStatus(r.code, r.stdout)) {
      throw new DtSqlRefusal(r.code, 'precheck',
        `dt-sql --status is not clean (exit ${r.code}: ${r.stdout.trim() || r.stderr.trim()}). Stopping; this run never unlocks — report it.`);
    }
  }

  /**
   * One query as CSV, SQL on stdin (never `-f`: it opens a FILE, so `-f -` reads a file named '-', and `-f` with piped
   * stdin is refused). Returns the CSV text only on exit 0. Counts against the per-run budget, BUSY retries included.
   */
  async queryCsv(label: string, sql: string): Promise<string> {
    if (sql.includes('\\')) {
      throw new DtSqlRefusal(null, 'sql', `${label}: the SQL contains a backslash, which dt-sql refuses at the login step (exit 2). Not sent.`);
    }
    if (this.queryCalls >= this.limits.maxQueryCalls) {
      throw new DtSqlRefusal(null, 'budget', `${label}: the run has used its ${this.limits.maxQueryCalls} dt-sql calls. Not sent.`);
    }
    await this.precheck();
    for (let attempt = 0; ; attempt++) {
      this.queryCalls++;
      const t0 = this.nowMs();
      const r = await this.transport.run(['--csv'], sql);
      const wallMs = this.nowMs() - t0;
      const m = classifyDtSqlExit(r.code);
      this.attempts.push({ label, attempt: attempt + 1, exit: r.code, wallMs });
      this.log.push(`${label} attempt=${attempt + 1} exit=${r.code} action=${m.action} wall_ms=${wallMs}`);
      if (m.action === 'proceed') return r.stdout;
      if (m.action === 'retry' && attempt < this.limits.busyRetries) {
        if (this.queryCalls >= this.limits.maxQueryCalls) {
          throw new DtSqlRefusal(r.code, 'budget', `${label}: BUSY and the call budget is spent. Stopping.`);
        }
        await this.transport.sleep(this.limits.busyWaitMs);
        await this.precheck();
        continue;
      }
      throw new DtSqlRefusal(r.code, m.action, `${label}: ${m.meaning}${r.stderr.trim() ? ` — ${r.stderr.trim()}` : ''}`);
    }
  }
}

/** One CSV record: its fields (null = an unquoted empty field, the PostgreSQL client's NULL) and its exact text, line end excluded. */
export interface CsvRecord { fields: Array<string | null>; raw: string }

/** Minimal RFC-4180 tokenizer (the PostgreSQL client's CSV: double-quote escaping, no backslashes). Keeps each record's raw text. */
export function csvRecords(text: string): CsvRecord[] {
  const records: CsvRecord[] = [];
  let field = '';
  let row: Array<string | null> = [];
  let quoted = false;
  let wasQuoted = false;
  let start = 0;
  const pushField = () => { row.push(wasQuoted || field !== '' ? field : null); field = ''; wasQuoted = false; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') { quoted = true; wasQuoted = true; continue; }
    if (ch === ',') { pushField(); continue; }
    if (ch === '\r') continue;
    if (ch === '\n') {
      pushField();
      records.push({ fields: row, raw: text.slice(start, i).replace(/\r$/, '') });
      row = []; start = i + 1;
      continue;
    }
    field += ch;
  }
  if (quoted) throw new Error('CSV ends inside a quoted field: the output is truncated');
  if (field !== '' || wasQuoted || row.length > 0) { pushField(); records.push({ fields: row, raw: text.slice(start).replace(/\r$/, '') }); }
  return records;
}

function toObjects(header: Array<string | null>, rows: CsvRecord[]): Array<Record<string, string | null>> {
  return rows.map((r) => {
    if (r.fields.length !== header.length) throw new Error(`CSV row has ${r.fields.length} fields, header has ${header.length}: the output is malformed`);
    const o: Record<string, string | null> = {};
    header.forEach((h, i) => { o[h as string] = r.fields[i]; });
    return o;
  });
}

/** Minimal RFC-4180 CSV parser (dt-sql --csv is psql's CSV: header row, double-quote escaping, no backslashes). */
export function parseCsv(text: string): Array<Record<string, string | null>> {
  const records = csvRecords(text);
  if (records.length === 0) throw new Error('CSV has no header row');
  return toObjects(records[0].fields, records.slice(1));
}

/** One result block of a multi-statement call: its header and its data records. */
export interface CsvBlock { header: string[]; headerRaw: string; records: CsvRecord[]; rows: Array<Record<string, string | null>> }

/**
 * Row 107 r3: a call of several statements prints one CSV block per statement that returns rows. A block starts at a
 * record that equals one of the expected headers exactly; an empty line between blocks is skipped. Anything before the
 * first header, or a record with the wrong width, refuses. (The PostgreSQL client may or may not print a header for an empty result;
 * every statement whose blocks are counted returns at least one row, so the count does not depend on that.)
 */
export function csvBlocks(text: string, headers: ReadonlyArray<readonly string[]>): CsvBlock[] {
  const known = new Set(headers.map((h) => h.join(',')));
  const blocks: CsvBlock[] = [];
  for (const r of csvRecords(text)) {
    if (r.fields.length === 1 && r.fields[0] === null) continue;
    const asHeader = r.fields.every((f) => f !== null) ? (r.fields as string[]).join(',') : null;
    if (asHeader !== null && known.has(asHeader)) {
      blocks.push({ header: r.fields as string[], headerRaw: r.raw, records: [], rows: [] });
      continue;
    }
    const cur = blocks[blocks.length - 1];
    if (!cur) throw new Error(`CSV record before any expected header: ${JSON.stringify(r.raw.slice(0, 80))}`);
    cur.records.push(r);
  }
  for (const b of blocks) b.rows = toObjects(b.header, b.records);
  return blocks;
}
