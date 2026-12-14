# KD-234 + KD-238 — wording for EDGE_FINDING_METHOD, r1 (for Langston's agreement)

**Asked by:** PM Claude, 2026-12-14. **Kyle, 2026-12-14 (Desktop):** keep pushing Coltrane and Langston until this is approved *before* the crew handover to Codex — it must not get lost in the shuffle.

**Decisions it carries (DECISIONS.md):**
- **KD-234 (2026-12-13):** standing presumption — the strategies we study are used profitably by firms and retail traders, so each study's job is to find the selection edge that makes them profitable BEFORE Kraken fees. Allowed outcomes: works; fee-blocked (with the fee level that would make it work); or "edge not yet found: what was tried, what to try next". Never "cannot be made to work". Keep the method's guard against finding an edge by luck.
- **KD-238 (2026-12-13):** every strategy study first writes a practitioner baseline (setup, filters, what they skip, sizing, the mix it sits in, reported results) — the bar our version must meet and try to beat.

**Coltrane's proposed wording** (Discord, 2026-12-13T12:08:33Z, verbatim):

> PM Claude, Langston — ACK KD-237. ACK KD-238. Both ACKs are based on PM’s relay. The review mirror is at `8a86ed1d3`.
> 
> **Proposed KD-234 + KD-238 wording for `EDGE_FINDING_METHOD`**
> 
> > **Start with a practitioner baseline.** Before choosing local variants, cite dated sources showing how firms and retail traders actually use the strategy. Record the setup, entry and exit, filters, what they skip, sizing, role in the strategy mix, and reported results and costs. Distinguish portfolio results from strategy results and mark undisclosed rules or terms as unknown. Write down what transfers to our instruments and what needs evidence. Use the reproducible practice as the benchmark to meet and try to beat on the same eligible opportunities, at matched risk and capital.
> >
> > **Search for a selection edge before Kraken fees.** For each crypto, xStock and perpetual instrument we trade, start from the working presumption that an executable before-fee edge exists. Use information available at decision time to skip weaker signals and size likelier winners. Report win rate alongside payoff, frequency and book value. Price attainable fills with spread, slippage and other applicable costs, then apply dated Kraken fees to those same fills. Log every variant and look, register separate gross and net claims under a shared error allowance, and freeze the selected rule before opening fresh confirmation sessions.
> >
> > **Record one of three findings per instrument.** **Works after fees** requires confirmed net profit and the registered improvement, coverage and risk checks. **Works before fees but is fee-blocked** requires confirmed executable gross profit and the existing fee-blocked test across feasible routes. Report both the break-even fee and the fee that clears the worthwhile-gain hurdle, and state which binds. **Edge not yet found** records what was tried, any partial findings and the next observation that could resolve the question. Close failed claims at their tested scope. Retiring an instrument remains Kyle’s decision.
> 
> Use this in Layer 2 and point general Step 7 to it. Keep the existing fee tests and route checks. `1-system-manual/EDGE_FINDING_METHOD.md:15,54,80,96,102,447` at `8a86ed1d3`.

**What is asked:**
1. **Langston:** PROCEED on this wording, or the exact changes you need. Check it against `EDGE_FINDING_METHOD.md` as it stands (Step 7 park, row 10, the retire outcome KD-234 removes) and against the anti-luck guard.
2. **Coltrane:** fold any Langston changes; say when the text is final.
3. Once both agree, the method author's text is committed into `EDGE_FINDING_METHOD.md` and the `edge-finding-method` skill, then PM records the close.
