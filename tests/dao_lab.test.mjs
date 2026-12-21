import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  allocateBudget,
  ccYesRatio,
  CONWAY_PARAMS,
  drepConcentration,
  drepYesNeeded,
  drepYesRatio,
  epochAt,
  gini,
  governanceAttackCost,
  nakamotoCoefficient,
  powerLawBalances,
  projectTreasury,
  quadraticSybilGain,
  ratifyAction,
  runDaoElection,
  runGovTimeline,
  spoYesRatio,
  tallyFromSeats,
  thresholdsFor,
  treasuryInflowPerEpoch,
} from '../src/features/sim/dao/daoModels.ts';
import { DAO_FAQ, DAO_MODULES, DAO_QUIZZES, FALLBACK_ACTIONS } from '../src/features/sim/dao/daoContent.ts';

const ROOT = process.cwd();
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('Concentration metrics: Gini and Nakamoto behave at the extremes', () => {
  close(gini([1, 1, 1, 1]), 0);
  assert.ok(gini([0, 0, 0, 100]) > 0.7);
  assert.equal(nakamotoCoefficient([40, 30, 20, 10]), 2);
  assert.equal(nakamotoCoefficient([10, 10, 10, 10, 10]), 3);
  const even = powerLawBalances(100, 0);
  close(gini(even), 0, 1e-9);
  const skewed = powerLawBalances(100, 1.5);
  assert.ok(gini(skewed) > 0.6);
  close(skewed.reduce((a, b) => a + b, 0), 1_000_000, 1e-6);
});

test('Same electorate, different rules: whales win token voting but lose one-person-one-vote', () => {
  const balances = powerLawBalances(200, 1.1);
  const res = runDaoElection({ balances, whaleCount: 3, whaleVote: 'no', smallSupport: 0.7, smallTurnout: 0.15, quorum: 0.1 });
  const by = Object.fromEntries(res.map((r) => [r.rule, r]));
  assert.equal(by.token.passed, false);
  assert.equal(by.person.passed, true);
  assert.ok(by.quadratic.yesShare > by.token.yesShare);
  // A quorum nobody reaches blocks every rule.
  const noQ = runDaoElection({ balances, whaleCount: 0, whaleVote: 'no', smallSupport: 1, smallTurnout: 0.01, quorum: 0.5 });
  assert.ok(noQ.every((r) => !r.quorumMet && !r.passed));
});

test('Quadratic voting Sybil split multiplies weight by √k', () => {
  close(quadraticSybilGain(10_000, 4), 2);
  close(quadraticSybilGain(10_000, 1), 1);
});

test('CIP-1694 thresholds match the Conway genesis table', () => {
  assert.deepEqual(thresholdsFor('NoConfidence'), { cc: null, drep: 0.67, spo: 0.51 });
  assert.deepEqual(thresholdsFor('UpdateCommittee', { noConfidenceState: true }), { cc: null, drep: 0.6, spo: 0.51 });
  assert.equal(thresholdsFor('NewConstitution').drep, 0.75);
  assert.equal(thresholdsFor('NewConstitution').spo, null);
  assert.deepEqual(thresholdsFor('HardFork').drep, 0.6);
  assert.equal(thresholdsFor('TreasuryWithdrawal').spo, null);
  assert.equal(thresholdsFor('ParameterChange', { groups: ['network', 'governance'] }).drep, 0.75);
  assert.equal(thresholdsFor('ParameterChange', { groups: ['economic'], security: true }).spo, 0.51);
  assert.equal(thresholdsFor('ParameterChange', { groups: ['technical'] }).spo, null);
  assert.equal(thresholdsFor('Info').drep, 1);
  assert.equal(CONWAY_PARAMS.govActionLifetime, 6);
  assert.equal(CONWAY_PARAMS.govActionDepositAda, 100_000);
  assert.equal(CONWAY_PARAMS.drepDepositAda, 500);
  assert.equal(CONWAY_PARAMS.drepActivityEpochs, 20);
});

test('DRep tally: abstain leaves the denominator, silence is No, Always No Confidence flips on no-confidence', () => {
  const t = { yes: 60, no: 20, abstain: 500, notVoted: 20, alwaysAbstain: 900, alwaysNoConfidence: 10 };
  close(drepYesRatio(t, 'TreasuryWithdrawal'), 60 / 110);
  close(drepYesRatio(t, 'NoConfidence'), 70 / 110);
  // Abstentions never change the ratio.
  close(drepYesRatio({ ...t, abstain: 0, alwaysAbstain: 0 }, 'TreasuryWithdrawal'), 60 / 110);
  // Inactive DReps are excluded by tallyFromSeats.
  const tally = tallyFromSeats(
    [
      { id: 'a', power: 70, vote: 'yes', active: true },
      { id: 'b', power: 30, vote: 'none', active: true },
      { id: 'c', power: 500, vote: 'none', active: false },
    ],
    0,
    0,
  );
  close(drepYesRatio(tally, 'TreasuryWithdrawal'), 0.7);
  assert.equal(tally.inactive, 500);
  // How much must switch to Yes to reach 67%.
  const need = drepYesNeeded({ yes: 50, no: 0, abstain: 0, notVoted: 50, alwaysAbstain: 0, alwaysNoConfidence: 0 }, 'TreasuryWithdrawal', 0.67);
  close(need, 17, 1e-9);
});

test('SPO tally: hard fork counts every non-voter as No regardless of delegation', () => {
  const t = { yes: 60, no: 10, abstain: 5, notVoted: 10, notVotedAlwaysAbstain: 20, notVotedAlwaysNoConfidence: 10 };
  close(spoYesRatio(t, 'HardFork'), 60 / 110);
  close(spoYesRatio(t, 'NoConfidence'), 70 / 90);
  close(spoYesRatio(t, 'ParameterChange'), 60 / 90);
  close(ccYesRatio({ yes: 5, no: 1, abstain: 1, notVoted: 1 }), 5 / 7);
});

test('ratifyAction: all bodies, committee minimum size, info never passes, treasury cap', () => {
  const drep = { yes: 80, no: 10, abstain: 0, notVoted: 10, alwaysAbstain: 0, alwaysNoConfidence: 0 };
  const spo = { yes: 60, no: 40, abstain: 0, notVoted: 0 };
  const cc = { yes: 6, no: 1, abstain: 0, notVoted: 0 };
  assert.equal(ratifyAction({ kind: 'TreasuryWithdrawal', drep, spo, cc }).ratified, true);
  assert.equal(ratifyAction({ kind: 'TreasuryWithdrawal', drep, spo, cc, withdrawalAda: 2e9, treasuryAda: 1e9 }).ratified, false);
  const small = ratifyAction({ kind: 'TreasuryWithdrawal', drep, spo, cc: { yes: 5, no: 0, abstain: 0, notVoted: 0 } });
  assert.equal(small.cc.note, 'cc_below_min');
  assert.equal(small.ratified, false);
  assert.equal(ratifyAction({ kind: 'Info', drep: { ...drep, no: 0, notVoted: 0 }, spo: { yes: 1, no: 0, abstain: 0, notVoted: 0 }, cc }).ratified, false);
  // No-confidence: CC does not vote, SPO 51% needed.
  const nc = ratifyAction({ kind: 'NoConfidence', drep, spo: { yes: 50, no: 50, abstain: 0, notVoted: 0 }, cc: { yes: 0, no: 7, abstain: 0, notVoted: 0 } });
  assert.equal(nc.cc.applicable, false);
  assert.equal(nc.spo.pass, false);
  // Constitution needs 75% of DReps.
  assert.equal(ratifyAction({ kind: 'NewConstitution', drep: { ...drep, yes: 70, no: 30, notVoted: 0 }, spo, cc }).ratified, false);
});

test('Timeline: enactment one epoch after ratification, expiry after the lifetime, delaying and stale prev actions', () => {
  const normal = runGovTimeline([{ id: 'A', kind: 'TreasuryWithdrawal', submitEpoch: 0, passesAfter: 2 }], 0, 9);
  assert.deepEqual(normal.status.A, { state: 'enacted', epoch: 3 });
  const exp = runGovTimeline([{ id: 'A', kind: 'TreasuryWithdrawal', submitEpoch: 0, passesAfter: null }], 0, 9);
  assert.deepEqual(exp.status.A, { state: 'expired', epoch: 7 });
  const delay = runGovTimeline(
    [
      { id: 'HF', kind: 'HardFork', submitEpoch: 0, passesAfter: 1, prevId: null },
      { id: 'T', kind: 'TreasuryWithdrawal', submitEpoch: 0, passesAfter: 1 },
    ],
    0,
    9,
  );
  assert.ok(delay.events.some((e) => e.actionId === 'T' && e.type === 'delayed' && e.epoch === 1));
  assert.deepEqual(delay.status.T, { state: 'enacted', epoch: 3 });
  const race = runGovTimeline(
    [
      { id: 'P1', kind: 'ParameterChange', submitEpoch: 0, passesAfter: 1, prevId: null },
      { id: 'P2', kind: 'ParameterChange', submitEpoch: 0, passesAfter: 3, prevId: null },
      { id: 'P3', kind: 'ParameterChange', submitEpoch: 2, passesAfter: 1, prevId: 'P1' },
    ],
    0,
    9,
  );
  assert.equal(race.status.P1.state, 'enacted');
  assert.deepEqual(race.status.P2, { state: 'dropped', epoch: 2 });
  assert.deepEqual(race.status.P3, { state: 'enacted', epoch: 4 });
});

test('Treasury: τ share of the reward pot, declining inflow, NCL caps total withdrawals', () => {
  const f = treasuryInflowPerEpoch({ reservesAda: 7e9, feesPerEpochAda: 50_000 });
  close(f.monetaryExpansion, 21e6);
  close(f.toTreasury, (21e6 + 50_000) * 0.2);
  const proj = projectTreasury({ treasuryAda: 1.5e9, reservesAda: 7e9, feesPerEpochAda: 50_000, withdrawalsPerYearAda: 0, years: 5 });
  assert.ok(proj[5].inflow < proj[1].inflow);
  assert.ok(proj[5].reserves < 7e9);
  const alloc = allocateBudget(
    [
      { id: 'a', askAda: 100, drepYes: 0.8, ccOk: true },
      { id: 'b', askAda: 150, drepYes: 0.7, ccOk: true },
      { id: 'c', askAda: 50, drepYes: 0.5, ccOk: true },
      { id: 'd', askAda: 40, drepYes: 0.9, ccOk: true },
      { id: 'e', askAda: 10, drepYes: 0.9, ccOk: false },
    ],
    200,
  );
  assert.deepEqual(alloc.passed, ['a', 'd']);
  assert.deepEqual(alloc.blockedByNcl, ['b']);
  assert.deepEqual(alloc.failedVote, ['c', 'e']);
  assert.equal(alloc.totalAda, 140);
});

test('Governance attack: low turnout is cheap, snapshot + timelock rule out flash loans', () => {
  const base = { supply: 1e9, priceUsd: 5, turnout: 0.1, opposeShare: 0.7, quorum: 0, marketDepthTokens: 5e7, snapshot: false, timelock: false };
  const open = governanceAttackCost(base);
  close(open.tokensNeeded, 1e9 * 0.1 * 0.4 + 1, 1e-6);
  assert.equal(open.flashLoanPossible, true);
  assert.ok(open.flashLoanCostUsd < open.buyCostUsd / 100);
  const safe = governanceAttackCost({ ...base, snapshot: true, timelock: true });
  assert.equal(safe.flashLoanPossible, false);
  assert.equal(safe.cheapestUsd, safe.buyCostUsd);
  const q = governanceAttackCost({ ...base, turnout: 0.01, opposeShare: 0, quorum: 0.04 });
  close(q.tokensNeeded, 0.03e9, 1);
  assert.ok(drepConcentration([50, 30, 20]).toReach67 === 2);
});

test('Epoch arithmetic matches known mainnet epochs', () => {
  assert.equal(epochAt(Date.UTC(2025, 0, 29, 22)), 537); // Plomin hard fork
  assert.equal(epochAt(Date.UTC(2026, 11, 21, 5)), 675);
});

test('Content: 7 lessons with unique slugs, quizzes for every lesson, 3-language text', () => {
  assert.equal(DAO_MODULES.length, 7);
  assert.equal(new Set(DAO_MODULES.map((m) => m.slug)).size, 7);
  for (const m of DAO_MODULES) {
    assert.ok(DAO_QUIZZES[m.id]?.length >= 2, m.id);
    for (const k of ['vi', 'en', 'zh']) {
      assert.ok(m.title[k] && m.summary[k], `${m.id} ${k}`);
    }
    for (const q of DAO_QUIZZES[m.id]) {
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
      for (const k of ['vi', 'en', 'zh']) assert.ok(q.q[k] && q.why[k] && q.options.every((o) => o[k]));
    }
  }
  assert.ok(DAO_FAQ.length >= 4);
  assert.ok(FALLBACK_ACTIONS.length >= 3);
});

test('DAO lab lesson slugs match SSR, sitemap and routing', () => {
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const block = ssr.slice(ssr.indexOf('// 4d2.'), ssr.indexOf('// 4e.'));
  for (const m of DAO_MODULES) {
    assert.ok(block.includes(`'${m.slug}' =>`), `SSR missing ${m.slug}`);
    assert.ok(sitemap.includes(`'/mo-phong/dao-drep/${m.slug}/'`), `sitemap missing ${m.slug}`);
  }
  assert.match(app, /path="\/mo-phong\/dao-drep\/\*" element={<DaoLabPage \/>}/);
  assert.ok(app.indexOf('/mo-phong/dao-drep/*') < app.indexOf('/mo-phong/:labSlug/*'));
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /'governance_live'/);
  assert.match(feed, /core\/governance\.php/);
});

function php(code) {
  const file = path.join(os.tmpdir(), `gov-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/governance.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}

test('PHP governance parsers read Koios fields defensively', () => {
  try {
    execFileSync('php', ['-v']);
  } catch {
    return;
  }
  const r = php(`
echo json_encode([
  'k1' => vneGovKind('treasury_withdrawals'),
  'k2' => vneGovKind('TreasuryWithdrawals'),
  'k3' => vneGovKind('InfoAction'),
  'k4' => vneGovKind('NewCommittee'),
  'k5' => vneGovKind('hard_fork_initiation'),
  'w1' => vneGovWithdrawalAda([['stake_address' => 'stake1', 'amount' => '2317500000000']]),
  'w2' => vneGovWithdrawalAda(['stake_address' => 'stake1', 'amount' => '3120000000000']),
  'w3' => vneGovWithdrawalAda(null),
  'm' => vneGovMeta(['meta_json' => ['body' => ['title' => '<b>Mithril</b> Protocol', 'abstract' => 'Keep   building']]]),
  's1' => vneGovStatus(['enacted_epoch' => 600, 'ratified_epoch' => 599]),
  's2' => vneGovStatus(['expired_epoch' => 610]),
  's3' => vneGovStatus([]),
  'latest' => vneGovLatestSummary([['epoch_no' => 670, 'drep_yes_pct' => 10], ['epoch_no' => 674, 'drep_yes_pct' => 25.16]]),
]);
`);
  assert.equal(r.k1, 'TreasuryWithdrawal');
  assert.equal(r.k2, 'TreasuryWithdrawal');
  assert.equal(r.k3, 'Info');
  assert.equal(r.k4, 'UpdateCommittee');
  assert.equal(r.k5, 'HardFork');
  assert.equal(r.w1, 2317500);
  assert.equal(r.w2, 3120000);
  assert.equal(r.w3, null);
  assert.deepEqual(r.m, ['Mithril Protocol', 'Keep building']);
  assert.equal(r.s1, 'enacted');
  assert.equal(r.s2, 'expired');
  assert.equal(r.s3, 'active');
  assert.equal(r.latest.epoch_no, 674);
});
