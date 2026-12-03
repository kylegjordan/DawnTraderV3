import { once, type EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KrakenWebSocketAdapter } from '../../exchanges/kraken/kraken-websocket-adapter.js';
import { OBJ5_LIMITS, Obj5ReconnectRecorder, snapshotObj5, type Obj5Grant } from '../../exchanges/kraken/obj5-reconnect-recorder.js';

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
  on: KrakenWebSocketAdapter['on'];
  handleV2SystemMessage(message: SubscribeAck): void;
  auditWebSocketCoverage: KrakenWebSocketAdapter['auditWebSocketCoverage'];
  autoSubscribeMissingSymbols: KrakenWebSocketAdapter['autoSubscribeMissingSymbols'];
  i8cSubscribeAllOpenPositions: KrakenWebSocketAdapter['i8cSubscribeAllOpenPositions'];
  i8cRunSubscriptionAudit(): Promise<void>;
  setI8COpenPositionsProvider(provider: () => Promise<string[]>): void;
  clearFirstTickTracking(): void;
  clearAllSubscriptions(): void;
  stop(): void;
  addIntentReason(assetClass: unknown, symbol: string, reason: string): void;
  replaceIntentReasonSet(assetClass: unknown, reason: string, symbols: string[]): void;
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

async function connectedAdapter({ paperOwner = true, heartbeat = false, recorder }: {
  paperOwner?: boolean; heartbeat?: boolean; recorder?: Obj5ReconnectRecorder;
} = {}) {
  const adapter = new KrakenWebSocketAdapter(recorder) as unknown as AdapterUnderTest;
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
  if (paperOwner) adapter.addIntentReason('crypto_spot', RTB, 'rtb:paper');
  adapter.addIntentReason('crypto_spot', RTB, 'rtb:live');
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
      const phases: number[] = [];
      const rawClose = client.close.bind(client);
      const clientClose = vi.spyOn(client, 'close').mockImplementation((code, reason) => {
        rawClose(code, reason);
        phases.push(client.readyState);
      });
      peer.close(1012, 'test peer restart');
      if (raceLocalClose) client.close(4000, 'test local heartbeat');
      const [[clientCode], [peerCode]] = await Promise.all([clientClosed, peerClosed]);
      return { clientCode, peerCode, clientCloseCalls: clientClose.mock.calls.map(([code]) => code), phases };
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
    adapter.addIntentReason('crypto_spot', 'DOT/USD', 'open');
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
    expect(await loopbackClose(false)).toEqual({ clientCode: 1012, peerCode: 1012, clientCloseCalls: [1012], phases: [2] });
    expect(await loopbackClose(true)).toEqual({ clientCode: 1012, peerCode: 4000, clientCloseCalls: [4000, 1012], phases: [2, 2] });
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

function servingFixture(failPublish = false) {
  const startMs = Date.now();
  const grant: Obj5Grant = {
    id: '12345678-abcd-1234-abcd-123456789012', build: 'a'.repeat(40), hostBoot: 'abcdef01-1234-1234-1234-abcdef012345',
    pid: 42, startTicks: '600', startMs, endMs: startMs + 1_200_000, acceptUntilMs: startMs + 5_000,
  };
  const exports: Array<Array<Record<string, unknown>>> = [];
  const publish = vi.fn((_grant: Obj5Grant, bytes: string) => {
    if (failPublish) throw Error('export failure control');
    exports.push(bytes.trimEnd().split('\n').map(line => JSON.parse(line)));
  });
  const recorder = new Obj5ReconnectRecorder(grant, publish, { mono: () => Date.now() - startMs, utc: Date.now });
  return { recorder, grant, publish, exports };
}

describe('#1222 OBJ-5 serving reconnect recorder', () => {
  it('requires a mapped replacement ticker receipt, preserves owner modes and records the full state', async () => {
    const { recorder, grant, exports } = servingFixture();
    const { adapter, old } = await connectedAdapter({ recorder });
    const staleFrame = old.listeners('message')[0];
    const openedAt = adapter.socketOpenedAt;
    adapter.subscriptionAcks.set(RTB, { acked: true, timestamp: openedAt - 1 });
    expect(recorder.arm(grant, old, 1, true)).toBe(grant.startMs);
    expect(recorder.arm(grant, old, 1, true)).toBeUndefined();
    old.receiveClose(1012);
    const replacement = await openReplacement(adapter);
    replacement.acknowledge('book', RTB);
    staleFrame(Buffer.from(JSON.stringify({ method: 'subscribe', success: true, result: { channel: 'ticker', symbol: RTB } })));
    replacement.emit('message', Buffer.from(JSON.stringify({ channel: 'ticker', type: 'update', data: [{ symbol: RTB }] })));
    await vi.advanceTimersByTimeAsync(1);
    expect(exports).toHaveLength(0);
    expect(adapter.subscriptionAcks.get(RTB)?.acked).toBe(true);
    replacement.acknowledge('ticker', RTB);
    await vi.advanceTimersByTimeAsync(1);
    expect(exports).toHaveLength(1);
    const [rows] = exports;
    expect(rows.map(row => row.kind)).toEqual(['arm', 'old_state', 'replacement_open', 'restore_selected', 'restore_terminal', 'ticker', 'terminal']);
    expect(rows[1].openedAt).toBe(openedAt);
    expect(rows[1].members).toEqual(expect.arrayContaining([
      expect.objectContaining({
        symbol: RTB, reasons: ['rtb:live', 'rtb:paper'], subscribed: true,
        ack: { acked: true, timestamp: openedAt - 1 },
      }),
      expect.objectContaining({ symbol: PENDING, pending: true, requestAt: expect.any(Number) }),
    ]));
    expect(rows.at(-2)).toMatchObject({ symbol: RTB, frame: 'ack', generation: 2 });
    expect(rows.at(-1)).toMatchObject({ outcome: 'complete', end: 7, payloadSha256: expect.stringMatching(/^[0-9a-f]{64}$/) });
  });

  it('keeps the adapter effects equal with the recorder disabled, successful, or unable to export', async () => {
    async function run(mode: 'disabled' | 'successful' | 'failed') {
      const { recorder, grant, publish, exports } = servingFixture(mode === 'failed');
      const { adapter, old } = await connectedAdapter({ recorder: mode === 'disabled' ? undefined : recorder });
      const prices: unknown[] = [];
      adapter.on('priceTick', ({ symbol, price, bid, ask }) => prices.push({ symbol, price, bid, ask }));
      if (mode !== 'disabled') expect(recorder.arm(grant, old, 1, true)).toBeDefined();
      old.receiveClose(1012);
      const replacement = await openReplacement(adapter);
      replacement.acknowledge('ticker', RTB);
      replacement.emit('message', Buffer.from(JSON.stringify({
        channel: 'ticker', type: 'update', data: [{ symbol: RTB, bid: 149, ask: 151, last: 149.5 }],
      })));
      await vi.advanceTimersByTimeAsync(1);
      expect(publish).toHaveBeenCalledTimes(mode === 'disabled' ? 0 : 1);
      expect(exports).toHaveLength(mode === 'successful' ? 1 : 0);
      expect(prices).toEqual([{ symbol: RTB, price: 150, bid: 149, ask: 151 }]);
      expect(await adapter.restoreIntent('audit')).toBe(0);
      // Simulate a missing subscription outside the in-flight request grace.
      adapter.subscribedSymbols.delete(RTB);
      adapter.subscriptionAcks.delete(RTB);
      adapter.subscriptionRequests.delete(RTB);
      const retry = await adapter.restoreIntent('audit');
      expect(retry).toBe(1);
      return {
        sends: replacement.sent, generation: adapter.socketGeneration, connected: adapter.isConnected, retry, prices,
        intent: [...adapter.subscriptionIntent].map(([key, values]) => [key, [...values]]),
        subscribed: [...adapter.subscribedSymbols], pending: [...adapter.pendingSubscriptions],
      };
    }
    const baseline = await run('disabled');
    expect(await run('successful')).toEqual(baseline);
    expect(await run('failed')).toEqual(baseline);
  });

  it.each(['transport closing', 'closed gap', 'successor open'])('makes stale startup lineage incomplete with %s while delivering the ordinary send', async phase => {
    const { recorder, grant, exports } = servingFixture();
    const { adapter, old } = await connectedAdapter({ recorder });
    let resolveOrigin: (symbols: string[]) => void = () => {};
    const held = new Promise<string[]>(resolve => { resolveOrigin = resolve; });
    adapter.setI8COpenPositionsProvider(vi.fn().mockReturnValueOnce(held).mockResolvedValue([]));
    const startup = adapter.i8cSubscribeAllOpenPositions();
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    if (phase === 'transport closing') old.readyState = 2;
    else old.receiveClose(1012);
    let replacement: TestSocket;
    if (phase === 'successor open') replacement = await openReplacement(adapter);
    resolveOrigin(['DOT/USD']);
    await startup;
    if (phase === 'transport closing') {
      expect(adapter.isConnected).toBe(true);
      expect(adapter.subscriptionIntent.get('DOT/USD')?.has('open')).toBe(true);
      old.receiveClose(1012);
      replacement = await openReplacement(adapter);
    }
    if (phase === 'closed gap') {
      expect(adapter.pendingSubscriptions.has('DOT/USD')).toBe(true);
      replacement = await openReplacement(adapter);
    }
    replacement!.acknowledge('ticker', 'DOT/USD');
    replacement!.acknowledge('ticker', RTB);
    await vi.advanceTimersByTimeAsync(1);
    expect(replacement!.sent.some(frame => frame.params.channel === 'ticker' && frame.params.symbol?.includes('DOT/USD'))).toBe(true);
    expect(adapter.subscriptionAcks.get('DOT/USD')?.acked).toBe(true);
    expect(exports[0].at(-1)).toMatchObject({ outcome: 'incomplete', reason: 'stale_or_missing_work_origin' });
  });

  it('tracks the separate route-backed coverage audit across its await', async () => {
    const { recorder, grant, exports } = servingFixture();
    const { adapter, old } = await connectedAdapter({ recorder });
    let releaseAudit: (rows: Awaited<ReturnType<AdapterUnderTest['auditWebSocketCoverage']>>) => void = () => {};
    vi.spyOn(adapter, 'auditWebSocketCoverage').mockImplementationOnce(() => new Promise(resolve => { releaseAudit = resolve; }));
    const coverage = adapter.autoSubscribeMissingSymbols([{ symbol: 'DOT/USD', assetClass: 'crypto_spot' }]);
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    old.receiveClose(1012);
    const replacement = await openReplacement(adapter);
    releaseAudit([{ symbol: 'DOT/USD', kraken_ws_pair: 'DOT/USD', coverage_status: 'missing' }] as Awaited<ReturnType<AdapterUnderTest['auditWebSocketCoverage']>>);
    expect((await coverage).subscribed).toEqual(['DOT/USD']);
    replacement.acknowledge('ticker', 'DOT/USD');
    await vi.advanceTimersByTimeAsync(1);
    expect(adapter.subscriptionAcks.get('DOT/USD')?.acked).toBe(true);
    expect(exports[0].at(-1)).toMatchObject({ outcome: 'incomplete', reason: 'stale_or_missing_work_origin' });
  });

  it('records one exact reason withdrawal while the symbol stays subscribed for its other owner', async () => {
    const { recorder, grant, exports } = servingFixture();
    const { adapter, old } = await connectedAdapter({ recorder });
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    old.receiveClose(1012);
    adapter.replaceIntentReasonSet('crypto_spot', 'rtb:paper', []);
    const replacement = await openReplacement(adapter);
    replacement.acknowledge('ticker', RTB);
    await vi.advanceTimersByTimeAsync(1);
    expect(exports[0]).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'owner_release', symbol: RTB, reason: 'rtb:paper' }),
      expect.objectContaining({ kind: 'terminal', outcome: 'complete' }),
    ]));
    expect([...adapter.subscriptionIntent.get(RTB)!]).toEqual(['rtb:live']);
  });

  it.each([true, false])('links a reconnect busy skip only to the active audit attempt reaching a successful terminal (%s)', async success => {
    const { recorder, grant, exports } = servingFixture();
    const old = {};
    const next = {};
    const snapshot = () => snapshotObj5({
      owners: new Map([[RTB, new Set(['rtb:paper'])]]), subscribed: new Set(), pending: new Set(),
      acks: new Map(), requests: new Map(),
    });
    recorder.opened(old, 1, Date.now(), () => true);
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    recorder.closed(old, 1012, snapshot);
    recorder.opened(next, 2, Date.now(), () => true);
    const audit = recorder.startRestore('audit', 'running');
    recorder.startRestore('reconnect', 'busy');
    recorder.ticker(RTB, 'update', Date.now());
    recorder.finishRestore(audit, success, 0, 0, snapshot);
    await vi.advanceTimersByTimeAsync(1);
    expect(exports[0]).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'restore_selected', attempt: audit, enteredAs: 'busy' }),
      expect.objectContaining({ kind: 'terminal', outcome: success ? 'complete' : 'incomplete' }),
    ]));
  });

  it.each(['pacing', 'terminal'])('refuses a selected restore during its %s if the successor transport is closing', async phase => {
    const { recorder, grant, exports } = servingFixture();
    const old = {};
    const next = {};
    let transportOpen = true;
    const snapshot = () => snapshotObj5({
      owners: new Map([[RTB, new Set(['rtb:paper'])]]), subscribed: new Set(), pending: new Set(),
      acks: new Map(), requests: new Map(),
    });
    recorder.opened(old, 1, Date.now(), () => true);
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    recorder.closed(old, 1012, snapshot);
    recorder.opened(next, 2, Date.now(), () => transportOpen);
    const attempt = recorder.startRestore('reconnect', 'running');
    recorder.ticker(RTB, 'ack');
    transportOpen = false;
    if (phase === 'pacing') recorder.checkRestore(attempt);
    recorder.finishRestore(attempt, true, 0, 0, snapshot);
    await vi.advanceTimersByTimeAsync(1);
    expect(exports[0].at(-1)).toMatchObject({
      outcome: 'incomplete',
      reason: phase === 'pacing' ? 'restore_pacing_origin_changed' : 'restore_terminal_unproved',
    });
  });

  it('bounds snapshots and rejects a new build supplied for an old running recorder', () => {
    const { recorder, grant } = servingFixture();
    const socket = {};
    recorder.opened(socket, 1, Date.now(), () => true);
    expect(recorder.arm({ ...grant, build: 'b'.repeat(40) }, socket, 1, true)).toBeUndefined();
    expect(recorder.arm(grant, {}, 1, true)).toBeUndefined();
    expect(recorder.arm(grant, socket, 2, true)).toBeUndefined();
    expect(recorder.arm(grant, socket, 1, false)).toBeUndefined();
    expect(recorder.arm(grant, socket, 1, true)).toBeDefined();
    const symbols = new Set(Array.from({ length: OBJ5_LIMITS.symbols }, (_, index) => 'S' + index));
    const maps = { owners: new Map(), subscribed: symbols, pending: new Set<string>(), acks: new Map(), requests: new Map() };
    expect(snapshotObj5(maps)).toHaveLength(OBJ5_LIMITS.symbols);
    symbols.add('extra');
    expect(() => snapshotObj5(maps)).toThrow('snapshot_symbol_limit');
  });

  it('retains one terminal when its full receipt row budget is exhausted', async () => {
    const { recorder, grant, exports } = servingFixture();
    const socket = {};
    const snapshot = () => snapshotObj5({
      owners: new Map([[RTB, new Set(['rtb:paper'])]]), subscribed: new Set(), pending: new Set(),
      acks: new Map(), requests: new Map(),
    });
    recorder.opened(socket, 1, Date.now(), () => true);
    expect(recorder.arm(grant, socket, 1, true)).toBeDefined();
    recorder.closed(socket, 1012, snapshot);
    for (let index = 0; index < OBJ5_LIMITS.rows; index++) recorder.release(RTB, 'rtb:paper');
    await vi.advanceTimersByTimeAsync(1);
    expect(exports[0]).toHaveLength(OBJ5_LIMITS.rows);
    expect(exports[0].at(-1)).toMatchObject({ outcome: 'incomplete', reason: 'export_limit', end: OBJ5_LIMITS.rows });
  });

  it.each([0, 1])('distinguishes the post-close deadline from %s ms after it', async delta => {
    const { recorder, grant, exports } = servingFixture();
    const { adapter, old } = await connectedAdapter({ recorder });
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    old.receiveClose(1012);
    const replacement = await openReplacement(adapter);
    await vi.advanceTimersByTimeAsync(OBJ5_LIMITS.closeMs - 1_000 + delta);
    recorder.tick();
    replacement.acknowledge('ticker', RTB);
    await vi.advanceTimersByTimeAsync(1);
    expect(exports[0].at(-1)).toMatchObject({
      outcome: delta ? 'incomplete' : 'complete',
      reason: delta ? 'receipt_deadline' : 'owners_reconciled',
    });
  });

  it('does not leave a late arm pending after the operator acknowledgment window', async () => {
    const { recorder, grant, publish } = servingFixture();
    const socket = {};
    recorder.opened(socket, 1, Date.now(), () => true);
    await vi.advanceTimersByTimeAsync(grant.acceptUntilMs - grant.startMs + 1);
    expect(recorder.arm(grant, socket, 1, true)).toBeUndefined();
    expect(publish).not.toHaveBeenCalled();
  });

  it('retains both owner snapshots when a tuple disappears without a release witness', async () => {
    const { recorder, grant, exports } = servingFixture();
    const { adapter, old } = await connectedAdapter({ recorder });
    expect(recorder.arm(grant, old, 1, true)).toBeDefined();
    old.receiveClose(1012);
    adapter.subscriptionIntent.get(RTB)!.delete('rtb:paper');
    const replacement = await openReplacement(adapter);
    replacement.acknowledge('ticker', RTB);
    await vi.advanceTimersByTimeAsync(1);
    expect(exports[0]).toEqual(expect.arrayContaining([
      expect.objectContaining({ kind: 'old_state' }),
      expect.objectContaining({ kind: 'restore_terminal', unexplained: [{ symbol: RTB, reason: 'rtb:paper' }] }),
      expect.objectContaining({ kind: 'terminal', outcome: 'incomplete', reason: 'owner_loss_unexplained' }),
    ]));
  });
});
