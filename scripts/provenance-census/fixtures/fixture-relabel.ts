// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule relabel. A served value copied out of a record that carried
// its own source, re-labelled with a literal (the live-pricing-adapter reserve shape).
interface ReserveEntry { price: number; source: string; observedAt: number }
const reserve = new Map<string, ReserveEntry>();
export function serve(sym: string): { price: number; source: string } | null {
  const r = reserve.get(sym);
  if (!r) return null;
  return { price: r.price, source: 'kraken_rest' };
}
