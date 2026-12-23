// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule f. Two siblings in one file: one returns its time, one drops it.
export function quoteWithoutAge(): { bid: number; ask: number } { return { bid: 1, ask: 2 }; }
export function quoteWithAge(): { bid: number; ask: number; observedAt: number } { return { bid: 1, ask: 2, observedAt: 0 }; }
