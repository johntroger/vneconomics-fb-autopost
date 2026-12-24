/**
 * Testnet Swap (/mo-phong/testnet-swap/).
 * - /mo-phong/testnet-swap/            : quầy đổi token testnet lấy VNE Points, lịch sử, lộ trình 6 bài, FAQ
 * - /mo-phong/testnet-swap/<slug-bài>/ : ví và địa chỉ, mạng thử, giao dịch, phí gas, ký ví an toàn, HTLC
 * Máy chủ (api/testnet.php, api/game.php) đọc blockchain thật rồi mới cộng điểm; trình duyệt không tự quyết.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, Droplets, Fuel, KeyRound, Loader2, RotateCcw, ScanSearch, ShieldAlert, ShieldCheck, Shuffle, Sparkles } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import { TN_FAQ, TN_MODULES, moduleBySlug, moduleIndex, type TnModuleId, type TnModuleMeta } from './testnet/tnContent.ts';
import { chainById } from './testnet/tnModels.ts';
import { getHistory, type SwapRecord } from './testnet/tnService.ts';
import { Out, short, useNetworkStatus, type TnLessonProps } from './testnet/tnUi.tsx';
import { SwapDesk } from './testnet/SwapDesk.tsx';
import { NetworkLesson, TxLesson, WalletLesson } from './testnet/lessonsCore.tsx';
import { GasLesson, HtlcLesson, SignLesson } from './testnet/lessonsSafety.tsx';

const BASE = '/mo-phong/testnet-swap/';
const PROGRESS_KEY = 'vne_testnet_lab_progress_v1';

const MODULE_ICONS: Record<TnModuleId, React.ComponentType<{ className?: string }>> = {
  wallet: KeyRound,
  network: Droplets,
  tx: ScanSearch,
  gas: Fuel,
  sign: ShieldAlert,
  htlc: Shuffle,
};

const MODULE_COMPONENTS: Record<TnModuleId, React.FC<TnLessonProps>> = {
  wallet: WalletLesson,
  network: NetworkLesson,
  tx: TxLesson,
  gas: GasLesson,
  sign: SignLesson,
  htlc: HtlcLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<TnModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is TnModuleId => TN_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<TnModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: TnModuleId) => {
    setDone((s) => {
      if (s.has(id)) return s;
      const next = new Set(s);
      next.add(id);
      save(next);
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-sky-50">
      <span>{tx({ vi: 'Tiến độ của bạn', en: 'Your progress', zh: '你的进度' })}</span>
      <span className="tabular-nums">
        {done}/{total} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
      </span>
    </div>
    <div className="h-2 rounded-full overflow-hidden bg-white/20">
      <div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  </div>
);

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
      const prompt = `You are a blockchain security instructor coaching Vietnamese university students in a hands-on testnet lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Testnet Lab):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in plain terms.
2) Name the single biggest safety risk or misunderstanding in this set-up.
3) Suggest 3 concrete next things to try on a testnet, with reasons.
Be precise, do not invent numbers, and never ask for a private key or recovery phrase.`;
      const text = await callUserAI({ prompt });
      setAdvice(text);
      onAdvice({ text, summary });
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx({ vi: 'Hãy kết nối khóa AI cá nhân tại Trợ lý AI để dùng Cố vấn.', en: 'Connect your personal AI key in the AI Lab to use the Advisor.', zh: '请在 AI 实验室连接个人 AI 密钥以使用顾问。' }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/60 dark:bg-violet-950/20 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-base font-bold inline-flex items-center gap-2">
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn AI cho bài này', en: 'AI coach for this lesson', zh: '本课 AI 教练' })}
          </h2>
          <p className="text-xs text-ink-700 dark:text-ink-400">
            {tx({ vi: 'Gửi đúng các con số thí nghiệm bạn đang xem cho AI nhận xét, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends the exact experiment numbers on screen to an AI for feedback, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把屏幕上的实验数字发送给 AI 点评。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Nhận xét thí nghiệm của tôi', en: 'Review my experiment', zh: '点评我的实验' })}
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
    <section className="space-y-2" aria-labelledby="tn-faq">
      <h2 id="tn-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {TN_FAQ.map((f, i) => (
        <div key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold" aria-expanded={open === i}>
            {tx(f.q)}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="px-4 pb-3 text-sm text-ink-700 dark:text-ink-400 leading-relaxed">{tx(f.a)}</p>}
        </div>
      ))}
    </section>
  );
};

const Sources: React.FC = () => (
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
    {tx({
      vi: 'Nội dung để học, không phải lời khuyên đầu tư. Khóa thử được tạo trên trình duyệt và không gửi đi đâu.',
      en: 'For learning only, not investment advice. Practice keys are created in your browser and never sent anywhere.',
      zh: '仅供学习，不构成投资建议。练习密钥在你的浏览器中生成，不会发送到任何地方。',
    })}{' '}
    {tx({ vi: 'Tài liệu:', en: 'References:', zh: '参考：' })} EIP-55, EIP-155, EIP-1559, EIP-2612, BIP-199 (HTLC), Scam Sniffer. {tx({ vi: 'Dữ liệu chuỗi:', en: 'Chain data:', zh: '链上数据：' })} JSON-RPC (Base, Ethereum, Arbitrum, Polygon, BNB Chain), Koios (Cardano Preprod).
  </p>
);

const ModuleCard: React.FC<{ m: TnModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#146EBE] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#146EBE]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-700 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

const History: React.FC<{ list: SwapRecord[] }> = ({ list }) => (
  <section className="space-y-2" aria-labelledby="tn-history">
    <h2 id="tn-history" className="font-bold text-lg">
      {tx({ vi: 'Lịch sử đổi của bạn', en: 'Your swap history', zh: '你的兑换记录' })}
    </h2>
    <ul className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 divide-y divide-paper-200 dark:divide-ink-800">
      {list.slice(0, 10).map((h) => (
        <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
          <strong className="text-emerald-700 dark:text-emerald-400 tabular-nums">+{h.vneCredited} VNE</strong>
          <span className="tabular-nums">{h.amountLabel}</span>
          <span className="text-xs text-ink-500">
            {h.network} · {new Date(h.createdAt).toLocaleString(tx({ vi: 'vi-VN', en: 'en-GB', zh: 'zh-CN' }), { dateStyle: 'short', timeStyle: 'short' })}
          </span>
          {h.chain ? (
            <Out href={`${chainById(h.chain).txUrl}${h.txHash}`} className="ml-auto text-xs">
              {short(h.txHash, 8, 6)}
            </Out>
          ) : (
            <code className="ml-auto text-xs text-ink-500">{short(h.txHash, 8, 6)}</code>
          )}
        </li>
      ))}
    </ul>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const TestnetSwapPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const { status } = useNetworkStatus();
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);
  const [history, setHistory] = useState<SwapRecord[]>(() => getHistory());

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const labName = tx({ vi: 'Testnet Swap', en: 'Testnet Swap', zh: '测试网兑换' });
  const seoTitle = mod
    ? `${tx(mod.title)} | ${labName} | VNEconomics`
    : tx({
        vi: 'Testnet Swap: đổi token thử lấy VNE Points, học ví, gas và chống lừa ký | VNEconomics',
        en: 'Testnet Swap: trade test tokens for VNE Points and learn wallets, gas and signing scams | VNEconomics',
        zh: '测试网兑换：用测试代币换 VNE 积分，学习钱包、Gas 与签名防骗 | VNEconomics',
      });
  const seoDesc = mod
    ? tx(mod.summary)
    : tx({
        vi: 'Đổi token miễn phí trên Base, Ethereum, Arbitrum Sepolia, Polygon Amoy, BNB Testnet và Cardano Preprod lấy VNE Points, xác minh trực tiếp trên blockchain. Kèm 6 bài thực hành về ví, vòi nước, giao dịch, phí gas, ký an toàn và hoán đổi xuyên chuỗi.',
        en: 'Swap free tokens on Base, Ethereum and Arbitrum Sepolia, Polygon Amoy, BNB Testnet and Cardano Preprod for VNE Points, verified directly on-chain. Includes 6 hands-on lessons on wallets, faucets, transactions, gas, safe signing and cross-chain swaps.',
        zh: '将 Base、Ethereum、Arbitrum Sepolia、Polygon Amoy、BNB 测试网与 Cardano Preprod 上的免费代币兑换为 VNE 积分，直接在区块链上验证。附 6 个动手实验：钱包、水龙头、交易、Gas、安全签名与跨链兑换。',
      });
  const canonical = mod ? `${BASE}${mod.slug}/` : BASE;
  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${BASE}`;
    const inLanguage = tx({ vi: 'vi', en: 'en', zh: 'zh' });
    if (mod) {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: tx(mod.title),
          description: tx(mod.summary),
          url: `${url}${mod.slug}/`,
          learningResourceType: 'Interactive simulation',
          educationalLevel: 'Beginner',
          timeRequired: `PT${mod.minutes}M`,
          isAccessibleForFree: true,
          inLanguage,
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
        inLanguage,
        provider: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${TN_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: TN_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: TN_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = TN_MODULES[idx - 1];
    const next = TN_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-sky-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{TN_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-sky-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={TN_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {TN_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#0f5a9c] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
                >
                  {done.has(x.id) && !active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span className={active ? 'max-w-[16rem] truncate' : 'hidden 2xl:inline max-w-[10rem] truncate'}>
                    {i + 1}. {tx(x.title)}
                  </span>
                  {!active && <span className="2xl:hidden">{i + 1}</span>}
                </Link>
              );
            })}
          </nav>
        </div>
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} status={status} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5a9c] text-white px-4 py-2.5 text-sm font-bold max-w-full">
              <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> <span className="truncate">{tx(next.title)}</span> <ArrowRight className="w-4 h-4 shrink-0" />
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
  }

  const totalMin = TN_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= TN_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-6 space-y-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Gửi token thử, nhận VNE Points', en: 'Send test tokens, get VNE Points', zh: '发送测试代币，获得 VNE 积分' })}
        </h1>
        <p className="text-sm sm:text-base text-sky-50/90 max-w-3xl">
          {tx({
            vi: 'Tập gửi một giao dịch blockchain thật mà không tốn đồng nào. Máy chủ đọc thẳng từ 6 mạng thử, thấy đúng giao dịch của bạn mới cộng điểm.',
            en: 'Practise sending a real blockchain transaction at no cost. The server reads 6 testnets directly and credits you only when it finds your transaction.',
            zh: '零成本练习发送一笔真实的区块链交易。服务器直接读取 6 个测试网，确认是你的交易后才记分。',
          })}
        </p>
        <p className="inline-flex items-start gap-1.5 text-xs text-sky-50/90">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-300" />
          {tx({ vi: 'Chỉ dùng mạng thử. Trang không bao giờ hỏi khóa riêng hay 12 từ khôi phục.', en: 'Testnets only. This page never asks for a private key or recovery words.', zh: '仅限测试网。本页绝不索要私钥或助记词。' })}
        </p>
      </section>

      <SwapDesk status={status} onHistory={setHistory} />

      {history.length > 0 && <History list={history} />}

      <section className="space-y-3" aria-labelledby="tn-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="tn-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: `6 bài thực hành, khoảng ${totalMin} phút`, en: `6 hands-on lessons, about ${totalMin} minutes`, zh: `6 个动手实验，约 ${totalMin} 分钟` })}
          </h2>
          <span className="text-xs text-ink-500 tabular-nums">
            {tx({ vi: 'Đã xong', en: 'Done', zh: '已完成' })} {done.size}/{TN_MODULES.length}
          </span>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {TN_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
        {all && (
          <p className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm font-semibold">
            <Award className="w-5 h-5 text-amber-600" /> {tx({ vi: 'Bạn đã xong cả 6 bài.', en: 'You have finished all 6 lessons.', zh: '你已完成全部 6 课。' })}
            <Link to="/mo-phong/defi-lab/" className="text-[#146EBE] dark:text-sky-400 underline">
              {tx({ vi: 'Học tiếp ở Phòng Thí nghiệm DeFi', en: 'Continue in the DeFi Lab', zh: '前往 DeFi 实验室继续学习' })}
            </Link>
          </p>
        )}
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

export default TestnetSwapPage;
