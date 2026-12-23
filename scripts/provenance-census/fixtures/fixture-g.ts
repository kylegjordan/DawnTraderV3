// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule g (parameter boundary). The shape the regex pass missed: the
// parameter name carries none of price/spread/bid/ask/mark/mid, and the record passed in has a time field.
interface LevelTick { level: number; observedAt: number }
function applyLevel(sym: string, quotedLevel: number,
): number { return sym.length + quotedLevel; }
export function onTick(sym: string, tick: LevelTick): number { return applyLevel(sym, tick.level); }
