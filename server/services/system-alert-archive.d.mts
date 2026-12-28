export declare const ARCHIVE_INDEX_VERSION: 1;

export declare function archivePathsFor(alertsFile: string): { archive: string; index: string };

export declare class AlertArchiveUnreadable extends Error {
  readonly reason: string;
  constructor(reason: string, options?: { cause?: unknown });
}

export declare const __archiveCounters__: { indexHits: number; tailScans: number; fullScans: number };

export interface ArchiveIdentity { dev: string; ino: string; size: string; mtimeNs: string }
export interface ArchiveIndex {
  version: 1;
  archive: ArchiveIdentity;
  end: string;
  keys: Record<string, [number, number]>;
  ids: Record<string, [number, number]>;
}

export declare function scanArchiveBytes(
  buf: Buffer,
  base?: number,
): { keys: Map<string, [number, number]>; ids: Map<string, [number, number]>; end: number };

export type ArchiveLookup<Row> =
  | { kind: 'found'; row: Row }
  | { kind: 'absent' }
  | { kind: 'indeterminate'; reason: string };

export declare function lookupArchive<Row = Record<string, unknown>>(
  alertsFile: string,
  query: { key: string } | { id: string },
  log?: (line: string) => void,
): ArchiveLookup<Row>;

export declare function readArchiveRows<Row = Record<string, unknown>>(alertsFile: string): Row[];

export declare function buildArchiveIndex(alertsFile: string): ArchiveIndex;
