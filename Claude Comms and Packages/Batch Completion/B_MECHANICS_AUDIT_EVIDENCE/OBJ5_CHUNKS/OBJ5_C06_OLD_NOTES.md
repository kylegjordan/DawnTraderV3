# OBJ-5 chunk 06: OLD's notes ahead of settlement

## C10.4 fill-price-0 arm (reader A, "a code path only, not observed"): UNREACHABLE at the pin
Pin 8c8b46bf6. The arm needs `closeFillFull` (depth-walk.ts:100-125) to receive a non-empty bid list holding no level with price > 0: then `refPrice = bids.find(price > 0)?.price ?? 0` (:111) is 0 and the placer returns `filled` at 0 (order-placer.ts:155).
Every producer of `bookBids` (aee:6066) excludes that list:
- crypto: `getBookForFill` keeps only `p > 0 && q > 0` levels and returns null when either side is empty (exchanges/kraken/kraken-websocket-adapter.ts:4131-4139); null goes to the cold branch, not the walk.
- xStock depth snapshot: a bid whose price is absent gives `bids: []` (depth-source.ts, `verdict.bid === 'price_absent' ? []`), so the walk branch is not taken (order-placer.ts:139 `bids.length > 0`); a present price is > 0 by the verdict (`!(price > 0) ? 'price_absent'`).
- xStock raw exit proof: `gradePaperXstockExitQuote` refuses unless the bid is finite and `Number(bid.toFixed(8)) > 0` and `bidQty >= quantity` (services/execution/paper-xstock-exit-quote.ts, lines 22-33 of the function).
- cold reference: taken only when `coldBookReferencePrice > 0` (order-placer.ts:143).
Ruling for the assembled table: the arm is recorded as **contained, no producer** (the `?? 0` in depth-walk.ts:111 is unreachable from every current caller). DISPOSITION: no work, withdrawn as a fault; not announced. A future producer that passes unfiltered levels would reopen it.
