import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  TVL_RANGES,
  btcCostUsd,
  categoryLabel,
  ethCostUsd,
  filterProtocols,
  formatUsdCompact,
  formatVndCompact,
  impermanentLoss,
  mcapToTvl,
  mechanismLabel,
  movingAverage,
  peakInfo,
  pegStatus,
  protocolMovers,
  seriesChange,
  sliceSeries,
  withOthers,
  yieldProjection,
} from '../src/features/market/defi/defiModel.ts';
import { DISCLAIMER, GLOSSARY, VIETNAM_CONTEXT, buildDefiFaq } from '../src/features/market/defi/defiContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
const DAY = 86400;

const proto = (name, tvl, extra = {}) => ({
  name, slug: name.toLowerCase(), symbol: '-', category: 'Lending', logo: '', url: '', chain: 'Ethereum', chains: ['Ethereum'], chainCount: 1,
  chainTvls: { Ethereum: tvl }, tvl, ch1h: 0, ch1d: 0, ch7d: 0, mcap: null, parent: '', ...extra,
});

test('compact dollars read naturally in each language', () => {
  assert.equal(formatUsdCompact(58_526_270_314, 'en'), '$58.53B');
  assert.equal(formatUsdCompact(58_526_270_314, 'vi'), '58,53 tỷ USD');
  assert.equal(formatUsdCompact(58_526_270_314, 'zh'), '585亿美元');
  assert.equal(formatUsdCompact(1_250_000_000_000, 'en'), '$1.25T');
  assert.equal(formatUsdCompact(4_350_247, 'vi'), '4,4 triệu USD');
  assert.equal(formatUsdCompact(null, 'vi'), '—');
  assert.equal(formatVndCompact(58.5e9, 26000, 'vi'), '1,52 triệu tỷ đồng');
  assert.equal(formatVndCompact(1e6, 26000, 'vi'), '26,0 tỷ đồng');
});

test('chain filter shows the TVL on that chain and search matches names', () => {
  const list = [
    proto('Aave V3', 12e9, { chains: ['Ethereum', 'Base', 'Arbitrum'], chainCount: 3, chainTvls: { Ethereum: 10e9, Base: 1.5e9, Arbitrum: 0.5e9 } }),
    proto('Jito', 2e9, { category: 'Liquid Staking', chain: 'Solana', chains: ['Solana'], chainTvls: { Solana: 2e9 } }),
    proto('Aerodrome', 0.6e9, { category: 'Dexs', chain: 'Base', chains: ['Base'], chainTvls: { Base: 0.6e9 } }),
  ];
  const base = filterProtocols(list, { chain: 'Base', category: 'All', query: '' });
  assert.deepEqual(base.map((p) => p.name), ['Aave V3', 'Aerodrome']);
  assert.equal(base[0].shownTvl, 1.5e9);
  assert.deepEqual(filterProtocols(list, { chain: 'All', category: 'Dexs', query: '' }).map((p) => p.name), ['Aerodrome']);
  assert.deepEqual(filterProtocols(list, { chain: 'All', category: 'All', query: 'jit' }).map((p) => p.name), ['Jito']);
  assert.equal(filterProtocols(list, { chain: 'All', category: 'All', query: '' }).length, 3);
});

test('mcap/TVL and movers ignore small or missing values', () => {
  assert.equal(mcapToTvl({ mcap: 5e9, tvl: 10e9 }), 0.5);
  assert.equal(mcapToTvl({ mcap: null, tvl: 10e9 }), null);
  const list = [proto('Big up', 5e8, { ch1d: 8 }), proto('Big down', 5e8, { ch1d: -6 }), proto('Tiny', 1e6, { ch1d: 90 })];
  const m = protocolMovers(list);
  assert.deepEqual(m.up.map((p) => p.name), ['Big up']);
  assert.deepEqual(m.down.map((p) => p.name), ['Big down']);
});

test('series helpers: ranges, change, peak, moving average', () => {
  const end = 1_797_552_000;
  const pts = Array.from({ length: 800 }, (_, i) => [end - (799 - i) * DAY, 100 + i]);
  assert.equal(sliceSeries(pts, '30d').length, 31);
  assert.equal(sliceSeries(pts, 'all').length, 800);
  assert.ok(TVL_RANGES.every((r) => r.label.vi && r.label.en && r.label.zh));
  const ch = seriesChange(pts, 30);
  assert.ok(Math.abs(ch - (30 / 869) * 100) < 1e-9);
  assert.equal(seriesChange(pts.slice(-5), 30), null);
  const pk = peakInfo([[1, 10], [2, 40], [3, 30]]);
  assert.equal(pk.peak, 40);
  assert.equal(pk.peakT, 2);
  assert.equal(pk.drawdown, -25);
  const ma = movingAverage([[1, 1], [2, 2], [3, 3], [4, 4]], 2);
  assert.deepEqual(ma, [[2, 1.5], [3, 2.5], [4, 3.5]]);
});

test('share bar adds an "others" bucket that closes the total', () => {
  const rows = withOthers([{ name: 'A', v: 50 }, { name: 'B', v: 30 }, { name: 'C', v: 10 }], (r) => r.v, 100, 2);
  assert.deepEqual(rows.map((r) => r.name), ['A', 'B', 'others']);
  assert.equal(rows.reduce((s, r) => s + r.share, 0), 100);
});

test('network costs and DeFi maths', () => {
  // 0.12 gwei × 21,000 gas × $3,000 = $0.00756
  assert.ok(Math.abs(ethCostUsd(0.12, 3000, 21000) - 0.00756) < 1e-9);
  // 2 sat/vB × 141 vB × $90,000 = $0.2538
  assert.ok(Math.abs(btcCostUsd(2, 90000) - 0.2538) < 1e-9);
  assert.equal(ethCostUsd(0, 3000, 21000), 0);
  assert.ok(Math.abs(impermanentLoss(100) - -5.7191) < 1e-3);
  assert.equal(impermanentLoss(0), 0);
  assert.equal(yieldProjection(100, 5, 12, false), 105);
  assert.ok(yieldProjection(100, 5, 12, true) > 105.12 && yieldProjection(100, 5, 12, true) < 105.13);
  assert.equal(pegStatus(0.9986), 'ok');
  assert.equal(pegStatus(0.988), 'watch');
  assert.equal(pegStatus(0.93), 'depeg');
  assert.equal(pegStatus(null), 'unknown');
});

test('labels and content are trilingual and pure per language', () => {
  for (const cat of ['Lending', 'Liquid Staking', 'Dexs', 'RWA', 'Basis Trading']) {
    assert.notEqual(categoryLabel(cat, 'vi'), '');
    assert.doesNotMatch(categoryLabel(cat, 'en'), VN_RE);
    assert.doesNotMatch(categoryLabel(cat, 'zh'), VN_RE);
  }
  assert.equal(categoryLabel('Unknown Thing', 'vi'), 'Unknown Thing');
  assert.equal(mechanismLabel('fiat-backed', 'zh'), '法币抵押');
  const tris = [DISCLAIMER, ...VIETNAM_CONTEXT.flatMap((c) => [c.title, c.body]), ...GLOSSARY.map((g) => g.body)];
  for (const t of tris) {
    assert.doesNotMatch(t.en, VN_RE);
    assert.doesNotMatch(t.en, CJK_RE);
    assert.doesNotMatch(t.zh, VN_RE);
    assert.doesNotMatch(t.vi, CJK_RE);
  }
});

test('FAQ answers carry the live figures in every language', () => {
  const input = {
    updatedLabel: '16:00 18/12/2026', totalTvl: 58.5e9, ch1d: 1.2, ch30d: -3.4, peakTvl: 180e9, peakT: 1_636_502_400, drawdown: -67.5,
    topChains: [{ name: 'Ethereum', share: 54.2 }, { name: 'Solana', share: 8.9 }], topProtocol: { name: 'Lido', tvl: 13.8e9, category: 'Liquid Staking' },
    protocolCount: 4200, stableTotal: 282e9, stableCh30d: -1.1, usdtShare: 60.8, dexVol24h: 6.6e9, fees24h: 65e6, stableAvgApy: 4.1, bankRate12: 5.6,
    ethGwei: 0.12, ethTransferUsd: 0.0076, btcSatVb: 2, btcTxUsd: 0.25, usdVnd: 26300,
  };
  for (const lang of ['vi', 'en', 'zh']) {
    const faq = buildDefiFaq(lang, input);
    assert.equal(faq.length, 8);
    const text = faq.map((f) => f.q + f.a).join(' ');
    assert.ok(text.includes('Ethereum'));
    assert.ok(text.includes('Lido'));
    if (lang !== 'vi') assert.doesNotMatch(text, VN_RE, lang);
    if (lang !== 'zh') assert.doesNotMatch(text, CJK_RE, lang);
  }
  assert.ok(buildDefiFaq('vi', input)[0].a.includes('58,50 tỷ USD'));
  assert.ok(buildDefiFaq('en', input)[0].a.includes('$58.50B'));
  assert.ok(buildDefiFaq('vi', input)[4].a.includes('4,10%'));
});

test('feeds, SSR and page are wired together', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /require_once __DIR__ \. '\/core\/defi_onchain\.php'/);
  for (const f of ['defi_overview', 'defi_chain_history', 'defi_activity', 'defi_stablecoins', 'defi_yields', 'onchain_network']) {
    assert.ok(feed.includes(`'${f}'`), `allowed feed ${f}`);
    assert.ok(feed.includes(`$feed === '${f}'`), `dispatch ${f}`);
  }
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/defi_onchain\.php'/);
  assert.match(ssr, /\$baseCleanPath === '\/thi-truong\/defi-onchain\/'/);
  const page = fs.readFileSync(path.join(ROOT, 'src/features/market/MarketHubPage.tsx'), 'utf8');
  assert.match(page, /<DefiSection/);
  assert.doesNotMatch(page, /defiChainFilter/);
});

function php(code) {
  const file = path.join(os.tmpdir(), `defi-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/defi_onchain.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}

test('PHP parsers: CEX removed, chain TVLs cleaned, history thinned', () => {
  let ok = true;
  try {
    execFileSync('php', ['-v']);
  } catch {
    ok = false;
  }
  if (!ok) return;
  const r = php(`
$protocols = [
  ['name'=>'Binance CEX','category'=>'CEX','tvl'=>1.8e11,'chains'=>['Bitcoin']],
  ['name'=>'Aave V3','slug'=>'aave-v3','category'=>'Lending','tvl'=>1.2e10,'chain'=>'Multi-Chain','chains'=>['Ethereum','Base'],
   'chainTvls'=>['Ethereum'=>1.0e10,'Ethereum-borrowed'=>5e9,'Base'=>2e9,'borrowed'=>6e9,'staking'=>1e8],'change_1d'=>1.9,'change_7d'=>-2.5,
   'logo'=>'https://icons.llamao.fi/icons/protocols/aave-v3','url'=>'javascript:alert(1)'],
  ['name'=>'Lido','category'=>'Liquid Staking','tvl'=>1.38e10,'chains'=>['Ethereum'],'logo'=>'https://evil.example/x.png'],
  ['name'=>'Zero','category'=>'Dexs','tvl'=>0],
];
$p = vneDefiParseProtocols($protocols);
$hist = [];
for ($i = 0; $i < 900; $i++) $hist[] = ['date' => 1797552000 - (899 - $i) * 86400, 'tvl' => $i < 3 ? 0 : 1e9 + $i];
$h = vneDefiParseHistory($hist);
$dex = vneDefiParseDexs(['total24h'=>6.6e9,'change_1d'=>-2.1,'totalDataChart'=>[[1797465600,5.9e9],[1797552000,5.8e9]],'protocols'=>[
  ['name'=>'Uniswap V4','category'=>'Dexs','total24h'=>8.3e8,'chains'=>['Ethereum']],
  ['name'=>'Kalshi','category'=>'Prediction Market','total24h'=>6.5e8],
  ['displayName'=>'Aero Slipstream','name'=>'aero','category'=>'Dexs','total24h'=>8.5e8],
]]);
$st = vneDefiParseStablecoins(['peggedAssets'=>[
  ['name'=>'Tether','symbol'=>'USDT','pegType'=>'peggedUSD','pegMechanism'=>'fiat-backed','circulating'=>['peggedUSD'=>170],'circulatingPrevMonth'=>['peggedUSD'=>160],'price'=>0.9986,'chains'=>['Tron','Ethereum']],
  ['name'=>'USD Coin','symbol'=>'USDC','pegType'=>'peggedUSD','pegMechanism'=>'fiat-backed','circulating'=>['peggedUSD'=>30],'circulatingPrevMonth'=>['peggedUSD'=>40],'price'=>1],
  ['name'=>'Euro Coin','symbol'=>'EURC','pegType'=>'peggedEUR','circulating'=>['peggedEUR'=>5]],
]], [['date'=>'1797465600','totalCirculatingUSD'=>['peggedUSD'=>199]],['date'=>'1797552000','totalCirculatingUSD'=>['peggedUSD'=>200]]], [['name'=>'Tron','totalCirculatingUSD'=>['peggedUSD'=>90]],['name'=>'Ethereum','totalCirculatingUSD'=>['peggedUSD'=>110]]]);
$y = vneDefiParseYields(['data'=>[
  ['chain'=>'Ethereum','project'=>'sky-lending','symbol'=>'SUSDS','tvlUsd'=>3e9,'apy'=>4,'stablecoin'=>true,'pool'=>'d8c4eff5-c8a9-46fc-a888-057c4c668e72'],
  ['chain'=>'Ethereum','project'=>'aave-v3','symbol'=>'USDT','tvlUsd'=>1e9,'apy'=>2,'stablecoin'=>true,'pool'=>'f981a304-bb6c-45b8-b0c5-fd2f515ad23a'],
  ['chain'=>'Base','project'=>'scam','symbol'=>'USDC','tvlUsd'=>2e7,'apy'=>900,'stablecoin'=>true],
  ['chain'=>'Base','project'=>'x','symbol'=>'USDC','tvlUsd'=>2e7,'apy'=>10,'stablecoin'=>true,'outlier'=>true],
  ['chain'=>'Ethereum','project'=>'lido','symbol'=>'STETH','tvlUsd'=>1e10,'apy'=>2.6,'stablecoin'=>false,'exposure'=>'single'],
  ['chain'=>'Ethereum','project'=>'uniswap-v3','symbol'=>'USDC-WETH','poolMeta'=>'0.05%','tvlUsd'=>2e8,'apy'=>14,'apyBase'=>14,'volumeUsd1d'=>1.5e8,'stablecoin'=>false,'exposure'=>'multi','pool'=>'88e0f6d1-9b6f-4b1d-a8c7-0f1f3e3b4c5d'],
  ['chain'=>'Ethereum','project'=>'uniswap-v3','symbol'=>'PEPE-WETH','tvlUsd'=>5e7,'apy'=>30,'stablecoin'=>false,'exposure'=>'multi'],
]]);
$eth = vneDefiParseEthFees(['result'=>'0x751827d'], ['result'=>['baseFeePerGas'=>['0x6fc7d75','0x7518275'],'reward'=>[['0xf4240','0x989680','0x1dcd6500']],'gasUsedRatio'=>[0.5,0.7]]], ['result'=>'0x10']);
echo json_encode(['p'=>$p,'h'=>['n'=>count($h),'first'=>$h[0],'last'=>end($h)],'dex'=>$dex,'st'=>$st,'y'=>$y,'eth'=>$eth,'ch'=>vneDefiSeriesChange([[0,100],[86400,110]],1)]);
`);
  assert.deepEqual(r.p.protocols.map((p) => p.name), ['Lido', 'Aave V3']);
  assert.equal(r.p.protocolCount, 2);
  const aave = r.p.protocols[1];
  assert.deepEqual(aave.chainTvls, { Ethereum: 1e10, Base: 2e9 });
  assert.equal(aave.url, '');
  assert.equal(aave.logo, 'https://icons.llamao.fi/icons/protocols/aave-v3');
  assert.equal(r.p.protocols[0].logo, '');
  assert.deepEqual(r.p.categories.map((c) => c.name), ['Liquid Staking', 'Lending']);
  // 897 non-zero days → last 401 daily + weekly before
  assert.ok(r.h.n > 401 && r.h.n < 480, String(r.h.n));
  assert.equal(r.h.last[0], 1797552000);
  assert.deepEqual(r.dex.top.map((d) => d.name), ['Aero Slipstream', 'Uniswap V4']);
  assert.equal(r.dex.chart.length, 2);
  assert.equal(r.st.total, 200);
  assert.equal(r.st.ch30d, 0);
  assert.equal(r.st.top[0].share, 85);
  assert.equal(r.st.top[1].ch30d, -25);
  assert.deepEqual(r.st.byChain.map((c) => c.name), ['Ethereum', 'Tron']);
  assert.equal(r.st.history.length, 2);
  assert.equal(r.y.stable.length, 2);
  assert.equal(r.y.stableAvgApy, 3.5);
  assert.equal(r.y.single[0].project, 'lido');
  assert.equal(r.y.lp.length, 1);
  assert.equal(r.y.lp[0].symbol, 'USDC-WETH');
  assert.equal(r.y.lp[0].volume1d, 1.5e8);
  assert.equal(r.eth.block, 16);
  assert.equal(r.eth.utilization, 60);
  assert.ok(r.eth.standardGwei > 0.12 && r.eth.standardGwei < 0.14, String(r.eth.standardGwei));
  assert.equal(r.ch, 10);
});
