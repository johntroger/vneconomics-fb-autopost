/**
 * Web3 Hub (/web3-hub/), trước đây là /cardano-hub/.
 * - /web3-hub/            : xưởng đúc NFT thật trên mạng thử, bộ sưu tập, lộ trình 7 bài, FAQ
 * - /web3-hub/<slug-bài>/ : chuẩn NFT, lưu trữ, soi NFT thật, văn bằng Merkle, chứng chỉ, chọn chuỗi, pháp lý
 * Blockchain là nơi lưu duy nhất của NFT; trang xác thực /verify/<mã>/ đọc thẳng từ chuỗi.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Award, BadgeCheck, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, FileCode2, GraduationCap, HardDrive, Loader2, Network, RotateCcw, Scale, ScanSearch, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslation } from '../../../core/i18n/index.ts';
import { tx } from '../../../core/i18n/i18nService.ts';
import { useSEO } from '../../../core/seo/useSEO.ts';
import { callUserAI } from '../../ai/userAIService.ts';
import { getPointsState, POINTS_UPDATED_EVENT } from '../../game/vneGameService.ts';
import { btnPrimary, inputCls } from '../../sim/testnet/tnUi.tsx';
import { HUB_DESC, HUB_FAQ, HUB_MODULES, HUB_TITLE, hubModuleBySlug, type HubModuleId, type HubModuleMeta } from './hubContent.ts';
import { Collection, MintStudio } from './MintStudio.tsx';
import { InspectLesson, StandardsLesson, StorageLesson, type HubLessonProps } from './lessonsNft.tsx';
import { ChainLesson, CredentialLesson, DiplomaLesson, LawLesson } from './lessonsTrust.tsx';

const BASE = '/web3-hub/';
const PROGRESS_KEY = 'vne_web3_hub_progress_v1';

const MODULE_ICONS: Record<HubModuleId, React.ComponentType<{ className?: string }>> = {
  standards: FileCode2,
  storage: HardDrive,
  inspect: ScanSearch,
  diploma: GraduationCap,
  credential: BadgeCheck,
  chain: Network,
  law: Scale,
};

const MODULE_COMPONENTS: Record<HubModuleId, React.FC<HubLessonProps>> = {
  standards: StandardsLesson,
  storage: StorageLesson,
  inspect: InspectLesson,
  diploma: DiplomaLesson,
  credential: CredentialLesson,
  chain: ChainLesson,
  law: LawLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<HubModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is HubModuleId => HUB_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<HubModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: HubModuleId) => {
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

const AiAdvisor: React.FC<{ summary: string; moduleTitle: string }> = ({ summary, moduleTitle }) => {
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
      const prompt = `You are a Web3 instructor coaching Vietnamese university students in a hands-on lab about NFTs, digital credentials and blockchain choice. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Web3 Hub):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in plain terms.
2) Name the single biggest risk or misunderstanding in this set-up.
3) Suggest 3 concrete next things to try in this lesson, with reasons.
Be precise, do not invent numbers, and never ask for a private key or recovery phrase.`;
      setAdvice(await callUserAI({ prompt }));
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
    <section className="space-y-2" aria-labelledby="hub-faq">
      <h2 id="hub-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {HUB_FAQ.map((f, i) => (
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
      vi: 'Nội dung để học, không phải lời khuyên đầu tư hay pháp lý. NFT ở đây do người dùng tự đúc, VNEconomics không chứng nhận nội dung.',
      en: 'For learning only, not investment or legal advice. NFTs here are minted by users themselves; VNEconomics does not certify their content.',
      zh: '仅供学习，不构成投资或法律建议。这里的 NFT 由用户自行铸造，VNEconomics 不对内容作认证。',
    })}{' '}
    {tx({ vi: 'Tài liệu:', en: 'References:', zh: '参考：' })} ERC-721, ERC-1155, ERC-2981, ERC-5192, CIP-25, CIP-68, W3C VC 2.0, IPFS CIDv1. {tx({ vi: 'Dữ liệu chuỗi:', en: 'Chain data:', zh: '链上数据：' })} JSON-RPC (Ethereum, Base, Arbitrum, Polygon, BNB Chain, Avalanche), Koios (Cardano Preprod), DefiLlama.
  </p>
);

const ModuleCard: React.FC<{ m: HubModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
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

/** Ô tra cứu mã xác thực công khai. */
const VerifyBox: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const c = code.trim().replace(/^.*\/verify\//, '').replace(/\/+$/, '');
        if (c) navigate(`/verify/${encodeURIComponent(c)}`);
      }}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3"
    >
      <label htmlFor="hub-verify" className="text-sm font-bold inline-flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-600" /> {tx({ vi: 'Kiểm tra NFT của người khác', en: 'Check someone’s NFT', zh: '核验他人的 NFT' })}
      </label>
      <input id="hub-verify" value={code} onChange={(e) => setCode(e.target.value)} placeholder="sepolia-1" spellCheck={false} className={`${inputCls} !w-auto flex-1 min-w-[10rem] font-mono`} />
      <button type="submit" disabled={!code.trim()} className={btnPrimary}>
        <Search className="w-4 h-4" /> {tx({ vi: 'Đọc blockchain', en: 'Read the chain', zh: '读取区块链' })}
      </button>
    </form>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const Web3HubPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = hubModuleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const [summary, setSummary] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
  }, [mod?.id]);

  const labName = 'Web3 Hub';
  const seoTitle = mod
    ? `${tx(mod.title)} | ${labName} | VNEconomics`
    : tx(HUB_TITLE);
  const seoDesc = mod
    ? tx(mod.summary)
    : tx(HUB_DESC);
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${HUB_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: HUB_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: HUB_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = HUB_MODULES.findIndex((m) => m.id === mod.id);
    const prev = HUB_MODULES[idx - 1];
    const next = HUB_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-sky-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{HUB_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-sky-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={HUB_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {HUB_MODULES.map((x, i) => {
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
        <Body done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} />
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

  const totalMin = HUB_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= HUB_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-6 space-y-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Learn & Earn', en: 'Learn & Earn Hub', zh: '学赚中心' })}
          </Link>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Đúc NFT thật trên mạng thử', en: 'Mint a real NFT on a testnet', zh: '在测试网铸造真实 NFT' })}
        </h1>
        <p className="text-sm sm:text-base text-sky-50/90 max-w-3xl">
          {tx({
            vi: 'Tạo hộ chiếu số, chứng nhận tự học hoặc bằng chứng cho một tệp trên Ethereum hay Cardano. NFT nằm trên blockchain, ai có mã cũng kiểm được.',
            en: 'Create a digital passport, a self-study certificate or a proof for a file on Ethereum or Cardano. The NFT lives on the blockchain, and anyone with its code can check it.',
            zh: '在 Ethereum 或 Cardano 上创建数字通行证、自学证书或文件证明。NFT 存于区块链，持有代码的人都可核验。',
          })}
        </p>
        <p className="inline-flex items-start gap-1.5 text-xs text-sky-50/90">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-300" />
          {tx({ vi: 'Chỉ dùng mạng thử. Trang không bao giờ hỏi khóa riêng hay 12 từ khôi phục.', en: 'Testnets only. This page never asks for a private key or recovery words.', zh: '仅限测试网。本页绝不索要私钥或助记词。' })}
        </p>
      </section>

      <MintStudio />
      <Collection />
      <VerifyBox />

      <section className="space-y-3" aria-labelledby="hub-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="hub-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: `7 bài thực hành, khoảng ${totalMin} phút`, en: `7 hands-on lessons, about ${totalMin} minutes`, zh: `7 个动手实验，约 ${totalMin} 分钟` })}
          </h2>
          <span className="text-xs text-ink-500 tabular-nums">
            {tx({ vi: 'Đã xong', en: 'Done', zh: '已完成' })} {done.size}/{HUB_MODULES.length}
          </span>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {HUB_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
        {all && (
          <p className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm font-semibold">
            <Award className="w-5 h-5 text-amber-600" /> {tx({ vi: 'Bạn đã xong cả 7 bài.', en: 'You have finished all 7 lessons.', zh: '你已完成全部 7 课。' })}
            <Link to="/mo-phong/testnet-swap/" className="text-[#146EBE] dark:text-sky-400 underline">
              {tx({ vi: 'Học tiếp về ví và phí gas ở Testnet Swap', en: 'Continue with wallets and gas in Testnet Swap', zh: '前往测试网兑换，继续学习钱包与 Gas' })}
            </Link>
          </p>
        )}
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

export default Web3HubPage;
