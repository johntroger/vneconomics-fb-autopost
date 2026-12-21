/**
 * Bài 4: staking, vault và lãi kép. Giữ chế độ kép: điểm VNE (sandbox) hoặc ví testnet 0 đồng
 * (Base Sepolia / Cardano Preprod), cộng thêm tối ưu gộp lãi với phí gas thật.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, ExternalLink, Layers, Loader2, Repeat, Wallet } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  connectCardanoWallet,
  connectEvmTestnetWallet,
  detectCardanoWallets,
  executeCardanoTestnetOnChainAction,
  executeEvmTestnetOnChainAction,
  formatWalletError,
  switchToBaseSepolia,
} from '../../web3/multiChainWalletService.ts';
import { useWalletSession } from '../../web3/useWalletSession.ts';
import { computeCompoundingMetrics, gasCostUsd } from '../defiModelsService.ts';
import {
  computeSandboxAccruedRewardVne,
  DEFI_HARVEST_BONUS_VNE,
  DEFI_POOL_CATALOG,
  DEFI_STAKE_BONUS_VNE,
  getDefiStakes,
  harvestOnChainDefiStake,
  harvestSandboxDefiStake,
  recordOnChainDefiStake,
  stakeSandboxDefiPool,
  VNE_EVM_TREASURY_ADDRESS,
} from '../simLabsService.ts';
import { DEFI_QUIZZES } from './defiLabContent.ts';
import { Explain, fmtNum, fmtPct, fmtUsd, fmtUsdCompact, Formula, LiveBadge, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from './defiLabUi.tsx';
import { pickLendingPools, pickSinglePools, projectLabel } from './useDefiLive.ts';
import type { ModuleProps } from './modulesAmm.tsx';

/** Khoảng gas của một lần thu hoạch + gửi lại vào vault trên Ethereum (ước lượng). */
const HARVEST_GAS_UNITS = 250_000;
type Chain = 'ethereum' | 'l2';

const FREQ_LABEL: Record<string, { vi: string; en: string; zh: string }> = {
  daily: { vi: 'Hằng ngày', en: 'Daily', zh: '每日' },
  weekly: { vi: 'Hằng tuần', en: 'Weekly', zh: '每周' },
  monthly: { vi: 'Hằng tháng', en: 'Monthly', zh: '每月' },
  quarterly: { vi: 'Hằng quý', en: 'Quarterly', zh: '每季度' },
  yearly: { vi: 'Hằng năm', en: 'Yearly', zh: '每年' },
};

export const StakingModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const { evm, cardano, setEvm, setCardano } = useWalletSession();
  const [cardanoWallets] = useState<string[]>(() => detectCardanoWallets());
  const [chainMode, setChainMode] = useState<'evm' | 'cardano'>('evm');
  const [busy, setBusy] = useState(false);
  const [stakeMode, setStakeMode] = useState<'sandbox' | 'onchain'>('sandbox');
  const [sandboxAmount, setSandboxAmount] = useState(50);
  const [stakes, setStakes] = useState(() => getDefiStakes());
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [principal, setPrincipal] = useState(5_000);
  const [apr, setApr] = useState(12);
  const [freq, setFreq] = useState<number>(52);
  const [chain, setChain] = useState<Chain>('ethereum');

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      setNowTick(Date.now());
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const gasPerHarvest = chain === 'ethereum' ? gasCostUsd(HARVEST_GAS_UNITS, live.gwei, live.prices.ETH) : 0.03;
  const comp = useMemo(() => computeCompoundingMetrics({ principal, aprPct: apr, compoundsPerYear: freq, gasFeePerHarvest: gasPerHarvest, durationDays: 365 }), [principal, apr, freq, gasPerHarvest]);
  const maxNet = Math.max(...comp.byFrequency.map((f) => Math.abs(f.net)), 1);

  const realSingle = useMemo(() => pickSinglePools(live.yields, 5), [live.yields]);
  const realLending = useMemo(() => pickLendingPools(live.yields, 5), [live.yields]);

  useEffect(() => {
    onSummary(
      `Compounding: principal ${fmtUsd(principal)}, APR ${apr}%, ${freq} harvests/year on ${chain === 'ethereum' ? `Ethereum (gas ${fmtNum(live.gwei, 2)} gwei → ${fmtUsd(gasPerHarvest)} per harvest)` : 'an L2 (~$0.03 per harvest)'}. APY ${comp.apyPct}%, net 1-year return ${fmtUsd(comp.netCompoundedReturn)}, optimal frequency ${comp.optimalFrequencyLabel}. Active sandbox/testnet stakes: ${stakes.length}.`,
    );
  }, [principal, apr, freq, chain, live.gwei, gasPerHarvest, comp, stakes.length, onSummary]);

  const handleConnectEvm = async () => {
    try {
      const state = await connectEvmTestnetWallet();
      setEvm(state);
      setChainMode('evm');
      setNotice({
        ok: !state.isMainnetDanger,
        msg: state.isMainnetDanger
          ? tx({ vi: 'Phát hiện mạng Mainnet! Hãy chuyển sang Base Sepolia Testnet trước khi thực hiện DeFi.', en: 'Mainnet detected! Switch to Base Sepolia Testnet before executing on-chain DeFi.', zh: '检测到主网！执行链上 DeFi 前请切换至 Base Sepolia 测试网。' })
          : tx({ vi: `Đã kết nối ${state.walletName} (${state.networkName}).`, en: `Connected ${state.walletName} (${state.networkName}).`, zh: `已连接 ${state.walletName}（${state.networkName}）。` }),
      });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, 'EVM connection failed.') });
    }
  };

  const handleConnectCardano = async (walletId: string) => {
    try {
      const state = await connectCardanoWallet(walletId);
      setCardano(state);
      setChainMode('cardano');
      setNotice({
        ok: state.isTestnet,
        msg: state.isMainnetDanger
          ? tx({ vi: 'Ví Cardano đang ở Mainnet. Vui lòng chuyển sang Preprod Testnet.', en: 'Cardano wallet is on Mainnet. Please switch to Preprod Testnet.', zh: 'Cardano 钱包位于主网。请切换至 Preprod 测试网。' })
          : tx({ vi: `Đã kết nối ví Cardano ${walletId.toUpperCase()} (Preprod Testnet).`, en: `Connected Cardano ${walletId.toUpperCase()} (Preprod Testnet).`, zh: `已连接 Cardano 钱包 ${walletId.toUpperCase()}（Preprod 测试网）。` }),
      });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, 'Cardano connection failed.') });
    }
  };

  const runOnChain = async (actionTag: string, valueWeiHex?: string) => {
    if (chainMode === 'evm') {
      if (!evm) throw new Error(tx({ vi: 'Vui lòng kết nối ví EVM Testnet trước.', en: 'Connect EVM Testnet wallet first.', zh: '请先连接 EVM 测试网钱包。' }));
      return executeEvmTestnetOnChainAction({ evm, toAddress: VNE_EVM_TREASURY_ADDRESS, actionTag, valueWeiHex });
    }
    if (!cardano) throw new Error(tx({ vi: 'Vui lòng kết nối ví Cardano Preprod Testnet trước.', en: 'Connect Cardano Preprod Testnet wallet first.', zh: '请先连接 Cardano Preprod 测试网钱包。' }));
    return executeCardanoTestnetOnChainAction({ cardano, actionTag });
  };

  return (
    <div className="space-y-5">
      <Explain title={tx({ vi: 'APR, APY và cái giá của việc gộp lãi', en: 'APR, APY and the cost of compounding', zh: 'APR、APY 与复利的成本' })}>
        <p>
          {tx({
            vi: 'APR là lãi đơn theo năm. APY là lãi thực nhận khi lãi được gộp vào gốc nhiều lần. Trên blockchain, mỗi lần thu hoạch và gửi lại tốn phí gas, nên gộp càng dày chưa chắc càng lời: với vốn nhỏ trên Ethereum, phí có thể nuốt hết phần lãi kép. Vault tự động (như Yearn, Beefy) gom tiền của nhiều người để chia phí gas. Staking thì khóa coin để bảo vệ mạng Proof of Stake và nhận thưởng; liquid staking (stETH) trả cho bạn một token đại diện có thể đem đi thế chấp.',
            en: 'APR is simple annual interest. APY is what you actually earn when interest is added back to principal many times. On a blockchain every harvest and redeposit costs gas, so compounding more often is not always better: on small capital on Ethereum, fees can eat the entire compounding gain. Auto-vaults (Yearn, Beefy) pool many users to share gas. Staking locks coins to secure a Proof of Stake network for rewards; liquid staking (stETH) gives you a receipt token you can use as collateral.',
            zh: 'APR 是年化单利。APY 是利息多次计入本金后的实际收益。在区块链上，每次收割和再存入都要付 Gas，所以复利越频繁未必越好：在以太坊上本金较小时，手续费可能吃掉全部复利收益。自动金库（Yearn、Beefy）汇集众多用户分摊 Gas。质押是锁定代币保护权益证明网络以获取奖励；流动性质押（stETH）会给你一个可用作抵押的凭证代币。',
          })}
        </p>
        <Formula>{`APY = (1 + APR/n)^n − 1        ${tx({ vi: 'lãi ròng', en: 'net', zh: '净收益' })} = ${tx({ vi: 'gốc', en: 'P', zh: '本金' })}·[(1 + APR/n)^n − 1] − n·gas`}</Formula>
      </Explain>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <SectionCard className="xl:col-span-6" icon={<Repeat className="w-5 h-5 text-[#146EBE]" />} title={tx({ vi: 'Gộp lãi bao lâu một lần là tối ưu?', en: 'How often should you compound?', zh: '多久复利一次最优？' })}>
          <div className="flex flex-wrap items-center gap-2">
            <Seg size="xs" value={chain} onChange={setChain} options={[{ id: 'ethereum', label: 'Ethereum mainnet' }, { id: 'l2', label: tx({ vi: 'Lớp 2 (Base, Arbitrum…)', en: 'Layer 2 (Base, Arbitrum…)', zh: '二层网络（Base、Arbitrum…）' }) }]} />
            {chain === 'ethereum' && <LiveBadge live={live.gasLive} label={`${fmtNum(live.gwei, 2)} gwei`} />}
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={tx({ vi: 'Vốn', en: 'Principal', zh: '本金' })} value={principal} min={100} max={200_000} step={100} onChange={setPrincipal} display={fmtUsd(principal)} />
            <Slider label="APR" value={apr} min={1} max={60} step={0.5} onChange={setApr} display={fmtPct(apr, 1)} />
          </div>
          <Seg size="xs" value={freq} onChange={setFreq} options={[365, 52, 12, 4, 1].map((n) => ({ id: n, label: tx(FREQ_LABEL[n === 365 ? 'daily' : n === 52 ? 'weekly' : n === 12 ? 'monthly' : n === 4 ? 'quarterly' : 'yearly']) }))} />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label="APY" value={fmtPct(comp.apyPct)} tone="good" />
            <Stat label={tx({ vi: 'Gas mỗi lần', en: 'Gas per harvest', zh: '每次 Gas' })} value={fmtUsd(gasPerHarvest)} hint={chain === 'ethereum' ? `${fmtNum(HARVEST_GAS_UNITS, 0)} gas` : undefined} />
            <Stat label={tx({ vi: 'Tổng gas 1 năm', en: 'Gas over 1 year', zh: '一年总 Gas' })} value={fmtUsd(comp.totalGasCost)} tone={comp.totalGasCost > 0 ? 'bad' : 'default'} />
            <Stat label={tx({ vi: 'Lãi ròng 1 năm', en: 'Net 1-year return', zh: '一年净收益' })} value={fmtUsd(comp.netCompoundedReturn)} tone={comp.netCompoundedReturn >= 0 ? 'good' : 'bad'} hint={`${tx({ vi: 'lãi đơn', en: 'simple', zh: '单利' })} ${fmtUsd(comp.grossSimpleReturn)}`} />
          </div>
          <div className="space-y-1.5" role="img" aria-label={tx({ vi: 'Lãi ròng theo tần suất gộp', en: 'Net return by compounding frequency', zh: '不同复利频率的净收益' })}>
            {comp.byFrequency.map((f) => (
              <div key={f.label} className="flex items-center gap-2 text-xs">
                <span className={`w-24 shrink-0 ${f.label === comp.optimalFrequencyLabel ? 'font-bold text-emerald-700 dark:text-emerald-400' : ''}`}>{tx(FREQ_LABEL[f.label])}</span>
                <div className="flex-1 h-4 rounded bg-paper-100 dark:bg-ink-900 overflow-hidden">
                  <div className={`h-full ${f.net >= 0 ? (f.label === comp.optimalFrequencyLabel ? 'bg-emerald-500' : 'bg-sky-400') : 'bg-red-400'}`} style={{ width: `${(Math.abs(f.net) / maxNet) * 100}%` }} />
                </div>
                <span className={`w-20 text-right tabular-nums ${f.net < 0 ? 'text-red-600' : ''}`}>{fmtUsd(f.net, 0)}</span>
              </div>
            ))}
          </div>
          <TryIt>
            {tx({
              vi: 'Với 5.000 USD trên Ethereum, gộp hằng ngày thường thua gộp hằng tháng vì gas. Chuyển sang lớp 2: phí gần như bằng 0, gộp hằng ngày thắng. Đó là lý do DeFi dời dần lên lớp 2.',
              en: 'With $5,000 on Ethereum, daily compounding usually loses to monthly because of gas. Switch to a layer 2: fees are near zero and daily wins. That is why DeFi keeps moving to layer 2s.',
              zh: '在以太坊上用 5,000 美元，每日复利通常因 Gas 输给每月复利。切换到二层网络：手续费几乎为零，每日复利胜出。这就是 DeFi 不断迁往二层网络的原因。',
            })}
          </TryIt>
        </SectionCard>

        <SectionCard
          className="xl:col-span-6"
          icon={<Activity className="w-5 h-5 text-[#146EBE]" />}
          title={tx({ vi: 'Lợi suất thật trên thị trường', en: 'Real yields in the market', zh: '市场真实收益' })}
          right={
            <Link to="/thi-truong/defi-onchain/" className="text-xs font-bold text-[#146EBE] hover:underline">
              {tx({ vi: 'Bảng DeFi đầy đủ →', en: 'Full DeFi board →', zh: '完整 DeFi 看板 →' })}
            </Link>
          }
        >
          {realSingle.length + realLending.length === 0 ? (
            <p className="text-xs text-ink-500">{tx({ vi: 'Đang tải lợi suất từ DefiLlama…', en: 'Loading yields from DefiLlama…', zh: '正在从 DefiLlama 加载收益…' })}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <thead>
                  <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
                    <th className="py-1.5">{tx({ vi: 'Giao thức · tài sản', en: 'Protocol · asset', zh: '协议 · 资产' })}</th>
                    <th className="py-1.5">{tx({ vi: 'Chuỗi', en: 'Chain', zh: '链' })}</th>
                    <th className="py-1.5 text-right">TVL</th>
                    <th className="py-1.5 text-right">APY</th>
                  </tr>
                </thead>
                <tbody>
                  {[...realSingle, ...realLending].map((p) => (
                    <tr key={p.pool || `${p.project}${p.symbol}${p.chain}`} className="border-b border-paper-100 dark:border-ink-900">
                      <td className="py-1.5 font-semibold">
                        {projectLabel(p.project)} · {p.symbol}
                      </td>
                      <td className="py-1.5">{p.chain}</td>
                      <td className="py-1.5 text-right">{fmtUsdCompact(p.tvl)}</td>
                      <td className="py-1.5 text-right font-bold text-emerald-600">
                        {fmtPct(p.apy ?? 0)}
                        {(p.apyReward ?? 0) > 0 && <span className="block text-[10px] font-normal text-ink-500">{tx({ vi: 'gồm thưởng', en: 'incl. rewards', zh: '含奖励' })} {fmtPct(p.apyReward ?? 0)}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-1 text-[10px] text-ink-500">DefiLlama Yields · {tx({ vi: 'Lợi suất thay đổi liên tục; APY cao thường đi kèm rủi ro cao.', en: 'Yields change constantly; high APY usually means high risk.', zh: '收益持续变化；高 APY 往往伴随高风险。' })}</p>
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard icon={<Layers className="w-5 h-5 text-violet-600" />} title={tx({ vi: 'Thực hành stake: điểm VNE hoặc ví testnet 0 đồng', en: 'Practise staking: VNE points or a free testnet wallet', zh: '质押实践：VNE 积分或免费测试网钱包' })}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-ink-600 dark:text-ink-400 max-w-2xl">
            {tx({ vi: 'Sandbox: dùng ngay điểm VNE, 1 phút bằng 1 ngày mô phỏng. Testnet: ký giao dịch thật trên Base Sepolia hoặc Cardano Preprod (token thử, 0 đồng) và nhận thêm điểm thưởng.', en: 'Sandbox: use VNE points right away, 1 minute equals 1 simulated day. Testnet: sign real transactions on Base Sepolia or Cardano Preprod (free test tokens) for bonus points.', zh: '沙盒：立即使用 VNE 积分，1 分钟相当于模拟 1 天。测试网：在 Base Sepolia 或 Cardano Preprod 上签署真实交易（免费测试代币），获得额外积分。' })}
          </p>
          <Seg value={stakeMode} onChange={setStakeMode} options={[{ id: 'sandbox', label: tx({ vi: 'Sandbox điểm VNE', en: 'VNE sandbox', zh: 'VNE 沙盒' }) }, { id: 'onchain', label: tx({ vi: 'Testnet on-chain', en: 'On-chain testnet', zh: '链上测试网' }) }]} />
        </div>

        {notice && (
          <div className={`p-3 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${notice.ok ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'}`}>
            <span>{notice.msg}</span>
            {!notice.ok && (
              <Link to="/mo-phong/testnet-swap/" className="underline font-bold text-[#146EBE]">
                {tx({ vi: 'Nạp VNE bằng token testnet →', en: 'Get VNE via testnet swap →', zh: '通过测试网兑换获取 VNE →' })}
              </Link>
            )}
          </div>
        )}

        {stakeMode === 'sandbox' ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold">{tx({ vi: 'Mức stake:', en: 'Stake amount:', zh: '质押数量：' })}</span>
            {[25, 50, 100, 200].map((amt) => (
              <button key={amt} type="button" onClick={() => setSandboxAmount(amt)} className={`px-3 py-1.5 rounded-lg font-bold border ${sandboxAmount === amt ? 'bg-amber-400 text-ink-950 border-amber-400' : 'border-paper-300 dark:border-ink-700'}`}>
                {amt} VNE
              </button>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-rose-800 dark:text-rose-200 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> {tx({ vi: 'Chỉ dùng ví testnet (Base Sepolia / Cardano Preprod)', en: 'Testnet wallets only (Base Sepolia / Cardano Preprod)', zh: '仅限测试网钱包（Base Sepolia / Cardano Preprod）' })}
              </span>
              <Seg size="xs" value={chainMode} onChange={setChainMode} options={[{ id: 'evm', label: 'EVM Testnet' }, { id: 'cardano', label: 'Cardano Preprod' }]} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleConnectEvm} className="px-3 py-2 rounded-xl bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 font-bold inline-flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" />
                {evm?.connected ? `${evm.walletName}: ${evm.address.slice(0, 6)}...${evm.address.slice(-4)}` : tx({ vi: 'Kết nối EVM Testnet', en: 'Connect EVM Testnet', zh: '连接 EVM 测试网' })}
              </button>
              {evm?.isMainnetDanger && (
                <button
                  type="button"
                  onClick={async () => {
                    await switchToBaseSepolia();
                    await handleConnectEvm();
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-600 text-white font-bold"
                >
                  {tx({ vi: 'Chuyển Base Sepolia', en: 'Switch to Base Sepolia', zh: '切换至 Base Sepolia' })}
                </button>
              )}
              {cardanoWallets.map((wId) => (
                <button key={wId} type="button" onClick={() => handleConnectCardano(wId)} className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-bold">
                  {cardano?.walletId === wId ? `✓ ${wId.toUpperCase()} (Preprod)` : `Cardano: ${wId.toUpperCase()}`}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {DEFI_POOL_CATALOG.map((pool) => (
            <div key={pool.id} className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase">
                  <span className="px-2 py-0.5 rounded-full bg-[#146EBE]/15 text-[#146EBE] truncate">{pool.protocol}</span>
                  <span className={pool.slashingRisk ? 'text-amber-600' : 'text-emerald-600'}>{pool.lockDays > 0 ? tx({ vi: `Khóa ${pool.lockDays} ngày`, en: `${pool.lockDays}d lock`, zh: `锁定 ${pool.lockDays} 天` }) : tx({ vi: 'Rút tự do', en: 'Liquid', zh: '随时赎回' })}</span>
                </div>
                <div className="font-bold text-sm">{pool.name}</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-extrabold text-emerald-600">{pool.apyPct}% APY</span>
                  <span className="text-[11px] text-ink-500">({pool.aprPct}% APR)</span>
                </div>
                <p className="text-[11px] text-ink-600 dark:text-ink-400 leading-relaxed">{tx({ vi: pool.descVi, en: pool.descEn, zh: pool.descZh ?? pool.descEn })}</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (stakeMode === 'sandbox') {
                    const res = stakeSandboxDefiPool({ poolName: pool.name, apyPct: pool.apyPct, amountVne: sandboxAmount, autoCompound: true });
                    setStakes(res.stakes);
                    setNotice({ ok: res.ok, msg: res.message });
                    return;
                  }
                  setBusy(true);
                  try {
                    const proof = await runOnChain(`DEFI_STAKE:${pool.name}`, pool.weiHex);
                    const res = recordOnChainDefiStake({ poolName: pool.name, apyPct: pool.apyPct, stakedLabel: pool.onChainLabel, chainFamily: proof.chainFamily, network: proof.network, txHash: proof.txHash, explorerUrl: proof.explorerUrl });
                    setStakes(res.stakes);
                    setNotice({ ok: res.ok, msg: res.message });
                  } catch (err) {
                    setNotice({ ok: false, msg: formatWalletError(err, 'On-chain stake cancelled.') });
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                {busy && stakeMode === 'onchain' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {stakeMode === 'sandbox' ? tx({ vi: `Nạp ${sandboxAmount} VNE`, en: `Stake ${sandboxAmount} VNE`, zh: `质押 ${sandboxAmount} VNE` }) : tx({ vi: `Stake on-chain (+${DEFI_STAKE_BONUS_VNE} VNE)`, en: `Stake on-chain (+${DEFI_STAKE_BONUS_VNE} VNE)`, zh: `链上质押（+${DEFI_STAKE_BONUS_VNE} VNE）` })}
              </button>
            </div>
          ))}
        </div>

        {stakes.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold">{tx({ vi: 'Vị thế đang staking', en: 'Active staking positions', zh: '当前质押仓位' })}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {stakes.map((s) => {
                const accrued = s.mode === 'sandbox' ? computeSandboxAccruedRewardVne(s, nowTick) : 0;
                return (
                  <div key={s.id} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold">
                        {s.poolName} · <span className="text-emerald-600">{s.apyPct}% APY</span>
                      </div>
                      <div className="text-[11px] text-ink-500">
                        {s.mode === 'sandbox' ? tx({ vi: `Sandbox: ${s.principalVne} VNE · lãi tích lũy +${accrued.toFixed(2)} VNE`, en: `Sandbox: ${s.principalVne} VNE · accrued +${accrued.toFixed(2)} VNE`, zh: `沙盒：${s.principalVne} VNE · 累计 +${accrued.toFixed(2)} VNE` }) : s.network}
                      </div>
                      {s.mode === 'onchain' && s.txHash && (
                        <a href={s.explorerUrl || '#'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-mono text-[#146EBE] hover:underline">
                          {s.txHash.slice(0, 14)}... <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        if (s.mode === 'sandbox') {
                          const res = harvestSandboxDefiStake(s.id);
                          setStakes(res.stakes);
                          setNotice({ ok: res.ok, msg: res.message });
                          return;
                        }
                        setBusy(true);
                        try {
                          const proof = await runOnChain(`DEFI_HARVEST:${s.poolName}`, '0x0');
                          const res = harvestOnChainDefiStake({ stakeId: s.id, txHash: proof.txHash });
                          setStakes(res.stakes);
                          setNotice({ ok: res.ok, msg: res.message });
                        } catch (err) {
                          setNotice({ ok: false, msg: formatWalletError(err, 'On-chain harvest cancelled.') });
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                    >
                      {s.mode === 'sandbox' ? tx({ vi: 'Tất toán gốc + lãi', en: 'Harvest principal + yield', zh: '提取本金 + 收益' }) : tx({ vi: `Thu hoạch on-chain (+${DEFI_HARVEST_BONUS_VNE} VNE)`, en: `Harvest on-chain (+${DEFI_HARVEST_BONUS_VNE} VNE)`, zh: `链上收割（+${DEFI_HARVEST_BONUS_VNE} VNE）` })}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </SectionCard>

      <TriQuiz items={DEFI_QUIZZES.staking} onPass={onPass} done={done} />
    </div>
  );
};
