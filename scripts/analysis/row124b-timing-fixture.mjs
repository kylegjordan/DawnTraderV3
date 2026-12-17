// P19-B-DROUGHT-2 Step 2. Run locally with Node; stdout is the raw fixture receipt.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const now = process.hrtime.bigint;
const ms = 1_000_000n;
const minute = 60_000n * ms;
const [generationSlot, wordSlot, certificateGenerationSlot, certificateValueSlot] = [0, 1, 2, 3];
const finish = 1n;
const error = 2n;
const encode = (generation, kind) => (generation << 2n) | kind;

function readPublication(slots) {
  const enteredNs = now();
  const generation = Atomics.load(slots, generationSlot);
  const word = Atomics.load(slots, wordSlot);
  const certificateGeneration = Atomics.load(slots, certificateGenerationSlot);
  const certificateNs = Atomics.load(slots, certificateValueSlot);
  const confirmedGeneration = Atomics.load(slots, generationSlot);
  const kind = word & 3n;
  const valid = generation > 0n && generation === confirmedGeneration
    && (word >> 2n) === generation && certificateGeneration === generation
    && (kind === finish || kind === error) && certificateNs > 0n;
  return { enteredNs, readNs: now(), generation, word, certificateGeneration, certificateNs, confirmedGeneration, kind, valid };
}

function disposition({ cutoffNs, reads, resultNs, errorNs, exitNs }) {
  const before = (stamp) => stamp != null && stamp < cutoffNs;
  const certified = reads.filter((receipt) => receipt.valid && before(receipt.certificateNs));
  const errorCertified = certified.some(({ kind }) => kind === error);
  const completed = certified.some(({ kind }) => kind === finish);
  const exited = before(exitNs);
  const resultOnTime = before(resultNs);
  const latched = !(errorCertified || completed || exited || resultOnTime);
  if (errorCertified || before(errorNs)) return { classification: 'error', latched };
  if (exited && !completed) return { classification: 'exit-unstamped', latched };
  if (resultOnTime) return { classification: 'on-time', latched };
  if (completed) return { classification: 'late-delivery', latched };
  return { classification: 'discarded-at-F', latched };
}

function measureReceipt({ pairs, computeEndNs, postReturnNs, certificateNs, resultNs }) {
  const ordered = pairs.map(({ startNs, endNs }) => endNs - startNs)
    .sort((a, b) => a < b ? -1 : a === b ? 0 : 1);
  const rank = (ordered.length - 1) * 99;
  const lower = Math.floor(rank / 100);
  const upper = Math.ceil(rank / 100);
  const weight = BigInt(rank % 100);
  return {
    pairs: ordered.length,
    mP99Ns: (ordered[lower] * (100n - weight) + ordered[upper] * weight + 99n) / 100n,
    maxPairNs: ordered.at(-1),
    pNs: postReturnNs - computeEndNs,
    rSignedNs: resultNs - certificateNs,
    returnToCertificateNs: certificateNs - postReturnNs,
    returnToReceiptNs: resultNs - postReturnNs,
  };
}

function measurePostReturnReserve(samples) {
  const deltaColumns = ['returnToReceiptNs', 'returnToCertificateNs'];
  const maxima = Object.fromEntries(deltaColumns.map(field => {
    const observed = samples.map(sample => sample[field]).filter(value => value != null);
    const maximum = observed.reduce((current, value) => current == null || value > current ? value : current, null);
    return [field, { maximum, observed: observed.length, missing: samples.length - observed.length }];
  }));
  const candidates = [0n, ...Object.values(maxima).map(({ maximum }) => maximum ?? 0n)];
  const traceGaps = samples.filter(sample => sample.traceComplete === false).length;
  return {
    population: samples.length, maxima, traceGaps,
    qNs: candidates.reduce((max, value) => value > max ? value : max),
    freezeEligible: samples.length > 0 && traceGaps === 0 && Object.values(maxima).every(({ missing }) => missing === 0),
  };
}

function pairStartCutoff({ cycleBudgetNs, pairP99Ns, deadlineNs, maxPairNs, maxPostNs, qNs }) {
  const computeCutoffNs = cycleBudgetNs - pairP99Ns;
  const receiptCutoffNs = deadlineNs - (maxPairNs + maxPostNs + qNs);
  return computeCutoffNs < receiptCutoffNs ? computeCutoffNs : receiptCutoffNs;
}

function visibilityReport(calibration, holdout) {
  const bounds = (observation) => {
    if (observation.wordStoredNs == null) return { verdict: 'missing' };
    const word = observation.wordStoredNs;
    const lowerNs = observation.lastInvalidNs > word ? observation.lastInvalidNs - word : 0n;
    if (observation.firstValidNs == null) return { verdict: 'censored', lowerNs };
    return { lowerNs, upperNs: observation.firstValidNs > word ? observation.firstValidNs - word : 0n };
  };
  const calibrationBounds = calibration.map(bounds);
  assert(calibrationBounds.length > 0 && calibrationBounds.every(({ upperNs }) => upperNs != null),
    'G requires complete calibration observations');
  const frozenGNs = calibrationBounds.reduce((max, { upperNs }) => upperNs > max ? upperNs : max, 0n);
  const verdicts = holdout.map((observation) => {
    const interval = bounds(observation);
    if (interval.verdict) {
      return { ...interval, definiteExceedance: interval.lowerNs != null && interval.lowerNs > frozenGNs };
    }
    const definiteExceedance = interval.lowerNs > frozenGNs;
    const verdict = definiteExceedance ? 'above'
      : interval.upperNs > frozenGNs ? 'straddles' : 'within';
    return { ...interval, verdict, definiteExceedance };
  });
  const definiteExceedances = verdicts.filter(({ definiteExceedance }) => definiteExceedance).length;
  return {
    frozenGNs, denominator: holdout.length, definiteExceedances,
    definiteShare: holdout.length ? definiteExceedances / holdout.length : null,
    straddles: verdicts.filter(({ verdict }) => verdict === 'straddles').length,
    censored: verdicts.filter(({ verdict }) => verdict === 'censored').length,
    missing: verdicts.filter(({ verdict }) => verdict === 'missing').length,
    verdicts,
  };
}

function assertDisposition(inputs, classification, latched) {
  const actual = disposition(inputs);
  assert.deepEqual(actual, { classification, latched });
  return { ...inputs, ...actual };
}

function inWorker({ mode, slotBuffer, barrierBuffer, traceEnabled }) {
  const slots = new BigInt64Array(slotBuffer);
  const barrier = new Int32Array(barrierBuffer);
  const trace = [];
  const record = (event, fields) => {
    if (traceEnabled) trace.push({ event, ...fields });
  };
  const waitForParent = (event, fields) => {
    parentPort.postMessage({ event, ...fields });
    const status = Atomics.wait(barrier, 0, 0, 10_000);
    assert.notEqual(status, 'timed-out', event);
  };
  const publishWord = (generation, kind) => {
    Atomics.store(slots, generationSlot, 0n);
    Atomics.store(slots, certificateGenerationSlot, 0n);
    Atomics.store(slots, wordSlot, encode(generation, kind));
    Atomics.store(slots, generationSlot, generation);
    const wordStoredNs = now();
    record('word', { generation, kind, wordStoredNs });
    return wordStoredNs;
  };
  const publishCertificate = (generation, wordStoredNs, postReturnNs) => {
    const certificateNs = now();
    if (mode === 'visibility-paused') {
      waitForParent('certificate-sampled', { generation, wordStoredNs, certificateNs });
    }
    const certificateGeneration = mode === 'stale-certificate' ? generation - 1n : generation;
    Atomics.store(slots, certificateValueSlot, certificateNs);
    Atomics.store(slots, certificateGenerationSlot, certificateGeneration);
    record('certificate', { generation, certificateGeneration, certificateNs, postReturnNs, storeReturnNs: now() });
  };
  let generation = 10n;
  const pairs = [[1, 2, 3, 4, 5, 6, 7], [7, 0, 2, 1, 3, 4, 5]];
  let computeEndNs;
  try {
    if (mode === 'exit-unstamped') return;
    const results = pairs.map((lanes) => {
      const startNs = now();
      const result = lanes.map((lane) => lane * 3);
      record('pair', { startNs, endNs: now() });
      return result;
    });
    computeEndNs = now();
    const failedSend = mode === 'throw-post' || mode === 'throw-post-late';
    if (mode !== 'finish' && !failedSend) throw new Error('injected caught error');
    record('cleanup-end', { atNs: now() });
    const wordStoredNs = publishWord(generation, finish);
    // A function is uncloneable. This exercises the real worker_threads throwing send.
    parentPort.postMessage({ event: 'result', generation, value: failedSend ? () => results : results });
    publishCertificate(generation, wordStoredNs, now());
  } catch (caught) {
    let sendFailure = false;
    if (mode === 'throw-post' || mode === 'throw-post-late') {
      assert.equal(caught.name, 'DataCloneError');
      record('post-threw', { generation, atNs: now(), name: caught.name });
      generation += 1n;
      sendFailure = true;
    }
    if (mode === 'throw-post-late') waitForParent('failed-send-held', { generation });
    const errorMessage = { generation, message: caught.message };
    if (mode === 'early-error') {
      waitForParent('error', errorMessage);
    } else {
      parentPort.postMessage({ event: 'error', ...errorMessage });
    }
    record('cleanup-end', { atNs: now(), generation });
    const wordStoredNs = publishWord(generation, error);
    parentPort.postMessage({ event: 'error-finalized', generation, sendFailure });
    publishCertificate(generation, wordStoredNs, now());
  } finally {
    parentPort.postMessage({ event: 'trace', trace, computeEndNs });
  }
}

async function trial(mode, { traceEnabled = true, frozenGNs = 0n } = {}) {
  const slotBuffer = new SharedArrayBuffer(4 * BigInt64Array.BYTES_PER_ELEMENT);
  const barrierBuffer = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT);
  const slots = new BigInt64Array(slotBuffer);
  const barrier = new Int32Array(barrierBuffer);
  const messages = [];
  let pauseEvidence;
  const worker = new Worker(new URL(import.meta.url), {
    workerData: { mode, slotBuffer, barrierBuffer, traceEnabled },
  });
  const exitNs = await new Promise((resolve, reject) => {
    worker.on('error', reject);
    worker.on('message', (message) => {
      const receivedNs = now();
      messages.push({ ...message, receivedNs });
      const receivedEarlyError = mode === 'early-error' && message.event === 'error';
      if (receivedEarlyError || message.event === 'certificate-sampled' || message.event === 'failed-send-held') {
        const firstGrade = readPublication(slots);
        const cutoffNs = firstGrade.enteredNs;
        const recheckDueNs = cutoffNs + frozenGNs;
        void (async () => {
          while (now() < recheckDueNs) await delay(1);
          const secondGrade = readPublication(slots);
          const independentInvalid = readPublication(slots);
          pauseEvidence = {
            ...message, cutoffNs, recheckDueNs, reads: [firstGrade, secondGrade], independentInvalid,
            errorNs: receivedEarlyError ? receivedNs : undefined,
          };
          Atomics.store(barrier, 0, 1);
          Atomics.notify(barrier, 0);
        })().catch(reject);
      }
    });
    worker.once('exit', (code) => {
      const observedNs = now();
      if (code === 0) resolve(observedNs);
      else reject(new Error(`Fixture worker exited with code ${code}`));
    });
  });
  return { mode, traceEnabled, messages, exitNs, pauseEvidence, independentRead: readPublication(slots) };
}

function replayReceiptBudget() {
  // Coltrane's exact relative-F inputs, in ns. Only the gap after send changes.
  const cutoffNs = 20n * ms;
  const postReturnNs = cutoffNs - 3n * ms;
  const computeEndNs = postReturnNs - ms;
  const pairs = [{ startNs: 0n, endNs: computeEndNs }];
  const control = (gapNs, classification, latched) => {
    const certificateNs = postReturnNs + gapNs;
    const resultNs = certificateNs + 2n * ms;
    return {
      metrics: measureReceipt({ pairs, computeEndNs, postReturnNs, certificateNs, resultNs }),
      result: assertDisposition({ cutoffNs, resultNs, reads: [{ certificateNs, kind: finish, valid: true }] },
        classification, latched),
    };
  };
  const baseline = control(0n, 'on-time', false);
  const delayed = control(4n * ms, 'discarded-at-F', true);
  assert.equal(baseline.metrics.pNs, delayed.metrics.pNs);
  assert.equal(baseline.metrics.rSignedNs, delayed.metrics.rSignedNs);
  assert.equal(delayed.metrics.returnToReceiptNs - baseline.metrics.returnToReceiptNs, 4n * ms);
  const certificateNs = cutoffNs + ms;
  const resultNs = cutoffNs - ms;
  const earlyReceipt = measureReceipt({ pairs, computeEndNs, postReturnNs, certificateNs, resultNs });
  assert.equal(earlyReceipt.rSignedNs, -2n * ms);
  const earlyResult = assertDisposition({
    cutoffNs, resultNs, reads: [{ certificateNs, kind: finish, valid: true }],
  }, 'on-time', false);
  const lateResult = assertDisposition({
    cutoffNs, resultNs: cutoffNs, reads: [{ certificateNs: cutoffNs - 1n, kind: finish, valid: true }],
  }, 'late-delivery', false);
  const reserve = measurePostReturnReserve([baseline.metrics, delayed.metrics]);
  assert.equal(reserve.qNs, 6n * ms);
  assert.equal(reserve.freezeEligible, true);
  const certificateDominates = measurePostReturnReserve([earlyReceipt]);
  assert.equal(certificateDominates.qNs, 4n * ms);
  const zeroFloor = measurePostReturnReserve([{ returnToReceiptNs: -2n * ms, returnToCertificateNs: 0n }]);
  assert.equal(zeroFloor.qNs, 0n);
  const incompleteReserve = measurePostReturnReserve([
    delayed.metrics, { returnToCertificateNs: 8n * ms, traceComplete: false },
  ]);
  assert.equal(incompleteReserve.qNs, 8n * ms);
  assert.equal(incompleteReserve.freezeEligible, false);
  assert.equal(incompleteReserve.maxima.returnToReceiptNs.missing, 1);
  assert.equal(incompleteReserve.traceGaps, 1);
  const missingReceiptOnly = measurePostReturnReserve([{ returnToCertificateNs: 8n * ms }]);
  const traceGapOnly = measurePostReturnReserve([{ ...delayed.metrics, traceComplete: false }]);
  assert.equal(missingReceiptOnly.freezeEligible, false);
  assert.equal(traceGapOnly.freezeEligible, false);
  const inputs = {
    cycleBudgetNs: 18n * ms, pairP99Ns: 7n * ms, deadlineNs: cutoffNs,
    maxPairNs: 10n * ms, maxPostNs: ms,
  };
  const oldStartCutoffNs = pairStartCutoff({ ...inputs, qNs: baseline.metrics.rSignedNs });
  const newStartCutoffNs = pairStartCutoff({ ...inputs, qNs: reserve.qNs });
  const startNs = 4n * ms;
  const oldAdmits = startNs < oldStartCutoffNs;
  const newAdmits = startNs < newStartCutoffNs;
  const strictBoundary = [newStartCutoffNs - 1n, newStartCutoffNs, newStartCutoffNs + 1n]
    .map(candidate => candidate < newStartCutoffNs);
  assert.deepEqual([oldStartCutoffNs, newStartCutoffNs, oldAdmits, newAdmits], [7n * ms, 3n * ms, true, false]);
  assert.deepEqual(strictBoundary, [true, false, false]);
  assert.equal(pairStartCutoff({ ...inputs, cycleBudgetNs: 9n * ms, qNs: reserve.qNs }), 2n * ms);
  return {
    baseline, delayed, earlyReceipt, earlyResult, lateResult,
    reserve, certificateDominates, zeroFloor, incompleteReserve, missingReceiptOnly, traceGapOnly, inputs,
    startNs, oldStartCutoffNs, newStartCutoffNs, oldAdmits, newAdmits, strictBoundary,
  };
}

async function run() {
  const captured = [];
  const execute = async (...args) => {
    const record = await trial(...args);
    captured.push(record);
    return record;
  };
  const traced = await execute('finish');
  const untraced = await execute('finish', { traceEnabled: false });
  const sent = traced.messages.find(({ event }) => event === 'result');
  assert.deepEqual(sent.value, untraced.messages.find(({ event }) => event === 'result').value);
  const trace = traced.messages.find(({ event }) => event === 'trace');
  assert.equal(trace.trace.filter(({ event }) => event === 'pair').length, 2);
  const sentCertificate = trace.trace.find(({ event }) => event === 'certificate');
  const measured = measureReceipt({
    pairs: trace.trace.filter(({ event }) => event === 'pair'),
    computeEndNs: trace.computeEndNs, postReturnNs: sentCertificate.postReturnNs,
    certificateNs: sentCertificate.certificateNs, resultNs: sent.receivedNs,
  });
  const caught = await execute('caught');
  const onBoundary = await execute('caught');
  const stale = await execute('stale-certificate');
  const tried = (run, cutoffNs) => ({
    cutoffNs,
    reads: [run.independentRead],
    errorNs: run.messages.find(({ event }) => event === 'error')?.receivedNs,
    exitNs: run.exitNs,
  });
  const sameGeneration = assertDisposition(tried(caught, caught.independentRead.certificateNs + 1n), 'error', false);
  const exactFInputs = { ...tried(onBoundary, onBoundary.independentRead.certificateNs), errorNs: undefined };
  const exactF = assertDisposition(exactFInputs, 'discarded-at-F', true);
  assert(onBoundary.independentRead.valid);
  const staleInputs = { ...tried(stale, stale.independentRead.certificateNs + 1n), errorNs: undefined };
  const staleGeneration = assertDisposition(staleInputs, 'discarded-at-F', true);
  assert.equal(stale.independentRead.certificateGeneration, stale.independentRead.generation - 1n);
  const failed = await execute('throw-post');
  const failedTrace = failed.messages.find(({ event }) => event === 'trace').trace;
  const thrown = failedTrace.find(({ event }) => event === 'post-threw');
  const certificates = failedTrace.filter(({ event }) => event === 'certificate');
  assert.equal(certificates.length, 1);
  assert.equal(certificates[0].generation, thrown.generation + 1n);
  assert.equal(failed.independentRead.kind, error);
  const sendFailure = assertDisposition(tried(failed, failed.independentRead.certificateNs + 1n), 'error', false);
  const failedLate = await execute('throw-post-late', { frozenGNs: ms });
  const lateFailureTrace = failedLate.messages.find(({ event }) => event === 'trace').trace;
  assert.equal(lateFailureTrace.filter(({ event }) => event === 'certificate').length, 1);
  assert(failedLate.independentRead.certificateNs > failedLate.pauseEvidence.cutoffNs);
  assert.equal(failedLate.independentRead.kind, error);
  assert.equal(failedLate.independentRead.generation, failedLate.pauseEvidence.generation);
  assert.equal(failedLate.messages.some(({ event }) => event === 'result'), false);
  const lateSendFailure = assertDisposition({
    ...failedLate.pauseEvidence, exitNs: failedLate.exitNs,
    errorNs: failedLate.messages.find(({ event }) => event === 'error').receivedNs,
  }, 'discarded-at-F', true);
  const early = await execute('early-error', { frozenGNs: ms });
  const earlyError = assertDisposition({ ...early.pauseEvidence, exitNs: early.exitNs }, 'error', true);
  const cleanup = early.messages.find(({ event }) => event === 'trace').trace.find(({ event }) => event === 'cleanup-end');
  assert(cleanup.atNs > early.pauseEvidence.cutoffNs);
  const exited = await execute('exit-unstamped');
  const unstampedExit = assertDisposition(tried(exited, exited.exitNs + 1n), 'exit-unstamped', false);

  const visibilityCase = (phaseNs, wordStoredNs, lastInvalidNs, firstValidNs) =>
    ({ phaseNs, wordStoredNs, lastInvalidNs, firstValidNs });
  const synthetic = [
    visibilityCase(0n, 0n, ms, 4n * ms),
    visibilityCase(30n * minute, 0n, 0n, 2n * ms),
    visibilityCase(31n * minute, 0n, 2n * ms, 10n * ms),
    visibilityCase(32n * minute, 0n, 5n * ms),
    visibilityCase(33n * minute),
  ];
  const calibration = synthetic.filter(({ phaseNs }) => phaseNs < 30n * minute);
  const firstHoldout = synthetic.filter(({ phaseNs }) => phaseNs >= 30n * minute);
  const frozenGNs = visibilityReport(calibration, []).frozenGNs;
  const paused = await execute('visibility-paused', { frozenGNs });
  const { independentInvalid, wordStoredNs, cutoffNs, reads } = paused.pauseEvidence;
  assert.equal(independentInvalid.valid, false);
  assert.equal(paused.independentRead.valid, true);
  assert(paused.independentRead.certificateNs < cutoffNs);
  assert.equal(reads.length, 2);
  const lateVisibility = assertDisposition({
    cutoffNs, reads, exitNs: paused.exitNs,
    errorNs: paused.messages.find(({ event }) => event === 'error').receivedNs,
  }, 'error', true);
  const holdout = [...firstHoldout,
    visibilityCase(34n * minute, wordStoredNs, independentInvalid.enteredNs, paused.independentRead.readNs)];
  const visibility = visibilityReport(calibration, holdout);
  assert.equal(visibility.frozenGNs, 4n * ms);
  assert.equal(visibility.denominator, 5);
  assert.equal(visibility.definiteExceedances, 2);
  assert.equal(visibility.straddles, 1);
  assert.equal(visibility.censored, 1);
  assert.equal(visibility.missing, 1);
  return {
    evidence: 'offline synthetic worker protocol, distinct from the pending live run', node: process.version,
    captured, measured, receiptBudget: replayReceiptBudget(),
    sameGeneration, exactF, staleGeneration, earlyError, sendFailure, lateSendFailure, unstampedExit, lateVisibility,
    calibration, holdout, visibility,
  };
}

if (isMainThread) {
  const receipt = await run();
  console.log(JSON.stringify(receipt, (_, value) => typeof value === 'bigint' ? value.toString() : value, 2));
} else {
  inWorker(workerData);
}
