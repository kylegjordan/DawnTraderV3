import { once, type EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KrakenWebSocketAdapter } from '../../exchanges/kraken/kraken-websocket-adapter.js';

// Use the adapter's real connect/listener/restore paths with no venue connection.
vi.mock('ws', async () => {
  const { EventEmitter } = await import('node:events');
  class TradingSocket extends EventEmitter {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;
    readyState = TradingSocket.CONNECTING;
    readonly sent: SubscribeFrame[] = [];
    onAdapterClose?: () => void;
    onAdapterTerminate?: () => void;
    private echoingPeerClose = false;

    open() {
      this.readyState = TradingSocket.OPEN;
      this.emit('open');
    }

    receiveClose(code: number) {
      // ws echoes a peer close through its own close() method. The echo has no adapter intent.
      this.echoingPeerClose = true;
      try {
        this.close(code, 'peer close echo');
      } finally {
        this.echoingPeerClose = false;
      }
      this.readyState = TradingSocket.CLOSED;
      this.emit('close', code, Buffer.alloc(0));
    }

    acknowledge(channel: string, symbol: string) {
      this.emit('message', Buffer.from(JSON.stringify({
        method: 'subscribe', success: true, result: { channel, symbol, depth: 10 },
      })));
    }

    send(frame: string) {
      this.sent.push(JSON.parse(frame));
    }

    ping() {
      // The fixture peer stays silent until the test delivers a frame.
    }

    close(_code: number, _reason: string) {
      if (!this.echoingPeerClose) this.onAdapterClose?.();
      this.readyState = TradingSocket.CLOSING;
    }

    terminate() {
      this.onAdapterTerminate?.();
      this.readyState = TradingSocket.CLOSED;
    }
  }
  return { default: TradingSocket };
});

vi.mock('../../services/context-bridge.js', () => ({ contextBridge: { broadcast: vi.fn(async () => {}) } }));

type SubscribeFrame = { method: string; params: { channel: string; symbol?: string[] } };
type SubscribeAck = { method: string; success: boolean; result?: { channel: string; symbol: string } };
type TestSocket = EventEmitter & {
  readyState: number;
  sent: SubscribeFrame[];
  onAdapterClose?: () => void;
  onAdapterTerminate?: () => void;
  open(): void;
  receiveClose(code: number): void;
  acknowledge(channel: string, symbol: string): void;
  close(code: number, reason: string): void;
  terminate(): void;
};

// Test-only view of the exact adapter seams. The wrappers call the original methods.
type AdapterUnderTest = {
  ws: TestSocket;
  isConnected: boolean;
  socketGeneration: number;
  socketOpenedAt: number;
  subscriptionIntent: Map<string, Set<string>>;
  subscribedSymbols: Set<string>;
  pendingSubscriptions: Set<string>;
  subscriptionAcks: Map<string, { acked: boolean; timestamp: number }>;
  subscriptionRequests: Map<string, { krakenWsPair: string; internalSymbol: string; timestamp: number }>;
  connect(): Promise<void>;
  startHeartbeat(): void;
  startGlobalHeartbeatMonitor(): void;
  startHealthMetricsLogger(): void;
  start90HeartbeatMonitor(): void;
  checkSymbolKeyAgreement(): void;
  normalToKrakenSymbol(symbol: string): string;
  mapKrakenPairToInternalSymbol(symbol: string): string;
  handleClose(code: number, reason: string): void;
  handleV2SystemMessage(message: SubscribeAck): void;
  i8cRunSubscriptionAudit(): Promise<void>;
  setI8COpenPositionsProvider(provider: () => Promise<string[]>): void;
  clearFirstTickTracking(): void;
  clearAllSubscriptions(): void;
  stop(): void;
  addIntentReason(symbol: string, reason: string): void;
  restoreIntent(trigger: string): Promise<number>;
};

const RTB = 'SOL/USD';
const PENDING = 'ADA/USD';
const LIMIT = { symbols: 512, tuples: 2_048, bytes: 256 * 1024, armMs: 900_000 };

function copySubscriptions(adapter: AdapterUnderTest) {
  const symbols = new Set<string>();
  for (const group of [adapter.subscriptionIntent, adapter.subscribedSymbols,
    adapter.subscriptionAcks, adapter.pendingSubscriptions, adapter.subscriptionRequests]) {
    for (const symbol of group.keys()) {
      symbols.add(symbol);
      if (symbols.size > LIMIT.symbols) throw new Error('symbol limit');
    }
  }

  let tuples = 0;
  const members = [...symbols].sort().map(symbol => {
    const reasons = adapter.subscriptionIntent.get(symbol);
    tuples += reasons?.size ?? 0;
    if (tuples > LIMIT.tuples) throw new Error('owner tuple limit');
    return {
      symbol,
      reasons: [...(reasons ?? [])].sort(),
      subscribed: adapter.subscribedSymbols.has(symbol),
      pending: adapter.pendingSubscriptions.has(symbol),
      ack: adapter.subscriptionAcks.get(symbol)?.acked ?? null,
      ackAt: adapter.subscriptionAcks.get(symbol)?.timestamp ?? null,
      requestAt: adapter.subscriptionRequests.get(symbol)?.timestamp ?? null,
    };
  });
  const receipt = {
    generation: adapter.socketGeneration, openedAt: adapter.socketOpenedAt,
    adapterConnected: adapter.isConnected, tuples, members,
  };
  if (Buffer.byteLength(JSON.stringify(receipt)) > LIMIT.bytes) throw new Error('snapshot byte limit');
  return receipt;
}

type TriggerResult =
  | { status: 'armed' | 'unexercised' }
  | { status: 'incomplete'; reason: string }
  | { status: 'captured'; receipt: ReturnType<typeof copySubscriptions> };

function armPassiveClose(adapter: AdapterUnderTest, now: () => number, slotEnds: number, coverage = true) {
  // Both references belong to the same in-process test boot.
  const socket = adapter.ws;
  const generation = adapter.socketGeneration;
  const deadline = Math.min(now() + LIMIT.armMs, slotEnds);
  let hasPaperOwner = false;
  for (const reasons of adapter.subscriptionIntent.values()) {
    if (reasons.has('rtb:paper')) {
      hasPaperOwner = true;
      break;
    }
  }
  let result: TriggerResult = adapter.isConnected && socket.readyState === 1 && generation > 0 && hasPaperOwner && coverage
    ? { status: 'armed' }
    : { status: 'incomplete', reason: 'arm prerequisites' };

  function invalidate(reason: string) {
    if (result.status === 'armed') result = { status: 'incomplete', reason };
  }

  // The controlled socket can distinguish its own echo. Serving instrumentation must mark adapter-owned call sites.
  socket.onAdapterClose = () => invalidate('local close');
  socket.onAdapterTerminate = () => invalidate('local termination');
  for (const reset of ['clearFirstTickTracking', 'clearAllSubscriptions', 'stop'] as const) {
    const resetAdapter = adapter[reset].bind(adapter);
    vi.spyOn(adapter, reset).mockImplementation(() => {
      invalidate(reset);
      resetAdapter();
    });
  }

  const handleClose = adapter.handleClose.bind(adapter);
  vi.spyOn(adapter, 'handleClose').mockImplementation((code, reason) => {
    // connect's listener has already checked socket identity. This spy runs before handleClose mutates state.
    if (result.status === 'armed' && code === 1012) {
      if (adapter.ws !== socket || adapter.socketGeneration !== generation || now() > deadline) {
        invalidate('outside armed socket or time');
      } else {
        try {
          result = { status: 'captured', receipt: copySubscriptions(adapter) };
        } catch (error) {
          invalidate(error instanceof Error ? error.message : 'snapshot failure');
        }
      }
    }
    handleClose(code, reason);
  });

  return {
    read: () => result,
    expire() {
      if (result.status !== 'armed' || now() <= deadline) return result;
      result = adapter.ws === socket && adapter.socketGeneration === generation
        && adapter.isConnected && socket.readyState === 1
        ? { status: 'unexercised' }
        : { status: 'incomplete', reason: 'armed connection ended' };
      return result;
    },
  };
}

async function connectedAdapter({ paperOwner = true, heartbeat = false } = {}) {
  const adapter = new KrakenWebSocketAdapter() as unknown as AdapterUnderTest;
  adapter.normalToKrakenSymbol = symbol => symbol;
  adapter.mapKrakenPairToInternalSymbol = symbol => symbol;
  if (!heartbeat) adapter.startHeartbeat = () => {};
  adapter.startGlobalHeartbeatMonitor = () => {};
  adapter.startHealthMetricsLogger = () => {};
  adapter.start90HeartbeatMonitor = () => {};
  adapter.checkSymbolKeyAgreement = () => {};
  await adapter.connect();
  const old = adapter.ws;
  old.open();
  if (paperOwner) adapter.addIntentReason(RTB, 'rtb:paper');
  adapter.addIntentReason(RTB, 'rtb:live');
  old.acknowledge('ticker', RTB);
  adapter.pendingSubscriptions.add(PENDING);
  adapter.subscriptionRequests.set(PENDING, { krakenWsPair: PENDING, internalSymbol: PENDING, timestamp: Date.now() });
  return { adapter, old };
}

async function openReplacement(adapter: AdapterUnderTest) {
  await vi.advanceTimersByTimeAsync(1_000);
  const replacement = adapter.ws;
  const restore = vi.spyOn(adapter, 'restoreIntent');
  replacement.open();
  await vi.advanceTimersByTimeAsync(0);
  expect(restore).toHaveBeenCalledExactlyOnceWith('reconnect');
  return replacement;
}

async function loopbackClose(raceLocalClose: boolean) {
  const { default: WebSocket, WebSocketServer } = await vi.importActual<typeof import('ws')>('ws');
  const server = new WebSocketServer({ host: '127.0.0.1', port: 0 });
  try {
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Loopback listener has no port');
    const peerConnection = once(server, 'connection');
    const client = new WebSocket(`ws://127.0.0.1:${address.port}`);
    try {
      const [connection] = await Promise.all([peerConnection, once(client, 'open')]);
      const [peer] = connection as [InstanceType<typeof WebSocket>];
      const clientClosed = once(client, 'close');
      const peerClosed = once(peer, 'close');
      const clientClose = vi.spyOn(client, 'close');
      peer.close(1012, 'test peer restart');
      if (raceLocalClose) client.close(4000, 'test local heartbeat');
      const [[clientCode], [peerCode]] = await Promise.all([clientClosed, peerClosed]);
      return { clientCode, peerCode, clientCloseCalls: clientClose.mock.calls.map(([code]) => code) };
    } finally {
      client.terminate();
    }
  } finally {
    for (const client of server.clients) client.terminate();
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('#1222 OBJ-5 passive reconnect trigger on the pinned trading adapter', () => {
  it('captures the complete old union before cleanup and lets ordinary reconnect restore the RTB symbol', async () => {
    const { adapter, old } = await connectedAdapter();
    const stamp = adapter.socketOpenedAt;
    const armed = armPassiveClose(adapter, () => 100, 1_000);
    old.receiveClose(1012);

    expect(armed.read()).toEqual({ status: 'captured', receipt: {
      generation: 1, openedAt: stamp, adapterConnected: true, tuples: 2, members: [
        { symbol: PENDING, reasons: [], subscribed: false, pending: true, ack: null, ackAt: null, requestAt: stamp },
        { symbol: RTB, reasons: ['rtb:live', 'rtb:paper'], subscribed: true, pending: false, ack: true, ackAt: stamp, requestAt: null },
      ],
    } });
    expect(adapter.isConnected).toBe(false);

    const replacement = await openReplacement(adapter);
    expect(replacement).not.toBe(old);
    expect(adapter.socketGeneration).toBe(2);
    expect(replacement.sent.filter(frame => frame.params.channel === 'ticker')
      .flatMap(frame => frame.params.symbol ?? [])).toEqual([PENDING, RTB]);
    expect(armed.read()).toMatchObject({ status: 'captured', receipt: { generation: 1 } });
  });

  it('retains members unique to each source map and an explicit false ACK', async () => {
    const { adapter, old } = await connectedAdapter();
    adapter.addIntentReason('DOT/USD', 'open');
    adapter.subscribedSymbols.add('LINK/USD');
    adapter.subscriptionAcks.set('LTC/USD', { acked: false, timestamp: 15 });
    adapter.pendingSubscriptions.add('NEAR/USD');
    adapter.subscriptionRequests.set('ATOM/USD', { krakenWsPair: 'ATOM/USD', internalSymbol: 'ATOM/USD', timestamp: 12 });
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    old.receiveClose(1012);
    const result = armed.read();
    expect(result.status).toBe('captured');
    if (result.status !== 'captured') throw new Error('Missing old boundary');
    expect(result.receipt.members.map(member => member.symbol))
      .toEqual([PENDING, 'ATOM/USD', 'DOT/USD', 'LINK/USD', 'LTC/USD', 'NEAR/USD', RTB]);
    expect(result.receipt.members).toEqual(expect.arrayContaining([
      expect.objectContaining({ symbol: 'ATOM/USD', requestAt: 12, pending: false }),
      expect.objectContaining({ symbol: 'DOT/USD', reasons: ['open'], subscribed: false }),
      expect.objectContaining({ symbol: 'LINK/USD', subscribed: true, ack: null }),
      expect.objectContaining({ symbol: 'LTC/USD', ack: false, ackAt: 15 }),
      expect.objectContaining({ symbol: 'NEAR/USD', pending: true, requestAt: null }),
    ]));
  });

  it('vetoes local close intent even when the real guarded callback delivers 1012', async () => {
    const { adapter, old } = await connectedAdapter({ heartbeat: true });
    const start = Date.now();
    const armed = armPassiveClose(adapter, () => Date.now() - start, 100_000);
    const localClose = vi.spyOn(old, 'close');
    vi.advanceTimersByTime(90_000);
    expect(localClose).toHaveBeenCalledExactlyOnceWith(4000, 'Heartbeat timeout');
    old.receiveClose(1012);
    expect(armed.read()).toEqual({ status: 'incomplete', reason: 'local close' });
    expect(adapter.isConnected).toBe(false);
    await openReplacement(adapter);
    expect(adapter.isConnected).toBe(true);
  });

  it('detects the real diagnostics reset despite unchanged socket, generation and owners', async () => {
    const { adapter, old } = await connectedAdapter();
    const before = copySubscriptions(adapter);
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    adapter.clearFirstTickTracking();

    expect(adapter.ws).toBe(old);
    expect(copySubscriptions(adapter)).toMatchObject({ generation: before.generation, tuples: before.tuples });
    expect(adapter.subscriptionAcks.has(RTB)).toBe(false);
    expect(adapter.subscriptionRequests.has(PENDING)).toBe(false);
    old.receiveClose(1012);
    expect(armed.read()).toEqual({ status: 'incomplete', reason: 'clearFirstTickTracking' });
  });

  it('never admits an orphan callback, even when it carries 1012', async () => {
    const { adapter, old } = await connectedAdapter();
    let now = 0;
    const armed = armPassiveClose(adapter, () => now, 1_000);
    const close = vi.spyOn(adapter, 'handleClose');
    const orphanCallback = old.listeners('close')[0];
    // Retain the closure to simulate an already queued callback after detachment.
    old.readyState = 3;
    await adapter.connect();
    orphanCallback(1012, Buffer.alloc(0));
    expect(close).not.toHaveBeenCalled();
    expect(armed.read()).toEqual({ status: 'incomplete', reason: 'local termination' });
    now = 1_000;
    expect(armed.expire().status).toBe('incomplete');
  });

  it('rejects a 1012 whose generation differs despite an equal socket reference', async () => {
    const { adapter, old } = await connectedAdapter();
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    adapter.socketGeneration++;
    old.receiveClose(1012);
    expect(armed.read()).toEqual({ status: 'incomplete', reason: 'outside armed socket or time' });
  });

  it.each([
    { delay: 1_000, outcome: 'captured' },
    { delay: 1_001, outcome: 'incomplete' },
  ])('checks the earlier slot deadline at the actual callback ($delay ms)', async ({ delay, outcome }) => {
    const { adapter, old } = await connectedAdapter();
    let now = 0;
    const armed = armPassiveClose(adapter, () => now, 1_000);
    now = delay;
    old.receiveClose(1012);
    expect(armed.read().status).toBe(outcome);
  });

  it('keeps a close at the inclusive deadline eligible when expiry runs first', async () => {
    const { adapter, old } = await connectedAdapter();
    let now = 0;
    const armed = armPassiveClose(adapter, () => now, 1_000);
    now = 1_000;
    expect(armed.expire().status).toBe('armed');
    old.receiveClose(1012);
    expect(armed.read().status).toBe('captured');
  });

  it.each([
    { slotEnd: 1_000, expiresAt: 1_000 },
    { slotEnd: 1_000_000, expiresAt: LIMIT.armMs },
  ])('grades healthy expiry as unexercised after the $expiresAt ms deadline', async ({ slotEnd, expiresAt }) => {
    const { adapter } = await connectedAdapter();
    let now = 0;
    const armed = armPassiveClose(adapter, () => now, slotEnd);
    now = expiresAt;
    expect(armed.expire().status).toBe('armed');
    now = expiresAt + 1;
    expect(armed.expire().status).toBe('unexercised');
  });

  it.each([1000, 1006])('does not select a different callback code (%s)', async code => {
    const { adapter, old } = await connectedAdapter();
    let now = 0;
    const armed = armPassiveClose(adapter, () => now, 1_000);
    old.receiveClose(code);
    expect(armed.read().status).toBe('armed');
    now = 1_001;
    expect(armed.expire()).toEqual({ status: 'incomplete', reason: 'armed connection ended' });
  });

  it.each([{ owner: false, coverage: true }, { owner: true, coverage: false }])(
    'fails an arm missing actual paper ownership or coverage ($owner/$coverage)', async ({ owner, coverage }) => {
      const { adapter, old } = await connectedAdapter({ paperOwner: owner });
      const armed = armPassiveClose(adapter, () => 0, 1_000, coverage);
      old.receiveClose(1012);
      expect(armed.read()).toEqual({ status: 'incomplete', reason: 'arm prerequisites' });
    },
  );

  it.each([
    { count: LIMIT.symbols, outcome: 'captured' },
    { count: LIMIT.symbols + 1, outcome: 'incomplete' },
  ])('checks the exact symbol cap across all five membership maps ($count symbols)', async ({ count, outcome }) => {
    const { adapter, old } = await connectedAdapter();
    for (let i = 2; i < count; i++) adapter.subscribedSymbols.add(`FIXTURE${i}/USD`);
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    old.receiveClose(1012);
    expect(armed.read().status).toBe(outcome);
    if (outcome === 'incomplete') expect(armed.read()).toMatchObject({ reason: 'symbol limit' });
  });

  it.each([
    { count: LIMIT.tuples, outcome: 'captured' },
    { count: LIMIT.tuples + 1, outcome: 'incomplete' },
  ])('checks the snapshot owner tuple cap ($count tuples)', async ({ count, outcome }) => {
    const { adapter, old } = await connectedAdapter();
    const owners = adapter.subscriptionIntent.get(RTB)!;
    for (let i = owners.size; i < count; i++) owners.add(`test:${i}`);
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    old.receiveClose(1012);
    expect(armed.read().status).toBe(outcome);
    if (outcome === 'incomplete') expect(armed.read()).toMatchObject({ reason: 'owner tuple limit' });
  });

  it.each([
    { bytes: LIMIT.bytes, outcome: 'captured' },
    { bytes: LIMIT.bytes + 1, outcome: 'incomplete' },
  ])('checks encoded UTF-8 snapshot size ($bytes bytes)', async ({ bytes, outcome }) => {
    const { adapter, old } = await connectedAdapter();
    const owners = adapter.subscriptionIntent.get(RTB)!;
    owners.add('padding:');
    const baseBytes = Buffer.byteLength(JSON.stringify(copySubscriptions(adapter)));
    const remaining = bytes - baseBytes;
    owners.delete('padding:');
    owners.add(`padding:${'é'.repeat(Math.floor(remaining / 2))}${'a'.repeat(remaining % 2)}`);
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    old.receiveClose(1012);
    expect(armed.read().status).toBe(outcome);
    if (outcome === 'incomplete') expect(armed.read()).toMatchObject({ reason: 'snapshot byte limit' });
  });

  it('the lockfile ws transport reports 1012 with both peer-only and crossed local closes', async () => {
    vi.useRealTimers();
    expect(await loopbackClose(false)).toEqual({ clientCode: 1012, peerCode: 1012, clientCloseCalls: [1012] });
    expect(await loopbackClose(true)).toEqual({ clientCode: 1012, peerCode: 4000, clientCloseCalls: [4000, 1012] });
  });

  it('gives the same adapter outcome with capture disabled, successful and failed', async () => {
    async function run(capture: 'disabled' | 'successful' | 'failed') {
      const { adapter, old } = await connectedAdapter();
      const armed = capture === 'disabled' ? undefined : armPassiveClose(adapter, () => 0, 1_000);
      if (capture === 'failed') {
        vi.spyOn(adapter.subscriptionAcks, 'keys').mockImplementationOnce(() => { throw new Error('capture failed'); });
      }
      old.receiveClose(1012);
      if (capture === 'successful') expect(armed?.read().status).toBe('captured');
      if (capture === 'failed') expect(armed?.read()).toEqual({ status: 'incomplete', reason: 'capture failed' });
      const replacement = await openReplacement(adapter);
      return {
        connected: adapter.isConnected, generation: adapter.socketGeneration,
        owners: [...adapter.subscriptionIntent], pending: [...adapter.pendingSubscriptions], sent: replacement.sent,
      };
    }

    const ordinary = await run('disabled');
    expect(ordinary).toMatchObject({ connected: true, generation: 2 });
    expect(ordinary.sent.some(frame => frame.params.channel === 'ticker')).toBe(true);
    expect(await run('successful')).toEqual(ordinary);
    expect(await run('failed')).toEqual(ordinary);
  });

  it.each(['ticker', 'book'])('distinguishes replacement ticker evidence from shared %s ACK state', async channel => {
    const { adapter, old } = await connectedAdapter();
    const armed = armPassiveClose(adapter, () => 0, 1_000);
    const orphanMessage = old.listeners('message')[0];
    old.receiveClose(1012);
    const replacement = await openReplacement(adapter);
    expect(armed.read().status).toBe('captured');
    const activeSocket = { ws: replacement, generation: 2 };
    const tickerWitnesses = new Set<string>();
    const handleAck = adapter.handleV2SystemMessage.bind(adapter);
    vi.spyOn(adapter, 'handleV2SystemMessage').mockImplementation(message => {
      handleAck(message);
      const { method, success, result } = message;
      if (method === 'subscribe' && success && result?.channel === 'ticker' && adapter.ws === activeSocket.ws
        && adapter.socketGeneration === activeSocket.generation && adapter.subscriptionAcks.get(result.symbol)?.acked) {
        tickerWitnesses.add(result.symbol);
      }
    });

    orphanMessage(Buffer.from(JSON.stringify({ method: 'subscribe', success: true, result: { channel: 'ticker', symbol: RTB } })));
    expect(tickerWitnesses.size).toBe(0);
    replacement.acknowledge(channel, RTB);
    expect(adapter.subscriptionAcks.get(RTB)?.acked).toBe(true);
    expect([...tickerWitnesses]).toEqual(channel === 'ticker' ? [RTB] : []);
  });
});

describe('#1222 OBJ-5 outer audit origin controls', () => {
  it.each([
    { provider: 'empty result', replaceSocket: false },
    { provider: 'empty result', replaceSocket: true },
    { provider: 'absent', replaceSocket: false },
    { provider: 'absent', replaceSocket: true },
  ])('uses the outer audit origin with $provider (replacement $replaceSocket)', async ({ provider, replaceSocket }) => {
    const { adapter, old } = await connectedAdapter();
    let completeProvider: (symbols: string[]) => void = () => {};
    if (provider === 'empty result') {
      adapter.setI8COpenPositionsProvider(() => new Promise(resolve => { completeProvider = resolve; }));
    }

    const origin = { socket: old, generation: adapter.socketGeneration };
    const atRestore: Array<{ trigger: string; source: number; current: number; sameSocket: boolean }> = [];
    const restore = adapter.restoreIntent.bind(adapter);
    vi.spyOn(adapter, 'restoreIntent').mockImplementation(trigger => {
      if (trigger === 'audit') atRestore.push({
        trigger, source: origin.generation, current: adapter.socketGeneration, sameSocket: origin.socket === adapter.ws,
      });
      return restore(trigger);
    });

    const audit = adapter.i8cRunSubscriptionAudit();
    if (replaceSocket) {
      old.readyState = 3;
      const connect = adapter.connect();
      adapter.ws.open();
      await connect;
    }
    completeProvider([]);
    await audit;

    expect(atRestore).toEqual([{
      trigger: 'audit', source: 1, current: replaceSocket ? 2 : 1, sameSocket: !replaceSocket,
    }]);
  });
});
