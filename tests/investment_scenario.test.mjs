import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  COMBO_PRESETS,
  NEUTRAL_SIGNALS,
  SCENARIO_CHANNELS,
  SINGLE_SCENARIOS,
} from '../src/features/sim/scenario/scenarioData.ts';
import {
  computeScenarioResult,
  computeStrategicWeights,
  DEFAULT_PROFILE,
} from '../src/features/sim/scenario/scenarioEngine.ts';

const ROOT = process.cwd();

test('Scenario engine covers 12 Vietnam channels and always sums to 100.0%', () => {
  assert.equal(SCENARIO_CHANNELS.length, 12);

  const profiles = [
    DEFAULT_PROFILE,
    { risk: 'conservative', capitalTier: 'small', emergency: 'low', debtLevel: 'high', debtRate: 12.5, horizon: 'short' },
    { risk: 'growth', capitalTier: 'large', emergency: 'high', debtLevel: 'none', debtRate: 9.5, horizon: 'long' },
    { risk: 'balanced', capitalTier: 'large', emergency: 'mid', debtLevel: 'moderate', debtRate: 11.0, horizon: 'medium' },
  ];

  for (const profile of profiles) {
    const base = computeStrategicWeights(profile);
    const baseSum = Object.values(base).reduce((s, v) => s + v, 0);
    assert.ok(Math.abs(baseSum - 100) < 0.01, `Base SAA sum should be 100, got ${baseSum}`);

    for (const sc of SINGLE_SCENARIOS) {
      const res = computeScenarioResult(profile, sc.signals, sc.ratePhase);
      assert.equal(res.channels.length, 12);
      const sum = res.channels.reduce((s, c) => s + c.targetWeight, 0);
      assert.ok(Math.abs(sum - 100) < 0.05, `Target sum for ${sc.id} should be 100, got ${sum}`);
      for (const c of res.channels) {
        assert.ok(c.targetWeight >= 0 && c.targetWeight <= 100);
      }
    }

    for (const combo of COMBO_PRESETS) {
      const res = computeScenarioResult(profile, combo.signals, combo.ratePhase);
      const sum = res.channels.reduce((s, c) => s + c.targetWeight, 0);
      assert.ok(Math.abs(sum - 100) < 0.05, `Combo ${combo.id} sum should be 100, got ${sum}`);
    }
  }
});

test('Rate Up vs Rate Peak-Cut vs Rate Down follow DCF & Duration theory', () => {
  const rateUp = SINGLE_SCENARIOS.find((s) => s.id === 'rate_up');
  const ratePeak = SINGLE_SCENARIOS.find((s) => s.id === 'rate_peak_cut');
  const rateDown = SINGLE_SCENARIOS.find((s) => s.id === 'rate_down');

  const resUp = computeScenarioResult(DEFAULT_PROFILE, rateUp.signals, rateUp.ratePhase);
  const resPeak = computeScenarioResult(DEFAULT_PROFILE, ratePeak.signals, ratePeak.ratePhase);
  const resDown = computeScenarioResult(DEFAULT_PROFILE, rateDown.signals, rateDown.ratePhase);

  const byId = (res, id) => res.channels.find((c) => c.id === id);

  // Lãi suất tăng -> tăng tiền gửi ngắn, giảm trái phiếu & cổ phiếu tăng trưởng
  assert.ok(byId(resUp, 'dep_short').delta > 0);
  assert.ok(byId(resUp, 'bond').delta < 0);
  assert.ok(byId(resUp, 'eq_gro').delta < 0);

  // Lãi suất đạt đỉnh sắp giảm -> khóa tiền gửi dài hạn & quỹ trái phiếu
  assert.ok(byId(resPeak, 'dep_long').delta > 0);
  assert.ok(byId(resPeak, 'bond').delta > 0);

  // Lãi suất giảm -> tăng cổ phiếu tăng trưởng/ETF, giảm tiền gửi ngắn
  assert.ok(byId(resDown, 'eq_gro').delta > 0);
  assert.ok(byId(resDown, 'dep_short').delta < 0);
});

test('Gold FOMO spike against rising real rates triggers rebalancing trim instead of chasing', () => {
  const goldMacro = SINGLE_SCENARIOS.find((s) => s.id === 'gold_up_macro');
  const goldFomo = SINGLE_SCENARIOS.find((s) => s.id === 'gold_up_fomo');

  const resMacro = computeScenarioResult(DEFAULT_PROFILE, goldMacro.signals, goldMacro.ratePhase);
  const resFomo = computeScenarioResult(DEFAULT_PROFILE, goldFomo.signals, goldFomo.ratePhase);

  const macroGold = resMacro.channels.find((c) => c.id === 'gold');
  const fomoGold = resFomo.channels.find((c) => c.id === 'gold');

  assert.ok(macroGold.delta > 0, 'Macro-backed gold rally should overweight gold');
  assert.equal(resFomo.regime.id, 'gold_fomo');
  assert.ok(fomoGold.delta < 0, 'Gold FOMO against rising real rates must trim gold');
});

test('Personal Balance-Sheet Gatekeeper enforces debt priority, emergency floor and capital limits', () => {
  const rateUp = SINGLE_SCENARIOS.find((s) => s.id === 'rate_up');
  const riskyProfile = {
    risk: 'growth',
    capitalTier: 'small',
    emergency: 'low',
    debtLevel: 'high',
    debtRate: 11.5,
    horizon: 'short',
  };

  const res = computeScenarioResult(riskyProfile, rateUp.signals, rateUp.ratePhase);
  const byId = (id) => res.channels.find((c) => c.id === id);

  assert.equal(byId('re_cf').targetWeight, 0);
  assert.equal(byId('re_land').targetWeight, 0);
  assert.equal(byId('crypto').targetWeight, 0);
  assert.ok(byId('dep_short').targetWeight >= 35, 'Low emergency fund must keep high short-deposit floor');
  assert.equal(res.debtAction.active, true);
  assert.equal(res.debtAction.priority, 'critical');
  assert.ok(res.debtAction.recommendedShare >= 40);
  assert.equal(res.humanCapitalNote.active, true);

  // Neutral baseline sanity check
  const neutralRes = computeScenarioResult(DEFAULT_PROFILE, NEUTRAL_SIGNALS, 'trough');
  assert.equal(neutralRes.regime.id, 'neutral');
});

test('Route, sidebar menu, SSR and sitemap register /mo-phong/tinh-huong-dau-tu/', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /path="\/mo-phong\/tinh-huong-dau-tu\/\*"/);

  const simSvc = fs.readFileSync(path.join(ROOT, 'src/features/sim/simLabsService.ts'), 'utf8');
  assert.match(simSvc, /slug: 'tinh-huong-dau-tu'/);
  assert.match(simSvc, /'tinh-huong-dau-tu'/);

  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /\$segments\[1\] === 'tinh-huong-dau-tu'/);

  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const matches = sitemap.match(/\/mo-phong\/tinh-huong-dau-tu\//g) ?? [];
  assert.ok(matches.length >= 2, 'Sitemap should include /mo-phong/tinh-huong-dau-tu/ in both URL lists');
});
