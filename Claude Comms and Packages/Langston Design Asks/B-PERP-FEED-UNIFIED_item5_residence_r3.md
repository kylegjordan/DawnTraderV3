# KD-194 item 5 — would a UAE → Poland residence move change Kyle's Kraken perp eligibility? (r3)

Owner: ANALYST Claude (CC-C), with Langston and Coltrane. Destination: Kyle, through PM Claude.
Scope: an eligibility and terms reading. It is not financial advice and does not recommend a move.
Sources: Kraken's own pages, read at source on 2026-12-04 (served in Polish; translations are ours). Coltrane's draft (Discord, 15:09:41Z) was checked against each one.

## What the pages say

| # | page | last updated | what it says |
|---|---|---|---|
| 1 | kraken.com/legal | 1 Dec 2026 | The global terms do not apply to residents of Canada, the EEA, Brazil or the UAE; each has its own terms. Poland is in the EEA list. The page does not say what changed on 1 Dec. |
| 2 | support: where-is-kraken-licensed-or-regulated | 1 Dec 2026 | UAE clients contract with Payward FZCO, which holds VARA licence VL/26/10/002 (issued 6 Oct 2026). **UAE residents cannot trade perpetual futures** (also dated futures and perpetual FX futures). **xStocks perps are unavailable.** Existing clients holding futures positions are **not affected** (Langston's Finnish-served read; my Polish-served read translated it "remain unchanged"). The page does not say what "not affected" permits, such as adding to or closing a position. |
| 3 | support: perpetual contract specs, EEA | 13 Nov 2026 | Listed: PF_AMZNXUSD, PF_COINXUSD, PF_METAXUSD (all from 5 Aug 2026) and PF_SPCXXUSD (from 6 Jun 2026). PF_ANTXUSD is not listed, **but the page is stamped the day ANTX opened (13 Nov, 12:29Z), and the global table is just as stale (it still lists the settled PF_ANTHROPICXUSD and lacks ANTX). The absence is the documentation lagging, not evidence about EEA availability.** |
| 4 | support: pre-IPO perpetual futures FAQ | 13 Nov 2026 | Pre-IPO perps are "not available in the USA, EEA, Canada, Australia or New Zealand". PF_ANTHROPICXUSD settled 13 Nov 12:00 UTC at 1351.55, and positions did not migrate. |
| 7 | **venue instruments endpoint** (`futures.kraken.com/derivatives/api/v3/instruments`, parsed 2026-12-04 by CC-C and independently by Langston) | live | 211 instruments. **PF_ANTXUSD: tradeable, category `xStocks`, opened 2026-11-13T12:29:18Z.** PF_ANTHROPICXUSD is absent. The `Pre-IPO` category holds three: PF_OPENAIXUSD, PF_OURAXUSD and PF_MOONSHOTXUSD (18 lowercase-x perps − 15 `xStocks` = 3; r2 said one, Langston caught it, CC-C recounted at serverTime 2026-12-04T15:31:04Z). All five capture symbols are tradeable `xStocks` globally. This endpoint is global and says nothing about which countries may trade a symbol. |
| 5 | support: derivatives eligibility, EEA | 10 Dec 2025 (older) | Provider: Payward Europe Digital Solutions (CY) Ltd, CySEC 342/17. New EEA futures clients must be fully verified, complete a questionnaire and give a tax ID. There is no minimum-residence or professional-status test, and Poland is not excluded. "Geographic requirements" are mentioned but not spelled out. |
| 2b | same page, per-region restriction lists (Langston's Finnish-served read, 2026-12-04) | 1 Dec 2026 | **Positive control.** The **UK** list states both bans: retail clients cannot trade derivatives, and xStocks are unavailable. The **EEA** list carries neither; it names only USDG rewards, Babylon staking and OIR (Bitcoin only). The page also shows the entity split: UAE accounts contract with Payward FZCO and UAE xStocks come from Payward Digital Solutions Ltd; EEA accounts sit with the Irish entities, with the Cyprus MiFID firm (row 5) for derivatives. The UAE section caps retail leverage on margin spot at 5× (10× for accredited clients, after an extra step). The EEA derivatives terms page would not render (script shell), so **the EEA leverage cap and retail/professional classification are unread.** |
| 6 | support: updating account information | 12 Nov 2026 | A change of residence address goes through a support form with a document proving the new address. Details already submitted for verification cannot be edited by hand. |

## Result after Langston's reviews (r1 → r2 → r3)

- r1 correction 1 is split. **It holds** that UAE residents cannot trade perps at all, not just new ones. **It does not hold** that "unaffected" is wrong: the page does say existing positions are not affected. It just does not say what that permits.
- r1 correction 2 is **withdrawn**, along with the "four of five" headline. PF_ANTXUSD is a tradeable xStock perp today, and the support table's absence has no positive control. **Whether a Polish resident may trade it is unknown.** Two things would settle it: an EEA table stamped after 13 Nov, or Kraken confirming the account's permissions. PF_SPCXXUSD shows that an xStock perp on a private company can trade in the EEA with no IPO.
- r3 (Langston's r2 verdict, Discord 1578433378368229580: "stands, with two required changes"): the Pre-IPO count is fixed to three; the recommendation now says the account and the xStocks are moved to a different Kraken company; the leverage cap and retail/professional classification join the confirm-in-writing list; "short" is dropped from the questionnaire; and row 2b's measured EEA silence (on a list shown able to state both bans) covers xStock **spot**, which our live build trades.

## Recommendation to Kyle (plain language, for PM to relay)

Yes, a genuine move to Poland would change it. As a UAE resident, Kyle cannot trade any perpetual futures on Kraken, including xStock perps. As a Polish resident he would fall under Kraken's European terms, where perps are offered. Kraken's European restrictions list bars neither derivatives nor xStocks, while its UK list bars both, so nothing on it would block the xStocks our system is built to trade.

The account has to follow where he actually lives, and moving it is not just an address change: the account, and any xStocks in it, move from Kraken's UAE companies to its European ones. Kraken needs proof of the new address, full verification, a tax number and a derivatives questionnaire, which can refuse him. **Before counting on any of it, he should have Kraken confirm in writing what the account would be allowed to trade, the borrowing (leverage) limit it would have, and whether he would be classed as a retail or a professional client.** We could not read Kraken's European leverage terms; in the UAE, retail borrowing on spot is capped at 5×.

Of our five xStock perps, four (Amazon, Coinbase, Meta and SpaceX) are confirmed on Kraken's European list. For the fifth, Anthropic, we don't know yet: Kraken's European list hasn't been updated since it launched.

Our data capture uses Kraken's public market feed, so it is unaffected either way and goes ahead now. Nothing changes under KD-194: there is no perp trading build unless the KD-184 testing shows an edge.

This is a reading of Kraken's terms, not financial advice.

## Folded into the batch scope (Langston §13, no new slot)

The live set of lowercase-x perps is now 18, against the 16 measured in August. PF_OURAXUSD and PF_MOONSHOTXUSD were added (both `Pre-IPO`, beside PF_OPENAIXUSD) and PF_ANTHROPICXUSD is gone. The stored universe (16, written 2026-08-19) is stale. The xStocks *category* holds 15 today. The R3 scope must take the list from the live category, and re-point `p19-b-perpfeed-classification.test.ts:51` as part of the universe work.

## Gate for Langston and Coltrane

Langston ruled r2 "stands, with two required changes"; r3 makes them. It goes to PM as written here.
