/**
 * Quầy đổi token testnet lấy VNE Points: chọn mạng và gói, nhận token thử, gửi đúng số tiền có mã riêng,
 * rồi máy chủ đọc blockchain và cộng điểm khi đủ xác nhận.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, Circle, Droplets, Loader2, ScanSearch, Send, Smartphone, Wallet, X } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { ACCOUNT_UPDATED_EVENT, subscribeAccountAuth } from '../../account/accountService.ts';
import { connectEvmTestnetWallet, formatWalletError } from '../../web3/multiChainWalletService.ts';
import { useWalletSession } from '../../web3/useWalletSession.ts';
import { VNE_CARDANO_TESTNET_TREASURY, VNE_EVM_TREASURY_ADDRESS } from '../simLabsService.ts';
import { FAUCETS } from './tnContent.ts';
import { amountFor, amountString, chainByHexId, chainById, CHAINS, cleanTx, DAILY_CAP, FINAL_BAD, PACKS, toDecimal, validTx, type ChainId, type Pack } from './tnModels.ts';
import {
  creditSwap,
  getHistory,
  getPending,
  resolveSwapIdentity,
  sendTestTransfer,
  setPending as storePending,
  sumToday,
  switchWalletTo,
  verifyTx,
  walletBalance,
  type CreditResult,
  type NetworkStatus,
  type PendingSwap,
  type SwapRecord,
  type TxInfo,
  type Verdict,
} from './tnService.ts';
import { ago, btnGhost, btnPrimary, CopyButton, inputCls, Mono, Note, num, Out, rowOf, SectionCard, short } from './tnUi.tsx';

const POLL_MS = 7000;

const StepTitle: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <h3 className="flex items-center gap-2 text-sm font-bold">
    <span className="w-6 h-6 rounded-full bg-[#146EBE] text-white text-xs inline-flex items-center justify-center shrink-0">{n}</span>
    {children}
  </h3>
);

const creditMessage = (r: CreditResult): string => {
  if (r.ok) return tx({ vi: `Đã cộng ${r.vne} VNE vào ví của bạn.`, en: `${r.vne} VNE added to your wallet.`, zh: `已向你的钱包存入 ${r.vne} VNE。` });
  return {
    account: tx({ vi: 'Giao dịch đúng rồi. Tạo tài khoản để nhận điểm.', en: 'The transfer checks out. Create an account to receive the points.', zh: '交易无误。请创建账户以领取积分。' }),
    used: tx({ vi: 'Giao dịch này đã đổi điểm trước đó.', en: 'This transaction has already been redeemed.', zh: '该交易此前已兑换过积分。' }),
    cap: tx({ vi: `Đã chạm hạn mức ${DAILY_CAP} VNE hôm nay. Giao dịch được giữ lại, mai bấm kiểm tra tiếp.`, en: `You have hit today’s ${DAILY_CAP} VNE limit. The transaction is kept, so check it again tomorrow.`, zh: `今日 ${DAILY_CAP} VNE 额度已用完。交易已保留，请明天再次检查。` }),
    mismatch: tx({ vi: 'Mã trong số tiền không thuộc tài khoản đang đăng nhập. Hãy đăng nhập đúng tài khoản đã gửi.', en: 'The code in the amount does not belong to the signed-in account. Sign in with the account that sent it.', zh: '金额中的代码不属于当前登录账户。请登录发送时所用的账户。' }),
    retry: tx({ vi: 'Máy chủ điểm chưa phản hồi. Giao dịch được giữ lại, bạn bấm kiểm tra lại sau ít phút.', en: 'The points server did not respond. The transaction is kept; check again in a few minutes.', zh: '积分服务器未响应。交易已保留，请几分钟后再次检查。' }),
  }[r.reason];
};

const badMessage = (v: Verdict, exact: string, symbol: string): string =>
  ({
    reverted: tx({ vi: 'Giao dịch đã vào khối nhưng thất bại, token chưa được chuyển.', en: 'The transaction was mined but failed; no tokens moved.', zh: '交易已进块但执行失败，代币未转出。' }),
    wrong_recipient: tx({ vi: 'Giao dịch có thật nhưng gửi tới địa chỉ khác, không phải ví nhận của trang.', en: 'The transaction is real but went to another address, not this page’s wallet.', zh: '交易真实存在，但收款方是其他地址，不是本页的收款钱包。' }),
    low_amount: tx({ vi: `Số tiền nhỏ hơn gói thấp nhất. Cần gửi đúng ${exact} ${symbol}.`, en: `The amount is below the smallest pack. Send exactly ${exact} ${symbol}.`, zh: `金额低于最小档位。请准确发送 ${exact} ${symbol}。` }),
    wrong_code: tx({ vi: `Ví nhận đã nhận tiền nhưng số tiền không mang mã của bạn. Cần gửi đúng ${exact} ${symbol}.`, en: `The wallet received funds, but the amount does not carry your code. Send exactly ${exact} ${symbol}.`, zh: `收款钱包已收到款项，但金额不含你的代码。请准确发送 ${exact} ${symbol}。` }),
  } as Record<string, string>)[v.state] ?? '';

type StepState = 'done' | 'now' | 'wait' | 'bad';
const TimelineRow: React.FC<{ s: StepState; title: string; note?: React.ReactNode; last?: boolean }> = ({ s, title, note, last }) => (
  <li className="flex gap-3">
    <span className="flex flex-col items-center">
      <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${s === 'done' ? 'bg-emerald-600 text-white' : s === 'bad' ? 'bg-red-600 text-white' : s === 'now' ? 'bg-[#146EBE] text-white' : 'bg-paper-200 dark:bg-ink-800 text-ink-400'}`}>
        {s === 'done' ? <Check className="w-3.5 h-3.5" /> : s === 'bad' ? <X className="w-3.5 h-3.5" /> : s === 'now' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Circle className="w-2.5 h-2.5" />}
      </span>
      {!last && <span className={`w-0.5 flex-1 min-h-[1rem] ${s === 'done' ? 'bg-emerald-500' : 'bg-paper-200 dark:bg-ink-800'}`} />}
    </span>
    <span className="pb-3 min-w-0">
      <span className={`block text-sm font-semibold ${s === 'wait' ? 'text-ink-500' : ''}`}>{title}</span>
      {note && <span className="block text-xs text-ink-700 dark:text-ink-400">{note}</span>}
    </span>
  </li>
);

export const SwapDesk: React.FC<{ status: NetworkStatus | null; onHistory: (list: SwapRecord[]) => void }> = ({ status, onHistory }) => {
  const { evm, setEvm } = useWalletSession();
  const [pending, setPendingState] = useState<PendingSwap | null>(() => getPending());
  const [chainId, setChainId] = useState<ChainId>(() => getPending()?.chain ?? 'base');
  const [packId, setPackId] = useState<Pack['id']>('basic');
  const [identity, setIdentity] = useState<{ code: number; signedIn: boolean } | null | undefined>(undefined);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [info, setInfo] = useState<TxInfo | null>(null);
  const [credit, setCredit] = useState<CreditResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState('');
  const [manual, setManual] = useState('');
  const crediting = useRef(false);

  const chain = chainById(chainId);
  const pack = PACKS.find((p) => p.id === packId) as Pack;
  const isAda = chainId === 'preprod';
  const treasury = isAda ? VNE_CARDANO_TESTNET_TREASURY : VNE_EVM_TREASURY_ADDRESS;
  const amount = identity ? amountFor(chainId, pack, identity.code) : null;
  const amountText = amount !== null ? amountString(chainId, amount) : '';
  const today = sumToday(getHistory());
  const walletChain = evm ? chainByHexId(evm.chainId) : undefined;
  const faucets = useMemo(() => FAUCETS.filter((f) => f.chains.includes(chainId)).sort((a, b) => Number(b.easy) - Number(a.easy)), [chainId]);

  useEffect(() => {
    let live = true;
    const load = () => {
      void resolveSwapIdentity().then((r) => {
        if (live) setIdentity(r);
      });
    };
    // Gọi khi phiên đăng nhập đã khôi phục xong, để không hiện nhầm mã của hồ sơ cục bộ
    const off = subscribeAccountAuth(load);
    window.addEventListener(ACCOUNT_UPDATED_EVENT, load);
    return () => {
      live = false;
      off();
      window.removeEventListener(ACCOUNT_UPDATED_EVENT, load);
    };
  }, []);

  useEffect(() => {
    let live = true;
    setBalance(null);
    if (evm && walletChain?.id === chainId) {
      walletBalance(evm.address)
        .then((b) => live && setBalance(b))
        .catch(() => undefined);
    }
    return () => {
      live = false;
    };
  }, [evm, walletChain?.id, chainId, pending]);

  const track = useCallback((p: PendingSwap | null) => {
    storePending(p);
    setPendingState(p);
    setVerdict(null);
    setInfo(null);
    setCredit(null);
  }, []);

  const check = useCallback(
    async (p: PendingSwap) => {
      if (crediting.current) return;
      setChecking(true);
      try {
        const r = await verifyTx(p.chain, p.hash, p.code);
        if (getPending()?.hash !== p.hash) return;
        setVerdict(r.verdict);
        setInfo(r.tx);
        setErr('');
        if (r.verdict.state === 'confirmed') {
          crediting.current = true;
          const got = PACKS.find((x) => x.vne === r.verdict.vne) as Pack;
          const c = await creditSwap(p, r.verdict.vne, amountFor(p.chain, got, p.code));
          setCredit(c);
          if (c.ok || c.reason === 'used') {
            storePending(null);
            onHistory(getHistory());
          }
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        crediting.current = false;
        setChecking(false);
      }
    },
    [onHistory],
  );

  // Hỏi lại đều đặn cho tới khi có kết luận; dừng khi thẻ trình duyệt bị ẩn
  const settled = credit !== null || (verdict !== null && FINAL_BAD.includes(verdict.state));
  useEffect(() => {
    if (!pending || settled) return undefined;
    void check(pending);
    const t = window.setInterval(() => {
      if (!document.hidden) void check(pending);
    }, POLL_MS);
    return () => window.clearInterval(t);
  }, [pending, settled, check]);

  const connect = async () => {
    setErr('');
    try {
      const w = await connectEvmTestnetWallet();
      if (chainByHexId(w.chainId)?.id !== chainId) {
        await switchWalletTo(chain);
        setEvm(await connectEvmTestnetWallet());
      } else setEvm(w);
    } catch (e) {
      setErr(formatWalletError(e, tx({ vi: 'Không kết nối được ví.', en: 'Could not connect the wallet.', zh: '无法连接钱包。' })));
    }
  };

  const send = async () => {
    if (!evm || !identity || amount === null) return;
    setErr('');
    setBusy(true);
    try {
      const hash = await sendTestTransfer(evm.address, VNE_EVM_TREASURY_ADDRESS, amount, chain);
      track({ chain: chainId, hash, code: identity.code, startedAt: Date.now() });
    } catch (e) {
      setErr(formatWalletError(e, tx({ vi: 'Giao dịch chưa được gửi.', en: 'The transaction was not sent.', zh: '交易未发送。' })));
    } finally {
      setBusy(false);
    }
  };

  const manualHash = cleanTx(chainId, manual);
  const submitManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity || !validTx(chainId, manualHash)) return;
    setErr('');
    track({ chain: chainId, hash: manualHash, code: identity.code, startedAt: Date.now() });
    setManual('');
  };

  const pChain = pending ? chainById(pending.chain) : chain;
  const pExact = pending ? amountString(pending.chain, amountFor(pending.chain, pack, pending.code)) : amountText;
  const st = verdict?.state;
  const bad = st !== undefined && FINAL_BAD.includes(st);
  const inBlock = Boolean(info?.block);
  const hasWallet = typeof window !== 'undefined' && Boolean(window.ethereum);
  const lowBalance = balance !== null && amount !== null && balance <= amount;
  const overCap = today + pack.vne > DAILY_CAP;

  return (
    <div className="grid lg:grid-cols-12 gap-4 items-start">
      <SectionCard className="lg:col-span-7" title={tx({ vi: 'Đổi token testnet lấy VNE', en: 'Swap testnet tokens for VNE', zh: '用测试网代币兑换 VNE' })} icon={<Send className="w-5 h-5 text-[#146EBE]" />} right={<span className="text-xs text-ink-500 tabular-nums">{tx({ vi: 'Hôm nay', en: 'Today', zh: '今日' })}: {today}/{DAILY_CAP} VNE</span>}>
        <div className="space-y-2.5">
          <StepTitle n={1}>{tx({ vi: 'Chọn mạng thử và gói', en: 'Pick a testnet and a pack', zh: '选择测试网与档位' })}</StepTitle>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="radiogroup" aria-label={tx({ vi: 'Mạng thử', en: 'Testnet', zh: '测试网' })}>
            {CHAINS.map((c) => {
              const r = rowOf(status, c.id);
              const on = c.id === chainId;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setChainId(c.id)}
                  className={`rounded-xl border p-2.5 text-left min-w-0 ${on ? 'border-[#146EBE] ring-1 ring-[#146EBE] bg-sky-50 dark:bg-sky-950/30' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: c.color }} />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="block text-[11px] text-ink-500 tabular-nums truncate">
                    {r?.online
                      ? `#${num(r.height ?? 0, 0)}${r.blockSec ? ` · ${num(r.blockSec, 1)}s` : ''}`
                      : status
                        ? tx({ vi: 'chưa đọc được', en: 'unreachable', zh: '暂不可读' })
                        : '…'}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PACKS.map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === packId} onClick={() => setPackId(p.id)} className={`rounded-xl border p-3 text-left ${p.id === packId ? 'border-amber-500 ring-1 ring-amber-500 bg-amber-50 dark:bg-amber-950/20' : 'border-paper-300 dark:border-ink-700 hover:border-amber-500'}`}>
                <span className="block text-lg font-extrabold tabular-nums text-amber-700 dark:text-amber-400">+{p.vne} VNE</span>
                <span className="block text-xs text-ink-700 dark:text-ink-400">
                  {isAda ? num(Number(p.ada) / 1e6, 0) : toDecimal(p.evm, 18)} {chain.symbol}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <StepTitle n={2}>{tx({ vi: 'Nhận token thử miễn phí', en: 'Get free test tokens', zh: '领取免费测试代币' })}</StepTitle>
          <ul className="divide-y divide-paper-200 dark:divide-ink-800 rounded-xl border border-paper-200 dark:border-ink-800">
            {faucets.slice(0, 3).map((f) => (
              <li key={f.name} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-2 text-xs">
                <Out href={f.url}>
                  <Droplets className="w-3.5 h-3.5" /> {f.name}
                </Out>
                <span className="text-ink-700 dark:text-ink-400">
                  {tx(f.amount)} · {tx(f.need)}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/mo-phong/testnet-swap/mang-thu-va-faucet/" className="inline-flex items-center gap-1 text-xs font-semibold text-[#146EBE] dark:text-sky-400 hover:underline">
            {tx({ vi: 'So sánh mọi vòi nước', en: 'Compare all faucets', zh: '比较所有水龙头' })} <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="space-y-2.5">
          <StepTitle n={3}>{tx({ vi: 'Gửi đúng số tiền này', en: 'Send exactly this amount', zh: '准确发送此金额' })}</StepTitle>
          {identity === undefined ? (
            <Loader2 className="w-5 h-5 animate-spin text-ink-400" />
          ) : !identity ? (
            <Note tone="warn">
              {tx({ vi: 'Cần tài khoản miễn phí để trang tạo mã riêng cho bạn và biết cộng điểm vào đâu.', en: 'You need a free account so the page can create your personal code and knows where to credit the points.', zh: '需要免费账户，本页才能生成你的专属代码并知道把积分记到哪里。' })}{' '}
              <Link to="/tai-khoan/" className="font-bold underline whitespace-nowrap">
                {tx({ vi: 'Tạo tài khoản', en: 'Create an account', zh: '创建账户' })}
              </Link>
            </Note>
          ) : (
            <>
              <div className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-base sm:text-xl font-bold break-all">
                      {amountText.slice(0, -6)}
                      <span className="text-amber-700 dark:text-amber-400 underline decoration-2 underline-offset-4">{amountText.slice(-6)}</span> <span className="text-sm">{chain.symbol}</span>
                    </p>
                    <p className="text-xs text-ink-500">{tx({ vi: '6 số gạch chân là mã riêng của bạn. Đừng làm tròn.', en: 'The 6 underlined digits are your personal code. Do not round.', zh: '带下划线的 6 位数字是你的专属代码，请勿取整。' })}</p>
                  </div>
                  <CopyButton text={amountText} label={tx({ vi: 'Chép số tiền', en: 'Copy amount', zh: '复制金额' })} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Mono className="flex-1 min-w-[14rem]">{treasury}</Mono>
                  <CopyButton text={treasury} label={tx({ vi: 'Chép địa chỉ', en: 'Copy address', zh: '复制地址' })} />
                </div>
              </div>
              {overCap && <Note tone="warn">{tx({ vi: `Gói này vượt hạn mức còn lại hôm nay (${Math.max(0, DAILY_CAP - today)} VNE).`, en: `This pack exceeds what is left of today’s limit (${Math.max(0, DAILY_CAP - today)} VNE).`, zh: `该档位超过今日剩余额度（${Math.max(0, DAILY_CAP - today)} VNE）。` })}</Note>}
              {isAda ? (
                <p className="text-sm text-ink-700 dark:text-ink-400">{tx({ vi: 'Mở Lace, Eternl hoặc Vespr, chuyển sang Preprod, dán địa chỉ và số tiền ở trên. Gửi xong thì dán mã giao dịch vào ô bên cạnh.', en: 'Open Lace, Eternl or Vespr, switch to Preprod, and paste the address and amount above. Then paste the transaction hash in the box alongside.', zh: '打开 Lace、Eternl 或 Vespr，切换到 Preprod，粘贴上方地址与金额。发送后把交易哈希粘贴到旁边的输入框。' })}</p>
              ) : hasWallet ? (
                <div className="flex flex-wrap items-center gap-2">
                  {!evm || walletChain?.id !== chainId ? (
                    <button type="button" onClick={connect} className={btnPrimary}>
                      <Wallet className="w-4 h-4" />
                      {evm ? tx({ vi: `Chuyển ví sang ${chain.name}`, en: `Switch wallet to ${chain.name}`, zh: `将钱包切换到 ${chain.name}` }) : tx({ vi: 'Kết nối ví', en: 'Connect wallet', zh: '连接钱包' })}
                    </button>
                  ) : (
                    <button type="button" onClick={send} disabled={busy || overCap || lowBalance} className={btnPrimary}>
                      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      {tx({ vi: 'Gửi từ ví', en: 'Send from wallet', zh: '从钱包发送' })}
                    </button>
                  )}
                  {evm && (
                    <span className="text-xs text-ink-700 dark:text-ink-400">
                      {short(evm.address, 6, 4)}
                      {balance !== null && ` · ${num(Number(balance) / 1e18, 4)} ${chain.symbol}`}
                    </span>
                  )}
                  {lowBalance && <span className="text-xs font-semibold text-red-700 dark:text-red-400">{tx({ vi: 'Chưa đủ token thử, hãy nhận thêm ở bước 2.', en: 'Not enough test tokens; get more in step 2.', zh: '测试代币不足，请在第 2 步领取。' })}</span>}
                  {evm?.isMainnetDanger && <span className="text-xs font-semibold text-red-700 dark:text-red-400">{tx({ vi: 'Ví đang ở mạng tiền thật.', en: 'The wallet is on a real-money network.', zh: '钱包当前处于真钱网络。' })}</span>}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <a href="https://metamask.app.link/dapp/vneconomics.com/mo-phong/testnet-swap/" className={btnGhost}>
                    <Smartphone className="w-4 h-4" /> {tx({ vi: 'Mở trong app MetaMask', en: 'Open in the MetaMask app', zh: '在 MetaMask 应用中打开' })}
                  </a>
                  <span className="text-xs text-ink-700 dark:text-ink-400">{tx({ vi: 'hoặc gửi thủ công từ ví bất kỳ rồi dán mã giao dịch.', en: 'or send by hand from any wallet and paste the transaction hash.', zh: '或从任意钱包手动发送，再粘贴交易哈希。' })}</span>
                </div>
              )}
              <p className="flex items-start gap-1.5 text-xs text-red-800 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {tx({ vi: `Chỉ gửi trên ${chain.name}. Gửi tiền thật vào đây sẽ không được cộng điểm và khó lấy lại.`, en: `Send on ${chain.name} only. Real funds sent here earn no points and may be unrecoverable.`, zh: `仅限在 ${chain.name} 上发送。误发真实资金不会获得积分，且可能无法找回。` })}
              </p>
            </>
          )}
        </div>
      </SectionCard>

      <SectionCard className="lg:col-span-5 lg:sticky lg:top-20" title={tx({ vi: 'Theo dõi và xác minh', en: 'Track and verify', zh: '跟踪与验证' })} icon={<ScanSearch className="w-5 h-5 text-emerald-600" />}>
        <form onSubmit={submitManual} className="space-y-2">
          <label htmlFor="tn-hash" className="text-xs font-semibold text-ink-700 dark:text-ink-400">
            {tx({ vi: `Đã gửi thủ công? Dán mã giao dịch ${chain.name}`, en: `Sent by hand? Paste the ${chain.name} transaction hash`, zh: `已手动发送？粘贴 ${chain.name} 交易哈希` })}
          </label>
          <div className="flex gap-2">
            <input id="tn-hash" value={manual} onChange={(e) => setManual(e.target.value)} placeholder={isAda ? 'a1b2c3…' : '0x…'} autoComplete="off" spellCheck={false} className={`${inputCls} font-mono text-xs min-w-0`} />
            <button type="submit" disabled={!identity || !validTx(chainId, manualHash)} className={`${btnPrimary} shrink-0 whitespace-nowrap`}>
              {tx({ vi: 'Kiểm tra', en: 'Check', zh: '检查' })}
            </button>
          </div>
          {manual.trim() !== '' && !validTx(chainId, manualHash) && (
            <p className="text-xs text-red-700 dark:text-red-400">
              {isAda ? tx({ vi: 'Mã Cardano gồm 64 ký tự 0-9, a-f, không có 0x.', en: 'A Cardano hash has 64 characters, 0-9 and a-f, without 0x.', zh: 'Cardano 哈希为 64 位 0-9、a-f，不带 0x。' }) : tx({ vi: 'Mã EVM gồm 0x và 64 ký tự 0-9, a-f.', en: 'An EVM hash is 0x followed by 64 characters, 0-9 and a-f.', zh: 'EVM 哈希为 0x 加 64 位 0-9、a-f。' })}
            </p>
          )}
        </form>

        <ol aria-live="polite">
          <TimelineRow s={pending ? 'done' : 'wait'} title={tx({ vi: 'Đã gửi giao dịch', en: 'Transaction sent', zh: '已发送交易' })} note={pending ? <Out href={`${pChain.txUrl}${pending.hash}`}>{short(pending.hash, 10, 8)}</Out> : tx({ vi: 'Chưa có giao dịch nào đang chờ', en: 'No transaction in progress', zh: '暂无进行中的交易' })} />
          <TimelineRow
            s={!pending ? 'wait' : info?.found ? 'done' : 'now'}
            title={tx({ vi: 'Mạng đã thấy giao dịch', en: 'Seen by the network', zh: '网络已看到交易' })}
            note={pending && st === 'not_found' && Date.now() - pending.startedAt > 180_000 ? tx({ vi: `Vẫn chưa thấy trên ${pChain.name}. Kiểm tra lại bạn có gửi đúng mạng này không.`, en: `Still not visible on ${pChain.name}. Check that you sent it on this network.`, zh: `在 ${pChain.name} 上仍未看到。请确认是否在该网络发送。` }) : undefined}
          />
          <TimelineRow
            s={bad ? 'bad' : !info?.found ? 'wait' : 'done'}
            title={tx({ vi: 'Đúng ví nhận, đúng mã của bạn', en: 'Right wallet, right code', zh: '收款钱包与代码正确' })}
            note={bad && verdict ? badMessage(verdict, pExact, pChain.symbol) : undefined}
          />
          <TimelineRow
            s={bad ? 'wait' : st === 'confirmed' ? 'done' : info?.found ? 'now' : 'wait'}
            title={tx({ vi: `Đủ ${verdict?.need ?? pChain.need} xác nhận`, en: `${verdict?.need ?? pChain.need} confirmations`, zh: `达到 ${verdict?.need ?? pChain.need} 次确认` })}
            note={!bad && inBlock && verdict ? `${tx({ vi: 'Khối', en: 'Block', zh: '区块' })} #${num(info?.block ?? 0, 0)} · ${Math.min(verdict.confirmations, 999)} ${tx({ vi: 'xác nhận', en: 'confirmations', zh: '次确认' })} · ${ago(info?.time)}` : undefined}
          />
          <TimelineRow s={credit?.ok ? 'done' : credit ? 'bad' : st === 'confirmed' ? 'now' : 'wait'} title={tx({ vi: 'Cộng VNE Points', en: 'VNE Points credited', zh: 'VNE 积分到账' })} note={credit ? creditMessage(credit) : undefined} last />
        </ol>
        {credit && !credit.ok && credit.reason === 'account' && (
          <Link to="/tai-khoan/" className={btnPrimary}>
            {tx({ vi: 'Tạo tài khoản', en: 'Create an account', zh: '创建账户' })}
          </Link>
        )}
        {st === 'rpc_error' && <Note tone="warn">{tx({ vi: 'Nút công khai của mạng này đang bận. Trang tự thử lại, giao dịch của bạn không bị ảnh hưởng.', en: 'This network’s public nodes are busy. The page keeps retrying; your transaction is unaffected.', zh: '该网络的公共节点繁忙。页面会自动重试，你的交易不受影响。' })}</Note>}
        {err && <Note tone="bad">{err}</Note>}
        {pending && (
          <div className="flex flex-wrap gap-2">
            {!credit?.ok && (
              <button type="button" className={btnGhost} disabled={checking} onClick={() => { setCredit(null); void check(pending); }}>
                {checking && <Loader2 className="w-3.5 h-3.5 animate-spin" />} {tx({ vi: 'Kiểm tra lại', en: 'Check again', zh: '重新检查' })}
              </button>
            )}
            <button type="button" className={btnGhost} onClick={() => track(null)}>
              {credit?.ok ? tx({ vi: 'Đổi tiếp', en: 'Swap again', zh: '继续兑换' }) : tx({ vi: 'Bỏ theo dõi', en: 'Stop tracking', zh: '停止跟踪' })}
            </button>
          </div>
        )}
      </SectionCard>
    </div>
  );
};
