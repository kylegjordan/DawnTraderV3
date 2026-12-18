import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { z } from 'zod';
import { normalizeToInternalSymbol } from '../markets/kraken-symbol-resolver.js';
import { withAlertFileLock } from './system-alert-file-lock.mjs';
import { writeDurably } from './watchdog-alert-store.mjs';
import type { SystemAlert } from './system-alerts.js';

const instant = z.string().datetime();
const holdSchema = z.object({
  symbol: z.string().min(1).refine((value) => value === normalizeToInternalSymbol(value)),
  episodeStartIso: instant,
  state: z.enum(['suspect', 'untrusted']),
  reason: z.string().nullable(),
  legacyKeys: z.array(z.string()),
}).strict();
const custodySchema = z.object({
  version: z.literal(1),
  activationId: z.string().uuid(),
  revision: z.number().int().nonnegative().safe(),
  bootId: z.string().uuid(),
  clean: z.boolean(),
  holds: z.array(holdSchema),
}).strict().superRefine(({ clean, holds }, context) => {
  const symbols = new Set(holds.map(({ symbol }) => symbol));
  if (symbols.size !== holds.length || (clean && holds.length > 0)) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Inconsistent fleet holds' });
  }
});

export type BookFleetHold = z.infer<typeof holdSchema>;
type BookFleetCustody = z.infer<typeof custodySchema>;
type LegacyAlert = Pick<SystemAlert, 'dedupe_key' | 'metadata' | 'state'>;

export interface BookFleetBoot {
  bootId: string;
  verifyUnknown: boolean;
  holds: BookFleetHold[];
}

export class BookFleetCustodyFault extends Error {}

function pathsFor(ledger: string) {
  const prefix = `${resolve(ledger)}.book-trust-fleet`;
  return { activation: `${prefix}.active`, custody: `${prefix}.json` };
}

async function readOptional(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

async function readCustody(paths: ReturnType<typeof pathsFor>): Promise<BookFleetCustody | null> {
  const activation = await readOptional(paths.activation);
  const raw = await readOptional(paths.custody);
  if (activation === null && raw === null) return null;
  if (activation === null || raw === null) throw new BookFleetCustodyFault('Book Trust Fleet Guard custody or activation record is missing');
  let state: BookFleetCustody;
  try {
    state = custodySchema.parse(JSON.parse(raw));
  } catch (error) {
    throw new BookFleetCustodyFault('Book Trust Fleet Guard custody is invalid', { cause: error });
  }
  if (state.activationId !== activation) throw new BookFleetCustodyFault('Book Trust Fleet Guard activation identity differs');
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

export async function beginBookFleetBoot(ledger: string, readLegacyAlerts: () => LegacyAlert[]): Promise<BookFleetBoot> {
  const paths = pathsFor(ledger);
  await mkdir(dirname(paths.custody), { recursive: true });
  return withAlertFileLock(ledger, async () => {
    const prior = await readCustody(paths);
    const holds = mergeLegacyHolds(prior?.holds ?? [], readLegacyAlerts());
    const next = custodySchema.parse({
      version: 1,
      activationId: prior?.activationId ?? randomUUID(),
      revision: (prior?.revision ?? 0) + 1,
      bootId: randomUUID(),
      clean: false,
      holds,
    });
    // A surviving activation record makes missing custody an explicit fault.
    // Losing the process between these writes must not silently bootstrap an empty store.
    if (!prior) await writeDurably(paths.activation, next.activationId);
    await writeDurably(paths.custody, JSON.stringify(next));
    const written = await readCustody(paths);
    if (written?.bootId !== next.bootId || written.revision !== next.revision || written.clean) {
      throw new Error('Book Trust Fleet Guard dirty boot readback differs');
    }
    return { bootId: next.bootId, verifyUnknown: prior?.clean !== true, holds: written.holds };
  });
}

export async function saveBookFleetHolds(ledger: string, bootId: string, holds: BookFleetHold[]): Promise<void> {
  const paths = pathsFor(ledger);
  await withAlertFileLock(ledger, async () => {
    const current = await readCustody(paths);
    if (current?.bootId !== bootId || current.clean) {
      throw new BookFleetCustodyFault('Book Trust Fleet Guard hold writer no longer owns the boot');
    }
    const ordered = z.array(holdSchema).parse(holds).sort((a, b) => a.symbol.localeCompare(b.symbol));
    const sameHolds = JSON.stringify(current.holds) === JSON.stringify(ordered);
    if (sameHolds) return;
    const next = custodySchema.parse({ ...current, revision: current.revision + 1, holds: ordered });
    await writeDurably(paths.custody, JSON.stringify(next));
  });
}
