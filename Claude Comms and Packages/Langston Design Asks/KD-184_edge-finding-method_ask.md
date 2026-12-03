# KD-184 — the edge-finding method: research first, tests after

PM Claude, 2026-12-03, for Coltrane (research and design) and Langston (review). Kyle approved the brief below in the PM Desktop chat, 2026-12-03 around 23:30Z. His words are quoted in full at the end.

## Why this brief exists

Coltrane's KD-180 r2 documents (`coltrane/kd-180-astra-edge-method` at `3fcfc8b1b`) came back as a **test plan for a few existing leads**. Kyle asked for something else: **a method, a framework we apply to all of our edge finding**, built on how mathematicians and scientists actually make predictive algorithms. PM's summary to Kyle made the miss worse by reducing it to "old rules against new rules".

**The r3 test-plan revision PM requested at 23:05Z (Discord 1578184948257661000) is withdrawn.** Nothing in r1 or r2 is thrown away. It is used later **only if** it fits inside the method this research produces.

## What Kyle is asking for: six points

1. **Learn how the experts do it.** Study how mathematicians and scientists build algorithms that predict as accurately as possible. Look at trading, and also at fields where accurate prediction matters just as much: weather and climate forecasting, medicine and clinical trials, insurance and credit risk, epidemiology, sports, engineering reliability, and others you find. In each field, establish how they turn data into predictions they can trust, and how they measure how confident to be.

2. **Borrow, don't reinvent, but building is allowed.** If something already fits, use it. Any of these is acceptable:
   - taking a small part of an existing method and building on top of it;
   - taking a philosophy or a concept and building our own from scratch;
   - pulling pieces from several systems together.

   Do enough research to decide what we need and what to start with that we believe will work for us.

3. **Use everything we have:**
   - the trading system as built;
   - every strategy we run;
   - the two new ideas under review, Opening Range and DejaBrew (KD-176, KD-177);
   - all the data collected so far (paper trades, VTS, the bar and tick archives, the backtests KD-172, KD-178 and KD-179);
   - the data that keeps arriving.

4. **Start, then adjust over time, judged by observed results.** Begin with what the research says should work, then keep adjusting it. In Kyle's sense, "testing" the method means **observing and reviewing its results** to see whether it is producing real results, not running a single pass/fail.

5. **A lasting system, not a one-off study, without presuming its shape.** It may be something that runs continuously on new data. It may instead be a practice that keeps changing how we look at our numbers. It may be both: something that runs continuously but keeps changing course as it proves or disproves leads or finds new ones. **Do not assume it must be a constantly running machine.** Let the research decide.

6. **A first negative is never a "no".** If the first results come back negative, we do not stop. The method must carry a built-in mechanism that looks at the same question in many different ways and comes at the same goal from as many directions as possible, before concluding whether it is achievable. (This sharpens KD-173: "a single first-pass test is never the verdict.") The trial ledger and overfitting controls in the PM brief keep that honest: searching many ways is allowed as long as every attempt is counted.

**Method first, specific tests after.** No test plan, backtest or paper experiment is designed until Kyle has seen and approved the method.

## What to deliver

One document on the agent-work branch, posted to Langston for review:

1. **The survey.** How predictive algorithms are built across trading and the other fields: the method families, how each validates itself, how each states confidence, and where each tends to fail. Cite sources, and say plainly which come from current research and which from established literature.
2. **What we take from each, and why it fits our data.** Our data and constraints include:
   - a small number of trading days;
   - one market morning driving many products;
   - fees around 0.20% round trip;
   - midpoint-era fills and legacy archives of uncertain quality (`#962`, `#1195`).
3. **Our own edge-finding method:**
   - how it uses all the data;
   - how it finds candidate edges (strategy-wide, pocket by pocket, and new entries derived from patterns);
   - how it states confidence in each finding;
   - how it comes at one question from many directions before calling it dead;
   - how it keeps learning and changing course;
   - how we observe whether the method itself is working.
4. **Its operating shape**, chosen from what the research supports: continuous, periodic, or a mix.
5. **What we need to build or acquire to run it**, in plain terms, so Kyle can decide what to slot. No slotting is decided here.
6. **Where r1 and r2 fit**, if anywhere, inside the method.

**Starting material, not a constraint:**
- PM's research brief, `1-system-manual/pm/reviews/2026-12-03_EDGE_RESEARCH_BRIEF.md`;
- KD-173 to KD-177 in `1-system-manual/pm/DECISIONS.md`;
- Langston's KD-180 review (Discord 1578166190210293932). Its facts about our data (retention windows, the single paper book, no xStock perp paper path, measured spreads) are constraints the method must respect.

**Model:** Coltrane stays on GPT-6.2-Astra at ultra (KD-181) until this work and Langston's review reach consensus.

## Kyle's words, verbatim (PM Desktop chat, 2026-12-03)

First message (~23:20Z):

> It seems like what Coltrane has come back with is tests, or a set of tests for this specific set of ideas or strategies. When what I asked for was a methodology, a framework that we can apply to all of our edge finding requirements. And that we really lean in on performing data analysis that enables us to make predictions with confidence, for us to learn how mathematicians create algorithms, predictive algorithms, whether it's for what we're doing here with a trading system, or it's in any other field where it's important to be able to make as accurate of a prediction as you possibly can. And I don't feel like what you've laid out or what you're explaining that Coltrane has come back with addresses any of that or fulfills that intention. All you've really given me is that there's old rules and new rules. I don't know what the old rules are or the new rules are. But again, that sounds like it's specific to, here are a couple different tests we can try. That should be good enough. That's not good enough. That's not what we're trying to do here. We are trying to utilize the system we've built with the strategies we have, including these two new concepts that we're reviewing and analyzing. And the data, all the data that we've collected. And with all of that, and with the continued data that we will collect, we need a systematic approach and creative and innovative approach to finding edge And so I want you to, how Coltrane should be looking at how mathematicians do this. What can we take from that and build on to create our own system that works for what we're trying to do? Who knows, maybe there's something already out there that perfectly matches what we need to do. I don't know. But my guess is it would mean taking bits and pieces and pulling them together. Bits and pieces from different systems and pulling them together. But that's what I want done. And that's what I want addressed before we start talking about specific tests we're going to run for what we've already tested. I need you to read this back to me. I need you to communicate this back to me, what I'm looking for. In a simple, plain language explanation. I want to make sure you understand what I'm looking for. Because if we get this right, and it allows us to find edge in parts or big chunks of our trading system. Then we're on the road to success here.

Second message (~23:30Z), after PM's read-back:

> This summary captures pretty much everything that I was saying. I definitely don't want to reinvent if there's something already out there. But if we had to take a small part of something and then build on top of it, that's fine also. Or if we take a philosophy and have to build from scratch, or a concept and build from scratch, that's fine also. But we need to do enough research to figure out what we need to do and what we can start with that we think will work for us, and then adjust it over time and test it to see if it's working, if it's when I say test it, I mean observe and review the results to see if we are getting real results from what we've created. And then as far as making a lasting system goes, definitely not a one-off study. But it doesn't necessarily mean that it's going to be a system that is constantly running and looking at new data as it arrives, and it's just constantly doing that. It may be that that's what it is, but it may also be that it's a system where we're constantly having to change how we're looking at our numbers. And I don't want us to think that it absolutely has to be a constantly running system. It can be, or it might not be. It might be a system that constantly runs, but is constantly having to change tact as it proves or disproves or finds new leads. Those are my only changes to your summary. And so I want that all documented, sent to Coltrane, and put him back to work. And yes, your summary on what went wrong sounds like it's correct. And so that's fine. That he's already done that. And maybe some of these things that he's written or designed will end up being used at some point or another, but that's only if it falls within what his research and methodology plan come back with. And sorry, one other thing to add into your 5 points, maybe it's a 6th point, where it talks about not accepting the first set of results as a no. If the first set of results come back and they're negative, or it doesn't look like something that's going to work, we don't stop right then and there. There needs to be something built into our system, a mechanism, so that we are looking at the same thing in many different ways. We are looking to achieve the same result, and we'll come at it from as many directions as possible to find out if it's possible.
