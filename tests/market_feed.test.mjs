import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  FALLBACK_MARKET_BUNDLE,
  computeLivePaperPrices,
  localizeGoldProductName,
} from '../src/features/market/marketFeedService.ts';
import { MARKET_MENU_GROUPS, MARKET_MENU_ITEMS } from '../src/features/market/marketPages.ts';
import {
  estimateMaxSafeLoan,
  simulateLoanSchedule,
} from '../src/features/market/loanDecisionEngine.ts';
import { REFERENCE_MARKET_PRICES, updateLiveMarketPrices } from '../src/features/game/vneGameService.ts';

test('MARKET_MENU_ITEMS defines distinct market data pages with SEO paths', () => {
  assert.ok(MARKET_MENU_ITEMS.length >= 8);
  const paths = new Set(MARKET_MENU_ITEMS.map((m) => m.path));
  assert.equal(paths.size, MARKET_MENU_ITEMS.length);
  assert.ok(paths.has('/thi-truong/'));
  assert.ok(paths.has('/gia-vang/'));
  assert.ok(paths.has('/gia-crypto/'));
  assert.ok(paths.has('/ty-gia-ngoai-te/'));
  assert.ok(paths.has('/gia-chung-khoan/'));
  assert.ok(paths.has('/lai-suat-ngan-hang/'));
  assert.ok(paths.has('/thi-truong/vi-mo-hang-hoa/'));
  assert.ok(paths.has('/thi-truong/defi-onchain/'));
});

test('computeLivePaperPrices derives valid VND prices and updates REFERENCE_MARKET_PRICES', () => {
  const prices = computeLivePaperPrices(FALLBACK_MARKET_BUNDLE);
  assert.ok(prices.BTC > 1_000_000_000);
  assert.ok(prices.ADA > 1_000);
  assert.ok(prices.SJC > 50_000_000);
  assert.ok(prices.VNINDEX > 1_000);

  updateLiveMarketPrices({ BTC: prices.BTC, ADA: prices.ADA });
  assert.equal(REFERENCE_MARKET_PRICES.BTC.priceVnd, prices.BTC);
  assert.equal(REFERENCE_MARKET_PRICES.ADA.priceVnd, prices.ADA);
});

test('loanDecisionEngine simulates promotional-to-floating schedules, EMI vs declining, and prepayment savings', () => {
  const declining = simulateLoanSchedule({
    principal: 1_200_000_000,
    termMonths: 120,
    promoMonths: 12,
    promoRateAnnual: 6.0,
    floatingRateAnnual: 9.0,
    method: 'declining',
  });
  const emi = simulateLoanSchedule({
    principal: 1_200_000_000,
    termMonths: 120,
    promoMonths: 12,
    promoRateAnnual: 6.0,
    floatingRateAnnual: 9.0,
    method: 'emi',
  });

  // Month 1 declining: 10M principal + 6M interest = 16M
  assert.equal(Math.round(declining.firstPromoPayment), 16_000_000);
  // Declining balance always pays less total interest than EMI for positive rates
  assert.ok(declining.totalInterest < emi.totalInterest);
  assert.equal(declining.actualMonths, 120);
  assert.equal(Math.round(declining.yearlySchedule.at(-1).endingBalance), 0);

  // Extra principal prepayment shortens tenure and saves interest
  const prepaid = simulateLoanSchedule({
    principal: 1_200_000_000,
    termMonths: 120,
    promoMonths: 12,
    promoRateAnnual: 6.0,
    floatingRateAnnual: 9.0,
    method: 'declining',
    extraMonthlyPrincipal: 5_000_000,
  });
  assert.ok(prepaid.actualMonths < 120);
  assert.ok(prepaid.monthsSaved > 0);
  assert.ok(prepaid.totalInterest < declining.totalInterest);

  // Safe loan ceiling scales positively with monthly payment budget
  const safeCap = estimateMaxSafeLoan(14_000_000, 240, 9.0, 'declining');
  assert.ok(safeCap > 1_000_000_000 && safeCap < 1_300_000_000);
});

test('Market overview covers all 7 child market subpages with links, pure EN strings, and SSR support', () => {
  const vnDiacriticRe =
    /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

  // Verify fallback gold items & online bank channels exist and localize cleanly in EN mode
  assert.ok(FALLBACK_MARKET_BUNDLE.gold.vnGoldItems.length >= 3);
  for (const item of FALLBACK_MARKET_BUNDLE.gold.vnGoldItems) {
    const enLabel = localizeGoldProductName(item.name, true);
    assert.equal(vnDiacriticRe.test(enLabel), false, `Found Vietnamese diacritics in EN gold label: ${enLabel}`);
  }
  assert.ok(FALLBACK_MARKET_BUNDLE.rates.banks.every((b) => b.online && b.online.m12 > 0));

  // Verify the overview links to all 7 child pages
  const showcasePath = path.resolve(import.meta.dirname, '..', 'src', 'features', 'market', 'overview', 'MarketOverviewSection.tsx');
  const showcaseSrc = fs.readFileSync(showcasePath, 'utf8');
  for (const sub of MARKET_MENU_ITEMS.filter((m) => m.type !== 'overview')) {
    assert.ok(showcaseSrc.includes(`"${sub.path}"`) || showcaseSrc.includes(`'${sub.path}'`), `Missing link to '${sub.path}' in MarketOverviewSection.tsx`);
  }

  // Verify zero Vietnamese characters inside en: '...' literals of the overview
  const enPropertyMatches = [...showcaseSrc.matchAll(/\ben:\s*(['"`])((?:\\.|(?!\1).)*)\1/g)];
  assert.ok(enPropertyMatches.length >= 40);
  for (const m of enPropertyMatches) {
    assert.equal(vnDiacriticRe.test(m[2]), false, `Vietnamese character leaked in EN property: ${m[2]}`);
  }

  // Verify SSR engine covers /thi-truong/ and all 7 child pages
  const ssrPath = path.resolve(import.meta.dirname, '..', 'api', 'ssr_render.php');
  const ssrSrc = fs.readFileSync(ssrPath, 'utf8');
  for (const m of MARKET_MENU_ITEMS) {
    const own = m.ssr && fs.readFileSync(path.resolve(import.meta.dirname, '..', 'api', 'core', m.ssr.file), 'utf8').includes(`function ${m.ssr.fn}(`);
    assert.ok(own || ssrSrc.includes(`'${m.path}'`), `Missing SSR route '${m.path}' in api/ssr_render.php`);
  }
});

test('Market menu columns cover every page except overview exactly once, in VI/EN/ZH', () => {
  const grouped = MARKET_MENU_GROUPS.flatMap((g) => g.types);
  const pages = MARKET_MENU_ITEMS.map((m) => m.type).filter((t) => t !== 'overview');
  assert.deepEqual([...grouped].sort(), [...pages].sort());
  for (const g of MARKET_MENU_GROUPS) assert.ok(g.titleVi && g.titleEn && g.titleZh);
});
