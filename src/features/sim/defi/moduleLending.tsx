/**
 * Bài 3: cho vay thế chấp, lãi suất gấp khúc, Health Factor, vòng lặp đòn bẩy và thanh lý.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Gavel, Landmark, ShieldAlert } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { computeKinkedInterestRate, evaluateLendingPosition, generateKinkedRateCurve, healthFactorCurve, simulateLiquidation } from '../defiModelsService.ts';
import { DEFI_QUIZZES } from './defiLabContent.ts';
import { Explain, fmtNum, fmtPct, fmtUsd, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from './defiLabUi.tsx';
import { pickLendingPools, projectLabel } from './useDefiLive.ts';
import type { ModuleProps } from './modulesAmm.tsx';

type Asset = 'ETH' | 'BTC' | 'ADA';

/** Tham số rủi ro minh họa (gần Aave v3 cho ETH/BTC, gần Liqwid cho ADA); có thể khác mức đang áp dụng. */
export const COLLATERAL_PARAMS: Record<Asset, { ltv: number; lt: number; bonus: number; venue: string }> = {
  ETH: { ltv: 80, lt: 83, bonus: 5, venue: 'Aave v3' },
  BTC: { ltv: 73, lt: 78, bonus: 5, venue: 'Aave v3' },
  ADA: { ltv: 60, lt: 65, bonus: 10, venue: 'Liqwid' },
};

type RatePreset = 'stable' | 'volatile' | 'custom';
const RATE_PRESETS: Record<Exclude<RatePreset, 'custom'>, { opt: number; base: number; s1: number; s2: number; rf: number }> = {
  stable: { opt: 90, base: 0, s1: 6, s2: 40, rf: 10 },
  volatile: { opt: 80, base: 0, s1: 3, s2: 80, rf: 15 },
};

export const LendingModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [asset, setAsset] = useState<Asset>('ETH');
  const [amount, setAmount] = useState(5);
  const [borrow, setBorrow] = useState(() => Math.round(5 * live.prices.ETH * 0.45));
  const [loops, setLoops] = useState(0);
  const [util, setUtil] = useState(78);
  const [preset, setPreset] = useState<RatePreset>('stable');
  const [model, setModel] = useState(RATE_PRESETS.stable);
  const [shock, setShock] = useState(-35);

  const price = live.prices[asset];
  const params = COLLATERAL_PARAMS[asset];
  const rate = useMemo(() => computeKinkedInterestRate({ utilizationPct: util, optimalUtilPct: model.opt, baseRatePct: model.base, slope1Pct: model.s1, slope2Pct: model.s2, reserveFactorPct: model.rf }), [util, model]);
  const rateCurve = useMemo(() => generateKinkedRateCurve(model.opt, { baseRatePct: model.base, slope1Pct: model.s1, slope2Pct: model.s2, reserveFactorPct: model.rf }), [model]);

  // Lãi suất gửi tài sản thế chấp: ETH/BTC/ADA thường rất thấp, giả định 1,5%/0,5%/2%.
  const collateralSupplyApy = asset === 'ETH' ? 1.5 : asset === 'BTC' ? 0.5 : 2;
  const pos = useMemo(
    () => evaluateLendingPosition({ collateralAmount: amount, collateralPriceUsd: price, maxLtvPct: params.ltv, liqThresholdPct: params.lt, borrowAmountUsd: borrow, supplyApyPct: collateralSupplyApy, borrowApyPct: rate.borrowApyPct, loopCount: loops }),
    [amount, price, params, borrow, collateralSupplyApy, rate.borrowApyPct, loops],
  );
  const units = pos.collateralValueUsd / price;
  const maxBorrowBase = amount * price * (params.ltv / 100);
  const overLtv = borrow > maxBorrowBase;

  const hfCurve = useMemo(() => {
    const prices = Array.from({ length: 61 }, (_, i) => price * (0.2 + (1.3 * i) / 60));
    return healthFactorCurve(units, pos.totalBorrowUsd, params.lt, prices).map((p) => [p.price, p.hf] as [number, number]);
  }, [price, units, pos.totalBorrowUsd, params.lt]);

  const shockedPrice = price * (1 + shock / 100);
  const liq = useMemo(() => simulateLiquidation({ collateralUnits: units, priceUsd: shockedPrice, debtUsd: pos.totalBorrowUsd, liqThresholdPct: params.lt, liquidationBonusPct: params.bonus }), [units, shockedPrice, pos.totalBorrowUsd, params]);
  const hfAtShock = pos.totalBorrowUsd > 0 ? (units * shockedPrice * (params.lt / 100)) / pos.totalBorrowUsd : 99.9;

  const realLending = useMemo(() => pickLendingPools(live.yields, 5), [live.yields]);

  useEffect(() => {
    onSummary(
      `Lending: collateral ${fmtNum(amount, 4)} ${asset} at ${fmtUsd(price)} (LTV max ${params.ltv}%, liquidation threshold ${params.lt}%, bonus ${params.bonus}%), borrow ${fmtUsd(borrow)} USDC, loops ${loops} (leverage ${pos.effectiveLeverage}x). Health Factor ${pos.healthFactor}, liquidation price ${fmtUsd(pos.liquidationPriceUsd)} (${fmtPct(pos.priceDropToLiqPct, 1)} away). Borrow APY ${rate.borrowApyPct}% at utilization ${util}% (kink ${model.opt}%). Net APY on equity ${pos.netApyPct}%. A ${shock}% price shock gives HF ${fmtNum(hfAtShock, 2)}${liq.steps.length ? `, liquidated ${liq.steps.length} time(s), penalty ${fmtUsd(liq.totalPenaltyUsd)}` : ''}.`,
    );
  }, [amount, asset, price, params, borrow, loops, pos, rate.borrowApyPct, util, model.opt, shock, hfAtShock, liq, onSummary]);

  const tierStyle: Record<typeof pos.riskTier, string> = {
    safe: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300',
    moderate: 'border-sky-300 bg-sky-50 text-sky-800 dark:bg-sky-950/30 dark:border-sky-800 dark:text-sky-300',
    warning: 'border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300',
    liquidatable: 'border-red-400 bg-red-50 text-red-800 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300',
  };
  const tierLabel = {
    safe: tx({ vi: 'An toàn', en: 'Safe', zh: '安全' }),
    moderate: tx({ vi: 'Vừa phải', en: 'Moderate', zh: '适中' }),
    warning: tx({ vi: 'Nguy hiểm', en: 'Danger', zh: '危险' }),
    liquidatable: tx({ vi: 'Đang bị thanh lý', en: 'Liquidatable', zh: '可被清算' }),
  }[pos.riskTier];

  return (
    <div className="space-y-5">
      <Explain title={tx({ vi: 'Vay thế chấp trên Aave: không cần hồ sơ, chỉ cần tài sản', en: 'Borrowing on Aave: no paperwork, just collateral', zh: '在 Aave 抵押借款：无需资料，只需抵押品' })}>
        <p>
          {tx({
            vi: 'Bạn gửi ETH làm tài sản thế chấp và vay USDC tối đa theo LTV (ví dụ 80% giá trị). Lãi suất không do ai quyết định: nó tự lên xuống theo tỷ lệ sử dụng vốn U của bể. Nếu giá ETH giảm khiến Health Factor dưới 1, bất kỳ ai cũng có thể trả hộ một phần nợ và lấy ETH của bạn với giá rẻ hơn khoảng 5% (thưởng thanh lý). Không có cuộc gọi nhắc nợ nào cả.',
            en: 'You deposit ETH as collateral and borrow USDC up to the LTV (say 80% of its value). No one sets the rate: it moves with the pool utilization U. If ETH falls and your Health Factor drops below 1, anyone can repay part of your debt and take your ETH at about a 5% discount (the liquidation bonus). There is no margin call.',
            zh: '你存入 ETH 作为抵押，按 LTV（如价值的 80%）借出 USDC。利率不由任何人决定，而是随资金池利用率 U 自动变化。若 ETH 下跌使健康因子低于 1，任何人都可代还部分债务，并以约 5% 的折扣（清算奖励）拿走你的 ETH。不会有追加保证金通知。',
          })}
        </p>
        <Formula>{`HF = Σ(${tx({ vi: 'thế chấp', en: 'collateral', zh: '抵押' })} × LT) / ${tx({ vi: 'nợ', en: 'debt', zh: '债务' })}        ${tx({ vi: 'giá thanh lý', en: 'liquidation price', zh: '清算价' })} = ${tx({ vi: 'nợ', en: 'debt', zh: '债务' })} / (${tx({ vi: 'số coin', en: 'coins', zh: '币数' })} × LT)\nU ≤ U*: r = base + slope1·U/U*      U > U*: r = base + slope1 + slope2·(U − U*)/(1 − U*)`}</Formula>
      </Explain>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <SectionCard className="xl:col-span-5" icon={<Landmark className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Đường lãi suất gấp khúc', en: 'Kinked interest rate curve', zh: '拐点利率曲线' })}>
          <Seg
            size="xs"
            value={preset}
            onChange={(p) => {
              setPreset(p);
              if (p !== 'custom') setModel(RATE_PRESETS[p]);
            }}
            options={[
              { id: 'stable', label: tx({ vi: 'Stablecoin (U* 90%)', en: 'Stablecoin (U* 90%)', zh: '稳定币 (U* 90%)' }) },
              { id: 'volatile', label: tx({ vi: 'Tài sản biến động (U* 80%)', en: 'Volatile asset (U* 80%)', zh: '波动资产 (U* 80%)' }) },
              { id: 'custom', label: tx({ vi: 'Tự chỉnh', en: 'Custom', zh: '自定义' }) },
            ]}
          />
          <Slider label={tx({ vi: 'Tỷ lệ sử dụng vốn U', en: 'Utilization U', zh: '资金利用率 U' })} value={util} min={0} max={100} onChange={setUtil} display={fmtPct(util, 0)} />
          {preset === 'custom' && (
            <div className="grid grid-cols-2 gap-2">
              <Slider label="U*" value={model.opt} min={50} max={95} onChange={(v) => setModel((m) => ({ ...m, opt: v }))} display={fmtPct(model.opt, 0)} />
              <Slider label="slope1" value={model.s1} min={0} max={20} step={0.5} onChange={(v) => setModel((m) => ({ ...m, s1: v }))} display={fmtPct(model.s1, 1)} />
              <Slider label="slope2" value={model.s2} min={5} max={300} step={5} onChange={(v) => setModel((m) => ({ ...m, s2: v }))} display={fmtPct(model.s2, 0)} />
              <Slider label={tx({ vi: 'Phí dự trữ', en: 'Reserve factor', zh: '储备系数' })} value={model.rf} min={0} max={50} onChange={(v) => setModel((m) => ({ ...m, rf: v }))} display={fmtPct(model.rf, 0)} />
            </div>
          )}
          <LineChart
            ariaLabel={tx({ vi: 'Lãi suất vay và gửi theo tỷ lệ sử dụng vốn', en: 'Borrow and supply rate by utilization', zh: '借款与存款利率随利用率变化' })}
            height={200}
            series={[
              { points: rateCurve.map((p) => [p.utilizationPct, p.borrowApyPct]), color: '#F43F5E', label: tx({ vi: 'Lãi vay', en: 'Borrow APY', zh: '借款 APY' }) },
              { points: rateCurve.map((p) => [p.utilizationPct, p.supplyApyPct]), color: '#22C55E', label: tx({ vi: 'Lãi gửi', en: 'Supply APY', zh: '存款 APY' }) },
            ]}
            vMarkers={[
              { x: model.opt, label: `U* ${model.opt}%`, color: '#94A3B8' },
              { x: util, label: `U ${util}%`, color: '#146EBE' },
            ]}
            xFmt={(v) => `${fmtNum(v, 0)}%`}
            yFmt={(v) => `${fmtNum(v, 0)}%`}
          />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={tx({ vi: 'Lãi gửi USDC', en: 'USDC supply APY', zh: 'USDC 存款 APY' })} value={fmtPct(rate.supplyApyPct)} tone="good" />
            <Stat label={tx({ vi: 'Lãi vay USDC', en: 'USDC borrow APY', zh: 'USDC 借款 APY' })} value={fmtPct(rate.borrowApyPct)} tone={util > model.opt ? 'bad' : 'default'} />
          </div>
          {realLending.length > 0 && (
            <Panel title={<><span>{tx({ vi: 'Lãi gửi stablecoin thật hôm nay', en: 'Real stablecoin supply rates today', zh: '今日真实稳定币存款利率' })}</span> <LiveBadge live /></>}>
              <ul className="text-xs space-y-1 tabular-nums">
                {realLending.map((p) => (
                  <li key={p.pool || `${p.project}${p.symbol}${p.chain}`} className="flex justify-between gap-2">
                    <span className="truncate">
                      {projectLabel(p.project)} · {p.symbol} · {p.chain}
                    </span>
                    <span className="font-bold text-emerald-600 shrink-0">{fmtPct(p.apy ?? 0)}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[10px] text-ink-500">DefiLlama Yields</p>
            </Panel>
          )}
        </SectionCard>

        <SectionCard
          className="xl:col-span-7"
          icon={<ShieldAlert className="w-5 h-5 text-[#146EBE]" />}
          title={tx({ vi: 'Vị thế vay và Health Factor', en: 'Your loan and Health Factor', zh: '借款仓位与健康因子' })}
          right={<Seg size="xs" value={asset} onChange={(a) => { setAsset(a); setAmount(a === 'BTC' ? 0.25 : a === 'ADA' ? 30_000 : 5); setBorrow(Math.round((a === 'BTC' ? 0.25 : a === 'ADA' ? 30_000 : 5) * live.prices[a] * 0.4)); }} options={(['ETH', 'BTC', 'ADA'] as Asset[]).map((a) => ({ id: a, label: a }))} />}
        >
          <p className="text-[11px] text-ink-500">
            {tx({ vi: `Tham số minh họa kiểu ${params.venue}: LTV tối đa ${params.ltv}%, ngưỡng thanh lý ${params.lt}%, thưởng thanh lý ${params.bonus}%. Giá ${asset} theo Binance: ${fmtUsd(price)}.`, en: `Illustrative ${params.venue}-style parameters: max LTV ${params.ltv}%, liquidation threshold ${params.lt}%, liquidation bonus ${params.bonus}%. ${asset} price from Binance: ${fmtUsd(price)}.`, zh: `${params.venue} 风格示例参数：最高 LTV ${params.ltv}%，清算阈值 ${params.lt}%，清算奖励 ${params.bonus}%。Binance ${asset} 价格：${fmtUsd(price)}。` })}
          </p>
          <div className="grid sm:grid-cols-3 gap-2">
            <Slider
              label={tx({ vi: `Thế chấp (${asset})`, en: `Collateral (${asset})`, zh: `抵押 (${asset})` })}
              value={amount}
              min={asset === 'BTC' ? 0.01 : asset === 'ADA' ? 500 : 0.1}
              max={asset === 'BTC' ? 5 : asset === 'ADA' ? 500_000 : 100}
              step={asset === 'BTC' ? 0.01 : asset === 'ADA' ? 500 : 0.1}
              onChange={setAmount}
              display={`${fmtNum(amount, 2)} · ${fmtUsd(amount * price)}`}
            />
            <Slider label={tx({ vi: 'Vay (USDC)', en: 'Borrow (USDC)', zh: '借款 (USDC)' })} value={borrow} min={0} max={Math.max(1000, Math.round(amount * price))} step={100} onChange={setBorrow} display={fmtUsd(borrow)} hint={overLtv ? tx({ vi: 'Vượt LTV tối đa: giao thức sẽ từ chối', en: 'Above max LTV: the protocol would refuse', zh: '超过最高 LTV：协议会拒绝' }) : `${tx({ vi: 'tối đa', en: 'max', zh: '最高' })} ${fmtUsd(maxBorrowBase)}`} />
            <Slider label={tx({ vi: 'Vòng lặp đòn bẩy', en: 'Leverage loops', zh: '杠杆循环次数' })} value={loops} min={0} max={6} onChange={setLoops} display={`${loops} · ${fmtNum(pos.effectiveLeverage, 2)}×`} />
          </div>
          <div className={`rounded-xl border-2 p-3 flex flex-wrap items-center justify-between gap-3 ${tierStyle[pos.riskTier]}`}>
            <div>
              <div className="text-[11px] font-semibold uppercase">Health Factor</div>
              <div className="text-3xl font-extrabold tabular-nums">{pos.healthFactor >= 99 ? '∞' : fmtNum(pos.healthFactor, 2)}</div>
            </div>
            <div className="text-sm font-bold">{tierLabel}</div>
            <div className="text-xs text-right">
              {tx({ vi: 'Giá thanh lý', en: 'Liquidation price', zh: '清算价' })}: <strong className="tabular-nums">{pos.liquidationPriceUsd > 0 ? fmtUsd(pos.liquidationPriceUsd) : '—'}</strong>
              <br />
              {tx({ vi: 'Còn cách', en: 'Distance', zh: '距离' })}: <strong className="tabular-nums">{fmtPct(pos.priceDropToLiqPct, 1)}</strong>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label={tx({ vi: 'Tổng thế chấp', en: 'Total collateral', zh: '总抵押' })} value={fmtUsd(pos.collateralValueUsd)} />
            <Stat label={tx({ vi: 'Tổng nợ', en: 'Total debt', zh: '总债务' })} value={fmtUsd(pos.totalBorrowUsd)} />
            <Stat label="LTV" value={fmtPct(pos.currentLtvPct, 1)} tone={pos.currentLtvPct > params.ltv ? 'bad' : 'default'} />
            <Stat label={tx({ vi: 'Lãi ròng trên vốn', en: 'Net APY on equity', zh: '权益净 APY' })} value={fmtPct(pos.netApyPct, 2, true)} tone={pos.netApyPct >= 0 ? 'good' : 'bad'} />
          </div>
          <LineChart
            ariaLabel={tx({ vi: 'Health Factor theo giá tài sản thế chấp', en: 'Health Factor by collateral price', zh: '健康因子随抵押品价格变化' })}
            height={200}
            yMin={0}
            yMax={Math.min(10, Math.max(3, pos.healthFactor * 1.4))}
            series={[{ points: hfCurve, color: '#146EBE', label: tx({ vi: `HF theo giá ${asset}`, en: `HF by ${asset} price`, zh: `HF 随 ${asset} 价格` }) }]}
            hLines={[{ y: 1, label: 'HF = 1', color: '#EF4444' }]}
            vMarkers={[
              { x: price, label: tx({ vi: 'Giá hiện tại', en: 'Now', zh: '当前' }), color: '#22C55E' },
              ...(pos.liquidationPriceUsd > hfCurve[0][0] ? [{ x: pos.liquidationPriceUsd, label: tx({ vi: 'Thanh lý', en: 'Liquidation', zh: '清算' }), color: '#EF4444' }] : []),
            ]}
            xFmt={(v) => fmtUsd(v, 0)}
            yFmt={(v) => fmtNum(v, 1)}
          />
          <TryIt>
            {tx({
              vi: 'Tăng vòng lặp lên 3: lãi ròng có thể đẹp hơn khi lãi gửi cao hơn lãi vay, nhưng giá thanh lý nhảy sát giá hiện tại. Đẩy U vượt điểm gãy để thấy lãi vay bùng lên và lãi ròng chuyển âm.',
              en: 'Raise loops to 3: net yield can look better when supply beats borrow cost, but the liquidation price jumps close to the current price. Push U past the kink to watch borrow rates explode and net yield turn negative.',
              zh: '把循环次数加到 3：当存款利率高于借款利率时净收益更好看，但清算价逼近当前价格。把 U 推过拐点，看借款利率飙升、净收益转负。',
            })}
          </TryIt>
        </SectionCard>
      </div>

      <SectionCard icon={<Gavel className="w-5 h-5 text-red-600" />} title={tx({ vi: 'Một lần thanh lý diễn ra thế nào', en: 'What happens in a liquidation', zh: '一次清算是如何发生的' })}>
        <Slider label={tx({ vi: `Giá ${asset} đột ngột thay đổi`, en: `Sudden ${asset} price move`, zh: `${asset} 价格突然变化` })} value={shock} min={-90} max={0} onChange={setShock} display={`${fmtPct(shock, 0)} · ${fmtUsd(shockedPrice)}`} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'HF sau cú sốc', en: 'HF after shock', zh: '冲击后 HF' })} value={fmtNum(Math.min(99.9, hfAtShock), 2)} tone={hfAtShock < 1 ? 'bad' : 'good'} />
          <Stat label={tx({ vi: 'Nợ được trả hộ', en: 'Debt repaid by liquidators', zh: '清算人代还债务' })} value={fmtUsd(liq.totalRepaidUsd)} />
          <Stat label={tx({ vi: 'Thế chấp bị lấy', en: 'Collateral seized', zh: '被拿走的抵押品' })} value={fmtUsd(liq.totalSeizedUsd)} hint={`${fmtNum(units - liq.collateralUnitsAfter, 4)} ${asset}`} tone={liq.totalSeizedUsd > 0 ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Bạn mất thêm (thưởng thanh lý)', en: 'Extra loss (liquidation bonus)', zh: '额外损失（清算奖励）' })} value={fmtUsd(liq.totalPenaltyUsd)} tone={liq.totalPenaltyUsd > 0 ? 'bad' : 'default'} />
        </div>
        {liq.steps.length === 0 ? (
          <p className="text-sm text-emerald-700 dark:text-emerald-400 font-semibold">
            {hfAtShock >= 1 ? tx({ vi: 'Vị thế trụ được: HF vẫn từ 1 trở lên, không ai thanh lý được.', en: 'The position survives: HF stays at 1 or above, so no one can liquidate it.', zh: '仓位扛住了：HF 仍不低于 1，无人能清算。' }) : tx({ vi: 'Không có nợ để thanh lý.', en: 'There is no debt to liquidate.', zh: '没有可清算的债务。' })}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead>
                <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                  <th className="py-1.5">#</th>
                  <th className="py-1.5">{tx({ vi: 'HF trước', en: 'HF before', zh: '清算前 HF' })}</th>
                  <th className="py-1.5 text-right">{tx({ vi: 'Trả hộ nợ', en: 'Debt repaid', zh: '代还债务' })}</th>
                  <th className="py-1.5 text-right">{tx({ vi: 'Lấy thế chấp', en: 'Collateral taken', zh: '拿走抵押品' })}</th>
                  <th className="py-1.5 text-right">{tx({ vi: 'Thưởng người thanh lý', en: 'Liquidator bonus', zh: '清算人奖励' })}</th>
                  <th className="py-1.5 text-right">{tx({ vi: 'HF sau', en: 'HF after', zh: '清算后 HF' })}</th>
                </tr>
              </thead>
              <tbody>
                {liq.steps.map((st, i) => (
                  <tr key={i} className="border-b border-paper-100 dark:border-ink-900">
                    <td className="py-1.5">{i + 1}</td>
                    <td className="py-1.5 text-red-600 font-bold">{fmtNum(st.hfBefore, 3)}</td>
                    <td className="py-1.5 text-right">{fmtUsd(st.repaidUsd)}</td>
                    <td className="py-1.5 text-right">{fmtUsd(st.seizedUsd)}</td>
                    <td className="py-1.5 text-right text-red-600">{fmtUsd(st.bonusUsd)}</td>
                    <td className="py-1.5 text-right font-bold">{st.hfAfter >= 99 ? '∞' : fmtNum(st.hfAfter, 3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {liq.badDebtUsd > 0 && (
              <p className="mt-2 text-xs font-bold text-red-700">
                {tx({ vi: `Thế chấp không đủ trả nợ: ${fmtUsd(liq.badDebtUsd)} thành nợ xấu, giao thức (người gửi tiền) phải gánh.`, en: `Collateral cannot cover the debt: ${fmtUsd(liq.badDebtUsd)} becomes bad debt borne by the protocol and its depositors.`, zh: `抵押品不足以偿债：${fmtUsd(liq.badDebtUsd)} 成为坏账，由协议及存款人承担。` })}
              </p>
            )}
          </div>
        )}
        <p className="text-[11px] text-ink-500">
          {tx({ vi: 'Theo cơ chế Aave v3: mỗi lần người thanh lý trả tối đa 50% nợ (100% nếu HF dưới 0,95) và nhận tài sản thế chấp tương ứng cộng thưởng thanh lý.', en: 'Following Aave v3: each liquidation repays up to 50% of the debt (100% if HF is below 0.95) and the liquidator receives the matching collateral plus the bonus.', zh: '依照 Aave v3 机制：每次清算最多偿还 50% 债务（HF 低于 0.95 时为 100%），清算人获得对应抵押品外加奖励。' })}
        </p>
      </SectionCard>

      <TriQuiz items={DEFI_QUIZZES.lending} onPass={onPass} done={done} />
    </div>
  );
};
