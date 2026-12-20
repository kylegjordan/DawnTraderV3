import { isUtf8 } from 'node:buffer';
import { randomUUID } from 'node:crypto';
import { unlinkSync } from 'node:fs';
import { mkdir, open, readFile, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import { normalizeToInternalSymbol } from '../markets/kraken-symbol-resolver.js';
import { withAlertFileLock } from './system-alert-file-lock.mjs';
import { writeDurably } from './watchdog-alert-store.mjs';
import type { CanonicalAlertActor, ResolveTransport, SystemAlert } from './system-alerts.js';

const instant = z.string().datetime();
const holdSchema = z.object({
  symbol: z.string().min(1).refine((value) => value === normalizeToInternalSymbol(value)),
  episodeStartIso: instant,
  state: z.enum(['suspect', 'untrusted']),
  reason: z.string().nullable(),
  legacyKeys: z.array(z.string()),
}).strict();
const confirmationSchema = z.object({
  id: z.string().uuid(),
  symbol: holdSchema.shape.symbol,
  episodeStartIso: instant,
  confirmedAt: instant,
  reason: z.string().min(1),
  ours: z.number().int().nullable(),
  theirs: z.number().int().nullable(),
  precision: z.object({ price: z.number().int().nonnegative(), qty: z.number().int().nonnegative() }).strict().nullable(),
  mismatches: z.number().int().nonnegative(),
  resyncs: z.number().int().nonnegative(),
  subscribeRejected: z.number().int().nonnegative(),
  unsubscribeRejected: z.number().int().nonnegative(),
}).strict();
const recoverySchema = z.object({
  at: instant,
  checksum: z.number().int(),
  by: z.string().min(1),
}).strict();
const recheckSchema = z.object({
  requestId: z.string().uuid(),
  accountId: z.string().min(1).nullable(),
  by: z.string().min(1),
  requestedAt: instant,
  finishedAt: instant,
  outcome: z.string().min(1),
}).strict();
const memberSchema = z.object({
  confirmation: confirmationSchema,
  recovery: recoverySchema.nullable(),
  rechecks: z.array(recheckSchema).optional(),
}).strict();
const occurrenceNumber = z.number().int().nonnegative().safe();
const deliveryClaimSchema = z.object({
  alertId: z.string().uuid(),
  token: z.string().uuid(),
  occurrence: occurrenceNumber,
  expiresAtMs: z.number().int().positive().safe(),
}).strict();
const deliveryReceiptSchema = z.object({
  token: z.string().uuid(),
  occurrence: occurrenceNumber,
  deliveredAt: instant,
}).strict();
const deliverySchema = z.object({
  firedAt: instant.nullable(),
  claim: deliveryClaimSchema.nullable(),
  receipts: z.array(deliveryReceiptSchema),
  retryUncertain: z.boolean().default(false),
}).strict().default({ firedAt: null, claim: null, receipts: [], retryUncertain: false });
const resolutionSchema = z.object({
  at: instant,
  actor: z.string().min(1),
  evidence: z.string().min(1),
  transport: z.enum(['cli', 'engine', 'timer-script']),
}).strict();
const fleetSchema = z.object({
  alertId: z.string().uuid(),
  openedAt: instant,
  revision: z.number().int().positive().safe(),
  members: z.array(memberSchema).min(1),
  delivery: deliverySchema,
  resolution: resolutionSchema.nullable().default(null),
}).strict().superRefine(({ alertId, members, delivery, resolution }, context) => {
  const ids = new Set(members.map(({ confirmation }) => confirmation.id));
  const unresolved = members.filter(({ recovery }) => !recovery);
  const heldSymbols = new Set(unresolved.map(({ confirmation }) => confirmation.symbol));
  const invalidTime = members.some(({ confirmation, recovery }) =>
    Date.parse(confirmation.confirmedAt) < Date.parse(confirmation.episodeStartIso)
    || (recovery && Date.parse(recovery.at) < Date.parse(confirmation.confirmedAt)));
  if (ids.size !== members.length || heldSymbols.size !== unresolved.length || invalidTime) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Inconsistent fleet member history' });
  }
  const { claim, firedAt, receipts, retryUncertain } = delivery;
  if ((!firedAt && (claim || receipts.length > 0 || retryUncertain))
    || (claim && (claim.alertId !== alertId || claim.occurrence !== receipts.length))
    || receipts.some((receipt, index) => receipt.occurrence !== index
      || Date.parse(receipt.deliveredAt) < Date.parse(receipts[index - 1]?.deliveredAt ?? firedAt!))) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Inconsistent fleet delivery history' });
  }
  if (resolution && (unresolved.length > 0 || !receipts.length || claim || retryUncertain
    || Date.parse(resolution.at) < Date.parse(receipts.at(-1)?.deliveredAt ?? resolution.at)
    || members.some(({ recovery }) => recovery && Date.parse(resolution.at) < Date.parse(recovery.at)))) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Inconsistent fleet resolution' });
  }
});
const custodySchema = z.object({
  version: z.literal(1),
  activationId: z.string().uuid(),
  revision: z.number().int().nonnegative().safe(),
  bootId: z.string().uuid(),
  clean: z.boolean(),
  holds: z.array(holdSchema),
  fleet: fleetSchema.nullable().default(null),
  previousFleet: fleetSchema.nullable().default(null),
}).strict().superRefine(({ clean, holds, fleet, previousFleet }, context) => {
  const symbols = new Set(holds.map(({ symbol }) => symbol));
  if (symbols.size !== holds.length || (clean && (holds.length > 0 || (fleet && !fleet.resolution)))
    || (previousFleet && (!previousFleet.resolution || !fleet || previousFleet.alertId === fleet.alertId))) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Inconsistent fleet holds' });
  }
});

export type BookFleetHold = z.infer<typeof holdSchema>;
export type BookFleetRecheck = z.infer<typeof recheckSchema>;
export type BookFleetEvent =
  | { kind: 'confirmed'; confirmation: z.input<typeof confirmationSchema> }
  | { kind: 'rechecked'; id: string; recheck: BookFleetRecheck }
  | { kind: 'recovered'; id: string; recovery: z.input<typeof recoverySchema> };
type FleetEpisode = z.infer<typeof fleetSchema>;
export type BookFleetDeliveryClaim = z.infer<typeof deliveryClaimSchema>;
type FleetResolutionRequest = { actor: CanonicalAlertActor; evidence: string; transport: ResolveTransport };
type BookFleetCustody = z.infer<typeof custodySchema>;
type LegacyAlert = Pick<SystemAlert, 'dedupe_key' | 'metadata' | 'state'>;

export interface BookFleetBoot {
  bootId: string;
  verifyUnknown: boolean;
  holds: BookFleetHold[];
  activeMemberIds: ReadonlyMap<string, string>;
}

export class BookFleetCustodyFault extends Error {}

const FLEET_KEY_PREFIX = 'book-trust-fleet:';
const FLEET_SOURCE = 'book-trust-fleet-guard';
export const BOOK_FLEET_RESOLVER = 'book-trust-fleet-guard';
const FLEET_CLAIM_MS = 90_000;

export function isBookFleetAlert(row: Pick<SystemAlert, 'dedupe_key' | 'metadata'>): boolean {
  return row.metadata?.source === FLEET_SOURCE
    || (typeof row.dedupe_key === 'string' && row.dedupe_key.startsWith(FLEET_KEY_PREFIX));
}

function pathsFor(ledger: string) {
  const prefix = `${resolve(ledger)}.book-trust-fleet`;
  return { activation: `${prefix}.active`, custody: `${prefix}.json`, shutdownPending: `${prefix}.shutdown-pending` };
}

async function readOptional(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

// A retry can see a rename whose directory sync failed. Confirm those bytes
// without replacing a file that has already reached its intended revision.
async function flushVisibleRevision(path: string): Promise<void> {
  const file = await open(path, 'r+');
  try {
    await file.sync();
  } finally {
    await file.close();
  }
  if (process.platform !== 'linux') return;
  const parent = await open(dirname(path), 'r');
  try {
    await parent.sync();
  } finally {
    await parent.close();
  }
}

async function readCustody(paths: ReturnType<typeof pathsFor>): Promise<BookFleetCustody | null> {
  const activation = await readOptional(paths.activation);
  const raw = await readOptional(paths.custody);
  if (activation === null && raw === null && await readOptional(paths.shutdownPending) === null) return null;
  if (activation === null || raw === null) throw new BookFleetCustodyFault('Book Trust Fleet Guard custody or activation record is missing');
  let state: BookFleetCustody;
  try {
    state = custodySchema.parse(JSON.parse(raw));
  } catch (error) {
    throw new BookFleetCustodyFault('Book Trust Fleet Guard custody is invalid', { cause: error });
  }
  if (state.activationId !== activation) throw new BookFleetCustodyFault('Book Trust Fleet Guard activation identity differs');
  if (state.clean && await readOptional(paths.shutdownPending) !== null) return { ...state, clean: false };
  return state;
}

function mergeLegacyHolds(saved: BookFleetHold[], alerts: LegacyAlert[]): BookFleetHold[] {
  const holds = new Map(saved.map((hold) => [hold.symbol, hold]));
  for (const alert of alerts) {
    const key = alert.dedupe_key;
    if (alert.state === 'resolved' || !key?.startsWith('book_untrusted:')) continue;
    const { symbol, episode_start } = alert.metadata;
    if (key !== `book_untrusted:${symbol}:${episode_start}`) {
      throw new Error('Book Trust Fleet Guard legacy hold identity differs');
    }
    const hold = holdSchema.parse({
      symbol, episodeStartIso: episode_start, state: 'untrusted',
      reason: typeof alert.metadata.reason === 'string' ? alert.metadata.reason : 'legacy_book_hold',
      legacyKeys: [key],
    });
    const previous = holds.get(hold.symbol);
    if (previous) {
      const current = previous.episodeStartIso >= hold.episodeStartIso ? previous : hold;
      holds.set(hold.symbol, {
        ...current, state: 'untrusted', legacyKeys: [...new Set([...previous.legacyKeys, key])],
      });
    } else {
      holds.set(hold.symbol, hold);
    }
  }
  return [...holds.values()].sort((a, b) => a.symbol.localeCompare(b.symbol));
}

function restoreFleetMembers(holds: BookFleetHold[], fleet: FleetEpisode | null) {
  const activeMemberIds = new Map<string, string>();
  const known = new Map(holds.map((hold) => [hold.symbol, hold]));
  for (const { confirmation, recovery } of fleet?.members ?? []) {
    if (recovery) continue;
    const { id, symbol, episodeStartIso, reason } = confirmation;
    known.set(symbol, { symbol, episodeStartIso, reason, state: 'untrusted', legacyKeys: known.get(symbol)?.legacyKeys ?? [] });
    activeMemberIds.set(symbol, id);
  }
  return { holds: [...known.values()].sort((a, b) => a.symbol.localeCompare(b.symbol)), activeMemberIds };
}

async function hasBookAlerts(ledger: string, fleetActivationOnly = false): Promise<boolean> {
  const raw = await readOptional(ledger);
  for (const line of raw?.split('\n') ?? []) {
    const fleetMarker = line.includes(FLEET_SOURCE) || line.includes(FLEET_KEY_PREFIX);
    if (!fleetMarker && (fleetActivationOnly || !line.includes('book_untrusted:'))) continue;
    const row = JSON.parse(line) as SystemAlert;
    if (fleetActivationOnly ? isBookFleetAlert(row)
      : row.state !== 'resolved' && (isBookFleetAlert(row) || row.dedupe_key?.startsWith('book_untrusted:'))) return true;
  }
  return false;
}

export async function beginBookFleetBoot(ledger: string, readLegacyAlerts: () => LegacyAlert[]): Promise<BookFleetBoot> {
  const paths = pathsFor(ledger);
  await mkdir(dirname(paths.custody), { recursive: true });
  return withAlertFileLock(ledger, async () => {
    const prior = await readCustody(paths);
    if (!prior && await hasBookAlerts(ledger, true)) {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger proves prior fleet activation; owner recovery is required');
    }
    if (prior?.clean || prior?.fleet) await flushVisibleRevision(paths.custody);
    if (prior?.fleet) await projectFleetAlert(ledger, prior.fleet);
    const merged = mergeLegacyHolds(prior?.holds ?? [], readLegacyAlerts());
    const { holds, activeMemberIds } = restoreFleetMembers(merged, prior?.fleet ?? null);
    const verifyUnknown = prior?.clean !== true || holds.length > 0 || await hasBookAlerts(ledger);
    const next = custodySchema.parse({
      version: 1,
      activationId: prior?.activationId ?? randomUUID(),
      revision: (prior?.revision ?? 0) + 1,
      bootId: randomUUID(),
      clean: false,
      holds,
      fleet: prior?.fleet ?? null,
      previousFleet: prior?.previousFleet ?? null,
    });
    // A surviving activation record makes missing custody an explicit fault.
    // Losing the process between these writes must not silently bootstrap an empty store.
    if (!prior) await writeDurably(paths.activation, next.activationId);
    await writeDurably(paths.custody, JSON.stringify(next));
    const written = await readCustody(paths);
    if (written?.bootId !== next.bootId || written.revision !== next.revision || written.clean) {
      throw new Error('Book Trust Fleet Guard dirty boot readback differs');
    }
    await rm(paths.shutdownPending, { force: true });
    return { bootId: next.bootId, verifyUnknown, holds: written.holds, activeMemberIds };
  });
}

export async function sealBookFleetShutdown(
  ledger: string, bootId: string, deadlineAt: number, inventoryStillSettled: () => boolean,
): Promise<boolean> {
  let expired = false;
  let committed = false;
  const canSeal = () => !expired && Date.now() < deadlineAt && inventoryStillSettled();
  if (!canSeal()) return false;
  const paths = pathsFor(ledger);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      new Promise<boolean>((done) => {
        timer = setTimeout(() => { expired = true; done(committed); }, deadlineAt - Date.now());
      }),
      withAlertFileLock(ledger, async () => {
        if (!canSeal()) return false;
        const current = await readCustody(paths);
        if (current?.bootId !== bootId || current.clean || current.holds.length > 0
          || (current.fleet && !current.fleet.resolution) || await readOptional(paths.shutdownPending) !== null) return false;

        await flushVisibleRevision(paths.custody);
        if (current.previousFleet) await projectFleetAlert(ledger, current.previousFleet);
        if (current.fleet) await projectFleetAlert(ledger, current.fleet);
        if (await hasBookAlerts(ledger) || !canSeal()) return false;

        // After this durable guard exists, even a visible clean replacement
        // cannot be trusted until readback succeeds and this owner commits it.
        await writeDurably(paths.shutdownPending, bootId);
        if (!canSeal()) return false;
        const clean = JSON.stringify(custodySchema.parse({ ...current, revision: current.revision + 1, clean: true }));
        await writeDurably(paths.custody, clean);
        if (await readOptional(paths.custody) !== clean) throw new BookFleetCustodyFault('Book fleet clean shutdown readback differs');
        if (!canSeal()) return false;
        // The absence of this guard is the commit boundary. A crash that brings
        // the guard back only requires fresh verification on the next boot.
        unlinkSync(paths.shutdownPending);
        committed = true;
        return committed;
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function saveBookFleetHolds(
  ledger: string, bootId: string, holds: BookFleetHold[], events: readonly BookFleetEvent[] = [],
): Promise<void> {
  const paths = pathsFor(ledger);
  await withAlertFileLock(ledger, async () => {
    const current = await readCustody(paths);
    if (current?.bootId !== bootId || current.clean) {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard hold writer no longer owns the boot');
    }
    const ordered = z.array(holdSchema).parse(holds).sort((a, b) => a.symbol.localeCompare(b.symbol));
    const fleet = applyFleetEvents(current.fleet, current.previousFleet, events);
    let next = current;
    const sameHolds = JSON.stringify(current.holds) === JSON.stringify(ordered);
    if (!sameHolds || fleet !== current.fleet) {
      const rollover = current.fleet?.resolution && current.fleet.alertId !== fleet?.alertId ? current.fleet : null;
      if (rollover) {
        await flushVisibleRevision(paths.custody);
        await projectFleetAlert(ledger, rollover);
      }
      next = custodySchema.parse({
        ...current, revision: current.revision + 1, holds: ordered, fleet,
        previousFleet: rollover ?? current.previousFleet,
      });
      await writeDurably(paths.custody, JSON.stringify(next));
    } else {
      await flushVisibleRevision(paths.custody);
    }
    if (fleet) {
      await projectFleetAlert(ledger, fleet);
      await resolveFleetEpisode(ledger, next, fleet, automaticFleetResolution(fleet, 'engine'), Date.now());
    }
  });
}

function applyFleetEvents(
  current: FleetEpisode | null, previousFleet: FleetEpisode | null, events: readonly BookFleetEvent[],
): FleetEpisode | null {
  let fleet = current;
  for (const event of events) {
    const id = event.kind === 'confirmed' ? event.confirmation.id : event.id;
    const inFleet = fleet?.members.find(({ confirmation }) => confirmation.id === id);
    const member = inFleet ?? current?.members.find(({ confirmation }) => confirmation.id === id)
      ?? previousFleet?.members.find(({ confirmation }) => confirmation.id === id);
    if (event.kind === 'confirmed') {
      const confirmation = confirmationSchema.parse(event.confirmation);
      if (member) {
        if (!isDeepStrictEqual(member.confirmation, confirmation)) {
          throw new BookFleetCustodyFault('Book Trust Fleet Guard confirmation evidence differs');
        }
        continue;
      }
      const confirmed = { confirmation, recovery: null };
      fleet = fleet && !fleet.resolution
        ? { ...fleet, revision: fleet.revision + 1, members: [...fleet.members, confirmed] }
        : fleetSchema.parse({ alertId: randomUUID(), openedAt: confirmation.confirmedAt, revision: 1, members: [confirmed] });
    } else if (event.kind === 'rechecked') {
      const recheck = recheckSchema.parse(event.recheck);
      const previous = member?.rechecks?.find(({ requestId }) => requestId === recheck.requestId);
      if (previous) {
        if (!isDeepStrictEqual(previous, recheck)) {
          throw new BookFleetCustodyFault('Book Trust Fleet Guard re-check evidence differs');
        }
        continue;
      }
      if (!fleet || !inFleet || inFleet.recovery || fleet.resolution) {
        throw new BookFleetCustodyFault('Book Trust Fleet Guard re-check has no open member');
      }
      fleet = {
        ...fleet,
        revision: fleet.revision + 1,
        members: fleet.members.map((item) => item === inFleet
          ? { ...item, rechecks: [...(item.rechecks ?? []), recheck] } : item),
      };
    } else {
      const recovery = recoverySchema.parse(event.recovery);
      if (!fleet || !member) throw new BookFleetCustodyFault('Book Trust Fleet Guard recovery has no confirmed member');
      if (member.recovery) {
        if (!isDeepStrictEqual(member.recovery, recovery)) {
          throw new BookFleetCustodyFault('Book Trust Fleet Guard recovery evidence differs');
        }
        continue;
      }
      if (!inFleet) throw new BookFleetCustodyFault('Book Trust Fleet Guard prior fleet is not terminal');
      fleet = {
        ...fleet,
        revision: fleet.revision + 1,
        members: fleet.members.map((item) => item === member ? { ...item, recovery } : item),
      };
    }
  }
  return fleet === current ? current : fleetSchema.parse(fleet);
}

async function projectFleetAlert(ledger: string, fleet: FleetEpisode): Promise<SystemAlert> {
  let raw: Buffer;
  try {
    raw = await readFile(ledger);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    raw = Buffer.alloc(0);
  }
  const key = FLEET_KEY_PREFIX + fleet.alertId;
  let previous: { row: SystemAlert; start: number; end: number } | undefined;
  let start = 0;
  while (start < raw.length) {
    const newline = raw.indexOf(10, start);
    const end = newline < 0 ? raw.length : newline;
    const bytes = raw.subarray(start, end);
    const line = bytes.toString('utf8');
    let row: SystemAlert | null = null;
    try {
      if (!isUtf8(bytes)) throw new Error('Invalid UTF-8 in the alert ledger');
      row = JSON.parse(line);
    } catch {
      if (line.includes(fleet.alertId)) {
        throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger has unreadable bytes for this fleet');
      }
    }
    if (row?.id === fleet.alertId || row?.dedupe_key === key) {
      if (previous || row.id !== fleet.alertId || row.dedupe_key !== key || row.schema_version !== 1
        || row.metadata?.source !== FLEET_SOURCE
        || (row.state !== 'active' && row.state !== 'scheduled' && !(row.state === 'resolved' && fleet.resolution))) {
        throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger identity differs');
      }
      previous = { row, start, end };
    } else if (row && isBookFleetAlert(row) && row.state !== 'resolved') {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger has a different open fleet');
    }
    start = end + 1;
  }

  const revision = previous?.row.metadata.fleet_revision;
  if (previous && (typeof revision !== 'number' || !Number.isSafeInteger(revision)
    || revision < 1 || revision > fleet.revision)) {
    throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger revision differs');
  }
  const { firedAt, receipts } = fleet.delivery;
  const { resolution } = fleet;
  if (previous?.row.state === 'resolved' && revision !== fleet.revision) {
    throw new BookFleetCustodyFault('Book Trust Fleet Guard terminal ledger revision differs');
  }
  if (previous && revision === fleet.revision) {
    if (!isDeepStrictEqual(previous.row.metadata.fleet_members, fleet.members)) {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger member history differs at the same revision');
    }
    const expectedState = resolution ? 'resolved' : firedAt ? 'active' : 'scheduled';
    if (!isDeepStrictEqual(previous.row.metadata.fleet_delivery_receipts ?? [], receipts)
      || previous.row.fired_at !== firedAt || previous.row.state !== expectedState) {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger delivery history differs at the same revision');
    }
    if (resolution && (previous.row.resolved_at !== resolution.at
      || previous.row.resolved_by_claimed !== resolution.actor
      || previous.row.resolved_by_transport !== resolution.transport
      || previous.row.resolution_evidence !== resolution.evidence)) {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger resolution differs at the same revision');
    }
    await flushVisibleRevision(ledger);
    return previous.row;
  }

  const held = fleet.members.filter(({ recovery }) => !recovery).length;
  const row: SystemAlert = {
    ...(previous?.row ?? {
      schema_version: 1,
      id: fleet.alertId,
      created_at: fleet.openedAt,
      triggers_at: fleet.openedAt,
      fired_at: null,
      acknowledged_at: null,
      acknowledged_by: null,
      resolved_at: null,
      resolved_by_claimed: null,
      resolved_by_transport: null,
      resolution_evidence: null,
      state: 'scheduled',
      category: 'breakage',
      severity: 'warning',
      recurrence_interval_seconds: null,
      dedupe_key: key,
    }),
    ...(firedAt ? { state: 'active', fired_at: firedAt } as const : {}),
    ...(resolution ? {
      state: 'resolved' as const,
      resolved_at: resolution.at,
      resolved_by_claimed: resolution.actor,
      resolved_by_transport: resolution.transport,
      resolution_evidence: resolution.evidence,
      ...(previous?.row.acknowledged_at ? {} : { acknowledged_at: resolution.at, acknowledged_by: resolution.actor }),
    } : {}),
    title: 'Kraken crypto order book trust holds',
    body: `${held} crypto order book(s) held after failing checksum verification. `
      + `${fleet.members.length} confirmed member occurrence(s) are retained for this alert. `
      + 'Fresh ticker and poll prices remain independently eligible.',
    metadata: {
      ...previous?.row.metadata,
      source: FLEET_SOURCE,
      fleet_revision: fleet.revision,
      fleet_members: fleet.members,
      ...(receipts.length > 0 ? {
        fleet_delivery_receipts: receipts,
        resurface_count: receipts.length - 1,
        ...(receipts.length > 1 ? { last_resurfaced_at: receipts.at(-1)!.deliveredAt } : {}),
      } : {}),
    },
  };
  const bytes = Buffer.from(JSON.stringify(row));
  if (previous) {
    await writeDurably(ledger, Buffer.concat([raw.subarray(0, previous.start), bytes, raw.subarray(previous.end)]));
  } else {
    const separator = raw.length && raw.at(-1) !== 10 ? '\n' : '';
    await writeDurably(ledger, Buffer.concat([raw, Buffer.from(separator), bytes, Buffer.from('\n')]));
  }
  return row;
}

// The dispatcher discovers custody even when the ordinary scheduled scan has
// no row. Reconciliation and claim transitions share the ordinary ledger lock.
async function withFleetDelivery<T>(
  ledger: string,
  action: (custody: BookFleetCustody, fleet: FleetEpisode, alert: SystemAlert) => Promise<T>,
): Promise<T | null> {
  const paths = pathsFor(ledger);
  return withAlertFileLock(ledger, async () => {
    const custody = await readCustody(paths);
    if (!custody?.fleet) return null;
    await flushVisibleRevision(paths.custody);
    const alert = await projectFleetAlert(ledger, custody.fleet);
    return action(custody, custody.fleet, alert);
  });
}

async function commitFleetDelivery(ledger: string, custody: BookFleetCustody, fleet: FleetEpisode): Promise<SystemAlert> {
  const next = custodySchema.parse({ ...custody, revision: custody.revision + 1, fleet });
  await writeDurably(pathsFor(ledger).custody, JSON.stringify(next));
  return projectFleetAlert(ledger, fleet);
}

function automaticFleetResolution(fleet: FleetEpisode, transport: ResolveTransport): FleetResolutionRequest {
  return { actor: BOOK_FLEET_RESOLVER, evidence: fleet.alertId, transport };
}

function settledFleet(fleet: FleetEpisode, request: FleetResolutionRequest, nowMs: number): FleetEpisode {
  if (fleet.resolution || fleet.delivery.claim || fleet.delivery.retryUncertain || !fleet.delivery.receipts.length
    || fleet.members.some(({ recovery }) => !recovery)) return fleet;
  return {
    ...fleet,
    revision: fleet.revision + 1,
    resolution: { ...request, at: new Date(nowMs).toISOString() },
  };
}

async function resolveFleetEpisode(
  ledger: string, custody: BookFleetCustody, fleet: FleetEpisode, request: FleetResolutionRequest, nowMs: number,
): Promise<SystemAlert | null> {
  const settled = settledFleet(fleet, request, nowMs);
  return settled === fleet ? null : commitFleetDelivery(ledger, custody, settled);
}

export async function findBookFleetAlertId(
  ledger: string, key: string, prefix: boolean, excludeKeys: ReadonlySet<string> = new Set(),
): Promise<string | null> {
  if (!key.startsWith(FLEET_KEY_PREFIX) && !(prefix && FLEET_KEY_PREFIX.startsWith(key))) return null;
  return withAlertFileLock(ledger, async () => {
    const fleet = (await readCustody(pathsFor(ledger)))?.fleet;
    if (!fleet || fleet.resolution) return null;
    const fleetKey = FLEET_KEY_PREFIX + fleet.alertId;
    return !excludeKeys.has(fleetKey) && (prefix ? fleetKey.startsWith(key) : fleetKey === key) ? fleet.alertId : null;
  });
}

// Called only by the canonical alert lifecycle while it owns the ledger lock.
export async function reconcileBookFleetAlertUnderLock(ledger: string, id: string): Promise<SystemAlert | null> {
  const paths = pathsFor(ledger);
  const custody = await readCustody(paths);
  if (custody?.fleet?.alertId !== id) return null;
  await flushVisibleRevision(paths.custody);
  return projectFleetAlert(ledger, custody.fleet);
}

// The caller has validated the actor/evidence and reconciled the current row under the same lock.
export async function resolveBookFleetAlertUnderLock(
  ledger: string, id: string, request: FleetResolutionRequest,
): Promise<SystemAlert | null> {
  const custody = await readCustody(pathsFor(ledger));
  if (custody?.fleet?.alertId !== id) return null;
  return resolveFleetEpisode(ledger, custody, custody.fleet, request, Date.now());
}

export async function claimBookFleetDelivery(
  ledger: string, reminderGap: (remindersSent: number) => number, nowMs = Date.now(),
): Promise<{ claim: BookFleetDeliveryClaim; alert: SystemAlert } | null> {
  return withFleetDelivery(ledger, async (custody, fleet, alert) => {
    if (fleet.resolution || await resolveFleetEpisode(ledger, custody, fleet, automaticFleetResolution(fleet, 'cli'), nowMs)) {
      return null;
    }
    const { claim: existing, firedAt, receipts, retryUncertain } = fleet.delivery;
    if (existing && existing.expiresAtMs > nowMs) return null;
    const latest = receipts.at(-1);
    const dueAt = latest ? Date.parse(latest.deliveredAt) + reminderGap(receipts.length - 1) : Date.parse(alert.triggers_at);
    if (nowMs < dueAt) return null;
    const claim: BookFleetDeliveryClaim = {
      alertId: fleet.alertId, token: randomUUID(), occurrence: receipts.length, expiresAtMs: nowMs + FLEET_CLAIM_MS,
    };
    const projected = await commitFleetDelivery(ledger, custody, {
      ...fleet,
      revision: fleet.revision + (firedAt ? 0 : 1),
      delivery: { firedAt: firedAt ?? new Date(nowMs).toISOString(), claim, receipts, retryUncertain: retryUncertain || !!existing },
    });
    return { claim, alert: projected };
  });
}

function ownsFleetClaim(fleet: FleetEpisode, claim: BookFleetDeliveryClaim, nowMs: number): boolean {
  const current = fleet.delivery.claim;
  return !!current && current.expiresAtMs > nowMs && isDeepStrictEqual(current, claim);
}

export async function readBookFleetDeliveryClaim(
  ledger: string, claim: BookFleetDeliveryClaim, nowMs = Date.now(),
): Promise<SystemAlert | null> {
  return withFleetDelivery(ledger, async (_custody, fleet, alert) => ownsFleetClaim(fleet, claim, nowMs) ? alert : null);
}

export async function finishBookFleetDelivery(
  ledger: string, claim: BookFleetDeliveryClaim, delivered: boolean, nowMs = Date.now(),
): Promise<boolean> {
  return await withFleetDelivery(ledger, async (custody, fleet) => {
    if (!ownsFleetClaim(fleet, claim, nowMs)) return false;
    const receipts = delivered ? [...fleet.delivery.receipts, {
      token: claim.token, occurrence: claim.occurrence, deliveredAt: new Date(nowMs).toISOString(),
    }] : fleet.delivery.receipts;
    const recorded = {
      ...fleet,
      revision: fleet.revision + (delivered ? 1 : 0),
      delivery: { ...fleet.delivery, claim: null, receipts, retryUncertain: !delivered && fleet.delivery.retryUncertain },
    };
    await commitFleetDelivery(ledger, custody, settledFleet(recorded, automaticFleetResolution(fleet, 'cli'), nowMs));
    return true;
  }) ?? false;
}
