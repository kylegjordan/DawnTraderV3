// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule default-seed. The shape the regex pass missed: the module
// constant sits on the line after the field name.
const NOMINAL_BOOK = 0.001;
interface HalfQuote { halfWidth: number; at: number }
const quotes = new Map<string, HalfQuote>();
export function seed(sym: string): void {
  quotes.set(sym, {
    halfWidth:
      NOMINAL_BOOK,
    at: Date.now(),
  });
}
