/**
 * Bài 1 (AMM và hoán đổi) và bài 2 (thanh khoản, tổn thất tạm thời, Uniswap v3).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Droplets, Scale } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  computeImpermanentLossAndNetReturn,
  generateAmmCurvePoints,
  generateStableSwapCurve,
  lpValueCurve,
  simulateAmmV2Swap,
  simulateStableSwap,
  standardImpermanentLoss,
} from '../defiModelsService.ts';
import { DEFI_QUIZZES } from './defiLabContent.ts';
import { Explain, fmtNum, fmtPct, fmtUsd, fmtUsdCompact, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, toneOf, TriQuiz, TryIt } from './defiLabUi.tsx';
import { feeTierFromMeta, pickLpPools, projectLabel, type DefiLive } from './useDefiLive.ts';

export interface ModuleProps {
  live: DefiLive;
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

type Pair = 'ETH' | 'BTC' | 'ADA';
const FEE_TIERS = [0.01, 0.05, 0.3, 1] as const;

/** Thang log cho thanh trượt TVL: vị trí 0..100 → 100 nghìn .. 500 triệu USD. */
const tvlFromPos = (pos: number) => Math.round(1e5 * Math.pow(5000, pos / 100));
const posFromTvl = (tvl: number) => Math.round((Math.log(tvl / 1e5) / Math.log(5000)) * 100);

/* ═══════════════════════════ Bài 1: AMM ═══════════════════════════ */

export const AmmModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [pair, setPair] = useState<Pair>('ETH');
  const [tvlPos, setTvlPos] = useState(posFromTvl(20_000_000));
  const [swapUsd, setSwapUsd] = useState(250_000);
  const [feeTier, setFeeTier] = useState<number>(0.3);
  const [slippage, setSlippage] = useState(0.5);
  const [amp, setAmp] = useState(200);
  const [stableTrade, setStableTrade] = useState(2_000_000);

  const tvl = tvlFromPos(tvlPos);
  const price = live.prices[pair];
  const reserveUsdc = tvl / 2;
  const reserveTok = reserveUsdc / price;

  const swap = useMemo(() => simulateAmmV2Swap({ reserveA: reserveUsdc, reserveB: reserveTok, amountInA: swapUsd, feePct: feeTier, maxSlippagePct: slippage }), [reserveUsdc, reserveTok, swapUsd, feeTier, slippage]);
  const execPriceUsd = swap.amountOutB > 0 ? swapUsd / swap.amountOutB : price;
  const newSpotUsd = swap.newReserveA / swap.newReserveB;

  const curve = useMemo(() => generateAmmCurvePoints(reserveUsdc, reserveTok, 60).map((p) => [p.x, p.y] as [number, number]), [reserveUsdc, reserveTok]);

  const impactTable = useMemo(
    () =>
      [0.1, 1, 5, 10, 25].map((pct) => {
        const amt = (reserveUsdc * pct) / 100;
        const s = simulateAmmV2Swap({ reserveA: reserveUsdc, reserveB: reserveTok, amountInA: amt, feePct: feeTier });
        return { pct, amt, impact: s.priceImpactPct };
      }),
    [reserveUsdc, reserveTok, feeTier],
  );

  // So sánh bể stablecoin 10 triệu USD mỗi bên: x·y = k và StableSwap.
  const stableReserve = 10_000_000;
  const stableCmp = useMemo(() => {
    const cp = simulateAmmV2Swap({ reserveA: stableReserve, reserveB: stableReserve, amountInA: stableTrade, feePct: 0.04 });
    const ss = simulateStableSwap({ reserveX: stableReserve, reserveY: stableReserve, amountIn: stableTrade, amp, feePct: 0.04 });
    return { cp, ss };
  }, [stableTrade, amp]);
  const shapeCurves = useMemo(() => {
    const r = 100;
    const cp: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const x = r * (0.08 + (1.92 * i) / 40);
      cp.push([x, (r * r) / x]);
    }
    const ss = generateStableSwapCurve(r, amp, 40).map((p) => [p.x, p.y] as [number, number]);
    const line: [number, number][] = [
      [r * 0.08, r * 1.92],
      [r * 2, 0],
    ];
    return { cp, ss, line };
  }, [amp]);

  useEffect(() => {
    onSummary(
      `AMM ${pair}/USDC: TVL ${fmtUsdCompact(tvl)}, swap ${fmtUsd(swapUsd)}, fee ${feeTier}%, price impact ${fmtPct(swap.priceImpactPct)}, slippage tolerance ${slippage}%. StableSwap A=${amp}: ${fmtUsd(stableTrade)} USDC→USDT impact ${fmtPct(stableCmp.ss.priceImpactPct, 3)} vs x·y=k ${fmtPct(stableCmp.cp.priceImpactPct)}.`,
    );
  }, [pair, tvl, swapUsd, feeTier, swap.priceImpactPct, slippage, amp, stableTrade, stableCmp, onSummary]);

  return (
    <div className="space-y-5">
      <Explain title={tx({ vi: 'AMM là gì: sàn không có sổ lệnh', en: 'What is an AMM: an exchange without an order book', zh: '什么是 AMM：没有订单簿的交易所' })}>
        <p>
          {tx({
            vi: 'Sàn phi tập trung như Uniswap không ghép người mua với người bán. Thay vào đó, một bể chứa hai token (ví dụ ETH và USDC) và một công thức tự định giá. Phổ biến nhất là tích hằng số x · y = k: bạn bỏ USDC vào thì phải lấy ETH ra sao cho tích hai số dư không đổi (trừ phí). Bể càng sâu thì giá càng ít nhúc nhích khi có lệnh lớn.',
            en: 'A decentralized exchange like Uniswap does not match buyers with sellers. Instead a pool holds two tokens (say ETH and USDC) and a formula sets the price. The most common is the constant product x · y = k: put USDC in and you must take ETH out so the product of the two reserves stays the same (minus fees). The deeper the pool, the less the price moves for a big order.',
            zh: 'Uniswap 等去中心化交易所不撮合买卖双方，而是由一个装有两种代币（如 ETH 和 USDC）的资金池和一个公式来定价。最常见的是恒定乘积 x · y = k：投入 USDC，就要取出 ETH，使两种储备的乘积保持不变（扣除手续费）。资金池越深，大额订单对价格的影响越小。',
          })}
        </p>
        <Formula>{`Δy = y · Δx·(1−f) / (x + Δx·(1−f))        ${tx({ vi: 'giá biên', en: 'marginal price', zh: '边际价格' })} = x / y`}</Formula>
      </Explain>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <SectionCard
          className="xl:col-span-7"
          icon={<ArrowLeftRight className="w-5 h-5 text-[#146EBE]" />}
          title={tx({ vi: 'Bể tích hằng số x · y = k', en: 'Constant-product pool x · y = k', zh: '恒定乘积资金池 x · y = k' })}
          right={<Seg size="xs" value={pair} onChange={setPair} options={(['ETH', 'BTC', 'ADA'] as Pair[]).map((p) => ({ id: p, label: `${p}/USDC` }))} />}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <LiveBadge live={live.pricesLive} />
            <span className="text-ink-600 dark:text-ink-300">
              {tx({ vi: 'Giá khởi điểm theo Binance:', en: 'Starting price from Binance:', zh: 'Binance 起始价格：' })} <strong className="tabular-nums">{fmtUsd(price)}</strong>
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Thanh khoản bể (TVL)', en: 'Pool liquidity (TVL)', zh: '资金池流动性 (TVL)' })} value={tvlPos} min={0} max={100} onChange={setTvlPos} display={fmtUsdCompact(tvl)} />
            <Slider label={tx({ vi: 'Lệnh mua (USDC)', en: 'Buy order (USDC)', zh: '买单 (USDC)' })} value={swapUsd} min={1_000} max={Math.max(10_000, Math.round(tvl * 0.4))} step={1_000} onChange={setSwapUsd} display={fmtUsd(swapUsd)} />
            <div className="rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 space-y-1.5">
              <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Bậc phí của bể', en: 'Pool fee tier', zh: '资金池费率档' })}</div>
              <Seg size="xs" value={feeTier} onChange={setFeeTier} options={FEE_TIERS.map((f) => ({ id: f, label: `${f}%` }))} />
            </div>
            <Slider label={tx({ vi: 'Trượt giá tối đa chấp nhận', en: 'Max slippage tolerance', zh: '最大可接受滑点' })} value={slippage} min={0.1} max={10} step={0.1} onChange={setSlippage} display={fmtPct(slippage, 1)} />
          </div>

          <LineChart
            ariaLabel={tx({ vi: 'Đường cong x·y=k và điểm trước, sau lệnh', en: 'x·y=k curve with the pool state before and after the trade', zh: 'x·y=k 曲线及交易前后状态' })}
            height={210}
            series={[{ points: curve, color: '#38BDF8', label: tx({ vi: 'x · y = k (trục ngang: USDC trong bể, trục dọc: token)', en: 'x · y = k (horizontal: USDC in pool, vertical: tokens)', zh: 'x · y = k（横轴：池中 USDC，纵轴：代币）' }) }]}
            dots={[
              { x: reserveUsdc, y: reserveTok, color: '#22C55E', label: tx({ vi: 'Trước', en: 'Before', zh: '之前' }) },
              { x: Math.min(curve[curve.length - 1][0], swap.newReserveA), y: Math.max(curve[curve.length - 1][1], swap.newReserveB), color: '#F43F5E', label: tx({ vi: 'Sau', en: 'After', zh: '之后' }) },
            ]}
            xFmt={(v) => fmtUsdCompact(v)}
            yFmt={(v) => fmtNum(v, v < 10 ? 2 : 0)}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Stat label={tx({ vi: 'Nhận về', en: 'You receive', zh: '实际收到' })} value={`${fmtNum(swap.amountOutB, pair === 'ADA' ? 0 : 4)} ${pair}`} />
            <Stat label={tx({ vi: 'Giá khớp bình quân', en: 'Average fill price', zh: '平均成交价' })} value={fmtUsd(execPriceUsd)} hint={`${tx({ vi: 'giá thị trường', en: 'market', zh: '市价' })} ${fmtUsd(price)}`} />
            <Stat label={tx({ vi: 'Tác động giá', en: 'Price impact', zh: '价格影响' })} value={fmtPct(swap.priceImpactPct)} tone={swap.priceImpactPct > 3 ? 'bad' : 'default'} />
            <Stat label={tx({ vi: 'Phí trả cho LP', en: 'Fee paid to LPs', zh: '支付给 LP 的费用' })} value={fmtUsd(swap.feePaidA)} />
            <Stat label={tx({ vi: 'Giá trong bể sau lệnh', en: 'Pool price after', zh: '交易后池内价格' })} value={fmtUsd(newSpotUsd)} hint={fmtPct((newSpotUsd / price - 1) * 100, 2, true)} />
            <Stat label={tx({ vi: 'Nhận tối thiểu', en: 'Minimum received', zh: '最少收到' })} value={`${fmtNum(swap.minReceivedB, pair === 'ADA' ? 0 : 4)} ${pair}`} hint={tx({ vi: 'thấp hơn thì lệnh hủy', en: 'below this the trade reverts', zh: '低于此值交易回滚' })} />
          </div>
          <TryIt>
            {tx({
              vi: 'Kéo lệnh mua lên 10% thanh khoản bể: tác động giá gần 10%. Giảm TVL xuống 1 triệu USD để thấy vì sao token ít thanh khoản bị "trượt giá" khủng khiếp. Sau lệnh, giá trong bể cao hơn Binance: đó là cơ hội cho người kinh doanh chênh lệch giá kéo giá về (bài 6).',
              en: 'Push the order to 10% of pool liquidity: the price impact approaches 10%. Drop TVL to $1M to see why thin tokens slip so badly. After the trade the pool price is above Binance: an opportunity for arbitrageurs to pull it back (lesson 6).',
              zh: '把买单拉到资金池流动性的 10%：价格影响接近 10%。把 TVL 降到 100 万美元，就能明白低流动性代币为何滑点惊人。交易后池内价格高于 Binance：这正是套利者把价格拉回的机会（第 6 课）。',
            })}
          </TryIt>
        </SectionCard>

        <SectionCard className="xl:col-span-5" title={tx({ vi: 'Lệnh bao nhiêu thì trượt bao nhiêu?', en: 'How much does size cost?', zh: '订单多大，滑点多大？' })}>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: `Bể ${pair}/USDC hiện tại, phí ${feeTier}%. Tác động giá chưa gồm phí.`, en: `Current ${pair}/USDC pool, ${feeTier}% fee. Price impact excludes the fee.`, zh: `当前 ${pair}/USDC 资金池，费率 ${feeTier}%。价格影响不含手续费。` })}
          </p>
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-1.5">{tx({ vi: 'Lệnh / một bên bể', en: 'Order / one side', zh: '订单 / 单边储备' })}</th>
                <th className="py-1.5 text-right">USDC</th>
                <th className="py-1.5 text-right">{tx({ vi: 'Tác động giá', en: 'Price impact', zh: '价格影响' })}</th>
              </tr>
            </thead>
            <tbody>
              {impactTable.map((r) => (
                <tr key={r.pct} className="border-b border-paper-100 dark:border-ink-900">
                  <td className="py-1.5">{fmtPct(r.pct, 1)}</td>
                  <td className="py-1.5 text-right">{fmtUsdCompact(r.amt)}</td>
                  <td className={`py-1.5 text-right font-bold ${r.impact > 5 ? 'text-red-600' : r.impact > 1 ? 'text-amber-600' : 'text-emerald-600'}`}>{fmtPct(r.impact)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Panel title={tx({ vi: 'Trượt giá và tác động giá khác nhau', en: 'Slippage versus price impact', zh: '滑点与价格影响的区别' })}>
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
              {tx({
                vi: 'Tác động giá là phần giá xấu đi do chính lệnh của bạn, biết trước khi gửi. Trượt giá tối đa là mức xấu thêm bạn chấp nhận nếu trong lúc chờ khớp có lệnh khác chen vào. Đặt trượt giá quá rộng là mời bot MEV kẹp lệnh (bài 6).',
                en: 'Price impact is how much your own order moves the price, known before you send it. Max slippage is how much worse you accept if other trades land first. Setting it too wide invites MEV bots to sandwich you (lesson 6).',
                zh: '价格影响是你自己的订单造成的价格变化，发送前即可知道。最大滑点是你能接受的、在等待成交期间被他人抢先造成的额外损失。设得过宽会招来 MEV 机器人夹击（第 6 课）。',
              })}
            </p>
          </Panel>
        </SectionCard>
      </div>

      <SectionCard icon={<Scale className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'StableSwap của Curve: vì sao đổi stablecoin gần như không trượt giá', en: 'Curve StableSwap: why stablecoin swaps barely slip', zh: 'Curve StableSwap：稳定币兑换为何几乎无滑点' })}>
        <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
          {tx({
            vi: 'Hai đồng USDC và USDT gần như luôn bằng 1 USD. Curve pha đường thẳng x + y = D (không trượt giá) với x · y = k (luôn còn thanh khoản) bằng hệ số khuếch đại A. A càng lớn, vùng phẳng quanh tỷ giá 1:1 càng rộng. Đổi lại, khi một đồng mất chốt, bể sẽ dồn đầy đồng xấu rất nhanh (bài 5).',
            en: 'USDC and USDT are almost always worth $1. Curve blends the straight line x + y = D (no slippage) with x · y = k (always liquid) using an amplification factor A. The larger A, the wider the flat zone around 1:1. The flip side: when one coin depegs, the pool fills up with the bad coin very quickly (lesson 5).',
            zh: 'USDC 和 USDT 几乎总是等于 1 美元。Curve 用放大系数 A 把直线 x + y = D（无滑点）与 x · y = k（始终有流动性）结合起来。A 越大，1:1 附近的平坦区越宽。代价是一旦某个币脱锚，资金池会很快被劣币填满（第 5 课）。',
          })}
        </p>
        <Formula>{'A·n^n·Σx + D = A·D·n^n + D^(n+1) / (n^n·Πx)      (n = 2)'}</Formula>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Hệ số khuếch đại A', en: 'Amplification A', zh: '放大系数 A' })} value={amp} min={1} max={2000} onChange={setAmp} display={fmtNum(amp, 0)} />
            <Slider label={tx({ vi: 'Đổi USDC lấy USDT (bể 10 triệu mỗi bên)', en: 'Swap USDC for USDT (pool $10M per side)', zh: '用 USDC 兑换 USDT（每边 1000 万美元）' })} value={stableTrade} min={10_000} max={8_000_000} step={10_000} onChange={setStableTrade} display={fmtUsd(stableTrade)} />
            <div className="grid grid-cols-2 gap-2">
              <Stat label={`StableSwap (A=${amp})`} value={`${fmtUsd(stableCmp.ss.amountOut)}`} hint={`${tx({ vi: 'tác động', en: 'impact', zh: '影响' })} ${fmtPct(stableCmp.ss.priceImpactPct, 3)}`} tone="good" />
              <Stat label="x · y = k" value={`${fmtUsd(stableCmp.cp.amountOutB)}`} hint={`${tx({ vi: 'tác động', en: 'impact', zh: '影响' })} ${fmtPct(stableCmp.cp.priceImpactPct)}`} tone="bad" />
            </div>
            <p className="text-[11px] text-ink-500">
              {tx({ vi: `Chênh lệch: ${fmtUsd(stableCmp.ss.amountOut - stableCmp.cp.amountOutB)} cho cùng một lệnh. Phí 0,04% ở cả hai bể.`, en: `Difference: ${fmtUsd(stableCmp.ss.amountOut - stableCmp.cp.amountOutB)} for the same order. 0.04% fee in both pools.`, zh: `同一订单相差 ${fmtUsd(stableCmp.ss.amountOut - stableCmp.cp.amountOutB)}。两个池子费率均为 0.04%。` })}
            </p>
          </div>
          <LineChart
            ariaLabel={tx({ vi: 'So sánh hình dạng đường cong', en: 'Curve shape comparison', zh: '曲线形状对比' })}
            height={220}
            yMin={0}
            yMax={200}
            series={[
              { points: shapeCurves.cp, color: '#38BDF8', label: 'x · y = k' },
              { points: shapeCurves.ss, color: '#22C55E', label: `StableSwap A=${amp}`, width: 2.8 },
              { points: shapeCurves.line, color: '#94A3B8', label: 'x + y = D', dashed: true, width: 1.4 },
            ]}
            xFmt={(v) => fmtNum(v, 0)}
            yFmt={(v) => fmtNum(v, 0)}
          />
        </div>
      </SectionCard>

      <TriQuiz items={DEFI_QUIZZES.amm} onPass={onPass} done={done} />
    </div>
  );
};

/* ═══════════════════════════ Bài 2: LP ═══════════════════════════ */

export const LpModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [asset, setAsset] = useState<'ETH' | 'BTC'>('ETH');
  const [poolId, setPoolId] = useState<string>('sample');
  const [tvl, setTvl] = useState(50_000_000);
  const [volume, setVolume] = useState(30_000_000);
  const [feeTier, setFeeTier] = useState<number>(0.05);
  const [deposit, setDeposit] = useState(10_000);
  const [priceChange, setPriceChange] = useState(30);
  const [days, setDays] = useState(30);
  const [v3, setV3] = useState(true);
  const [lower, setLower] = useState(-20);
  const [upper, setUpper] = useState(25);

  const realPools = useMemo(() => pickLpPools(live.yields, asset), [live.yields, asset]);

  const applyPool = (id: string) => {
    setPoolId(id);
    const p = realPools.find((x) => x.pool === id || `${x.project}-${x.symbol}-${x.chain}` === id);
    if (!p) {
      setTvl(50_000_000);
      setVolume(30_000_000);
      setFeeTier(0.05);
      return;
    }
    const fee = feeTierFromMeta(p.meta) ?? (p.project.includes('v2') ? 0.3 : 0.05);
    setTvl(Math.max(1e6, p.tvl));
    setFeeTier(fee);
    const vol = p.volume1d && p.volume1d > 0 ? p.volume1d : ((p.apyBase ?? 0) / 100) * p.tvl / 365 / (fee / 100);
    setVolume(Math.max(0, Math.round(vol)));
  };

  const il = useMemo(
    () =>
      computeImpermanentLossAndNetReturn({
        initialDepositUsd: deposit,
        priceChangePct: priceChange,
        poolTvlUsd: tvl,
        dailyVolumeUsd: volume,
        feeTierPct: feeTier,
        holdingDays: days,
        concentratedMode: v3,
        lowerBoundPct: lower,
        upperBoundPct: upper,
      }),
    [deposit, priceChange, tvl, volume, feeTier, days, v3, lower, upper],
  );
  const v2Ref = useMemo(
    () => computeImpermanentLossAndNetReturn({ initialDepositUsd: deposit, priceChangePct: priceChange, poolTvlUsd: tvl, dailyVolumeUsd: volume, feeTierPct: feeTier, holdingDays: days }),
    [deposit, priceChange, tvl, volume, feeTier, days],
  );
  const curve = useMemo(() => lpValueCurve({ depositUsd: deposit, lowerBoundPct: lower, upperBoundPct: upper }), [deposit, lower, upper]);
  const p0 = live.prices[asset];
  const r = 1 + priceChange / 100;
  const baseApr = ((volume * (feeTier / 100) * 365) / Math.max(1, tvl)) * 100;

  useEffect(() => {
    onSummary(
      `LP ${asset}/USDC: deposit ${fmtUsd(deposit)}, pool TVL ${fmtUsdCompact(tvl)}, 24h volume ${fmtUsdCompact(volume)}, fee ${feeTier}%, price change ${priceChange}% over ${days}d. ${v3 ? `Uniswap v3 range ${lower}%..+${upper}% (capital efficiency ${il.capitalEfficiencyMultiplier}x, time in range ${il.timeInRangePct}%)` : 'Uniswap v2 full range'}. IL ${fmtPct(v3 ? il.concentratedIlPct : il.standardIlPct)}, fees ${fmtUsd(il.cumulativeFeesUsd)}, net vs HODL ${fmtPct(il.netVsHodlPct, 2, true)}.`,
    );
  }, [asset, deposit, tvl, volume, feeTier, priceChange, days, v3, lower, upper, il, onSummary]);

  return (
    <div className="space-y-5">
      <Explain title={tx({ vi: 'Làm nhà tạo lập thị trường: lời từ phí, lỗ từ tổn thất tạm thời', en: 'Being a market maker: fees in, impermanent loss out', zh: '做市商：赚手续费，承担无常损失' })}>
        <p>
          {tx({
            vi: 'Bạn gửi cả ETH và USDC vào bể để người khác giao dịch, đổi lại nhận phần phí của mỗi lệnh. Nhưng bể luôn bán phần đang tăng giá và mua phần đang giảm, nên khi rút ra bạn thường có ít hơn so với cứ giữ nguyên hai token: đó là tổn thất tạm thời (IL). Uniswap v3 cho phép dồn vốn vào một khoảng giá [Pa, Pb]: phí nhân lên nhiều lần nhưng IL cũng vậy, và ra khỏi khoảng thì không còn phí.',
            en: 'You deposit both ETH and USDC so others can trade, and earn a share of every fee. But the pool always sells what is rising and buys what is falling, so on withdrawal you usually hold less than if you had just kept the tokens: impermanent loss (IL). Uniswap v3 lets you concentrate capital in a price range [Pa, Pb]: fees multiply, but so does IL, and outside the range you earn nothing.',
            zh: '你把 ETH 和 USDC 同时存入资金池供他人交易，从每笔交易中分得手续费。但资金池总是卖出上涨的、买入下跌的，所以取出时通常比单纯持有两种代币要少：这就是无常损失（IL）。Uniswap v3 允许把资金集中在价格区间 [Pa, Pb] 内：手续费成倍增加，无常损失也是，出界后则没有手续费。',
          })}
        </p>
        <Formula>{`IL(v2) = 2√r / (1 + r) − 1\nv3: L = V / (2√P − √Pa − P/√Pb),  x = L(1/√P − 1/√Pb),  y = L(√P − √Pa)`}</Formula>
      </Explain>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <SectionCard
          className="xl:col-span-5"
          icon={<Droplets className="w-5 h-5 text-[#146EBE]" />}
          title={tx({ vi: 'Thiết lập vị thế', en: 'Set up the position', zh: '设置仓位' })}
          right={<Seg size="xs" value={asset} onChange={(a) => { setAsset(a); setPoolId('sample'); }} options={[{ id: 'ETH', label: 'ETH/USDC' }, { id: 'BTC', label: 'BTC/USDC' }]} />}
        >
          <label className="block text-xs space-y-1">
            <span className="flex items-center justify-between font-semibold text-ink-600 dark:text-ink-300">
              {tx({ vi: 'Lấy số liệu từ một bể thật (DefiLlama)', en: 'Load numbers from a real pool (DefiLlama)', zh: '载入真实资金池数据（DefiLlama）' })}
              <LiveBadge live={realPools.length > 0} />
            </span>
            <select value={poolId} onChange={(e) => applyPool(e.target.value)} className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-2 py-1.5 text-xs">
              <option value="sample">{tx({ vi: 'Bể mẫu: TVL 50 triệu USD, khối lượng 30 triệu/ngày, phí 0,05%', en: 'Sample pool: $50M TVL, $30M daily volume, 0.05% fee', zh: '示例池：TVL 5000 万美元，日成交 3000 万，费率 0.05%' })}</option>
              {realPools.map((p) => {
                const id = p.pool || `${p.project}-${p.symbol}-${p.chain}`;
                return (
                  <option key={id} value={id}>
                    {projectLabel(p.project)} · {p.symbol} {p.meta ? `(${p.meta})` : ''} · {p.chain} · TVL {fmtUsdCompact(p.tvl)} · APY {fmtPct(p.apyBase ?? 0, 1)}
                  </option>
                );
              })}
            </select>
          </label>
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Vốn nạp', en: 'Deposit', zh: '存入资金' })} value={deposit} min={500} max={200_000} step={500} onChange={setDeposit} display={fmtUsd(deposit)} />
            <Slider label={tx({ vi: `Giá ${asset} thay đổi`, en: `${asset} price change`, zh: `${asset} 价格变化` })} value={priceChange} min={-80} max={300} onChange={setPriceChange} display={fmtPct(priceChange, 0, true)} hint={`${fmtUsd(p0)} → ${fmtUsd(p0 * r)}`} />
            <Slider label={tx({ vi: 'Thời gian giữ', en: 'Holding period', zh: '持有期' })} value={days} min={1} max={365} onChange={setDays} display={`${days} ${tx({ vi: 'ngày', en: 'days', zh: '天' })}`} />
            <Slider label={tx({ vi: 'Khối lượng 24h của bể', en: 'Pool 24h volume', zh: '资金池 24h 成交量' })} value={volume} min={0} max={Math.max(50_000_000, tvl * 3)} step={100_000} onChange={setVolume} display={fmtUsdCompact(volume)} hint={`TVL ${fmtUsdCompact(tvl)} · ${tx({ vi: 'phí', en: 'fee', zh: '费率' })} ${feeTier}% · APR v2 ${fmtPct(baseApr, 1)}`} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Seg value={v3 ? 'v3' : 'v2'} onChange={(v) => setV3(v === 'v3')} options={[{ id: 'v2', label: tx({ vi: 'v2: toàn dải giá', en: 'v2: full range', zh: 'v2：全区间' }) }, { id: 'v3', label: tx({ vi: 'v3: khoảng tập trung', en: 'v3: concentrated', zh: 'v3：集中区间' }) }]} />
            <Seg size="xs" value={feeTier} onChange={setFeeTier} options={FEE_TIERS.map((f) => ({ id: f, label: `${f}%` }))} />
          </div>
          {v3 && (
            <div className="grid sm:grid-cols-2 gap-2">
              <Slider label={tx({ vi: 'Cận dưới Pa', en: 'Lower bound Pa', zh: '下限 Pa' })} value={lower} min={-90} max={-1} onChange={setLower} display={`${fmtPct(lower, 0)} · ${fmtUsd(p0 * (1 + lower / 100))}`} />
              <Slider label={tx({ vi: 'Cận trên Pb', en: 'Upper bound Pb', zh: '上限 Pb' })} value={upper} min={1} max={400} onChange={setUpper} display={`+${fmtPct(upper, 0)} · ${fmtUsd(p0 * (1 + upper / 100))}`} />
            </div>
          )}
        </SectionCard>

        <SectionCard className="xl:col-span-7" title={tx({ vi: 'Kết quả sau khi rút', en: 'Result on withdrawal', zh: '取出时的结果' })}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label={tx({ vi: 'Nếu cứ giữ (HODL)', en: 'If held (HODL)', zh: '若持有 (HODL)' })} value={fmtUsd(il.hodlValueUsd)} />
            <Stat label={tx({ vi: 'Vị thế LP (chưa phí)', en: 'LP value (no fees)', zh: 'LP 价值（不含费）' })} value={fmtUsd(il.lpNoFeesUsd)} />
            <Stat label={tx({ vi: 'Tổn thất tạm thời', en: 'Impermanent loss', zh: '无常损失' })} value={fmtPct(v3 ? il.concentratedIlPct : il.standardIlPct)} tone="bad" hint={v3 ? `v2: ${fmtPct(il.standardIlPct)}` : undefined} />
            <Stat label={tx({ vi: 'Phí thu được', en: 'Fees earned', zh: '已赚手续费' })} value={fmtUsd(il.cumulativeFeesUsd)} tone="good" hint={`APR ${fmtPct(il.estimatedFeeAprPct, 1)}`} />
            <Stat label={tx({ vi: 'LP + phí so với HODL', en: 'LP + fees vs HODL', zh: 'LP + 费用 vs HODL' })} value={fmtUsd(il.netVsHodlUsd)} tone={toneOf(il.netVsHodlUsd)} hint={fmtPct(il.netVsHodlPct, 2, true)} />
            <Stat label={tx({ vi: 'Hòa vốn IL sau', en: 'IL breakeven after', zh: '弥补无常损失需' })} value={il.breakevenDays === null ? tx({ vi: 'Không hòa', en: 'Never', zh: '无法回本' }) : `${fmtNum(il.breakevenDays, 0)} ${tx({ vi: 'ngày', en: 'days', zh: '天' })}`} />
            {v3 && <Stat label={tx({ vi: 'Hiệu quả vốn', en: 'Capital efficiency', zh: '资本效率' })} value={`${fmtNum(il.capitalEfficiencyMultiplier, 2)}×`} hint={tx({ vi: 'so với v2 cùng vốn', en: 'vs v2, same capital', zh: '相比同资金 v2' })} />}
            {v3 && <Stat label={tx({ vi: 'Thời gian trong khoảng', en: 'Time in range', zh: '区间内时间' })} value={fmtPct(il.timeInRangePct, 0)} tone={il.inRange ? 'good' : 'bad'} hint={il.inRange ? tx({ vi: 'đang trong khoảng', en: 'in range now', zh: '当前在区间内' }) : tx({ vi: 'đã ra khỏi khoảng', en: 'out of range', zh: '已出界' })} />}
          </div>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Lúc rút bạn cầm:', en: 'On withdrawal you hold:', zh: '取出时持有：' })} <strong className="tabular-nums">{fmtNum(il.endTokenUnits / p0, 4)} {asset}</strong> + <strong className="tabular-nums">{fmtUsd(il.endUsdc)}</strong> USDC
            {v3 && (
              <span className="block mt-1">
                {tx({ vi: `Cùng kịch bản với v2 toàn dải: LP + phí so với HODL ${fmtPct(v2Ref.netVsHodlPct, 2, true)}.`, en: `Same scenario in v2 full range: LP + fees vs HODL ${fmtPct(v2Ref.netVsHodlPct, 2, true)}.`, zh: `同一情景下 v2 全区间：LP + 费用 vs HODL ${fmtPct(v2Ref.netVsHodlPct, 2, true)}。` })}
              </span>
            )}
          </p>
          <LineChart
            ariaLabel={tx({ vi: 'Giá trị vị thế theo giá', en: 'Position value by price', zh: '仓位价值随价格变化' })}
            height={230}
            logX
            series={[
              { points: curve.map((c) => [c.r, c.hodl]), color: '#94A3B8', label: tx({ vi: 'Giữ 50/50 (HODL)', en: 'Hold 50/50 (HODL)', zh: '持有 50/50 (HODL)' }), dashed: true },
              { points: curve.map((c) => [c.r, c.v2]), color: '#38BDF8', label: 'LP v2' },
              ...(v3 ? [{ points: curve.map((c) => [c.r, c.v3] as [number, number]), color: '#A855F7', label: `LP v3 [${lower}%, +${upper}%]`, width: 2.8 }] : []),
            ]}
            vMarkers={[
              { x: Math.min(3, Math.max(0.25, r)), label: tx({ vi: 'Giá lúc rút', en: 'Exit price', zh: '取出价' }), color: '#F43F5E' },
              ...(v3 ? [{ x: Math.max(0.25, 1 + lower / 100), label: 'Pa', color: '#A855F7' }, { x: Math.min(3, 1 + upper / 100), label: 'Pb', color: '#A855F7' }] : []),
            ]}
            xFmt={(v) => `${fmtNum(v, 2)}×`}
            yFmt={(v) => fmtUsdCompact(v)}
          />
          <TryIt>
            {tx({
              vi: 'Bật v3 và thu hẹp khoảng xuống ±5%: phí tăng vọt, nhưng chỉ cần giá đi 10% là vị thế văng khỏi khoảng, đường tím nằm dưới hẳn đường HODL. Chọn một bể thật để xem phí thật có đủ bù IL không.',
              en: 'Turn on v3 and narrow the range to ±5%: fees soar, but a 10% move knocks the position out of range and the purple line sinks well below HODL. Pick a real pool to see whether real fees cover IL.',
              zh: '开启 v3 并把区间收窄到 ±5%：手续费暴涨，但价格只要走 10% 仓位就会出界，紫线远低于 HODL。选一个真实资金池，看看真实手续费能否弥补无常损失。',
            })}
          </TryIt>
          <p className="text-[11px] text-ink-500">
            {tx({ vi: `IL chuẩn tham khảo: giá ×1,25 → ${fmtPct(standardImpermanentLoss(1.25) * 100)}, ×2 → ${fmtPct(standardImpermanentLoss(2) * 100)}, ×5 → ${fmtPct(standardImpermanentLoss(5) * 100)}. Phí v3 giả định giá đi đều từ giá vào tới giá rút.`, en: `Reference v2 IL: price ×1.25 → ${fmtPct(standardImpermanentLoss(1.25) * 100)}, ×2 → ${fmtPct(standardImpermanentLoss(2) * 100)}, ×5 → ${fmtPct(standardImpermanentLoss(5) * 100)}. v3 fees assume the price moves steadily from entry to exit.`, zh: `v2 无常损失参考：价格 ×1.25 → ${fmtPct(standardImpermanentLoss(1.25) * 100)}，×2 → ${fmtPct(standardImpermanentLoss(2) * 100)}，×5 → ${fmtPct(standardImpermanentLoss(5) * 100)}。v3 手续费假设价格从入场到退出匀速变动。` })}
          </p>
        </SectionCard>
      </div>

      <TriQuiz items={DEFI_QUIZZES.lp} onPass={onPass} done={done} />
    </div>
  );
};
