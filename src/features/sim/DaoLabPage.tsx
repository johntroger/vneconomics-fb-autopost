/**
 * Phòng Thí nghiệm DAO & DRep (/mo-phong/dao-drep/).
 * - /mo-phong/dao-drep/            : tổng quan, lộ trình 7 bài, quản trị Cardano đang diễn ra (Koios), DAO Ethereum (Snapshot), FAQ
 * - /mo-phong/dao-drep/<slug-bài>/ : từng bài (luật biểu quyết, DRep, CIP-1694, vòng đời, ngân khố, tấn công, nghị trường)
 * Tiến độ học lưu trên trình duyệt (localStorage). Mỗi bài có Cố vấn quản trị AI dùng khóa AI cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Coins,
  Gavel,
  Landmark,
  Loader2,
  PiggyBank,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Vote,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { CARDANO_GOV_MILESTONES, DAO_BASE as BASE, DAO_DISCLAIMER, DAO_FAQ, DAO_MODULES, moduleBySlug, moduleIndex, type DaoModuleId, type DaoModuleMeta } from './dao/daoContent.ts';
import { epochAt, epochStartDate } from './dao/daoModels.ts';
import { CardanoActiveList, fmtAda, fmtDate, LiveBadge, SnapshotList, type ModuleProps } from './dao/daoUi.tsx';
import { BasicsModule, DrepModule } from './dao/lessonsVoting.tsx';
import { Cip1694Module, LifecycleModule } from './dao/lessonsCardano.tsx';
import { AttacksModule, TreasuryModule } from './dao/lessonsTreasury.tsx';
import { ParliamentModule } from './dao/ParliamentModule.tsx';
import { useGovernanceLive, type GovernanceLive } from './dao/useGovernanceLive.ts';

const PROGRESS_KEY = 'vne_dao_lab_progress_v1';

const MODULE_ICONS: Record<DaoModuleId, React.ComponentType<{ className?: string }>> = {
  basics: Scale,
  drep: UserCheck,
  cip1694: Gavel,
  lifecycle: CalendarClock,
  treasury: PiggyBank,
  attacks: ShieldAlert,
  parliament: Vote,
};

const MODULE_COMPONENTS: Record<DaoModuleId, React.FC<ModuleProps>> = {
  basics: BasicsModule,
  drep: DrepModule,
  cip1694: Cip1694Module,
  lifecycle: LifecycleModule,
  treasury: TreasuryModule,
  attacks: AttacksModule,
  parliament: ParliamentModule,
};

function useProgress() {
  const [done, setDone] = useState<Set<DaoModuleId>>(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const arr = raw ? (JSON.parse(raw) as string[]) : [];
      return new Set(arr.filter((id): id is DaoModuleId => DAO_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<DaoModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: DaoModuleId) => {
    setDone((s) => {
      if (s.has(id)) return s;
      const next = new Set(s);
      next.add(id);
      save(next);
      recordLearningActivity('lab');
      return next;
    });
  }, []);
  const reset = useCallback(() => {
    setDone(new Set());
    save(new Set());
  }, []);
  return { done, mark, reset };
}

function useVnePoints() {
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  useEffect(() => {
    const sync = () => setPoints(getPointsState().totalPoints);
    window.addEventListener(POINTS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, sync);
  }, []);
  return points;
}

/* ─────────────── Thành phần chung ─────────────── */

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-sky-100">
      <span>{tx({ vi: 'Tiến độ của bạn', en: 'Your progress', zh: '你的进度' })}</span>
      <span className="tabular-nums">
        {done}/{total} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
      </span>
    </div>
    <div className="h-2 rounded-full overflow-hidden bg-white/20">
      <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  </div>
);

/** Dải số liệu quản trị Cardano đang diễn ra. */
const GovStrip: React.FC<{ live: GovernanceLive | null }> = ({ live }) => {
  const g = live?.cardano;
  const epoch = g?.epoch ?? epochAt(Date.now());
  const epochEnd = epochStartDate(epoch + 1);
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${g?.live ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
        {tx({ vi: 'CARDANO MAINNET', en: 'CARDANO MAINNET', zh: 'CARDANO 主网' })}
      </span>
      <span>
        Epoch <strong>{epoch}</strong> <span className="text-ink-400">({tx({ vi: 'hết', en: 'ends', zh: '结束' })} {fmtDate(epochEnd)})</span>
      </span>
      {g?.treasuryAda ? (
        <span>
          {tx({ vi: 'Ngân khố', en: 'Treasury', zh: '国库' })} <strong className="text-emerald-300">{fmtAda(g.treasuryAda, true)}</strong>
        </span>
      ) : null}
      {g ? (
        <span>
          {tx({ vi: 'Đang bỏ phiếu', en: 'Open actions', zh: '投票中' })} <strong>{g.active.length}</strong>
        </span>
      ) : null}
      {g?.drepCount ? (
        <span>
          DRep <strong>{g.drepCount.toLocaleString()}</strong> · <strong>{fmtAda(g.drepPowerAda, true)}</strong>
        </span>
      ) : null}
      {g?.committee ? (
        <span>
          {tx({ vi: 'Ủy ban HP', en: 'CC', zh: '宪法委员会' })} <strong>{g.committee.authorized}/{g.committee.members}</strong>
        </span>
      ) : null}
      {!g && <span className="text-ink-400">{tx({ vi: 'Đang tải dữ liệu sổ cái…', en: 'Loading ledger data…', zh: '正在加载账本数据…' })}</span>}
      <a href="https://gov.tools/" target="_blank" rel="noopener noreferrer" className="ml-auto text-sky-300 hover:underline font-semibold">
        gov.tools →
      </a>
    </div>
  );
};

const AiAdvisor: React.FC<{ summary: string; moduleTitle: string; onAdvice: (a: LabAdvice) => void }> = ({ summary, moduleTitle, onAdvice }) => {
  const [advice, setAdvice] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    setAdvice('');
    setErr('');
  }, [moduleTitle]);
  const ask = async () => {
    setBusy(true);
    setAdvice('');
    setErr('');
    try {
      const lang = tx({ vi: 'tiếng Việt', en: 'English', zh: '简体中文' });
      const prompt = `You are a senior blockchain governance scholar (Cardano CIP-1694, DAO design) teaching university students. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current simulation (numbers from the VNEconomics DAO & DRep Lab):
${summary || '(no data yet)'}
1) Explain in one or two sentences what these numbers mean.
2) Name the single biggest governance risk or design flaw in this setup.
3) Give 3 concrete improvements (rules, thresholds, participation, safeguards).
Stay neutral: do not recommend any specific DRep, project or token.`;
      const text = await callUserAI({ prompt });
      setAdvice(text);
      onAdvice({ text, summary });
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx({ vi: 'Hãy kết nối khóa AI cá nhân tại Trợ lý AI để dùng Cố vấn.', en: 'Connect your personal AI key in the AI Lab to use the advisor.', zh: '请在 AI 实验室连接个人 AI 密钥以使用顾问。' }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/60 dark:bg-violet-950/20 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-base font-bold inline-flex items-center gap-2">
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn quản trị AI cho bài này', en: 'AI governance advisor for this lesson', zh: '本课 AI 治理顾问' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Gửi đúng cấu hình bạn đang thử cho AI phân tích, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends the exact setup you are trying to an AI for analysis, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把你正在尝试的配置发送给 AI 分析。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Phân tích cấu hình của tôi', en: 'Analyse my setup', zh: '分析我的配置' })}
        </button>
      </div>
      {err && (
        <p className="text-xs text-amber-800 dark:text-amber-300">
          {err}{' '}
          <Link to="/ai-lab/" className="underline font-bold">
            {tx({ vi: 'Mở Trợ lý AI', en: 'Open AI Lab', zh: '打开 AI 实验室' })}
          </Link>
        </p>
      )}
      {advice && <div className="rounded-xl bg-white dark:bg-ink-950 border border-violet-200 dark:border-violet-900 p-3 text-sm whitespace-pre-wrap leading-relaxed">{advice}</div>}
    </section>
  );
};

const Faq: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="space-y-2" aria-labelledby="dao-faq">
      <h2 id="dao-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {DAO_FAQ.map((f, i) => (
        <div key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold" aria-expanded={open === i}>
            {tx(f.q)}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="px-4 pb-3 text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{tx(f.a)}</p>}
        </div>
      ))}
    </section>
  );
};

const Sources: React.FC = () => (
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
    {tx(DAO_DISCLAIMER)} {tx({ vi: 'Tài liệu:', en: 'References:', zh: '参考：' })}{' '}
    <a href="https://cips.cardano.org/cip/CIP-1694" target="_blank" rel="noopener noreferrer" className="underline">
      CIP-1694
    </a>
    {', '}
    <a href="https://developers.cardano.org/docs/governance/cardano-governance" target="_blank" rel="noopener noreferrer" className="underline">
      Cardano Developer Portal
    </a>
    {', '}
    <a href="https://cardano.org/constitution/" target="_blank" rel="noopener noreferrer" className="underline">
      {tx({ vi: 'Hiến pháp Cardano', en: 'Cardano Constitution', zh: 'Cardano 宪法' })}
    </a>
    {', '}
    <a href="https://intersectmbo.org/" target="_blank" rel="noopener noreferrer" className="underline">
      Intersect
    </a>
    . {tx({ vi: 'Dữ liệu: Koios (sổ cái Cardano), Snapshot.', en: 'Data: Koios (Cardano ledger), Snapshot.', zh: '数据：Koios（Cardano 账本）、Snapshot。' })}
  </p>
);

const ModuleCard: React.FC<{ m: DaoModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#146EBE] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-blue-100 dark:bg-blue-950 text-[#146EBE] dark:text-sky-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#146EBE]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/* ─────────────── Tổng quan ─────────────── */

const Overview: React.FC<{ done: Set<DaoModuleId>; onReset: () => void; live: GovernanceLive | null; points: number }> = ({ done, onReset, live, points }) => {
  const next = DAO_MODULES.find((m) => !done.has(m.id)) ?? DAO_MODULES[0];
  const totalMin = DAO_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= DAO_MODULES.length;
  const g = live?.cardano;
  const snap = live?.snapshot;
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Không dùng tiền thật · dữ liệu quản trị thật', en: 'No real money · real governance data', zh: '不用真钱 · 真实治理数据' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Phòng Thí nghiệm DAO & DRep: quản trị phi tập trung từ lý thuyết tới sổ cái thật', en: 'DAO & DRep Lab: decentralized governance from theory to the live ledger', zh: 'DAO 与 DRep 实验室：从理论到真实账本的去中心化治理' })}
        </h1>
        <p className="text-sm sm:text-base text-sky-100/90 max-w-3xl">
          {tx({
            vi: `7 bài thực hành, khoảng ${totalMin} phút: luật biểu quyết DAO, ủy quyền cho DRep, ba cơ quan và ngưỡng CIP-1694, vòng đời một đề xuất, ngân khố và ngân sách, tấn công quản trị, rồi tự bỏ phiếu trong nghị trường mô phỏng. Bộ kiểm phiếu đúng luật Cardano, số liệu lấy trực tiếp từ sổ cái mainnet và Snapshot.`,
            en: `7 hands-on lessons, about ${totalMin} minutes: DAO voting rules, delegating to DReps, the three bodies and CIP-1694 thresholds, the life of a proposal, treasury and budget, governance attacks, then voting in a simulated parliament. A rule-exact Cardano tally with data straight from the mainnet ledger and Snapshot.`,
            zh: `7 个动手实验，约 ${totalMin} 分钟：DAO 投票规则、委托 DRep、三方机构与 CIP-1694 门槛、提案生命周期、国库与预算、治理攻击，最后在模拟议会中投票。严格按 Cardano 规则计票，数据直接来自主网账本和 Snapshot。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={DAO_MODULES.length} />
          <Link to={`${BASE}${next.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#1E3A8A] hover:bg-sky-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(next.id) + 1}`, en: `Continue with lesson ${moduleIndex(next.id) + 1}`, zh: `继续第 ${moduleIndex(next.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <GovStrip live={live} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 7 bài quản trị.', en: 'Congratulations! You have finished all 7 governance lessons.', zh: '恭喜！你已完成全部 7 节治理课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Sẵn sàng ủy quyền hoặc tự làm DRep trên mainnet.', en: 'Ready to delegate, or to become a DRep on mainnet.', zh: '可以在主网上委托或成为 DRep 了。' })}</p>
          </div>
          <a href="https://gov.tools/" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#146EBE]">
            gov.tools →
          </a>
          <Link to="/mo-phong/defi-lab/" className="text-xs font-bold text-[#146EBE]">
            {tx({ vi: 'Phòng Thí nghiệm DeFi', en: 'DeFi Lab', zh: 'DeFi 实验室' })} →
          </Link>
        </div>
      )}

      <section className="space-y-3" aria-labelledby="dao-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="dao-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Lộ trình 7 bài', en: 'The 7-lesson path', zh: '7 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={onReset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {DAO_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="dao-cardano-live">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="dao-cardano-live" className="font-bold text-lg inline-flex items-center gap-2">
            <Landmark className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Quản trị Cardano đang diễn ra', en: 'Cardano governance right now', zh: '正在进行的 Cardano 治理' })}
          </h2>
          <LiveBadge live={Boolean(g?.live)} />
          {g && (
            <span className="text-[11px] text-ink-500 ml-auto">
              {tx({ vi: 'Tổng cộng', en: 'All-time', zh: '累计' })} {g.totalProposals} {tx({ vi: 'đề xuất', en: 'proposals', zh: '个提案' })} · {g.statusCount.enacted} {tx({ vi: 'đã ban hành', en: 'enacted', zh: '已生效' })} · {g.statusCount.expired} {tx({ vi: 'hết hạn', en: 'expired', zh: '已到期' })}
            </span>
          )}
        </div>
        <CardanoActiveList gov={g} limit={6} />
        <p className="text-[11px] text-ink-500">
          {tx({ vi: 'Vạch đen là ngưỡng phê chuẩn. Muốn hiểu vì sao một đề xuất qua hay trượt, mở', en: 'The black tick is the ratification threshold. To see why a proposal passes or fails, open', zh: '黑色刻度为批准门槛。想了解提案为何通过或失败，请打开' })}{' '}
          <Link to={`${BASE}${DAO_MODULES[2].slug}/`} className="underline font-semibold">
            {tx(DAO_MODULES[2].title)}
          </Link>
          .
        </p>
      </section>

      {snap && (snap.active.length > 0 || snap.closed.length > 0) && (
        <section className="space-y-3" aria-labelledby="dao-snapshot">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="dao-snapshot" className="font-bold text-lg inline-flex items-center gap-2">
              <Vote className="w-5 h-5 text-violet-600" /> {tx({ vi: 'DAO Ethereum trên Snapshot', en: 'Ethereum DAOs on Snapshot', zh: 'Snapshot 上的以太坊 DAO' })}
            </h2>
            <LiveBadge live={Boolean(snap.live)} />
          </div>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'Uniswap, Aave, Arbitrum, ENS, Lido... thăm dò bằng chữ ký không tốn phí trên Snapshot, theo luật 1 token = 1 phiếu. So sánh với cơ chế ba cơ quan của Cardano.',
              en: 'Uniswap, Aave, Arbitrum, ENS, Lido... poll with gasless signatures on Snapshot under 1 token = 1 vote. Compare with Cardano\'s three-body design.',
              zh: 'Uniswap、Aave、Arbitrum、ENS、Lido 等在 Snapshot 上以免 gas 签名按 1 代币 = 1 票进行投票。可与 Cardano 的三方机制对比。',
            })}
          </p>
          <SnapshotList rows={snap.active.length ? snap.active : snap.closed} limit={6} />
        </section>
      )}

      <section className="space-y-3" aria-labelledby="dao-history">
        <h2 id="dao-history" className="font-bold text-lg inline-flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Các mốc quản trị Cardano', en: 'Cardano governance milestones', zh: 'Cardano 治理里程碑' })}
        </h2>
        <ol className="relative border-l-2 border-[#146EBE]/30 ml-2 space-y-3">
          {CARDANO_GOV_MILESTONES.map((m) => (
            <li key={m.date} className="pl-4">
              <span className="absolute -left-[7px] w-3 h-3 rounded-full bg-[#146EBE] mt-1" />
              <p className="text-[11px] font-semibold text-ink-500 tabular-nums">{m.date}</p>
              <p className="text-sm font-bold">{tx(m.title)}</p>
              <p className="text-xs text-ink-600 dark:text-ink-400">{tx(m.detail)}</p>
            </li>
          ))}
        </ol>
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

/* ─────────────── Trang một bài ─────────────── */

const ModuleView: React.FC<{ m: DaoModuleMeta; done: Set<DaoModuleId>; mark: (id: DaoModuleId) => void; live: GovernanceLive | null; points: number }> = ({ m, done, mark, live, points }) => {
  const navigate = useNavigate();
  const idx = moduleIndex(m.id);
  const prev = DAO_MODULES[idx - 1];
  const next = DAO_MODULES[idx + 1];
  const Body = MODULE_COMPONENTS[m.id];
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);
  const onPass = useCallback(() => mark(m.id), [mark, m.id]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [m.id]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Phòng Thí nghiệm DAO & DRep', en: 'DAO & DRep Lab', zh: 'DAO 与 DRep 实验室' })}
          </Link>
          <span className="text-sky-100/80">
            {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{DAO_MODULES.length}
            {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(m.title)}</h1>
        <p className="text-sm text-sky-100/90 max-w-3xl">{tx(m.summary)}</p>
        <ProgressBar done={done.size} total={DAO_MODULES.length} />
        <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {DAO_MODULES.map((x, i) => {
            const Icon = MODULE_ICONS[x.id];
            const active = x.id === m.id;
            return (
              <Link
                key={x.id}
                to={`${BASE}${x.slug}/`}
                title={tx(x.title)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#1E3A8A] border-white' : done.has(x.id) ? 'bg-emerald-500/25 border-emerald-300/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
              >
                {done.has(x.id) && !active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                <span className={active ? '' : 'hidden xl:inline'}>
                  {i + 1}. {tx(x.title)}
                </span>
                {!active && <span className="xl:hidden">{i + 1}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <GovStrip live={live} />

      <LabReport path={`${BASE}${m.slug}`.replace('/mo-phong/', '')} labName={tx({ vi: 'Phòng Thí nghiệm DAO & DRep', en: 'DAO & DRep Lab', zh: 'DAO 与 DRep 实验室' })} lessonTitle={tx(m.title)} passed={done.has(m.id)} summary={summary} advice={advice}>
        <Body live={live} done={done.has(m.id)} onPass={onPass} onSummary={setSummary} />
      </LabReport>
      <AiAdvisor summary={summary} moduleTitle={tx(m.title)} onAdvice={setAdvice} />

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {prev ? (
          <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-4 py-2.5 text-sm font-semibold">
            <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> {tx(prev.title)}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5a9c] text-white px-4 py-2.5 text-sm font-bold">
            <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> {tx(next.title)} <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <Link to={BASE} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold">
            <Award className="w-4 h-4" /> {tx({ vi: 'Xem tổng kết', en: 'See your summary', zh: '查看总结' })}
          </Link>
        )}
      </div>
      <Sources />
    </div>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const DaoLabPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const { data: live } = useGovernanceLive();
  const points = useVnePoints();

  const labName = tx({ vi: 'Phòng Thí nghiệm DAO & DRep', en: 'DAO & DRep Lab', zh: 'DAO 与 DRep 实验室' });
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx({ vi: 'Phòng Thí nghiệm DAO & DRep: quản trị Cardano CIP-1694, ủy quyền DRep, ngân khố, bỏ phiếu DAO | VNEconomics', en: 'DAO & DRep Lab: Cardano CIP-1694 governance, DRep delegation, treasury and DAO voting | VNEconomics', zh: 'DAO 与 DRep 实验室：Cardano CIP-1694 治理、DRep 委托、国库与 DAO 投票 | VNEconomics' });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô phỏng tương tác với dữ liệu quản trị thật, có câu hỏi kiểm tra, miễn phí.', en: 'Interactive simulation with real governance data and a quick check, free.', zh: '使用真实治理数据的互动模拟，附测验，免费。' })}`
    : tx({
        vi: '7 bài thực hành quản trị phi tập trung: luật biểu quyết DAO (theo token, một người một phiếu, bậc hai), ủy quyền DRep, ba cơ quan và ngưỡng CIP-1694, vòng đời đề xuất, ngân khố Cardano, tấn công quản trị Beanstalk, nghị trường mô phỏng. Số liệu Koios và Snapshot.',
        en: '7 hands-on decentralized governance lessons: DAO voting rules (token, one person one vote, quadratic), DRep delegation, the three bodies and CIP-1694 thresholds, proposal lifecycle, the Cardano treasury, the Beanstalk governance attack, and a simulated parliament. Koios and Snapshot data.',
        zh: '7 个去中心化治理动手实验：DAO 投票规则（按代币、一人一票、二次方）、DRep 委托、三方机构与 CIP-1694 门槛、提案生命周期、Cardano 国库、Beanstalk 治理攻击与模拟议会。数据来自 Koios 和 Snapshot。',
      });
  const canonical = mod ? `${BASE}${mod.slug}/` : BASE;

  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${BASE}`;
    if (mod) {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: tx(mod.title),
          description: tx(mod.summary),
          url: `${url}${mod.slug}/`,
          learningResourceType: 'Interactive simulation',
          educationalLevel: 'Intermediate',
          timeRequired: `PT${mod.minutes}M`,
          isAccessibleForFree: true,
          inLanguage: tx({ vi: 'vi', en: 'en', zh: 'zh' }),
          isPartOf: { '@type': 'Course', name: labName, url },
        },
      ];
    }
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: labName,
        description: seoDesc,
        url,
        isAccessibleForFree: true,
        inLanguage: tx({ vi: 'vi', en: 'en', zh: 'zh' }),
        provider: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${DAO_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: DAO_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: DAO_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);

  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      {mod ? <ModuleView m={mod} done={done} mark={mark} live={live} points={points} /> : <Overview done={done} onReset={reset} live={live} points={points} />}
    </div>
  );
};

export default DaoLabPage;
