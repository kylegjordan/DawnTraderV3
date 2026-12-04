# KD-194 item 5 — would a UAE → Poland residence move change Kyle's Kraken perp eligibility? (r1)

Owner: ANALYST Claude (CC-C), with Langston and Coltrane. Destination: Kyle, through PM Claude.
Scope: an eligibility and terms reading. It is not financial advice and does not recommend a move.
Sources: Kraken's own pages, read at source on 2026-12-04 (served in Polish; translations are ours). Coltrane's draft (Discord, 15:09:41Z) was checked against each one.

## What the pages say

| # | page | last updated | what it says |
|---|---|---|---|
| 1 | kraken.com/legal | 1 Dec 2026 | The global terms do not apply to residents of Canada, the EEA, Brazil or the UAE; each has its own terms. Poland is in the EEA list. The page does not say what changed on 1 Dec. |
| 2 | support: where-is-kraken-licensed-or-regulated | 1 Dec 2026 | UAE clients contract with Payward FZCO, which holds VARA licence VL/26/10/002 (issued 6 Oct 2026). **UAE residents cannot trade perpetual futures** (also dated futures and perpetual FX futures). **xStocks perps are unavailable.** Existing futures positions "remain unchanged"; the page does not say whether they can be added to or closed. |
| 3 | support: perpetual contract specs, EEA | 13 Nov 2026 | Full table read. Listed: PF_AMZNXUSD, PF_COINXUSD, PF_METAXUSD (all from 5 Aug 2026) and PF_SPCXXUSD (from 6 Jun 2026). **PF_ANTXUSD is not listed**, and neither is PF_ANTHROPICXUSD. |
| 4 | support: pre-IPO perpetual futures FAQ | 13 Nov 2026 | Pre-IPO perps are "not available in the USA, EEA, Canada, Australia or New Zealand". PF_ANTHROPICXUSD settled 13 Nov 12:00 UTC at 1351.55. PF_ANTXUSD "will be converted" to an xStock perp once a suitable index exists, with timing tied to the IPO. |
| 5 | support: derivatives eligibility, EEA | 10 Dec 2025 (older) | Provider: Payward Europe Digital Solutions (CY) Ltd, CySEC 342/17. New EEA futures clients must be fully verified, complete a questionnaire and give a tax ID. There is no minimum-residence or professional-status test, and Poland is not excluded. "Geographic requirements" are mentioned but not spelled out. |
| 6 | support: updating account information | 12 Nov 2026 | A change of residence address goes through a support form with a document proving the new address. Details already submitted for verification cannot be edited by hand. |

## Corrections to Coltrane's draft (two; the rest holds)

1. **UAE wording.** The draft says the UAE rules bar *new* perp trades. Page 2 says UAE residents *cannot trade* perps, while existing positions "remain unchanged". It does not say whether those positions can be added to or closed. The draft's "existing clients are unaffected" claims more than the page says.
2. **PF_ANTXUSD.** The draft calls Polish access "unconfirmed". On the pages it is stronger than that: the symbol is **not in the EEA table today**, and pre-IPO perps are excluded from the EEA. It could appear in the EEA only after Kraken converts it to an xStock perp, which depends on the IPO and an index. **Today a Polish resident gets four of the five, not five.**

## Proposed recommendation to Kyle (plain language, for PM to relay)

Yes. A genuine move to Poland would change it. As a UAE resident Kyle cannot trade any perpetual futures on Kraken, xStock perps included. As a Polish resident he would fall under Kraken's European terms, where four of our five xStock perps are listed today (Amazon, Coinbase, Meta and SpaceX). The fifth, Anthropic, is not offered in Europe until Kraken turns it into a normal xStock perp after the IPO.

The account has to follow where he actually lives. Kraken needs proof of the new address, full verification, a tax number and a short derivatives questionnaire. Before counting on it, he should ask Kraken to confirm what his account would be allowed to trade.

None of this affects our data capture, which uses Kraken's public market feed and can go ahead now. It also does not change KD-194: there is no perp trading build unless the KD-184 testing shows an edge.

## The one gate for Langston

Do the two corrections and the proposed wording stand against the six pages? If yes, I send it to PM for Kyle.
