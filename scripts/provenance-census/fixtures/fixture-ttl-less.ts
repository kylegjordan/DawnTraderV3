// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule ttl-less. A getter over a timestamped store that never reads the time.
interface StoredValue { value: number; storedAt: number }
const store = new Map<string, StoredValue>();
export function peek(sym: string): number | undefined {
  return store.get(sym)?.value;
}
