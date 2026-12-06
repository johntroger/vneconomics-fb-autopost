import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Coins,
  Copy,
  ExternalLink,
  Fuel,
  Loader2,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { hasRegisteredAccount, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  connectCardanoWallet,
  connectEvmTestnetWallet,
  detectCardanoWallets,
  switchToBaseSepolia,
  type CardanoWalletState,
  type EvmWalletState,
} from '../web3/multiChainWalletService.ts';
import {
  DAILY_SWAP_CAP_VNE,
  executeTestnetSwap,
  getSimPointsBalance,
  getSwapHistory,
  getTodaySwappedVne,
  TESTNET_SWAP_PACKAGES,
  VNE_CARDANO_TESTNET_TREASURY,
  VNE_EVM_TREASURY_ADDRESS,
  type TestnetSwapPackage,
} from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

export const TestnetSwapPage: React.FC = () => {
  const { isEn } = useTranslation();

  useSEO({
    title: tx({ vi: "Đổi Token Testnet → VNE Points (0đ Tiền thật) | VNEconomics", en: "Testnet Token Swap → VNE Points ($0 Real Money) | VNEconomics", zh: "测试网代币兑换 → VNE 积分（¥0 真金白银）| VNEconomics" }),
    description: tx({ vi: "Chuyển Token Testnet (ETH Sepolia / tADA Preprod) vào ví trung gian VNEconomics để đổi lấy VNE Points học tập.", en: "Send Base/Ethereum Sepolia ETH or Cardano Preprod tADA to the official VNEconomics Testnet treasury to earn VNE Points.", zh: "向官方 VNEconomics 测试网金库发送 Base/Ethereum Sepolia ETH 或 Cardano Preprod tADA 以赚取 VNE 积分。" }),
    canonicalPath: '/mo-phong/testnet-swap/',
  });

  const [points, setPoints] = useState(() => getSimPointsBalance());
  const [todaySwapped, setTodaySwapped] = useState(() => getTodaySwappedVne());
  const [history, setHistory] = useState(() => getSwapHistory());
  const [evm, setEvm] = useState<EvmWalletState | null>(null);
  const [cardano, setCardano] = useState<CardanoWalletState | null>(null);
  const [cardanoWallets] = useState<string[]>(() => detectCardanoWallets());
  const [selectedPkgId, setSelectedPkgId] = useState<string>('evm_starter');
  const [manualTxHash, setManualTxHash] = useState('');
  const [busy, setBusy] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState<'evm' | 'cardano' | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    const sync = () => {
      setPoints(getSimPointsBalance());
      setTodaySwapped(getTodaySwappedVne());
      setHistory(getSwapHistory());
    };
    window.addEventListener(POINTS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, sync);
  }, []);

  const selectedPkg: TestnetSwapPackage =
    TESTNET_SWAP_PACKAGES.find((p) => p.id === selectedPkgId) || TESTNET_SWAP_PACKAGES[0];

  const handleCopy = (type: 'evm' | 'cardano', value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedAddr(type);
    setTimeout(() => setCopiedAddr(null), 1800);
  };

  const handleConnectEvm = async () => {
    try {
      const state = await connectEvmTestnetWallet();
      setEvm(state);
      setNotice({
        ok: !state.isMainnetDanger,
        msg: state.isMainnetDanger
          ? tx({ vi: "Phát hiện mạng Mainnet! Hãy chuyển sang Base Sepolia Testnet trước khi đổi điểm.", en: "Mainnet detected! Switch to Base Sepolia Testnet before swapping.", zh: "检测到主网！兑换前请先切换至 Base Sepolia 测试网。" })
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

  const handleDirectEvmSend = async () => {
    if (!hasRegisteredAccount()) {
      setNotice({
        ok: false,
        msg: tx({ vi: "Vui lòng đăng ký tài khoản VNEconomics trước để nhận VNE Points vào ví.", en: "Please register a VNEconomics account first to credit swapped VNE Points.", zh: "请先注册 VNEconomics 账户以存入兑换的 VNE 积分。" }),
      });
      return;
    }
    if (!evm || evm.isMainnetDanger) {
      setNotice({
        ok: false,
        msg: tx({ vi: "Hãy kết nối ví EVM Testnet (không phải Mainnet) trước.", en: "Connect an EVM Testnet wallet (non-Mainnet) first.", zh: "请先连接 EVM 测试网钱包（非主网）。" }),
      });
      return;
    }
    const eth = (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
    if (!eth) return;

    setBusy(true);
    try {
      const txHash = (await eth.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from: evm.address,
            to: VNE_EVM_TREASURY_ADDRESS,
            value: selectedPkg.amountWeiHex || '0x38d7ea4c68000',
          },
        ],
      })) as string;

      const res = executeTestnetSwap({
        pkg: selectedPkg,
        network: evm.networkName,
        fromAddress: evm.address,
        txHash,
      });
      setNotice({ ok: res.ok, msg: res.message });
      setPoints(getSimPointsBalance());
      setTodaySwapped(getTodaySwappedVne());
      setHistory(getSwapHistory());
    } catch (err) {
      setNotice({
        ok: false,
        msg: err instanceof Error ? err.message : tx({ vi: "Giao dịch đã bị hủy.", en: "Transaction rejected.", zh: "交易已被拒绝。" }),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleManualTxVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const fromAddr =
      selectedPkg.chainFamily === 'evm'
        ? evm?.address || '0xTestnetSender'
        : cardano?.addressHex || 'addr_test1_sender';
    const net =
      selectedPkg.chainFamily === 'evm'
        ? evm?.networkName || 'EVM Sepolia Testnet'
        : 'Cardano Preprod Testnet';

    const res = executeTestnetSwap({
      pkg: selectedPkg,
      network: net,
      fromAddress: fromAddr,
      txHash: manualTxHash,
    });
    setNotice({ ok: res.ok, msg: res.message });
    if (res.ok) {
      setManualTxHash('');
      setPoints(getSimPointsBalance());
      setTodaySwapped(getTodaySwappedVne());
      setHistory(getSwapHistory());
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            {tx({ vi: "Cổng Quy đổi Testnet 0đ • Chống lặp txHash", en: "0-Cost Testnet Bridge • Anti-Replay", zh: "零成本测试网桥 • 防重放" })}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">
            {tx({ vi: "Đổi Token Testnet → VNE Points", en: "Swap Testnet Tokens → VNE Points", zh: "兑换测试网代币 → VNE 积分" })}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
            {tx({ vi: "Chuyển Token Testnet miễn phí (ETH Sepolia hoặc tADA Cardano Preprod) vào ví trung gian chính thức của VNEconomics bên dưới để đổi VNE Points vào tài khoản.", en: "Transfer free Testnet ETH (Sepolia) or tADA (Cardano Preprod) to the official VNEconomics treasury wallet below to receive VNE Points immediately.", zh: "将免费的测试网 ETH (Sepolia) 或 tADA (Cardano Preprod) 转移至下方官方 VNEconomics 金库钱包，即可立即获得 VNE 积分。" })}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Số dư Ví VNE", en: "Your Balance", zh: "您的余额" })}</div>
            <div className="text-2xl font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1.5">
              <Coins className="w-5 h-5" /> {points} VNE
            </div>
          </div>
          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Hạn mức hôm nay", en: "Daily Swap Limit", zh: "每日兑换限额" })}</div>
            <div className="text-2xl font-extrabold tabular-nums">
              {todaySwapped}/{DAILY_SWAP_CAP_VNE}
            </div>
          </div>
        </div>
      </section>

      {/* Prominent Testnet-Only Warning */}
      <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/35 border-2 border-rose-300 dark:border-rose-800 flex items-start gap-3 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
        <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-extrabold uppercase tracking-wide">
            {tx({ vi: "Lưu ý quan trọng: Bắt buộc kết nối hoặc chuyển sang Ví Testnet!", en: "Important: Connect or Switch to a Testnet Wallet First!", zh: "重要提示：请先连接或切换至测试网钱包！" })}
          </div>
          <p className="text-xs leading-relaxed">
            {tx({ vi: "Vui lòng kiểm tra và chuyển ví của bạn sang mạng Testnet (Base Sepolia, Ethereum Sepolia, Polygon Amoy hoặc Cardano Preprod Testnet — 0đ tiền thật) trước khi thực hiện giao dịch. Tuyệt đối KHÔNG gửi ETH/ADA Mainnet thật.", en: "Only use Testnet networks (Base Sepolia, Ethereum Sepolia, Polygon Amoy, or Cardano Preprod Testnet) with $0 real money. Do NOT send real Mainnet ETH or Mainnet ADA to these treasury addresses.", zh: "仅可使用测试网网络（Base Sepolia、Ethereum Sepolia、Polygon Amoy 或 Cardano Preprod 测试网），零成本（¥0）。切勿向这些金库地址发送真实的主网 ETH 或主网 ADA。" })}
          </p>
        </div>
      </div>

      {!hasRegisteredAccount() && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-amber-900 dark:text-amber-200">
            {tx({ vi: "Cần đăng ký tài khoản VNEconomics để nhận VNE Points quy đổi từ Token Testnet vào ví.", en: "Account registration is required so swapped VNE Points can be credited to your wallet.", zh: "需要注册 VNEconomics 账户，以便将兑换的 VNE 积分存入您的钱包。" })}
          </span>
          <Link to="/tai-khoan/" className="px-4 py-2 rounded-xl bg-[#146EBE] text-white font-bold shrink-0">
            {tx({ vi: "Đăng ký tài khoản →", en: "Register Account →", zh: "注册账户 →" })}
          </Link>
        </div>
      )}

      {/* Official VNEconomics Treasury Wallets */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
              {tx({ vi: "Ví Trung gian EVM Testnet (Sepolia / Base / Amoy)", en: "EVM Testnet Treasury (Sepolia / Base / Amoy)", zh: "EVM 测试网国库 (Sepolia / Base / Amoy)" })}
            </span>
            <button
              type="button"
              onClick={() => handleCopy('evm', VNE_EVM_TREASURY_ADDRESS)}
              className="px-2.5 py-1 rounded-lg bg-paper-200 dark:bg-ink-800 text-xs font-bold inline-flex items-center gap-1"
            >
              {copiedAddr === 'evm' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedAddr === 'evm' ? (tx({ vi: "Đã chép", en: "Copied", zh: "已复制" })) : tx({ vi: "Sao chép", en: "Copy", zh: "复制" })}
            </button>
          </div>
          <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 font-mono text-xs break-all border border-paper-200 dark:border-ink-800">
            {VNE_EVM_TREASURY_ADDRESS}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <a
              href="https://www.alchemy.com/faucets/base-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#146EBE] font-semibold hover:underline"
            >
              <Fuel className="w-3.5 h-3.5" /> Base Sepolia Faucet <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <a
              href={`https://sepolia.basescan.org/address/${VNE_EVM_TREASURY_ADDRESS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
            >
              BaseScan Explorer <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {tx({ vi: "Ví Trung gian Cardano Preprod Testnet (tADA)", en: "Cardano Preprod Treasury (tADA)", zh: "Cardano Preprod 国库 (tADA)" })}
            </span>
            <button
              type="button"
              onClick={() => handleCopy('cardano', VNE_CARDANO_TESTNET_TREASURY)}
              className="px-2.5 py-1 rounded-lg bg-paper-200 dark:bg-ink-800 text-xs font-bold inline-flex items-center gap-1"
            >
              {copiedAddr === 'cardano' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedAddr === 'cardano' ? (tx({ vi: "Đã chép", en: "Copied", zh: "已复制" })) : tx({ vi: "Sao chép", en: "Copy", zh: "复制" })}
            </button>
          </div>
          <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 font-mono text-[11px] break-all border border-paper-200 dark:border-ink-800">
            {VNE_CARDANO_TESTNET_TREASURY}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <a
              href="https://docs.cardano.org/cardano-testnets/tools/faucet/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
            >
              <Fuel className="w-3.5 h-3.5" /> Cardano Preprod Faucet <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <a
              href={`https://preprod.cardanoscan.io/address/${VNE_CARDANO_TESTNET_TREASURY}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
            >
              Preprod CardanoScan <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold ${
            notice.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          {notice.msg}
        </div>
      )}

      {/* Swap Packages & Execution */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
          <h2 className="font-serif text-lg font-bold flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-[#146EBE]" />
            {tx({ vi: "1. Chọn gói quy đổi Token Testnet", en: "1. Choose Swap Package", zh: "1. 选择测试网代币兑换包" })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TESTNET_SWAP_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedPkgId(pkg.id)}
                className={`p-4 rounded-xl border text-left transition-all space-y-1 ${
                  selectedPkgId === pkg.id
                    ? 'border-[#146EBE] bg-[#146EBE]/10 dark:bg-sky-950/40'
                    : 'border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 hover:border-[#146EBE]'
                }`}
              >
                <div className="text-[11px] font-bold uppercase text-[#146EBE] dark:text-sky-400">
                  {pkg.chainFamily === 'evm' ? 'EVM Testnet' : 'Cardano Preprod'}
                </div>
                <div className="text-xs font-bold text-ink-950 dark:text-paper-50">
                  {isEn ? pkg.titleEn : pkg.titleVi}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-2 space-y-3 border-t border-paper-200 dark:border-ink-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-500">
              {tx({ vi: "2. Kết nối / Chuyển sang Ví Testnet & Gửi trực tiếp", en: "2. Connect Testnet Wallet & Send Directly", zh: "2. 连接测试网钱包并直接转账" })}
            </h3>
            {selectedPkg.chainFamily === 'evm' ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleConnectEvm}
                  className="px-4 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Wallet className="w-4 h-4 text-[#146EBE]" />
                  {evm ? `${evm.address.slice(0, 6)}...${evm.address.slice(-4)}` : tx({ vi: "Kết nối Ví EVM", en: "Connect EVM Wallet", zh: "连接 EVM 钱包" })}
                </button>
                {evm?.isMainnetDanger && (
                  <button
                    type="button"
                    onClick={() => switchToBaseSepolia().then(handleConnectEvm)}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    {tx({ vi: "Chuyển sang Base Sepolia", en: "Switch to Base Sepolia", zh: "切换至 Base Sepolia" })}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDirectEvmSend}
                  className="px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isEn ? `Send ${selectedPkg.amountLabel} & Claim +${selectedPkg.vneReward} VNE` : `Gửi ${selectedPkg.amountLabel} & Nhận +${selectedPkg.vneReward} VNE`}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {(cardanoWallets.length > 0 ? cardanoWallets : ['eternl', 'lace', 'vespr']).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleConnectCardano(w)}
                    className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-bold uppercase"
                  >
                    {cardano?.walletId === w ? `${w} ✓` : w}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Verify txHash Form */}
        <form
          onSubmit={handleManualTxVerify}
          className="lg:col-span-5 p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4"
        >
          <h2 className="font-serif text-lg font-bold">
            {tx({ vi: "3. Xác nhận mã giao dịch (txHash) đã chuyển", en: "3. Verify Submitted Testnet txHash", zh: "3. 验证提交的测试网 txHash" })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
            {tx({ vi: "Nếu bạn đã chuyển Testnet ETH hoặc tADA trực tiếp từ ví vào địa chỉ ví trung gian VNEconomics ở trên, dán mã giao dịch (txHash) vào đây để quy đổi VNE Points (mỗi txHash chỉ dùng 1 lần).", en: "If you transferred Testnet ETH or tADA directly from your wallet to the VNEconomics treasury address above, paste the txHash here to redeem VNE Points (1 redemption per txHash).", zh: "如果您已直接从钱包将测试网 ETH 或 tADA 转入上述 VNEconomics 国库地址，请在此处粘贴 txHash 以兑换 VNE 积分（每个 txHash 仅限兑换一次）。" })}
          </p>
          <input
            required
            type="text"
            value={manualTxHash}
            onChange={(e) => setManualTxHash(e.target.value)}
            placeholder="0x... or Cardano txHash"
            className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono text-xs"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            {isEn ? `Verify txHash & Credit +${selectedPkg.vneReward} VNE` : `Xác thực txHash & Cộng +${selectedPkg.vneReward} VNE`}
          </button>
        </form>
      </section>

      {/* Swap History */}
      {history.length > 0 && (
        <section className="p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
          <h2 className="font-serif text-lg font-bold">
            {tx({ vi: "Lịch sử Quy đổi Token Testnet", en: "Recent Testnet Swap Receipts", zh: "近期测试网兑换记录" })}
          </h2>
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-950 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <strong className="text-emerald-700 dark:text-emerald-400">+{item.vneCredited} VNE</strong> •{' '}
                  <span>{item.amountLabel}</span> • <span className="text-ink-500">{item.network}</span>
                </div>
                <span className="font-mono text-[11px] text-ink-500 truncate max-w-xs">{item.txHash}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
