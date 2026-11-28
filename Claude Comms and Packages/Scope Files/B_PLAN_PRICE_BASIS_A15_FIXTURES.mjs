import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Step 2 offline comparison. Only synthetic receipts and immutable Git objects are read.
const sourceRef = '5c6c6701f3df918c77c13d57b3c4a5a3188d8e9e';
const receiptBlob = 'b384baa67df4744a233192b303c28d4d3c96377a';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
const parse = (name, text) => ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
const source = path => parse(path, git('show', `${sourceRef}:${path}`));

function named(statements, name) {
  const result = statements.find(node => node.name?.getText() === name ||
    node.declarationList?.declarations.some(declaration => declaration.name.getText() === name));
  assert.ok(result, `Missing pinned declaration: ${name}`);
  return result;
}

function extract(file, names) {
  return names.map(name => named(file.statements, name).getText().replace(/^export /, '')).join('\n');
}

function load(body, names, bindings = {}) {
  const { outputText, diagnostics } = ts.transpileModule(
    `${body}\n({ ${names.join(', ')} });`,
    { compilerOptions: { target: ts.ScriptTarget.ES2022 }, reportDiagnostics: true },
  );
  assert.equal(diagnostics.length, 0);
  return runInNewContext(outputText, bindings);
}

const a11 = parse('A11.js', git('cat-file', 'blob', receiptBlob));
const fixtureEnd = named(a11.statements, 'makeFixture').end;
const template = a11.statements.filter(node => node.end <= fixtureEnd && !ts.isImportDeclaration(node));
const { makeFixture, reconcile, scopeOf } = load(
  template.map(node => node.getText()).join('\n'), ['makeFixture', 'reconcile', 'scopeOf'], { structuredClone },
);

const helpers = source('server/strategies/strategy-helpers.ts');
const inside = source('server/strategies/inside-bar-reversal.ts');
const engine = source('server/services/strategy-engine.ts');
const normalizer = source('server/core/calculations/signal-target-normalizer.ts');
const vts = source('server/services/vts-runner.ts');
const guardNames = [
  'GLOBAL_CONSTANTS', 'getEffectiveATR', 'clampEffectiveATR',
  'validateStopDistance', 'validateRR', 'validateReachability', 'applyGlobalGuards',
];
const insideBody = named(inside.statements, 'detectInsideBarReversal').body.statements;
const levelNames = ['entryPrice', 'stopPrice', 'targetPrice'];
const insideAssignments = levelNames.map(name => {
  const line = insideBody.find(node => node.expression?.left?.getText() === name &&
    node.expression.operatorToken.kind === ts.SyntaxKind.EqualsToken);
  assert.ok(line, `Missing pinned Inside Bar Reversal assignment: ${name}`);
  return line.getText();
}).join('\n');
const meanMethod = named(named(engine.statements, 'StrategyEngine').members, 'detectMeanReversion');
const meanBranch = meanMethod.body.statements.find(node => ts.isIfStatement(node) &&
  node.expression.getText() === 'isOversold && hasReversal');
assert.ok(meanBranch, 'Missing pinned qualified Mean Reversion branch');
const meanAssignments = levelNames.map(name => named(meanBranch.thenStatement.statements, name).getText()).join('\n');

const native = load(`
  ${extract(helpers, guardNames)}
  ${extract(inside, ['IB_BREAKOUT_BUFFER', 'IB_STOP_BUFFER'])}
  ${extract(normalizer, ['normalizeAndGateTarget'])}
  ${extract(vts, ['computeSetupHash'])}
  const calculateATR = candles => candles.rawAtr;
  const getSetupHashTolerance = () => 0.001;
  function insidePlan(currentPrice, parentHigh, parentLow, rawAtr, IB_TARGET_ATR_MULT) {
    const effectiveATR = getEffectiveATR({ rawAtr }, currentPrice);
    let entryPrice, stopPrice, targetPrice;
    ${insideAssignments}
    return { entryPrice, stopPrice, targetPrice, effectiveATR };
  }
  function meanPlan(currentPrice, meanValue, stopLossBuffer, c) {
    ${meanAssignments}
    return { entryPrice, stopPrice, targetPrice };
  }
`, ['insidePlan', 'meanPlan', 'applyGlobalGuards', 'clampEffectiveATR', 'normalizeAndGateTarget', 'computeSetupHash']);

const arms = ['comparator', 'candidate'];
const insideId = 'IB-1';
const meanId = 'MR-1';
const priorHash = '99.1980|97.7060';
const tolerance = 1e-9;
const guard = { minRR: 0.5, reachAtrMax: 6 };
const supplied = {
  [insideId]: { comparator: [99.198, 97.706, 119.198], candidate: [99.198, 97.706, 119.398] },
  [meanId]: { comparator: [100.100, 99.000, 102.485], candidate: [103.103, 101.970, 102.485] },
};

function makeOpportunity(id, strategy, lane, cycle, ask) {
  const fixture = makeFixture();
  const [offered] = fixture.roster;
  Object.assign(offered, { opportunity: id, strategy, lane, cycle, session: 'fixture-geometry',
    boot: 'geometry-boot-1', settings: 'fixture-geometry-1' });
  const scope = scopeOf(offered);
  const ns = value => `${id}/${value}`;
  const bars = offered.barsRead;
  bars.id = ns(bars.id);
  bars.scannerRevisions = bars.scannerRevisions.map(ns);
  bars.mceRevisions = bars.mceRevisions.map(ns);
  bars.formingRevision = ns(bars.formingRevision);
  const dedupe = offered.dedupeRead;
  Object.assign(dedupe, { id: ns(dedupe.id), setupKey: `xstock_spot:FIXTURE/USD:${strategy}`,
    state: ns(dedupe.state), lastPersistedTrade: id === insideId ? ns('book-previous') : null,
    priorHash: id === insideId ? priorHash : null });
  Object.assign(fixture.registrations[0], { session: offered.session, boot: offered.boot, cycle });
  for (const read of fixture.reads) {
    Object.assign(read, { opportunity: id, scope });
    for (const kind of Object.keys(read).filter(key => read[key]?.id)) read[kind].id = ns(read[kind].id);
    read.freshness.boot = offered.boot;
    const frame = { ...read.freshness.frame, id: ns(read.freshness.frame.id), boot: offered.boot };
    Object.assign(read.freshness, { frame, genuine: frame });
  }
  const provedKinds = ['bars', 'planAsk', 'dedupe'];
  fixture.receipts = fixture.receipts.filter(row => provedKinds.includes(row.kind) ||
    (id === meanId && row.arm === 'comparator' && ['booking', 'registration', 'freshness', 'handoff'].includes(row.kind)));
  for (const row of fixture.receipts) {
    Object.assign(row, { opportunity: id, scope, id: ns(row.id) });
    if (row.kind === 'bars') {
      Object.assign(row, { scannerRevisions: bars.scannerRevisions, mceRevisions: bars.mceRevisions,
        formingRevision: bars.formingRevision, commits: row.commits.map(commit => ({ ...commit, revision: ns(commit.revision) })) });
    }
    if (row.kind === 'planAsk') Object.assign(row, { price: ask, observedAt: 10000 });
    if (row.kind === 'dedupe') {
      const [plannedEntry, plannedStop, plannedTarget] = supplied[id][row.arm];
      Object.assign(row, { setupKey: dedupe.setupKey, state: dedupe.state, lastPersistedTrade: dedupe.lastPersistedTrade,
        priorHash: dedupe.priorHash, plannedEntry, plannedStop, plannedTarget,
        outcome: id === insideId ? 'same setup' : 'different or no prior setup' });
    }
    if (row.kind === 'registration') row.trade = null;
    if (row.kind === 'freshness') {
      const { frame } = fixture.reads.find(read => read.arm === row.arm).freshness;
      Object.assign(row, { frame, genuine: frame });
    }
  }
  return fixture;
}

function makeReplay() {
  const insideBar = makeOpportunity(insideId, 'inside_bar_reversal', 'pattern', 'cycle-1', 101);
  const mean = makeOpportunity(meanId, 'mean_reversion', 'quant', 'cycle-2', 103);
  return Object.fromEntries(Object.keys(insideBar).map(key => [key, [...insideBar[key], ...mean[key]]]));
}

const receipt = (fixture, opportunity, arm, kind) =>
  fixture.receipts.find(row => row.opportunity === opportunity && row.arm === arm && row.kind === kind);

function assessPlan(id, price, report) {
  const insidePlan = id === insideId;
  const levels = insidePlan
    ? native.insidePlan(price, 99, 98, 12, 2)
    : native.meanPlan(price, 103, 0.01, { entry_premium_mult: 1.001, target_below_mean_mult: 0.995 });
  const computed = levelNames.map(name => levels[name]);
  const reported = [report.plannedEntry, report.plannedStop, report.plannedTarget];
  const formulaMatch = computed.every((value, i) => Math.abs(value - reported[i]) <= tolerance);
  const longValid = levels.stopPrice > 0 && levels.stopPrice < levels.entryPrice && levels.entryPrice < levels.targetPrice;
  const result = { formulaMatch, longValid, levels };
  if (formulaMatch) {
    result.hash = native.computeSetupHash(...computed);
    if (!insidePlan) {
      result.nativeGuard = native.applyGlobalGuards(...computed, native.clampEffectiveATR(0.5, levels.entryPrice), guard).pass;
    }
  }
  return result;
}

function compare(fixture, { fixedInsideAsk } = {}) {
  const inputRows = reconcile({
    ...fixture, receipts: fixture.receipts.filter(row => ['bars', 'planAsk'].includes(row.kind)),
  });
  const independent = reconcile(fixture);
  const matchingPlans = new Map();
  const calculated = inputRows.rows.map(row => {
    const byArm = Object.fromEntries(arms.map(arm => {
      const stages = row.byArm[arm];
      if (stages.bars.grade !== 'proved' || (arm === 'candidate' && stages.planAsk.grade !== 'proved')) {
        return [arm, { geometry: 'unassessable', reason: 'input join' }];
      }
      const id = row.opportunity;
      const kind = arm === 'candidate' ? 'planAsk' : 'bars';
      const linked = receipt(fixture, id, arm, kind);
      const price = arm === 'comparator' ? linked.close :
        (id === insideId && fixedInsideAsk !== undefined ? fixedInsideAsk : linked.price);
      const result = assessPlan(id, price, receipt(fixture, id, arm, 'dedupe'));
      if (result.formulaMatch) matchingPlans.set(`${id}/${arm}`, result.levels);
      return [arm, result];
    }));
    return { id: row.opportunity, pairedInputs: row.pairedInputs, byArm };
  });
  const linkedReceipts = fixture.receipts.flatMap(row => {
    if (row.kind !== 'dedupe') return [row];
    const levels = matchingPlans.get(`${row.opportunity}/${row.arm}`);
    if (!levels) return [];
    return [{ ...row, plannedEntry: levels.entryPrice, plannedStop: levels.stopPrice, plannedTarget: levels.targetPrice }];
  });
  const linked = reconcile({ ...fixture, receipts: linkedReceipts });
  const rows = calculated.map((row, i) => {
    for (const arm of arms) {
      const plan = row.byArm[arm];
      const stages = linked.rows[i].byArm[arm];
      plan.independentSetup = independent.rows[i].byArm[arm].dedupe;
      plan.stages = stages;
      if (!plan.formulaMatch) {
        plan.geometry = 'unassessable';
        continue;
      }
      plan.geometry = plan.longValid ? 'valid' : 'invalid';
      if (stages.dedupe.outcome === 'same setup') {
        plan.normalization = 'unreached';
      } else if (plan.nativeGuard === true) {
        const outcome = native.normalizeAndGateTarget({ ...plan.levels, ...guard, atr: 0.5 });
        plan.normalization = outcome.ok ? 'passed' : outcome.reason;
        if (plan.normalization === 'invalid_geometry') {
          for (const kind of ['booking', 'registration', 'freshness', 'handoff', 'entryGate', 'fill']) {
            assert.equal(receipt(fixture, row.id, arm, kind), undefined, `Unexpected receipt after invalid geometry: ${kind}`);
            stages[kind] = { grade: 'unreached', reason: 'invalid_geometry' };
          }
        }
      }
    }
    return { ...row, pairedGeometry: row.pairedInputs && arms.every(arm => row.byArm[arm].geometry === 'valid') };
  });
  return { rows, offered: rows.length, inputPairs: rows.filter(row => row.pairedInputs).length,
    geometryPairs: rows.filter(row => row.pairedGeometry).length, issues: linked.issues };
}

const cases = [];
function check(name, mutate, verify, options) {
  const fixture = makeReplay();
  mutate(fixture);
  const result = compare(fixture, options);
  verify(result);
  cases.push({ name, offered: result.offered, inputPairs: result.inputPairs, geometryPairs: result.geometryPairs });
  return result;
}

const unchanged = () => {};
const insideAsk = fixture => receipt(fixture, insideId, 'candidate', 'planAsk');
const insideSetup = fixture => receipt(fixture, insideId, 'candidate', 'dedupe');
const meanBooking = fixture => receipt(fixture, meanId, 'comparator', 'booking');
const grade = (stages, kind, disposition, outcome) => {
  assert.equal(stages[kind].grade, disposition, kind);
  if (outcome !== undefined) assert.equal(stages[kind].outcome, outcome, kind);
};
function population(result, inputPairs, geometryPairs) {
  assert.equal(result.offered, 2);
  assert.equal(result.inputPairs, inputPairs);
  assert.equal(result.geometryPairs, geometryPairs);
}
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
}
function insideSuppression(result) {
  for (const arm of arms) {
    const plan = result.rows[0].byArm[arm];
    assert.equal(plan.hash, priorHash);
    assert.equal(plan.normalization, 'unreached');
    grade(plan.stages, 'dedupe', 'proved', 'same setup');
    grade(plan.stages, 'booking', 'unreached');
  }
}

const baseline = check('frozen baseline and explicit null', unchanged, result => {
  population(result, 2, 1);
  assert.equal(result.issues.length, 0);
  insideSuppression(result);
  const [inside, mean] = result.rows;
  near(inside.byArm.comparator.levels.effectiveATR, 10);
  near(inside.byArm.candidate.levels.effectiveATR, 10.1);
  for (const arm of arms) assert.equal(mean.byArm[arm].nativeGuard, true);
  assert.equal(mean.byArm.comparator.normalization, 'passed');
  assert.equal(mean.byArm.candidate.formulaMatch, true);
  assert.equal(mean.byArm.candidate.longValid, false);
  assert.equal(mean.byArm.candidate.normalization, 'invalid_geometry');
  for (const kind of ['booking', 'registration', 'freshness', 'handoff', 'entryGate', 'fill']) {
    grade(mean.byArm.candidate.stages, kind, 'unreached');
  }
  const stages = mean.byArm.comparator.stages;
  grade(stages, 'booking', 'proved', 'passed');
  grade(stages, 'registration', 'proved', 'explicit null');
  grade(stages, 'freshness', 'proved', 'pass');
  grade(stages, 'handoff', 'proved', 'forwarded');
  grade(stages, 'entryGate', 'unassessable');
  grade(stages, 'fill', 'unassessable');
});

check('stale candidate target', fixture => { insideSetup(fixture).plannedTarget = 119.198; }, result => {
  population(result, 2, 0);
  const plan = result.rows[0].byArm.candidate;
  assert.equal(plan.formulaMatch, false);
  assert.equal(plan.geometry, 'unassessable');
  assert.equal(plan.independentSetup.outcome, 'same setup');
  grade(plan.stages, 'dedupe', 'unassessable');
});
check('late candidate ask', fixture => { insideAsk(fixture).availableAt = 10011; }, result => {
  population(result, 1, 0);
  assert.equal(result.rows[0].byArm.candidate.reason, 'input join');
});
check('equal-value wrong forming revision', fixture => {
  const bars = receipt(fixture, insideId, 'candidate', 'bars');
  bars.formingRevision += '-other';
  bars.commits.at(-1).revision = bars.formingRevision;
}, result => {
  population(result, 1, 0);
  assert.equal(result.rows[0].byArm.candidate.reason, 'input join');
});
check('duplicate frozen offer', fixture => { fixture.roster.push({ ...fixture.roster[0] }); }, result => {
  population(result, 1, 0);
  assert.equal(result.issues.length, 1);
  assert.equal(result.issues[0].reason, 'duplicate frozen opportunity');
  assert.equal(result.issues[0].opportunity, insideId);
});
check('proved no-ask booking', fixture => {
  Object.assign(meanBooking(fixture), { price: null, outcome: 'no-ask' });
  fixture.receipts = fixture.receipts.filter(row => !(row.opportunity === meanId && row.arm === 'comparator' &&
    ['registration', 'handoff'].includes(row.kind)));
}, result => {
  population(result, 2, 1);
  const stages = result.rows[1].byArm.comparator.stages;
  grade(stages, 'booking', 'proved', 'no-ask');
  grade(stages, 'registration', 'unreached');
  grade(stages, 'handoff', 'unreached');
  grade(stages, 'freshness', 'proved', 'pass');
  grade(stages, 'fill', 'unreached');
});
check('missing booking receipt', fixture => {
  const booking = meanBooking(fixture);
  fixture.receipts = fixture.receipts.filter(row => row !== booking);
}, result => {
  population(result, 2, 1);
  const stages = result.rows[1].byArm.comparator.stages;
  grade(stages, 'booking', 'unassessable');
  grade(stages, 'registration', 'proved', 'explicit null');
  grade(stages, 'handoff', 'proved', 'forwarded');
  grade(stages, 'freshness', 'proved', 'pass');
  grade(stages, 'fill', 'unassessable');
});

const alternateAsk = fixture => { insideAsk(fixture).price = 102; };
function correctedTarget(fixture) {
  alternateAsk(fixture);
  insideSetup(fixture).plannedTarget = 119.598;
}
function rejectOldTarget(result) {
  population(result, 2, 0);
  const plan = result.rows[0].byArm.candidate;
  assert.equal(plan.formulaMatch, false);
  near(plan.levels.effectiveATR, 10.2);
  assert.equal(plan.independentSetup.outcome, 'same setup');
}
function acceptNewTarget(result) {
  population(result, 2, 1);
  near(result.rows[0].byArm.candidate.levels.effectiveATR, 10.2);
  insideSuppression(result);
}
check('ask 102, old target', alternateAsk, rejectOldTarget);
check('ask 102, corrected target', correctedTarget, acceptNewTarget);
for (const [prepare, matched] of [[alternateAsk, true], [correctedTarget, false]]) {
  const fixture = makeReplay();
  prepare(fixture);
  const mutated = compare(fixture, { fixedInsideAsk: 101 });
  population(mutated, 2, matched ? 1 : 0);
  assert.equal(mutated.rows[0].byArm.candidate.formulaMatch, matched);
  assert.equal(mutated.rows[0].byArm.candidate.independentSetup.outcome, 'same setup');
}

assert.ok(cases.every(({ offered }) => offered === 2));
console.log(JSON.stringify({ sourceRef, receiptBlob, cases, fixed101Detected: 2,
  baseline: baseline.rows }, null, 2));
