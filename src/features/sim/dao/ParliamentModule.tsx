/**
 * Bài 7: Nghị trường mô phỏng VNEconomics DAO. Người học đóng vai DRep: bỏ phiếu Có / Không / Trắng kèm lý do
 * CIP-100, đệ trình hành động mới. Mỗi thao tác ghi bằng một giao dịch testnet 0 đồng (Base Sepolia hoặc
 * Cardano Preprod) và cộng điểm VNE thưởng (lưu trên trình duyệt qua simLabsService).
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ExternalLink, Filter, Loader2, Send, Vote, Wallet } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { useTranslation } from '../../../core/i18n/index.ts';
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
import {
  DAO_PROPOSE_BONUS_VNE,
  DAO_VOTE_BONUS_VNE,
  getDaoProposals,
  recordOnChainDaoProposal,
  recordOnChainDaoVote,
  VNE_EVM_TREASURY_ADDRESS,
  type GovActionType,
} from '../simLabsService.ts';
import { DAO_QUIZZES } from './daoContent.ts';
import { Explain, SectionCard, ThresholdBar, TriQuiz, TryIt, type ModuleProps } from './daoUi.tsx';

const DOMAIN_LABEL: Record<GovActionType, { vi: string; en: string; zh: string }> = {
  economy: { vi: 'Kinh tế & Tài chính', en: 'Economy & Finance', zh: '经济与金融' },
  blockchain: { vi: 'Blockchain & Web3', en: 'Blockchain & Web3', zh: '区块链与 Web3' },
  society: { vi: 'Xã hội & Giáo dục', en: 'Society & Education', zh: '社会与教育' },
  environment: { vi: 'Môi trường & ESG', en: 'Environment & ESG', zh: '环境与 ESG' },
  governance: { vi: 'Chính sách & Quản trị', en: 'Policy & Governance', zh: '政策与治理' },
};

const DOMAINS: GovActionType[] = ['economy', 'blockchain', 'society', 'environment', 'governance'];

export const ParliamentModule: React.FC<ModuleProps> = ({ done, onPass, onSummary }) => {
  const { isEn } = useTranslation();
  const [proposals, setProposals] = useState(() => getDaoProposals());
  const [typeFilter, setTypeFilter] = useState<'all' | GovActionType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'ratified'>('all');
  const [search, setSearch] = useState('');
  const [rationale, setRationale] = useState<Record<string, string>>({});
  const [newType, setNewType] = useState<GovActionType>('economy');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const { evm, cardano, setEvm, setCardano } = useWalletSession();
  const [cardanoWallets] = useState<string[]>(() => detectCardanoWallets());
  const [chainMode, setChainMode] = useState<'evm' | 'cardano'>('evm');

  const myVotes = proposals.filter((p) => p.lastTxHash).length;
  useEffect(() => {
    onSummary(
      `Simulated VNEconomics DAO parliament with ${proposals.length} proposals. The student has cast ${myVotes} on-chain testnet votes. ` +
        proposals
          .slice(0, 6)
          .map((p) => `"${p.titleEn}" (${p.actionType}, ${p.status}, DRep yes ${p.drepYesPct}%${p.lastVoteChoice ? `, student voted ${p.lastVoteChoice}` : ''})`)
          .join('; '),
    );
  }, [proposals, myVotes, onSummary]);

  const filtered = proposals.filter((p) => {
    if (typeFilter !== 'all' && p.actionType !== typeFilter) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !`${p.titleVi} ${p.titleEn} ${p.govActionId}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const connectEvm = async () => {
    try {
      const state = await connectEvmTestnetWallet();
      setEvm(state);
      setChainMode('evm');
      setNotice({
        ok: !state.isMainnetDanger,
        msg: state.isMainnetDanger
          ? tx({ vi: 'Ví đang ở Mainnet. Hãy chuyển sang Base Sepolia Testnet trước khi bỏ phiếu.', en: 'Wallet is on Mainnet. Switch to Base Sepolia Testnet before voting.', zh: '钱包处于主网，投票前请切换到 Base Sepolia 测试网。' })
          : `${tx({ vi: 'Đã kết nối', en: 'Connected', zh: '已连接' })} ${state.walletName} (${state.networkName}).`,
      });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, tx({ vi: 'Thao tác ví bị hủy hoặc lỗi.', en: 'Wallet action cancelled or failed.', zh: '钱包操作已取消或失败。' })) });
    }
  };

  const connectAda = async (walletId: string) => {
    try {
      const state = await connectCardanoWallet(walletId);
      setCardano(state);
      setChainMode('cardano');
      setNotice({
        ok: state.isTestnet,
        msg: state.isMainnetDanger
          ? tx({ vi: 'Ví Cardano đang ở Mainnet. Hãy chuyển sang Preprod Testnet.', en: 'Cardano wallet is on Mainnet. Switch to Preprod Testnet.', zh: 'Cardano 钱包处于主网，请切换到 Preprod 测试网。' })
          : `${tx({ vi: 'Đã kết nối ví Cardano', en: 'Connected Cardano wallet', zh: '已连接 Cardano 钱包' })} ${walletId.toUpperCase()} (Preprod).`,
      });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, tx({ vi: 'Thao tác ví bị hủy hoặc lỗi.', en: 'Wallet action cancelled or failed.', zh: '钱包操作已取消或失败。' })) });
    }
  };

  const runTx = async (actionTag: string) => {
    if (chainMode === 'evm') {
      if (!evm) throw new Error(tx({ vi: 'Hãy kết nối ví EVM Testnet trước.', en: 'Connect an EVM Testnet wallet first.', zh: '请先连接 EVM 测试网钱包。' }));
      return executeEvmTestnetOnChainAction({ evm, toAddress: VNE_EVM_TREASURY_ADDRESS, actionTag, valueWeiHex: '0x0' });
    }
    if (!cardano) throw new Error(tx({ vi: 'Hãy kết nối ví Cardano Preprod trước.', en: 'Connect a Cardano Preprod wallet first.', zh: '请先连接 Cardano Preprod 钱包。' }));
    return executeCardanoTestnetOnChainAction({ cardano, actionTag });
  };

  const castVote = async (proposalId: string, choice: 'yes' | 'abstain' | 'no') => {
    setBusy(true);
    try {
      const proof = await runTx(`CIP1694_${choice.toUpperCase()}:${proposalId}`);
      const res = recordOnChainDaoVote({
        proposalId,
        support: choice === 'yes',
        voteChoice: choice,
        rationale: rationale[proposalId] ?? '',
        network: proof.network,
        txHash: proof.txHash,
        explorerUrl: proof.explorerUrl,
      });
      setProposals(res.proposals);
      if (res.ok) setRationale((s) => ({ ...s, [proposalId]: '' }));
      setNotice({ ok: res.ok, msg: res.message });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, tx({ vi: 'Thao tác ví bị hủy hoặc lỗi.', en: 'Wallet action cancelled or failed.', zh: '钱包操作已取消或失败。' })) });
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setBusy(true);
    try {
      const proof = await runTx(`CIP1694_PROPOSE:${newType}`);
      const res = recordOnChainDaoProposal({ title: newTitle, desc: newDesc, actionType: newType, network: proof.network, txHash: proof.txHash, explorerUrl: proof.explorerUrl });
      setProposals(res.proposals);
      if (res.ok) {
        setNewTitle('');
        setNewDesc('');
      }
      setNotice({ ok: res.ok, msg: res.message });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, tx({ vi: 'Thao tác ví bị hủy hoặc lỗi.', en: 'Wallet action cancelled or failed.', zh: '钱包操作已取消或失败。' })) });
    } finally {
      setBusy(false);
    }
  };

  const connected = chainMode === 'evm' ? Boolean(evm?.connected && !evm.isMainnetDanger) : Boolean(cardano && cardano.isTestnet);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bạn là một DRep của VNEconomics DAO', en: 'You are a DRep of the VNEconomics DAO', zh: '你是 VNEconomics DAO 的一名 DRep' })}>
        <p>
          {tx({
            vi: 'Đọc từng đề xuất, cân nhắc lợi ích và rủi ro, bỏ phiếu kèm lý do công khai như một DRep thật. Mỗi lá phiếu là một giao dịch thật trên testnet (0 đồng), kiểm chứng được trên explorer, và cộng điểm VNE thưởng.',
            en: 'Read each proposal, weigh benefits and risks, and vote with a public rationale like a real DRep. Each vote is a real testnet transaction ($0), verifiable on an explorer, and earns bonus VNE points.',
            zh: '阅读每份提案、权衡利弊，像真正的 DRep 一样附公开理由投票。每张选票都是真实的测试网交易（零成本），可在区块浏览器验证，并获得 VNE 奖励积分。',
          })}
        </p>
        <p className="text-xs">
          {tx({ vi: 'Muốn tham gia quản trị Cardano thật? Ủy quyền hoặc đăng ký DRep tại', en: 'Want to take part in real Cardano governance? Delegate or register as a DRep at', zh: '想参与真实的 Cardano 治理？请在以下网站委托或注册 DRep：' })}{' '}
          <a href="https://gov.tools/" target="_blank" rel="noopener noreferrer" className="underline font-semibold inline-flex items-center gap-0.5">
            gov.tools <ExternalLink className="w-3 h-3" />
          </a>
        </p>
      </Explain>

      <section className="rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="text-xs text-rose-800 dark:text-rose-200 inline-flex items-start gap-2 max-w-2xl">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            {tx({
              vi: 'Chỉ dùng ví ở mạng thử nghiệm (Base Sepolia, Ethereum Sepolia hoặc Cardano Preprod). Token testnet miễn phí, không có giá trị thật.',
              en: 'Use a wallet on a test network only (Base Sepolia, Ethereum Sepolia or Cardano Preprod). Testnet tokens are free and have no real value.',
              zh: '仅使用测试网络钱包（Base Sepolia、Ethereum Sepolia 或 Cardano Preprod）。测试网代币免费且无真实价值。',
            })}
          </p>
          <div className="flex gap-1.5 text-xs">
            {(['evm', 'cardano'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setChainMode(m)} className={`px-3 py-1.5 rounded-lg font-bold border ${chainMode === m ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'bg-white dark:bg-ink-900 border-paper-300 dark:border-ink-700'}`}>
                {m === 'evm' ? 'EVM Testnet' : 'Cardano Preprod'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button type="button" onClick={connectEvm} className="px-3.5 py-2 rounded-xl bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 font-bold inline-flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5" />
            {evm?.connected ? `${evm.walletName}: ${evm.address.slice(0, 6)}…${evm.address.slice(-4)}` : tx({ vi: 'Kết nối ví EVM Testnet', en: 'Connect EVM Testnet', zh: '连接 EVM 测试网钱包' })}
          </button>
          {evm?.isMainnetDanger && (
            <button
              type="button"
              onClick={async () => {
                await switchToBaseSepolia();
                await connectEvm();
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold"
            >
              {tx({ vi: 'Chuyển sang Base Sepolia', en: 'Switch to Base Sepolia', zh: '切换至 Base Sepolia' })}
            </button>
          )}
          {cardanoWallets.length > 0 ? (
            cardanoWallets.map((w) => (
              <button key={w} type="button" onClick={() => connectAda(w)} className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-bold">
                {cardano?.walletId === w ? `✓ ${w.toUpperCase()} (Preprod)` : `Cardano: ${w.toUpperCase()}`}
              </button>
            ))
          ) : (
            <Link to="/cardano-hub/" className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-semibold">
              {tx({ vi: 'Hướng dẫn ví Cardano Preprod →', en: 'Set up a Cardano Preprod wallet →', zh: '配置 Cardano Preprod 钱包 →' })}
            </Link>
          )}
          <Link to="/mo-phong/testnet-swap/" className="ml-auto px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 font-bold">
            {tx({ vi: 'Đổi token testnet → VNE', en: 'Swap testnet → VNE', zh: '兑换测试网 → VNE' })}
          </Link>
        </div>
        {notice && <p className={`text-xs font-semibold ${notice.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>{notice.msg}</p>}
      </section>

      <SectionCard
        title={tx({ vi: 'Đề xuất của VNEconomics DAO', en: 'VNEconomics DAO proposals', zh: 'VNEconomics DAO 提案' })}
        icon={<Vote className="w-5 h-5 text-[#146EBE]" />}
        right={
          <span className="text-[11px] font-semibold text-ink-500">
            {tx({ vi: 'Phiếu của bạn:', en: 'Your votes:', zh: '你的投票：' })} {myVotes}
          </span>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Filter className="w-3.5 h-3.5 text-[#146EBE]" />
          {(['all', ...DOMAINS] as const).map((d) => {
            const count = d === 'all' ? proposals.length : proposals.filter((p) => p.actionType === d).length;
            return (
              <button key={d} type="button" onClick={() => setTypeFilter(d)} aria-pressed={typeFilter === d} className={`rounded-full px-2.5 py-1 font-semibold border ${typeFilter === d ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}>
                {d === 'all' ? tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) : tx(DOMAIN_LABEL[d])} ({count})
              </button>
            );
          })}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1 font-semibold" aria-label={tx({ vi: 'Trạng thái', en: 'Status', zh: '状态' })}>
            <option value="all">{tx({ vi: 'Mọi trạng thái', en: 'All statuses', zh: '所有状态' })}</option>
            <option value="active">{tx({ vi: 'Đang bỏ phiếu', en: 'Voting', zh: '投票中' })}</option>
            <option value="ratified">{tx({ vi: 'Đã phê chuẩn', en: 'Ratified', zh: '已批准' })}</option>
          </select>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tx({ vi: 'Tìm theo mã hoặc tiêu đề…', en: 'Search ID or title…', zh: '搜索 ID 或标题…' })} className="flex-1 min-w-[10rem] rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-1" />
        </div>
        <div className="grid xl:grid-cols-2 gap-3">
          {filtered.map((p) => (
            <div key={p.id} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-[#146EBE] font-bold">{tx(DOMAIN_LABEL[p.actionType])}</span>
                <span className={`px-2 py-0.5 rounded-full font-bold uppercase ${p.status === 'ratified' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}>
                  {p.status === 'ratified' ? tx({ vi: 'Đã phê chuẩn', en: 'Ratified', zh: '已批准' }) : tx({ vi: 'Đang bỏ phiếu', en: 'Voting', zh: '投票中' })}
                </span>
                <span className="ml-auto font-mono text-ink-400 truncate max-w-[12rem]">{p.govActionId}</span>
              </div>
              <h3 className="font-serif text-base font-bold leading-snug">{isEn ? p.titleEn : p.titleVi}</h3>
              <p className="text-xs text-ink-600 dark:text-ink-400">{isEn ? p.descEn : p.descVi}</p>
              <div className="rounded-lg bg-white dark:bg-ink-950 border border-paper-200 dark:border-ink-800 p-2.5 space-y-1.5">
                <ThresholdBar label={`DRep (${p.yesVotes} ${tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} · ${p.abstainVotes} ${tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })} · ${p.noVotes} ${tx({ vi: 'Không', en: 'No', zh: '反对' })})`} ratio={p.drepYesPct / 100} threshold={0.67} />
                <div className="flex justify-between text-[11px] text-ink-600 dark:text-ink-400">
                  <span>SPO: <strong>{p.spoYesPct}%</strong></span>
                  <span>
                    {tx({ vi: 'Ủy ban Hiến pháp:', en: 'Constitutional Committee:', zh: '宪法委员会：' })} <strong className="text-[#146EBE]">{p.ccApproved}</strong>
                  </span>
                </div>
              </div>
              {p.lastTxHash && (
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 flex flex-wrap items-center gap-1.5">
                  <strong>
                    {p.lastVoteChoice ? `[${p.lastVoteChoice.toUpperCase()}] ` : ''}
                    {tx({ vi: 'Bằng chứng on-chain:', en: 'On-chain proof:', zh: '链上证明：' })}
                  </strong>
                  <a href={p.lastExplorerUrl || '#'} target="_blank" rel="noopener noreferrer" className="font-mono underline inline-flex items-center gap-0.5">
                    {p.lastTxHash.slice(0, 14)}… <ExternalLink className="w-3 h-3" />
                  </a>
                  {p.lastRationale && <span className="text-ink-500 italic">“{p.lastRationale}”</span>}
                </p>
              )}
              {p.status === 'active' && (
                <>
                  <input
                    value={rationale[p.id] ?? ''}
                    onChange={(e) => setRationale((s) => ({ ...s, [p.id]: e.target.value }))}
                    placeholder={tx({ vi: 'Lý do biểu quyết (CIP-100), ví dụ: ngân sách hợp lý, có mốc nghiệm thu…', en: 'Vote rationale (CIP-100), e.g. reasonable budget, clear milestones…', zh: '投票理由（CIP-100），例如：预算合理、里程碑清晰…' })}
                    className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-1.5 text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => void castVote(p.id, 'yes')} className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold">
                      {tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} (+{DAO_VOTE_BONUS_VNE} VNE)
                    </button>
                    <button type="button" disabled={busy} onClick={() => void castVote(p.id, 'abstain')} className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-xs font-bold">
                      {tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })}
                    </button>
                    <button type="button" disabled={busy} onClick={() => void castVote(p.id, 'no')} className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-60 text-xs font-bold">
                      {tx({ vi: 'Không', en: 'No', zh: '反对' })}
                    </button>
                    {!connected && <span className="text-[11px] text-ink-500 self-center">{tx({ vi: 'Cần kết nối ví testnet', en: 'Needs a testnet wallet', zh: '需连接测试网钱包' })}</span>}
                  </div>
                </>
              )}
            </div>
          ))}
          {filtered.length === 0 && <p className="text-sm text-ink-500">{tx({ vi: 'Không có đề xuất phù hợp bộ lọc.', en: 'No proposal matches the filters.', zh: '没有符合筛选条件的提案。' })}</p>}
        </div>
      </SectionCard>

      <form onSubmit={submit} className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3">
        <h2 className="font-serif text-base sm:text-lg font-bold inline-flex items-center gap-2">
          <Send className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Đệ trình hành động quản trị mới', en: 'Submit a new governance action', zh: '提交新的治理行动' })} (+{DAO_PROPOSE_BONUS_VNE} VNE)
        </h2>
        <div className="grid md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.4fr)] gap-2">
          <select value={newType} onChange={(e) => setNewType(e.target.value as GovActionType)} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 text-xs font-semibold" aria-label={tx({ vi: 'Lĩnh vực', en: 'Domain', zh: '领域' })}>
            {DOMAINS.map((d) => (
              <option key={d} value={d}>
                {tx(DOMAIN_LABEL[d])}
              </option>
            ))}
          </select>
          <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={tx({ vi: 'Tiêu đề (CIP-108: title)', en: 'Title (CIP-108: title)', zh: '标题（CIP-108：title）' })} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 text-xs" />
          <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder={tx({ vi: 'Tóm tắt và lý do (CIP-108: abstract, rationale)', en: 'Abstract and rationale (CIP-108)', zh: '摘要与理由（CIP-108）' })} className="rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 text-xs" />
        </div>
        <button type="submit" disabled={busy} className="px-5 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5">
          {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {tx({ vi: 'Gửi lên testnet', en: 'Submit to testnet', zh: '提交到测试网' })}
        </button>
        <TryIt>
          {tx({
            vi: 'Một đề xuất tốt có: vấn đề rõ ràng, số tiền và cách tính, mốc nghiệm thu, người chịu trách nhiệm, và lý do hợp Hiến pháp. Đó cũng là điều Ủy ban Hiến pháp và DRep thật kiểm tra.',
            en: 'A good proposal has a clear problem, an amount with its basis, milestones, an accountable owner and a constitutional rationale. That is what the real committee and DReps check.',
            zh: '好的提案应有清晰的问题、金额及测算依据、里程碑、责任人和合宪理由。这也正是真实委员会与 DRep 审查的内容。',
          })}
        </TryIt>
      </form>

      <TriQuiz items={DAO_QUIZZES.parliament} onPass={onPass} done={done} />
    </div>
  );
};
