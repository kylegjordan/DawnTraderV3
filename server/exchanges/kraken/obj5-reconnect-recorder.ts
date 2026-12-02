import { createHash } from 'node:crypto';

export const OBJ5_LIMITS = Object.freeze({
  armMs: 900_000, closeMs: 180_000, symbols: 512, owners: 2_048, snapshotBytes: 256 * 1024,
  rows: 2_048, bytes: 1_048_576, terminalBytes: 4_096, outstanding: 2_048,
});

export interface Obj5Boot {
  build: string;
  hostBoot: string;
  pid: number;
  startTicks: string;
}

export interface Obj5Grant extends Obj5Boot {
  id: string;
  startMs: number;
  endMs: number;
  acceptUntilMs: number;
}

type Member = {
  symbol: string;
  reasons: string[];
  subscribed: boolean;
  pending: boolean;
  ack: { acked: boolean; timestamp: number } | null;
  requestAt: number | null;
};

type Collections = {
  owners: ReadonlyMap<string, ReadonlySet<string>>;
  subscribed: ReadonlySet<string>;
  pending: ReadonlySet<string>;
  acks: ReadonlyMap<string, { acked: boolean; timestamp: number }>;
  requests: ReadonlyMap<string, { timestamp: number }>;
};

export function snapshotObj5({ owners, subscribed, pending, acks, requests }: Collections): Member[] {
  const symbols = new Set<string>();
  for (const source of [owners, subscribed, pending, acks, requests]) {
    for (const symbol of source.keys()) {
      symbols.add(symbol);
      if (symbols.size > OBJ5_LIMITS.symbols) throw Error('snapshot_symbol_limit');
    }
  }
  let tuples = 0;
  const members = [...symbols].sort().map(symbol => {
    const reasons = owners.get(symbol);
    tuples += reasons?.size ?? 0;
    if (tuples > OBJ5_LIMITS.owners) throw Error('snapshot_owner_limit');
    const ack = acks.get(symbol);
    return {
      symbol, reasons: reasons ? [...reasons].sort() : [],
      subscribed: subscribed.has(symbol), pending: pending.has(symbol),
      ack: ack ? { acked: ack.acked, timestamp: ack.timestamp } : null,
      requestAt: requests.get(symbol)?.timestamp ?? null,
    };
  });
  if (Buffer.byteLength(JSON.stringify(members)) > OBJ5_LIMITS.snapshotBytes) throw Error('snapshot_byte_limit');
  return members;
}

type Connection = {
  socket: object;
  generation: number;
  openedAt: number;
  open: boolean;
  transportOpen: () => boolean;
};
type WorkKind = 'startup' | 'reconnect' | 'audit' | 'coverage' | 'soft_resubscribe' | 'book_revert' | 'backoff';
export type Obj5Work = { id: number; kind: WorkKind; connection?: Connection; openAtStart: boolean };
type Outcome = 'complete' | 'incomplete' | 'unexercised';
type Observation = {
  grant: Obj5Grant;
  origin: Connection;
  successor?: Connection;
  startedMono: number;
  closeMono?: number;
  deadline: number;
  rows: string[];
  bytes: number;
  counts: Record<string, number>;
  old?: Member[];
  oldBySymbol: Map<string, Member>;
  released: Map<string, Set<string>>;
  witnessed: Set<string>;
  retained?: Set<string>;
  restoreId?: number;
};

export function sameObj5Boot(a: Obj5Boot, b: Obj5Boot): boolean {
  return a.build === b.build && a.hostBoot === b.hostBoot && a.pid === b.pid && a.startTicks === b.startTicks;
}

/** Observation only. The adapter always runs its normal effects and owns its sockets. */
export class Obj5ReconnectRecorder {
  private connection?: Connection;
  private work = new Map<number, Obj5Work>();
  private coverageLost = false;
  private active?: Observation;
  private lastAccepted?: string;
  private nextId = 0;
  private restore?: { id: number; connection?: Connection };

  constructor(
    private readonly boot: Obj5Boot,
    private readonly publish: (grant: Obj5Grant, bytes: string) => void,
    private readonly clocks = { mono: () => performance.now(), utc: () => Date.now() },
  ) {}

  private isOpen(connection: Connection | undefined): connection is Connection {
    return connection?.open === true && connection.transportOpen();
  }

  arm(grant: Obj5Grant, socket: object | null, generation: number, hasPaperOwner: boolean): number | undefined {
    const now = this.clocks.utc();
    const origin = this.connection;
    if (this.active || this.lastAccepted === grant.id || this.coverageLost || !sameObj5Boot(grant, this.boot) ||
        now < grant.startMs || now > grant.acceptUntilMs || now > grant.endMs ||
        !this.isOpen(origin) || origin.socket !== socket || origin.generation !== generation || !hasPaperOwner) return;
    this.lastAccepted = grant.id;
    const startedMono = this.clocks.mono();
    this.active = {
      grant, origin, startedMono, deadline: startedMono + Math.min(OBJ5_LIMITS.armMs, grant.endMs - now),
      rows: [], bytes: 0, counts: {}, oldBySymbol: new Map(), released: new Map(), witnessed: new Set(),
    };
    this.record('arm', { at: now, grant, generation, outstanding: [...this.work.values()].map(work => ({
      id: work.id, caller: work.kind, generation: work.connection?.generation ?? null, open: work.openAtStart,
    })) });
    return this.active ? now : undefined;
  }

  private record(kind: string, fields: object): void {
    const active = this.active;
    if (!active) return;
    const row = JSON.stringify({ seq: active.rows.length + 1, kind, at: this.clocks.utc(), ...fields }) + '\n';
    const bytes = Buffer.byteLength(row);
    if (active.rows.length >= OBJ5_LIMITS.rows - 1 || active.bytes + bytes > OBJ5_LIMITS.bytes - OBJ5_LIMITS.terminalBytes) {
      this.seal('incomplete', 'export_limit');
      return;
    }
    active.rows.push(row);
    active.bytes += bytes;
    active.counts[kind] = (active.counts[kind] ?? 0) + 1;
  }

  private seal(outcome: Outcome, reason: string): void {
    const active = this.active;
    if (!active) return;
    this.active = undefined;
    const endedMono = this.clocks.mono();
    // Encoding the terminal, hashing and host I/O run outside the adapter callback.
    setImmediate(() => {
      try {
        const payload = active.rows.join('');
        const sha256 = createHash('sha256').update(payload).digest('hex');
        const seq = active.rows.length + 1;
        const terminal = JSON.stringify({
          seq, kind: 'terminal', outcome, reason, start: 1, end: seq,
          counts: { ...active.counts, terminal: 1 }, payloadBytes: active.bytes, payloadSha256: sha256,
          elapsedMs: endedMono - active.startedMono,
          sinceCloseMs: active.closeMono === undefined ? null : endedMono - active.closeMono,
        }) + '\n';
        if (Buffer.byteLength(terminal) <= OBJ5_LIMITS.terminalBytes) this.publish(active.grant, payload + terminal);
      } catch {
        // Without a complete export, the operator cannot claim a result.
      }
    });
  }

  tick(): void {
    const active = this.active;
    if (!active || (this.clocks.mono() <= active.deadline && this.clocks.utc() <= active.grant.endMs)) return;
    const healthy = !active.old && this.connection === active.origin && this.isOpen(active.origin);
    this.seal(healthy ? 'unexercised' : 'incomplete', healthy ? 'no_qualifying_close' : 'receipt_deadline');
  }

  localAction(reason: string): void {
    this.tick();
    this.seal('incomplete', reason);
  }

  replacing(socket: object, closed: boolean): void {
    this.tick();
    const active = this.active;
    if (active && !(active.old && !active.successor && socket === active.origin.socket && closed)) {
      this.seal('incomplete', 'local_socket_replacement');
    }
  }

  opened(socket: object, generation: number, openedAt: number, transportOpen: () => boolean): void {
    this.tick();
    const next = { socket, generation, openedAt, open: true, transportOpen };
    this.connection = next;
    const active = this.active;
    if (!active) return;
    if (!active.old || active.successor || generation !== active.origin.generation + 1 || socket === active.origin.socket) {
      this.seal('incomplete', 'unexpected_open');
      return;
    }
    active.successor = next;
    this.record('replacement_open', { generation, openedAt });
  }

  closed(socket: object, code: number, snapshot: () => Member[]): void {
    const connection = this.connection;
    if (connection?.socket === socket) connection.open = false;
    this.tick();
    const active = this.active;
    if (!active) return;
    if (connection !== active.origin || socket !== active.origin.socket || active.old || code !== 1012) {
      this.seal('incomplete', 'unexpected_close');
      return;
    }
    active.closeMono = this.clocks.mono();
    active.deadline = Math.min(active.deadline, active.closeMono + OBJ5_LIMITS.closeMs);
    try {
      active.old = snapshot();
      if (!active.old.some(member => member.reasons.includes('rtb:paper'))) {
        this.seal('incomplete', 'no_paper_owner_at_close');
        return;
      }
      for (const member of active.old) if (member.reasons.length) active.oldBySymbol.set(member.symbol, member);
      this.record('old_state', {
        generation: connection.generation, openedAt: connection.openedAt, code, members: active.old,
        ownerTuples: active.old.reduce((count, member) => count + member.reasons.length, 0),
      });
    } catch {
      this.seal('incomplete', 'old_snapshot_failed');
    }
  }

  begin(kind: WorkKind): Obj5Work | undefined {
    if (this.work.size >= OBJ5_LIMITS.outstanding) {
      this.coverageLost = true;
      this.localAction('lineage_registry_limit');
      return;
    }
    const work = { kind, id: ++this.nextId, connection: this.connection, openAtStart: this.isOpen(this.connection) };
    this.work.set(work.id, work);
    return work;
  }

  beforeEffect(work: Obj5Work | undefined): void {
    this.tick();
    if (!this.active) return;
    if (!work || !this.work.has(work.id) || !work.openAtStart || !this.isOpen(work.connection) || work.connection !== this.connection) {
      this.seal('incomplete', 'stale_or_missing_work_origin');
    }
  }

  checkRestore(id: number | undefined): void {
    if (this.active?.restoreId === id && id !== undefined && (!this.isOpen(this.connection) ||
        this.restore?.id !== id || this.restore.connection !== this.connection)) {
      this.localAction('restore_pacing_origin_changed');
    }
  }

  end(work: Obj5Work | undefined): void {
    if (work) this.work.delete(work.id);
  }

  startRestore(trigger: string, state: 'busy' | 'deferred' | 'running'): number | undefined {
    this.tick();
    const id = ++this.nextId;
    const active = this.active;
    if (state === 'running') this.restore = { id, connection: this.connection };
    if (!active?.successor || trigger !== 'reconnect') return state === 'running' ? id : undefined;
    const selected = this.restore;
    if (state === 'deferred' || !selected || selected.connection !== active.successor || !this.isOpen(active.successor)) {
      this.seal('incomplete', 'restore_origin_unproved');
    } else {
      active.restoreId = selected.id;
      this.record('restore_selected', { attempt: selected.id, enteredAs: state, generation: active.successor.generation });
    }
    return state === 'running' ? id : undefined;
  }

  finishRestore(id: number | undefined, success: boolean, candidateCount: number, sent: number, snapshot: () => Member[]): void {
    this.tick();
    const attempt = this.restore;
    if (attempt?.id === id) this.restore = undefined;
    const active = this.active;
    if (!active || id === undefined || id !== active.restoreId) return;
    if (!success || !attempt || !this.isOpen(active.successor) || attempt.connection !== active.successor ||
        this.connection !== active.successor) {
      this.seal('incomplete', 'restore_terminal_unproved');
      return;
    }
    try {
      const members = snapshot();
      const bySymbol = new Map(members.map(member => [member.symbol, new Set(member.reasons)]));
      const retained = new Set<string>();
      const unexplained: Array<{ symbol: string; reason: string }> = [];
      for (const { symbol, reasons } of active.oldBySymbol.values()) {
        for (const reason of reasons) {
          if (bySymbol.get(symbol)?.has(reason)) retained.add(symbol);
          else if (!active.released.get(symbol)?.has(reason)) unexplained.push({ symbol, reason });
        }
      }
      active.retained = retained;
      this.record('restore_terminal', {
        attempt: id, generation: active.successor.generation, candidateCount, sent, members, unexplained,
        ownerTuples: members.reduce((count, member) => count + member.reasons.length, 0),
        expectedTickerSymbols: retained.size,
      });
      if (unexplained.length) {
        this.seal('incomplete', 'owner_loss_unexplained');
        return;
      }
      this.maybeComplete();
    } catch {
      this.seal('incomplete', 'replacement_snapshot_failed');
    }
  }

  release(symbol: string, reason: string): void {
    this.tick();
    const active = this.active;
    if (!active?.oldBySymbol.get(symbol)?.reasons.includes(reason)) return;
    const reasons = active.released.get(symbol) ?? new Set<string>();
    reasons.add(reason);
    active.released.set(symbol, reasons);
    this.record('owner_release', { symbol, reason });
  }

  acquire(symbol: string, reason: string): void {
    this.tick();
    const reasons = this.active?.released.get(symbol);
    if (reasons?.delete(reason)) this.record('owner_reacquire', { symbol, reason });
  }

  ticker(symbol: string, frame: 'ack' | 'snapshot' | 'update', venueAt: number | null = null): void {
    this.tick();
    const active = this.active;
    if (!active || !this.isOpen(active.successor) || this.connection !== active.successor ||
        !active.oldBySymbol.has(symbol) || active.witnessed.has(symbol)) return;
    active.witnessed.add(symbol);
    this.record('ticker', { symbol, frame, venueAt, generation: active.successor.generation });
    this.maybeComplete();
  }

  private maybeComplete(): void {
    const active = this.active;
    if (active?.retained && [...active.retained].every(symbol => active.witnessed.has(symbol))) {
      this.seal('complete', 'owners_reconciled');
    }
  }
}
