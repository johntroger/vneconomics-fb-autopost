import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Coins,
  ExternalLink,
  Landmark,
  Loader2,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { MacroLabPanel } from './MacroLabPanel.tsx';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { getPointsState } from '../game/vneGameService.ts';
import {
  connectCardanoWallet,
  connectEvmTestnetWallet,
  detectCardanoWallets,
  executeCardanoTestnetOnChainAction,
  executeEvmTestnetOnChainAction,
  switchToBaseSepolia,
} from '../web3/multiChainWalletService.ts';
import { useWalletSession } from '../web3/useWalletSession.ts';
import {
  DEFI_HARVEST_BONUS_VNE,
  DEFI_STAKE_BONUS_VNE,
  getDefiStakes,
  harvestOnChainDefiStake,
  recordOnChainDefiStake,
  SIM_MENU_ITEMS,
  VNE_EVM_TREASURY_ADDRESS,
} from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

export const SimLabsPage: React.FC = () => {
  const { labSlug = 'san-vi-mo' } = useParams<{ labSlug: string }>();
  const { isEn } = useTranslation();

  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  // 2. DeFi Staking & IL Calculator + On-chain Testnet Wallet
  const [stakes, setStakes] = useState(() => getDefiStakes());
  const [ilPriceChangePct, setIlPriceChangePct] = useState(50);
  const { evm, cardano, setEvm, setCardano } = useWalletSession();
  const [cardanoWallets] = useState<string[]>(() => detectCardanoWallets());
  const [activeChainMode, setActiveChainMode] = useState<'evm' | 'cardano'>('evm');
  const [onChainBusy, setOnChainBusy] = useState(false);

  const meta = SIM_MENU_ITEMS.find((m) => m.slug === labSlug) || SIM_MENU_ITEMS[2];

  useSEO({
    title: `${isEn ? meta.titleEn : meta.titleVi} | VNEconomics`,
    description: isEn ? meta.descEn : meta.descVi,
    canonicalPath: `/mo-phong/${labSlug}/`,
  });

  const refreshPoints = (ok: boolean, msg: string) => {
    setPoints(getPointsState().totalPoints);
    setNotice({ ok, msg });
  };

  const handleConnectEvm = async () => {
    try {
      const state = await connectEvmTestnetWallet();
      setEvm(state);
      setActiveChainMode('evm');
      setNotice({
        ok: !state.isMainnetDanger,
        msg: state.isMainnetDanger
          ? tx({ vi: "Phát hiện mạng Mainnet! Hãy chuyển sang Base Sepolia Testnet trước khi thực hiện DeFi/Voting.", en: "Mainnet detected! Switch to Base Sepolia Testnet before executing on-chain DeFi/Voting.", zh: "检测到主网！在执行链上 DeFi/投票前，请切换至 Base Sepolia 测试网。" })
          : isEn
            ? `Connected ${state.walletName} (${state.networkName}).`
            : `Đã kết nối ${state.walletName} (${state.networkName}).`,
      });
    } catch (err) {
      setNotice({ ok: false, msg: err instanceof Error ? err.message : 'EVM connection failed.' });
    }
  };

  const handleConnectCardano = async (walletId: string) => {
    try {
      const state = await connectCardanoWallet(walletId);
      setCardano(state);
      setActiveChainMode('cardano');
      setNotice({
        ok: state.isTestnet,
        msg: state.isMainnetDanger
          ? tx({ vi: "Ví Cardano đang ở Mainnet. Vui lòng chuyển sang Preprod Testnet.", en: "Cardano wallet is on Mainnet. Please switch to Preprod Testnet.", zh: "Cardano 钱包位于主网。请切换至 Preprod 测试网。" })
          : isEn
            ? `Connected Cardano ${walletId.toUpperCase()} (Preprod Testnet).`
            : `Đã kết nối ví Cardano ${walletId.toUpperCase()} (Preprod Testnet).`,
      });
    } catch (err) {
      setNotice({ ok: false, msg: err instanceof Error ? err.message : 'Cardano connection failed.' });
    }
  };

  const runOnChainTestnetTx = async (actionTag: string, valueWeiHex?: string) => {
    if (activeChainMode === 'evm') {
      if (!evm) throw new Error(tx({ vi: "Vui lòng kết nối ví EVM Testnet trước.", en: "Connect EVM Testnet wallet first.", zh: "请先连接 EVM 测试网钱包。" }));
      return executeEvmTestnetOnChainAction({
        evm,
        toAddress: VNE_EVM_TREASURY_ADDRESS,
        actionTag,
        valueWeiHex,
      });
    }
    if (!cardano) {
      throw new Error(tx({ vi: "Vui lòng kết nối ví Cardano Preprod Testnet trước.", en: "Connect Cardano Preprod Testnet wallet first.", zh: "请先连接 Cardano Preprod 测试网钱包。" }));
    }
    return executeCardanoTestnetOnChainAction({ cardano, actionTag });
  };

  const renderOnChainWalletBar = () => (
    <div className="p-5 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="font-bold text-rose-800 dark:text-rose-200">
              {tx({ vi: "BẮT BUỘC THỰC HIỆN ON-CHAIN TESTNET (VNE Points chỉ là phần thưởng Bonus)", en: "ON-CHAIN TESTNET EXECUTION REQUIRED (VNE Points = Bonus Reward)", zh: "必须执行链上测试网（VNE 积分仅为奖励）" })}
            </div>
            <p className="text-rose-700 dark:text-rose-300">
              {tx({ vi: "Vui lòng kết nối hoặc chuyển sang ví Testnet (Base Sepolia, Ethereum Sepolia hoặc Cardano Preprod — 0đ tiền thật). Mọi lệnh DeFi & Biểu quyết DAO đều ghi nhận trực tiếp trên Testnet.", en: "Connect or switch your wallet to Testnet (Base Sepolia, Ethereum Sepolia or Cardano Preprod — $0 real value). Every DeFi stake, harvest & DAO vote sends a real verifiable Testnet transaction.", zh: "请将钱包连接或切换至测试网（Base Sepolia、Ethereum Sepolia 或 Cardano Preprod — 零成本（¥0））。每一笔 DeFi 质押、收割和 DAO 投票都会发送真实的链上可验证测试网交易。" })}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setActiveChainMode('evm')}
            className={`px-3 py-1.5 rounded-lg font-bold border ${activeChainMode === 'evm' ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'bg-white dark:bg-ink-900 border-paper-300 dark:border-ink-700'}`}
          >
            EVM Testnet
          </button>
          <button
            type="button"
            onClick={() => setActiveChainMode('cardano')}
            className={`px-3 py-1.5 rounded-lg font-bold border ${activeChainMode === 'cardano' ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'bg-white dark:bg-ink-900 border-paper-300 dark:border-ink-700'}`}
          >
            Cardano Preprod
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
        <button
          type="button"
          onClick={handleConnectEvm}
          className="px-3.5 py-2 rounded-xl bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 font-bold inline-flex items-center gap-1.5"
        >
          <Wallet className="w-3.5 h-3.5" />
          {evm?.connected ? `${evm.walletName}: ${evm.address.slice(0, 6)}...${evm.address.slice(-4)}` : tx({ vi: "Kết nối ví EVM Testnet", en: "Connect EVM Testnet", zh: "连接 EVM 测试网钱包" })}
        </button>
        {evm?.isMainnetDanger && (
          <button
            type="button"
            onClick={async () => {
              await switchToBaseSepolia();
              await handleConnectEvm();
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold"
          >
            {tx({ vi: "Chuyển sang Base Sepolia", en: "Switch to Base Sepolia", zh: "切换至 Base Sepolia" })}
          </button>
        )}
        {cardanoWallets.length > 0 ? (
          cardanoWallets.map((wId) => (
            <button
              key={wId}
              type="button"
              onClick={() => handleConnectCardano(wId)}
              className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-bold"
            >
              {cardano?.walletId === wId ? `✓ ${wId.toUpperCase()} (Preprod)` : `Cardano: ${wId.toUpperCase()}`}
            </button>
          ))
        ) : (
          <Link to="/cardano-hub/" className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-semibold">
            {tx({ vi: "Hướng dẫn ví Cardano Preprod →", en: "Setup Cardano Preprod Wallet →", zh: "配置 Cardano Preprod 钱包 →" })}
          </Link>
        )}
      </div>
    </div>
  );

  // Impermanent Loss formula: 2 * sqrt(k) / (1 + k) - 1
  const kRatio = Math.max(0.1, 1 + ilPriceChangePct / 100);
  const ilPct = ((2 * Math.sqrt(kRatio)) / (1 + kRatio) - 1) * 100;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/learn-and-earn/"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: "Trung tâm Mô phỏng", en: "Sim Hub", zh: "模拟中心" })}
            </Link>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
              <ShieldCheck className="w-3 h-3" /> {tx({ vi: "Phòng Thí nghiệm 0đ", en: "$0 Sandbox Lab", zh: "零成本（¥0）沙盒实验室" })}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            {isEn ? meta.titleEn : meta.titleVi}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100">{isEn ? meta.descEn : meta.descVi}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Số dư Ví VNE", en: "Wallet Balance", zh: "VNE 钱包余额" })}</div>
            <div className="text-2xl font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1.5">
              <Coins className="w-5 h-5" /> {points} VNE
            </div>
          </div>
          <Link
            to="/mo-phong/testnet-swap/"
            className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs font-bold"
          >
            {tx({ vi: "Đổi Testnet → VNE", en: "Swap Testnet → VNE", zh: "兑换测试网 → VNE" })}
          </Link>
        </div>
      </section>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
            notice.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          <span>{notice.msg}</span>
          {!notice.ok && (
            <Link to="/mo-phong/testnet-swap/" className="underline font-bold text-[#146EBE]">
              {tx({ vi: "Nạp VNE bằng Token Testnet →", en: "Get VNE via Testnet Swap →", zh: "通过测试网兑换获取 VNE →" })}
            </Link>
          )}
        </div>
      )}

      {/* LAB 1: SAN VI MO */}
      {labSlug === 'san-vi-mo' && <MacroLabPanel onPointsChanged={refreshPoints} />}

      {/* LAB 2: DEFI STAKING & IMPERMANENT LOSS (ON-CHAIN TESTNET) */}
      {labSlug === 'defi-lab' && (
        <div className="space-y-6">
          {renderOnChainWalletBar()}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2">
                <Landmark className="w-5 h-5 text-violet-600" />
                {tx({ vi: "Bể Staking DeFi On-chain (Testnet)", en: "On-Chain DeFi Staking Pools (Testnet)", zh: "链上 DeFi 质押池（测试网）" })}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { name: 'Cardano SPO Pool', apy: 12, label: '0.0001 Testnet ETH / Preprod Proof', weiHex: '0x5af3107a4000' },
                  { name: 'DeFi High-Yield Vault', apy: 20, label: '0.0005 Testnet ETH / Preprod Proof', weiHex: '0x1c6bf52634000' },
                ].map((pool) => (
                  <div key={pool.name} className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-950 space-y-2">
                    <div className="text-xs font-bold">{pool.name}</div>
                    <div className="text-lg font-extrabold text-emerald-600">{pool.apy}% APY</div>
                    <div className="text-[11px] text-ink-500">
                      {isEn ? `Bonus: +${DEFI_STAKE_BONUS_VNE} VNE Points` : `Thưởng Bonus: +${DEFI_STAKE_BONUS_VNE} VNE Points`}
                    </div>
                    <button
                      type="button"
                      disabled={onChainBusy}
                      onClick={async () => {
                        setOnChainBusy(true);
                        try {
                          const proof = await runOnChainTestnetTx(`DEFI_STAKE:${pool.name}`, pool.weiHex);
                          const res = recordOnChainDefiStake({
                            poolName: pool.name,
                            apyPct: pool.apy,
                            stakedLabel: pool.label,
                            chainFamily: proof.chainFamily,
                            network: proof.network,
                            txHash: proof.txHash,
                            explorerUrl: proof.explorerUrl,
                          });
                          setStakes(res.stakes);
                          refreshPoints(res.ok, res.message);
                        } catch (err) {
                          refreshPoints(false, err instanceof Error ? err.message : 'On-chain DeFi transaction cancelled.');
                        } finally {
                          setOnChainBusy(false);
                        }
                      }}
                      className="w-full py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      {onChainBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {isEn ? `Stake On-chain (+${DEFI_STAKE_BONUS_VNE} VNE)` : `Stake On-chain (+${DEFI_STAKE_BONUS_VNE} VNE)`}
                    </button>
                  </div>
                ))}
              </div>

              {stakes.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold">{tx({ vi: "Vị thế đang Staking On-chain", en: "Active On-chain Testnet Stakes", zh: "活跃的链上测试网质押" })}</div>
                  {stakes.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="space-y-0.5">
                        <div>
                          <strong>{s.poolName}</strong> • {s.apyPct}% APY ({s.network})
                        </div>
                        <a
                          href={s.explorerUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-[#146EBE] hover:underline"
                        >
                          {s.txHash ? `${s.txHash.slice(0, 14)}...` : tx({ vi: "Vị thế cũ", en: "Legacy Sim Stake", zh: "传统模拟质押" })} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <button
                        type="button"
                        disabled={onChainBusy}
                        onClick={async () => {
                          setOnChainBusy(true);
                          try {
                            const proof = await runOnChainTestnetTx(`DEFI_HARVEST:${s.poolName}`, '0x0');
                            const res = harvestOnChainDefiStake({ stakeId: s.id, txHash: proof.txHash });
                            setStakes(res.stakes);
                            refreshPoints(res.ok, res.message);
                          } catch (err) {
                            refreshPoints(false, err instanceof Error ? err.message : 'On-chain harvest cancelled.');
                          } finally {
                            setOnChainBusy(false);
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        {isEn ? `Harvest On-chain (+${DEFI_HARVEST_BONUS_VNE} VNE)` : `Thu hoạch On-chain (+${DEFI_HARVEST_BONUS_VNE} VNE)`}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <h2 className="font-serif text-xl font-bold">
                {tx({ vi: "Mô phỏng Tổn thất Tạm thời (AMM Pool)", en: "AMM Impermanent Loss Simulator", zh: "AMM 无常损失模拟器" })}
              </h2>
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {tx({ vi: "Kéo thanh trượt biến động giá (%) trong bể thanh khoản ADA/USDC để quan sát Tổn thất tạm thời (IL) so với việc giữ nguyên (HODL).", en: "Adjust token price change (%) in an ADA/USDC liquidity pool to observe Impermanent Loss vs. HODL.", zh: "调整 ADA/USDC 流动性池中的代币价格变动幅度（%），以观察无常损失与持币（HODL）的对比。" })}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span>{tx({ vi: "Biến động giá:", en: "Price Change:", zh: "价格变动：" })}</span>
                  <span>+{ilPriceChangePct}%</span>
                </div>
                <input
                  type="range"
                  min={-80}
                  max={400}
                  value={ilPriceChangePct}
                  onChange={(e) => setIlPriceChangePct(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-sm font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                {tx({ vi: "Tổn thất tạm thời (IL):", en: "Impermanent Loss:", zh: "无常损失：" })} {ilPct.toFixed(2)}%
              </div>
            </div>
          </section>
        </div>
      )}

    </div>
  );
};
