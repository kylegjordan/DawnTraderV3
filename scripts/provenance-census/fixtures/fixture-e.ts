// B-PROVENANCE-LOSS-CENSUS P1 fixture, rule e (carry-forward). The shape the regex pass missed: the prior-row
// read split across lines, held under a name carrying no "prev"/"last". A fresh time is stamped beside it.
interface BookRow { depth: number; stampedAt: number }
const book = new Map<string, BookRow>();
export function refresh(sym: string, fresh: number | undefined): void {
  const beforeRow = book.get(sym);
  book.set(sym, {
    depth: fresh ?? beforeRow
      ?.depth ?? 0,
    stampedAt: Date.now(),
  });
}
