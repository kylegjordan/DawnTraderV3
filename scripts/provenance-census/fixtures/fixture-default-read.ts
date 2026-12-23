// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule default-read (Langston C-2). Built from the
// telemetry-aggregator.ts read shapes: a per-pair value read out of a keyed store, with an instance
// field or a literal substituted when absent, and no per-field provenance on the record.
interface PairEntry { pairRegime?: string; regimeScore?: number; lastUpdated: number; assetClass: string }
export class Aggregator {
  private currentRegime = 'neutral';
  private pairTelemetry = new Map<string, PairEntry[]>();
  summarize(assetClass: string): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const [, entries] of this.pairTelemetry.entries()) {
      const latest = entries[entries.length - 1];
      if (!latest || latest.assetClass !== assetClass) continue;
      const regime = latest.pairRegime ?? this.currentRegime;
      counts[regime] = (counts[regime] ?? 0) + (latest.regimeScore ?? 50);
    }
    return counts;
  }
}
