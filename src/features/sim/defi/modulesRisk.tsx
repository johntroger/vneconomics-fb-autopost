/**
 * Bài 5 (kiểm tra sức chịu đựng với 5 cú sốc có thật) và bài 6 (MEV sandwich, flash loan).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bot, CheckCircle2, Flame, Pause, Play, ShieldCheck, XCircle, Zap } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { DEFI_CRISIS_SCENARIOS, gasCostUsd, replayCrisis, simulateFlashLoanArbitrage, simulateMevSandwich, type DefiCrisisScenario } from '../defiModelsService.ts';
import { DEFI_QUIZZES } from './defiLabContent.ts';
import { Explain, fmtNum, fmtPct, fmtUsd, fmtUsdCompact, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, toneOf, TriQuiz, TryIt } from './defiLabUi.tsx';
import { COLLATERAL_PARAMS } from './moduleLending.tsx';
import type { ModuleProps } from './modulesAmm.tsx';

const crisisTitle = (s: DefiCrisisScenario) => tx({ vi: s.titleVi, en: s.titleEn, zh: s.titleZh });
const crisisDesc = (s: DefiCrisisScenario) => tx({ vi: s.descVi, en: s.descEn, zh: s.descZh });

/* ═══════════════════════════ Bài 5: khủng hoảng ═══════════════════════════ */

export const CrisisModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const eth = live.prices.ETH;
  const [ethUnits, setEthUnits] = useState(5);
  const [debtPct, setDebtPct] = useState(45);
  const [lpDeposit, setLpDeposit] = useState(10_000);
  const [lpLower, setLpLower] = useState(-25);
  const [lpUpper, setLpUpper] = useState(40);
  const [stable, setStable] = useState(5_000);
  const [selected, setSelected] = useState<DefiCrisisScenario['id']>('black_thursday');
  const [step, setStep] = useState(7);
  const [playing, setPlaying] = useState(false);

  const params = COLLATERAL_PARAMS.ETH;
  const debt = Math.round(ethUnits * eth * (debtPct / 100));
  const portfolio = useMemo(
    () => ({ ethUnits, ethPriceUsd: eth, debtUsd: debt, liqThresholdPct: params.lt, liquidationBonusPct: params.bonus, lpDepositUsd: lpDeposit, lpLowerPct: lpLower, lpUpperPct: lpUpper, stableHoldingUsd: stable }),
    [ethUnits, eth, debt, params, lpDeposit, lpLower, lpUpper, stable],
  );
  const all = useMemo(() => DEFI_CRISIS_SCENARIOS.map((s) => ({ s, r: replayCrisis(s, portfolio) })), [portfolio]);
  const active = all.find((x) => x.s.id === selected) ?? all[0];
  const startHf = debt > 0 ? (ethUnits * eth * (params.lt / 100)) / debt : 99.9;
  const cur = active.r.steps[Math.min(step, active.r.steps.length - 1)];
  const lastIdx = active.s.pricePath.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= lastIdx) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(lastIdx, s + 1)), 700);
    return () => window.clearTimeout(t);
  }, [playing, step, lastIdx]);

  useEffect(() => {
    onSummary(
      `Stress test portfolio: ${ethUnits} ETH collateral at ${fmtUsd(eth)}, debt ${fmtUsd(debt)} USDC (start HF ${fmtNum(startHf, 2)}), ETH/USDC v3 LP ${fmtUsd(lpDeposit)} range ${lpLower}%..+${lpUpper}%, stablecoin ${fmtUsd(stable)}. Results: ${all.map((x) => `${x.s.titleEn}: net worth ${fmtPct(x.r.changePct, 1, true)}, min HF ${x.r.minHf}, liquidations ${x.r.liquidations}`).join('; ')}.`,
    );
  }, [ethUnits, eth, debt, startHf, lpDeposit, lpLower, lpUpper, stable, all, onSummary]);

  const pathPts = active.s.pricePath.map((m, i) => [i, m * eth] as [number, number]);
  const hfPts = active.r.steps.map((st) => [st.step, Math.min(5, st.hf)] as [number, number]);
  const netPts = active.r.steps.map((st) => [st.step, st.netWorthUsd] as [number, number]);

  return (
    <div className="space-y-5">
      <Explain title={tx({ vi: 'Rủi ro DeFi không đến từ từ: nó đến trong vài giờ', en: 'DeFi risk does not arrive slowly: it arrives in hours', zh: 'DeFi 风险不会慢慢来：它在几小时内爆发' })}>
        <p>
          {tx({
            vi: 'Bạn dựng một danh mục DeFi điển hình: thế chấp ETH vay USDC, một vị thế LP ETH/USDC trên Uniswap v3 và một khoản stablecoin "an toàn". Sau đó phát lại 5 cú sốc có thật từ 2020 tới 2023 lên chính danh mục đó. Mỗi cú sốc dạy một bài khác nhau: giá sập, stablecoin mất chốt, tài sản đại diện chiết khấu, rủi ro đối tác tập trung, rủi ro ngân hàng truyền thống.',
            en: 'You build a typical DeFi portfolio: ETH collateral with a USDC loan, an ETH/USDC Uniswap v3 LP position and a "safe" stablecoin balance. Then replay five real shocks from 2020 to 2023 on that portfolio. Each teaches something different: a price crash, a stablecoin depeg, a discount on a staking receipt, centralized counterparty risk and traditional bank risk.',
            zh: '你搭建一个典型的 DeFi 组合：抵押 ETH 借 USDC、一个 Uniswap v3 ETH/USDC 流动性仓位，以及一笔"安全"的稳定币。然后把 2020 至 2023 年的 5 次真实冲击重放到这个组合上。每次冲击都有不同的教训：价格崩盘、稳定币脱锚、质押凭证折价、中心化对手方风险和传统银行风险。',
          })}
        </p>
      </Explain>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <SectionCard className="xl:col-span-4" title={tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' })}>
          <div className="flex items-center gap-2 text-xs">
            <LiveBadge live={live.pricesLive} />
            <span>ETH {fmtUsd(eth)}</span>
          </div>
          <Slider label={tx({ vi: 'ETH thế chấp', en: 'ETH collateral', zh: 'ETH 抵押' })} value={ethUnits} min={0.5} max={50} step={0.5} onChange={setEthUnits} display={`${fmtNum(ethUnits, 1)} · ${fmtUsdCompact(ethUnits * eth)}`} />
          <Slider label={tx({ vi: 'Vay USDC (% giá trị ETH)', en: 'USDC borrowed (% of ETH value)', zh: '借入 USDC（占 ETH 价值 %）' })} value={debtPct} min={0} max={params.ltv} onChange={setDebtPct} display={`${fmtPct(debtPct, 0)} · ${fmtUsd(debt)}`} hint={`HF ${startHf >= 99 ? '∞' : fmtNum(startHf, 2)}`} />
          <Slider label={tx({ vi: 'LP ETH/USDC (v3)', en: 'ETH/USDC LP (v3)', zh: 'ETH/USDC 流动性 (v3)' })} value={lpDeposit} min={0} max={100_000} step={1_000} onChange={setLpDeposit} display={fmtUsd(lpDeposit)} />
          <div className="grid grid-cols-2 gap-2">
            <Slider label="Pa" value={lpLower} min={-80} max={-5} onChange={setLpLower} display={fmtPct(lpLower, 0)} />
            <Slider label="Pb" value={lpUpper} min={5} max={200} onChange={setLpUpper} display={`+${fmtPct(lpUpper, 0)}`} />
          </div>
          <Slider label={tx({ vi: 'Stablecoin nắm giữ', en: 'Stablecoin held', zh: '持有稳定币' })} value={stable} min={0} max={100_000} step={1_000} onChange={setStable} display={fmtUsd(stable)} hint={tx({ vi: 'Giả định là đồng bị ảnh hưởng trong từng cú sốc', en: 'Assumed to be the coin hit in each shock', zh: '假设为每次冲击中受影响的币种' })} />
        </SectionCard>

        <SectionCard className="xl:col-span-8" icon={<Flame className="w-5 h-5 text-red-600" />} title={tx({ vi: 'Chọn cú sốc và phát lại', en: 'Pick a shock and replay it', zh: '选择冲击并重放' })}>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {all.map(({ s, r }) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelected(s.id);
                  setStep(0);
                  setPlaying(true);
                }}
                className={`text-left rounded-xl border p-2.5 space-y-1 transition-colors ${selected === s.id ? 'border-red-500 bg-red-50 dark:bg-red-950/30' : 'border-paper-300 dark:border-ink-700 hover:border-red-400'}`}
              >
                <div className="text-[10px] text-ink-500 font-semibold">{s.date}</div>
                <div className="text-xs font-bold leading-snug">{crisisTitle(s)}</div>
                <div className={`text-[11px] font-bold tabular-nums ${r.changePct < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{fmtPct(r.changePct, 1, true)}</div>
                {r.liquidations > 0 && <div className="text-[10px] font-bold text-red-700">{tx({ vi: 'Bị thanh lý', en: 'Liquidated', zh: '被清算' })}</div>}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">{crisisDesc(active.s)}</p>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { if (step >= lastIdx) setStep(0); setPlaying((p) => !p); }} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3 py-2">
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? tx({ vi: 'Tạm dừng', en: 'Pause', zh: '暂停' }) : tx({ vi: 'Phát lại', en: 'Replay', zh: '重放' })}
            </button>
            <input type="range" data-rp-nosweep min={0} max={lastIdx} value={step} onChange={(e) => { setPlaying(false); setStep(Number(e.target.value)); }} className="flex-1 min-w-[8rem] accent-red-600" aria-label={tx({ vi: 'Mốc thời gian', en: 'Timeline', zh: '时间轴' })} />
            <span className="text-xs tabular-nums text-ink-500">
              {tx({ vi: 'Mốc', en: 'Step', zh: '阶段' })} {step + 1}/{lastIdx + 1}
            </span>
          </div>

          {cur && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <Stat label={tx({ vi: 'Giá ETH', en: 'ETH price', zh: 'ETH 价格' })} value={fmtUsd(cur.priceUsd)} hint={fmtPct((active.s.pricePath[step] - 1) * 100, 0, true)} tone={toneOf(active.s.pricePath[step] - 1)} />
              <Stat label={active.s.stableName} value={fmtNum(cur.stablePrice, 3)} tone={Math.abs(cur.stablePrice - 1) > 0.02 ? 'bad' : 'default'} />
              <Stat label="Health Factor" value={cur.hf >= 99 ? '∞' : fmtNum(cur.hf, 2)} tone={cur.hf < 1.05 ? 'bad' : cur.hf < 1.5 ? 'default' : 'good'} hint={cur.liquidated ? tx({ vi: 'Vừa bị thanh lý', en: 'Just liquidated', zh: '刚被清算' }) : undefined} />
              <Stat label={tx({ vi: 'Vị thế LP', en: 'LP position', zh: '流动性仓位' })} value={fmtUsd(cur.lpValueUsd)} />
              <Stat label={tx({ vi: 'Tài sản ròng', en: 'Net worth', zh: '净资产' })} value={fmtUsd(cur.netWorthUsd)} tone={toneOf(cur.netWorthUsd - active.r.startNetWorthUsd)} hint={fmtPct(((cur.netWorthUsd - active.r.startNetWorthUsd) / Math.max(1, active.r.startNetWorthUsd)) * 100, 1, true)} />
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-4">
            <LineChart
              ariaLabel={tx({ vi: 'Đường giá ETH trong cú sốc', en: 'ETH price path during the shock', zh: '冲击期间 ETH 价格路径' })}
              width={340}
              height={220}
              series={[{ points: pathPts, color: '#F43F5E', label: tx({ vi: 'Giá ETH (minh họa)', en: 'ETH price (illustrative)', zh: 'ETH 价格（示意）' }) }]}
              vMarkers={[{ x: step, color: '#0EA5E9' }]}
              dots={cur ? [{ x: step, y: cur.priceUsd, color: '#0EA5E9' }] : []}
              xFmt={(v) => `${fmtNum(v + 1, 0)}`}
              yFmt={(v) => fmtUsd(v, 0)}
            />
            <LineChart
              ariaLabel={tx({ vi: 'Health Factor qua các mốc', en: 'Health Factor across the shock', zh: '冲击期间的健康因子' })}
              width={340}
              height={220}
              yMin={0}
              series={[{ points: hfPts, color: '#146EBE', label: 'Health Factor' }]}
              hLines={[{ y: 1, label: 'HF = 1', color: '#EF4444' }]}
              vMarkers={[{ x: step, color: '#0EA5E9' }]}
              xFmt={(v) => `${fmtNum(v + 1, 0)}`}
              yFmt={(v) => fmtNum(v, 1)}
            />
          </div>
          <LineChart
            ariaLabel={tx({ vi: 'Tài sản ròng qua các mốc', en: 'Net worth across the shock', zh: '冲击期间净资产' })}
            height={160}
            series={[{ points: netPts, color: '#A855F7', label: tx({ vi: 'Tài sản ròng của danh mục', en: 'Portfolio net worth', zh: '组合净资产' }) }]}
            hLines={[{ y: active.r.startNetWorthUsd, label: tx({ vi: 'Ban đầu', en: 'Start', zh: '初始' }), color: '#94A3B8' }]}
            vMarkers={[{ x: step, color: '#0EA5E9' }]}
            xFmt={(v) => `${fmtNum(v + 1, 0)}`}
            yFmt={(v) => fmtUsdCompact(v)}
          />
          {active.r.liquidations > 0 ? (
            <p className="text-xs font-bold text-red-700 dark:text-red-400 inline-flex items-start gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {tx({ vi: `Vị thế vay bị thanh lý ${active.r.liquidations} lần, mất thêm ${fmtUsd(active.r.penaltyUsd)} tiền thưởng thanh lý. HF thấp nhất ${fmtNum(active.r.minHf, 2)}.`, en: `The loan was liquidated ${active.r.liquidations} time(s), costing an extra ${fmtUsd(active.r.penaltyUsd)} in liquidation bonus. Lowest HF ${fmtNum(active.r.minHf, 2)}.`, zh: `借款仓位被清算 ${active.r.liquidations} 次，额外损失 ${fmtUsd(active.r.penaltyUsd)} 清算奖励。最低 HF ${fmtNum(active.r.minHf, 2)}。` })}
            </p>
          ) : (
            <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-start gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {tx({ vi: `Vị thế vay sống sót, HF thấp nhất ${active.r.minHf >= 99 ? '∞' : fmtNum(active.r.minHf, 2)}.`, en: `The loan survived; lowest HF ${active.r.minHf >= 99 ? '∞' : fmtNum(active.r.minHf, 2)}.`, zh: `借款仓位幸存，最低 HF ${active.r.minHf >= 99 ? '∞' : fmtNum(active.r.minHf, 2)}。` })}
            </p>
          )}
        </SectionCard>
      </div>

      <SectionCard title={tx({ vi: 'Bảng tổng hợp 5 cú sốc trên danh mục của bạn', en: 'All five shocks on your portfolio', zh: '五次冲击对你组合的影响汇总' })}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-1.5">{tx({ vi: 'Cú sốc', en: 'Shock', zh: '冲击' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'ETH đáy', en: 'ETH low', zh: 'ETH 低点' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'Stablecoin đáy/đỉnh', en: 'Stablecoin extreme', zh: '稳定币极值' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'HF thấp nhất', en: 'Lowest HF', zh: '最低 HF' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'Thanh lý', en: 'Liquidations', zh: '清算' })}</th>
                <th className="py-1.5 text-right">{tx({ vi: 'Tài sản ròng', en: 'Net worth', zh: '净资产' })}</th>
              </tr>
            </thead>
            <tbody>
              {all.map(({ s, r }) => {
                const ext = s.stablePath.reduce((a, b) => (Math.abs(b - 1) > Math.abs(a - 1) ? b : a), 1);
                return (
                  <tr key={s.id} className="border-b border-paper-100 dark:border-ink-900">
                    <td className="py-1.5 font-semibold">
                      {crisisTitle(s)} <span className="text-ink-500 font-normal">({s.date})</span>
                    </td>
                    <td className="py-1.5 text-right text-red-600">{fmtPct(s.priceShockPct, 0)}</td>
                    <td className="py-1.5 text-right">
                      {s.stableName} {fmtNum(ext, 3)}
                    </td>
                    <td className={`py-1.5 text-right font-bold ${r.minHf < 1.05 ? 'text-red-600' : ''}`}>{r.minHf >= 99 ? '∞' : fmtNum(r.minHf, 2)}</td>
                    <td className="py-1.5 text-right">{r.liquidations > 0 ? <XCircle className="inline w-4 h-4 text-red-600" /> : <CheckCircle2 className="inline w-4 h-4 text-emerald-600" />}</td>
                    <td className={`py-1.5 text-right font-bold ${r.changePct < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{fmtPct(r.changePct, 1, true)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <TryIt>
          {tx({
            vi: 'Hạ tỷ lệ vay xuống 30% (HF gần 2,8): vị thế sống qua cả 5 cú sốc. Nâng lên 70%: gần như cú sốc nào cũng gây thanh lý. Với Terra, khoản stablecoin "an toàn" gần như mất trắng.',
            en: 'Lower the loan to 30% (HF near 2.8): the position survives all five. Raise it to 70%: almost every shock triggers a liquidation. With Terra, the "safe" stablecoin balance is nearly wiped out.',
            zh: '把借款比例降到 30%（HF 约 2.8）：仓位能扛过全部五次冲击。提高到 70%：几乎每次冲击都会触发清算。Terra 事件中，"安全"的稳定币几乎归零。',
          })}
        </TryIt>
        <p className="text-[11px] text-ink-500">
          {tx({
            vi: 'Mức giá là xấp xỉ theo nguồn công khai (ví dụ USDC xuống khoảng 0,87 USD ngày 11/3/2023 và Circle kẹt 3,3 tỷ USD ở SVB theo Cục Dự trữ Liên bang Mỹ; UST đáy khoảng 0,044 USD). Đường giá được làm gọn thành 8 mốc để minh họa. Trong cú sốc Celsius, tài sản thế chấp giả định là stETH nên chịu thêm chiết khấu.',
            en: 'Prices are approximate from public sources (for example USDC fell to about $0.87 on 11 March 2023 and Circle had $3.3 billion stuck at SVB, per the US Federal Reserve; UST bottomed near $0.044). Paths are simplified to 8 steps for illustration. In the Celsius shock the collateral is assumed to be stETH, so it also takes the discount.',
            zh: '价格为依据公开资料的近似值（例如据美联储资料，USDC 于 2023 年 3 月 11 日跌至约 0.87 美元，Circle 有 33 亿美元滞留在硅谷银行；UST 低点约 0.044 美元）。价格路径简化为 8 个阶段用于示意。Celsius 情景中假设抵押品为 stETH，因此还会承受折价。',
          })}
        </p>
      </SectionCard>

      <TriQuiz items={DEFI_QUIZZES.crisis} onPass={onPass} done={done} />
    </div>
  );
};

/* ═══════════════════════════ Bài 6: MEV và flash loan ═══════════════════════════ */

/** Khoảng gas của một lệnh swap trên Uniswap (ước lượng). */
const SWAP_GAS_UNITS = 130_000;

export const MevModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [poolTvl, setPoolTvl] = useState(5_000_000);
  const [swapUsd, setSwapUsd] = useState(50_000);
  const [slippage, setSlippage] = useState(3);
  const [privateRpc, setPrivateRpc] = useState(false);

  const [loan, setLoan] = useState(100_000);
  const [spread, setSpread] = useState(1.2);
  const [flashTvl, setFlashTvl] = useState(50_000_000);
  const [dexFee, setDexFee] = useState<number>(0.05);
  const [ranFor, setRanFor] = useState('');

  const swapGas = gasCostUsd(SWAP_GAS_UNITS, live.gwei, live.prices.ETH);
  const attackerGas = swapGas * 2;
  const mev = useMemo(() => simulateMevSandwich({ poolReserveUsd: poolTvl, userSwapUsd: swapUsd, maxSlippagePct: slippage, attackerGasUsd: attackerGas, privateRpc }), [poolTvl, swapUsd, slippage, attackerGas, privateRpc]);
  const lossBySlip = useMemo(
    () =>
      [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 7, 10].map((s) => {
        const r = simulateMevSandwich({ poolReserveUsd: poolTvl, userSwapUsd: swapUsd, maxSlippagePct: s, attackerGasUsd: attackerGas });
        return [s, r.victimLossUsd] as [number, number];
      }),
    [poolTvl, swapUsd, attackerGas],
  );

  const flashGas = gasCostUsd(400_000, live.gwei, live.prices.ETH);
  const flash = useMemo(() => simulateFlashLoanArbitrage({ loanAmountUsd: loan, dexSpreadPct: spread, poolTvlUsd: flashTvl, dexFeePct: dexFee, gasCostUsd: flashGas }), [loan, spread, flashTvl, dexFee, flashGas]);
  const profitCurve = useMemo(() => {
    const max = Math.max(loan * 2, flash.optimalLoanUsd * 2, 50_000);
    return Array.from({ length: 41 }, (_, i) => {
      const d = (max * i) / 40;
      const r = simulateFlashLoanArbitrage({ loanAmountUsd: d, dexSpreadPct: spread, poolTvlUsd: flashTvl, dexFeePct: dexFee, gasCostUsd: flashGas });
      return [d, r.txStatus === 'EXECUTED' ? r.netProfitUsd : -flashGas] as [number, number];
    });
  }, [loan, flash.optimalLoanUsd, spread, flashTvl, dexFee, flashGas]);

  // Kết quả chạy gắn với đúng bộ thông số: đổi thông số thì ẩn, đưa về như cũ thì hiện lại
  const runKey = [loan, spread, flashTvl, dexFee].join('|');
  const ran = ranFor === runKey;

  useEffect(() => {
    onSummary(
      `MEV: swap ${fmtUsd(swapUsd)} in a ${fmtUsdCompact(poolTvl)} pool with ${slippage}% slippage, ${privateRpc ? 'sent via private RPC' : 'public mempool'}. ${mev.wasSandwiched ? `Sandwiched: front-run ${fmtUsd(mev.frontRunUsd)}, victim loss ${fmtUsd(mev.victimLossUsd)} (${mev.victimLossPct}%), bot net ${fmtUsd(mev.attackerNetProfitUsd)}` : `Not sandwiched (${mev.safeReason})`}. Flash loan: ${fmtUsd(loan)} at ${spread}% spread, pools ${fmtUsdCompact(flashTvl)} with ${dexFee}% fee → ${flash.txStatus}, net ${fmtUsd(flash.netProfitUsd)}; optimal size ${fmtUsd(flash.optimalLoanUsd)} for ${fmtUsd(flash.optimalProfitUsd)}.`,
    );
  }, [swapUsd, poolTvl, slippage, privateRpc, mev, loan, spread, flashTvl, dexFee, flash, onSummary]);

  const steps = [
    { label: tx({ vi: 'Giá ban đầu', en: 'Starting price', zh: '初始价格' }), who: '', p: mev.priceSteps[0] },
    { label: tx({ vi: 'Bot mua trước (front-run)', en: 'Bot buys first (front-run)', zh: '机器人抢先买入' }), who: 'bot', p: mev.priceSteps[1] },
    { label: tx({ vi: 'Lệnh của bạn khớp giá xấu', en: 'Your order fills at a worse price', zh: '你的订单以更差价格成交' }), who: 'you', p: mev.priceSteps[2] },
    { label: tx({ vi: 'Bot bán ngay sau (back-run)', en: 'Bot sells right after (back-run)', zh: '机器人随即卖出' }), who: 'bot', p: mev.priceSteps[3] },
  ];

  return (
    <div className="space-y-5">
      <Explain title={tx({ vi: 'Mempool là chỗ ai cũng nhìn thấy lệnh của bạn', en: 'The mempool is where everyone can see your order', zh: '内存池里人人都能看到你的订单' })}>
        <p>
          {tx({
            vi: 'Trước khi vào khối, giao dịch nằm chờ công khai trong mempool. Bot MEV đọc lệnh mua lớn của bạn, chen một lệnh mua ngay trước để đẩy giá lên vừa tới mức tối thiểu bạn chấp nhận, rồi bán ngay sau lệnh của bạn để ăn chênh lệch. Ở chiều ngược lại, flash loan cho phép vay hàng triệu USD không cần thế chấp, miễn là trả lại trong cùng một giao dịch: công cụ của người kinh doanh chênh lệch giá, nhưng cũng là vũ khí trong nhiều vụ tấn công giao thức.',
            en: 'Before landing in a block, transactions wait publicly in the mempool. An MEV bot reads your large buy, slips a buy in right before it to push the price up to exactly your minimum, then sells right after your trade to pocket the difference. On the other side, flash loans let anyone borrow millions with no collateral, as long as it is repaid in the same transaction: a tool for arbitrageurs, and also a weapon in many protocol exploits.',
            zh: '交易进入区块前会公开地在内存池中等待。MEV 机器人读取你的大额买单，在其前面插入一笔买单，把价格推高到恰好你的最低可接受值，然后在你之后立即卖出赚取差价。另一方面，闪电贷允许任何人无抵押借入数百万美元，只要在同一笔交易内偿还：这是套利者的工具，也是许多协议攻击的武器。',
          })}
        </p>
        <Formula>{tx({ vi: 'Bot chọn front-run lớn nhất sao cho: nhận_của_bạn(front-run) ≥ nhận_bình_thường × (1 − trượt giá)', en: 'Bot picks the largest front-run such that: your_output(front-run) ≥ normal_output × (1 − slippage)', zh: '机器人选择最大的抢跑额，使得：你的产出(抢跑) ≥ 正常产出 × (1 − 滑点)' })}</Formula>
      </Explain>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <SectionCard className="xl:col-span-7" icon={<Bot className="w-5 h-5 text-red-600" />} title={tx({ vi: 'Tấn công kẹp (sandwich)', en: 'Sandwich attack', zh: '三明治攻击' })}>
          <div className="grid sm:grid-cols-3 gap-2">
            <Slider label={tx({ vi: 'TVL bể', en: 'Pool TVL', zh: '资金池 TVL' })} value={poolTvl} min={200_000} max={100_000_000} step={100_000} onChange={setPoolTvl} display={fmtUsdCompact(poolTvl)} />
            <Slider label={tx({ vi: 'Lệnh của bạn', en: 'Your order', zh: '你的订单' })} value={swapUsd} min={500} max={1_000_000} step={500} onChange={setSwapUsd} display={fmtUsd(swapUsd)} />
            <Slider label={tx({ vi: 'Trượt giá tối đa', en: 'Max slippage', zh: '最大滑点' })} value={slippage} min={0.1} max={10} step={0.1} onChange={setSlippage} display={fmtPct(slippage, 1)} />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Seg size="xs" value={privateRpc ? 'private' : 'public'} onChange={(v) => setPrivateRpc(v === 'private')} options={[{ id: 'public', label: tx({ vi: 'Mempool công khai', en: 'Public mempool', zh: '公开内存池' }) }, { id: 'private', label: tx({ vi: 'Kênh riêng (private RPC)', en: 'Private RPC', zh: '私有 RPC' }) }]} />
            <LiveBadge live={live.gasLive} label={`gas ${fmtNum(live.gwei, 2)} gwei · ${fmtUsd(swapGas)}/swap`} />
          </div>

          {mev.wasSandwiched ? (
            <ol className="grid sm:grid-cols-4 gap-2">
              {steps.map((st, i) => (
                <li key={i} className={`rounded-xl border p-2.5 text-xs space-y-1 ${st.who === 'bot' ? 'border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-800' : st.who === 'you' ? 'border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800' : 'border-paper-300 dark:border-ink-700'}`}>
                  <div className="font-bold">
                    {i + 1}. {st.label}
                  </div>
                  <div className="tabular-nums">
                    {tx({ vi: 'Giá', en: 'Price', zh: '价格' })}: {fmtNum(st.p, 4)} <span className="text-ink-500">({fmtPct((st.p - 1) * 100, 2, true)})</span>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 p-3 text-sm font-semibold text-emerald-800 dark:text-emerald-300 inline-flex items-start gap-2">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              {mev.safeReason === 'private'
                ? tx({ vi: 'Lệnh đi thẳng tới người xây khối, không nằm trong mempool công khai: bot không thấy để kẹp.', en: 'The order goes straight to block builders and never sits in the public mempool: bots cannot see it.', zh: '订单直接发给区块构建者，不进入公开内存池：机器人看不到。' })
                : mev.safeReason === 'tight'
                  ? tx({ vi: 'Trượt giá quá chặt, bot không còn khoảng để chen vào.', en: 'Slippage is so tight there is no room for a bot to squeeze in.', zh: '滑点太紧，机器人没有插单空间。' })
                  : tx({ vi: 'Phần lời của bot không đủ trả phí gas cho hai giao dịch, nên bot bỏ qua lệnh này.', en: 'The bot\'s profit would not cover gas for two transactions, so it skips this order.', zh: '机器人的利润不足以支付两笔交易的 Gas，因此放弃这笔订单。' })}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label={tx({ vi: 'Nhận nếu không bị kẹp', en: 'Output without attack', zh: '未被攻击时产出' })} value={fmtUsd(mev.normalOutUsd)} />
            <Stat label={tx({ vi: 'Bạn thực nhận', en: 'You actually get', zh: '实际收到' })} value={fmtUsd(mev.victimOutUsd)} tone={mev.wasSandwiched ? 'bad' : 'good'} />
            <Stat label={tx({ vi: 'Bạn bị mất', en: 'You lose', zh: '你损失' })} value={fmtUsd(mev.victimLossUsd)} hint={fmtPct(mev.victimLossPct)} tone={mev.victimLossUsd > 0 ? 'bad' : 'default'} />
            <Stat label={tx({ vi: 'Bot lời ròng', en: 'Bot net profit', zh: '机器人净利' })} value={fmtUsd(mev.attackerNetProfitUsd)} hint={mev.wasSandwiched ? `front-run ${fmtUsdCompact(mev.frontRunUsd)}` : undefined} />
          </div>
          <LineChart
            ariaLabel={tx({ vi: 'Thiệt hại theo mức trượt giá', en: 'Loss by slippage tolerance', zh: '不同滑点下的损失' })}
            height={180}
            yMin={0}
            series={[{ points: lossBySlip, color: '#F43F5E', label: tx({ vi: 'Thiệt hại của bạn theo trượt giá đặt (mempool công khai)', en: 'Your loss by slippage setting (public mempool)', zh: '不同滑点设置下你的损失（公开内存池）' }) }]}
            vMarkers={[{ x: slippage, label: tx({ vi: 'Bạn đặt', en: 'Yours', zh: '你的设置' }), color: '#146EBE' }]}
            xFmt={(v) => `${fmtNum(v, 1)}%`}
            yFmt={(v) => fmtUsdCompact(v)}
          />
        </SectionCard>

        <SectionCard className="xl:col-span-5" icon={<Zap className="w-5 h-5 text-amber-500" />} title={tx({ vi: 'Flash loan kinh doanh chênh lệch giá', en: 'Flash loan arbitrage', zh: '闪电贷套利' })}>
          <div className="grid grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Vay nhanh', en: 'Flash loan', zh: '闪电贷' })} value={loan} min={1_000} max={2_000_000} step={1_000} onChange={setLoan} display={fmtUsdCompact(loan)} />
            <Slider label={tx({ vi: 'Chênh giá 2 DEX', en: 'DEX spread', zh: 'DEX 价差' })} value={spread} min={0} max={5} step={0.05} onChange={setSpread} display={fmtPct(spread, 2)} />
            <Slider label={tx({ vi: 'TVL mỗi bể', en: 'TVL per pool', zh: '每池 TVL' })} value={flashTvl} min={1_000_000} max={500_000_000} step={1_000_000} onChange={setFlashTvl} display={fmtUsdCompact(flashTvl)} />
            <div className="rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 space-y-1.5">
              <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Phí mỗi DEX', en: 'Fee per DEX', zh: '每个 DEX 费率' })}</div>
              <Seg size="xs" value={dexFee} onChange={setDexFee} options={[0.01, 0.05, 0.3].map((f) => ({ id: f, label: `${f}%` }))} />
            </div>
          </div>
          <button type="button" onClick={() => setRanFor(runKey)} className="w-full rounded-lg bg-amber-500 hover:bg-amber-400 text-ink-950 text-xs font-bold py-2.5 inline-flex items-center justify-center gap-1.5">
            <Zap className="w-4 h-4" /> {tx({ vi: 'Gửi giao dịch nguyên tử (1 khối)', en: 'Send the atomic transaction (1 block)', zh: '发送原子交易（1 个区块）' })}
          </button>
          {ran && (
            <ol className="space-y-1.5 text-xs">
              <li className="flex justify-between gap-2"><span>1. {tx({ vi: 'Vay từ Aave (phí 0,05%)', en: 'Borrow from Aave (0.05% fee)', zh: '从 Aave 借入（0.05% 费用）' })}</span><span className="tabular-nums">{fmtUsd(loan)}</span></li>
              <li className="flex justify-between gap-2"><span>2. {tx({ vi: 'Mua token ở DEX A (rẻ)', en: 'Buy tokens on DEX A (cheap)', zh: '在 DEX A（便宜）买入代币' })}</span><span className="tabular-nums">{fmtNum(flash.tokensBought, 2)}</span></li>
              <li className="flex justify-between gap-2"><span>3. {tx({ vi: 'Bán ở DEX B (đắt)', en: 'Sell on DEX B (expensive)', zh: '在 DEX B（昂贵）卖出' })}</span><span className="tabular-nums">{fmtUsd(flash.usdcBack)}</span></li>
              <li className="flex justify-between gap-2"><span>4. {tx({ vi: 'Trả gốc + phí flash loan', en: 'Repay principal + flash fee', zh: '偿还本金 + 闪电贷费用' })}</span><span className="tabular-nums">{fmtUsd(loan + flash.flashFeeUsd)}</span></li>
              <li className={`flex justify-between gap-2 font-bold rounded-lg px-2 py-1.5 ${flash.txStatus === 'EXECUTED' ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'}`}>
                <span>{flash.txStatus === 'EXECUTED' ? tx({ vi: 'Thành công: lời ròng', en: 'Executed: net profit', zh: '成功：净利润' }) : tx({ vi: 'Hoàn tác (revert): chỉ mất gas', en: 'Reverted: only gas is lost', zh: '回滚：仅损失 Gas' })}</span>
                <span className="tabular-nums">{fmtUsd(flash.netProfitUsd)}</span>
              </li>
            </ol>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Stat label={tx({ vi: 'Phí DEX + trượt giá', en: 'DEX fees + slippage', zh: 'DEX 费用 + 滑点' })} value={fmtUsd(flash.dexFeesAndSlippageUsd)} />
            <Stat label={tx({ vi: 'Gas (~400k)', en: 'Gas (~400k)', zh: 'Gas（约 40 万）' })} value={fmtUsd(flashGas)} />
            <Stat label={tx({ vi: 'Quy mô vay tối ưu', en: 'Optimal loan size', zh: '最优借款规模' })} value={flash.optimalLoanUsd > 0 ? fmtUsdCompact(flash.optimalLoanUsd) : '—'} />
            <Stat label={tx({ vi: 'Lời tối đa', en: 'Max profit', zh: '最大利润' })} value={fmtUsd(flash.optimalProfitUsd)} tone={flash.optimalProfitUsd > 0 ? 'good' : 'default'} />
          </div>
          <LineChart
            ariaLabel={tx({ vi: 'Lợi nhuận theo quy mô vay', en: 'Profit by loan size', zh: '利润随借款规模变化' })}
            width={420}
            height={230}
            series={[{ points: profitCurve, color: '#F59E0B', label: tx({ vi: 'Lời ròng theo quy mô vay', en: 'Net profit by loan size', zh: '净利润随借款规模' }) }]}
            hLines={[{ y: 0, color: '#94A3B8' }]}
            vMarkers={[{ x: loan, label: tx({ vi: 'Bạn', en: 'You', zh: '你' }), color: '#146EBE' }, ...(flash.optimalLoanUsd > 0 ? [{ x: flash.optimalLoanUsd, label: tx({ vi: 'Tối ưu', en: 'Optimal', zh: '最优' }), color: '#22C55E' }] : [])]}
            xFmt={(v) => fmtUsdCompact(v)}
            yFmt={(v) => fmtUsdCompact(v)}
          />
        </SectionCard>
      </div>

      <Panel title={tx({ vi: 'Tự bảo vệ khỏi MEV', en: 'Protecting yourself from MEV', zh: '如何防范 MEV' })}>
        <ul className="list-disc pl-5 text-xs space-y-1 text-ink-700 dark:text-ink-300">
          <li>{tx({ vi: 'Đặt trượt giá vừa đủ (0,1–0,5% với cặp thanh khoản tốt), đừng để mặc định 3–5%.', en: 'Use just enough slippage (0.1–0.5% on liquid pairs), not a default 3–5%.', zh: '滑点够用即可（流动性好的交易对 0.1–0.5%），不要默认 3–5%。' })}</li>
          <li>{tx({ vi: 'Gửi lệnh qua kênh riêng có chống MEV (ví dụ Flashbots Protect, MEV Blocker) hoặc dùng sàn đấu giá theo lô.', en: 'Send orders through an MEV-protected private RPC (for example Flashbots Protect or MEV Blocker) or use batch-auction DEXs.', zh: '通过具备 MEV 保护的私有 RPC（如 Flashbots Protect、MEV Blocker）发送订单，或使用批量拍卖型 DEX。' })}</li>
          <li>{tx({ vi: 'Chia nhỏ lệnh lớn, chọn bể sâu: tác động giá nhỏ thì bot ít đất diễn.', en: 'Split large orders and pick deep pools: less price impact leaves bots less room.', zh: '拆分大单、选择深度池：价格影响越小，机器人空间越小。' })}</li>
        </ul>
      </Panel>

      <TriQuiz items={DEFI_QUIZZES.mev} onPass={onPass} done={done} />
    </div>
  );
};
