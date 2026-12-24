/**
 * Phòng Thí nghiệm AI & Dữ liệu (/mo-phong/ai-data-lab/).
 * - /mo-phong/ai-data-lab/            : tổng quan, dữ liệu thật, lộ trình 7 bài, FAQ
 * - /mo-phong/ai-data-lab/<slug-bài>/ : từng bài (làm sạch dữ liệu, quá khớp, logistic & ROC, cây & rừng,
 *                                       chuỗi thời gian & rò rỉ, RAG & chi phí token, MLOps & PSI)
 * Mọi mô hình chạy thật trên trình duyệt (src/features/sim/aidata/aiModels.ts). Dữ liệu thật qua feed=ai_lab:
 * UCI German Credit, giá ngày VN-Index (VPS) và BTC (Yahoo), bảng giá mô hình ngôn ngữ (OpenRouter).
 * Tiến độ lưu trên trình duyệt. Mỗi bài có Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Coins,
  Database,
  Eraser,
  GitBranch,
  LineChart as LineIcon,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Spline,
  Trees,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { AI_DISCLAIMER, AI_FAQ, AI_MODULES, moduleBySlug, moduleIndex, type AiModuleId, type AiModuleMeta } from './aidata/aiContent.ts';
import { costPer1k, SERIES_META } from './aidata/aiData.ts';
import { fitLogistic, mean, pick, predictLogistic, roc, stratifiedSplit } from './aidata/aiModels.ts';
import { useAiLab, type AiLabState } from './aidata/useAiLab.ts';
import { DataLesson, OverfitLesson, type LessonProps } from './aidata/lessonsData.tsx';
import { LogitLesson, TreesLesson } from './aidata/lessonsModels.tsx';
import { MlopsLesson, RagLesson, TimeSeriesLesson } from './aidata/lessonsProd.tsx';
import { fmtNum, LiveBadge, num, pct, Stat } from './aidata/aiUi.tsx';

const BASE = '/mo-phong/ai-data-lab/';
const PROGRESS_KEY = 'vne_ai_data_lab_progress_v2';

const MODULE_ICONS: Record<AiModuleId, React.ComponentType<{ className?: string }>> = {
  data: Eraser,
  overfit: Spline,
  logit: GitBranch,
  trees: Trees,
  timeseries: LineIcon,
  rag: Search,
  mlops: ShieldCheck,
};

const MODULE_COMPONENTS: Record<AiModuleId, React.FC<LessonProps>> = {
  data: DataLesson,
  overfit: OverfitLesson,
  logit: LogitLesson,
  trees: TreesLesson,
  timeseries: TimeSeriesLesson,
  rag: RagLesson,
  mlops: MlopsLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<AiModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is AiModuleId => AI_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<AiModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: AiModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#0b1f3a] via-[#0f4c5c] to-[#0D9488] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-teal-50">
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

const DataStrip: React.FC<{ lab: AiLabState }> = ({ lab }) => {
  const vn = lab.series.vnindex;
  const btc = lab.series.btc;
  const last = (s: typeof vn) => s.close[s.close.length - 1];
  const chg = (s: typeof vn) => (s.close.length > 1 ? last(s) / s.close[s.close.length - 2] - 1 : 0);
  const tone = (v: number) => (v >= 0 ? 'text-emerald-300' : 'text-rose-300');
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${lab.loading ? 'bg-amber-400 animate-pulse' : lab.credit.real ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        {tx({ vi: 'DỮ LIỆU THẬT', en: 'REAL DATA', zh: '真实数据' })}
      </span>
      <span>
        <Database className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />
        {lab.credit.real
          ? tx({ vi: `${fmtNum(lab.credit.X.length, 0)} hồ sơ tín dụng UCI`, en: `${fmtNum(lab.credit.X.length, 0)} UCI credit files`, zh: `${fmtNum(lab.credit.X.length, 0)} 份 UCI 信用档案` })
          : tx({ vi: 'Hồ sơ tín dụng tổng hợp', en: 'Synthetic credit files', zh: '合成信用档案' })}
      </span>
      {[vn, btc].map((s, i) => (
        <span key={i}>
          {tx(SERIES_META[i ? 'btc' : 'vnindex'].name)} <strong>{fmtNum(last(s), i ? 0 : 2)}</strong>{' '}
          {s.real ? <span className={tone(chg(s))}>{`${chg(s) >= 0 ? '+' : ''}${fmtNum(chg(s) * 100, 2)}%`}</span> : <span className="text-amber-300">{tx({ vi: '(mô phỏng)', en: '(simulated)', zh: '（模拟）' })}</span>}
          <span className="text-ink-400"> · {s.dates[s.dates.length - 1]}</span>
        </span>
      ))}
      <span>
        LLM <strong>{lab.prices.length}</strong> {lab.pricesLive ? 'OpenRouter' : tx({ vi: 'giá tham khảo', en: 'reference prices', zh: '参考价格' })}
      </span>
      <Link to="/ai-skills/" className="ml-auto text-sky-300 hover:underline font-semibold">
        {tx({ vi: 'Kho AI Skills →', en: 'AI Skills library →', zh: 'AI Skills 库 →' })}
      </Link>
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
      const prompt = `You are a senior data scientist and econometrics lecturer coaching Vietnamese university students in a hands-on machine-learning lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics AI & Data Lab):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences.
2) Name the single biggest methodological pitfall or caveat in this set-up.
3) Suggest 3 concrete next experiments or improvements, with reasons.
Be precise and do not invent numbers that are not given.`;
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn khoa học dữ liệu AI cho bài này', en: 'AI data-science coach for this lesson', zh: '本课 AI 数据科学教练' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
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
    <section className="space-y-2" aria-labelledby="ai-faq">
      <h2 id="ai-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {AI_FAQ.map((f, i) => (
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

const Sources: React.FC<{ lab: AiLabState }> = ({ lab }) => (
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
    {tx(AI_DISCLAIMER)}{' '}
    {tx({
      vi: 'Dữ liệu: Hofmann, H. (1994), Statlog (German Credit Data), UCI Machine Learning Repository, CC BY 4.0; VN-Index từ VPS; BTC-USD từ Yahoo Finance; giá mô hình ngôn ngữ từ OpenRouter; tài liệu RAG từ kho AI Skills của VNEconomics.',
      en: 'Data: Hofmann, H. (1994), Statlog (German Credit Data), UCI Machine Learning Repository, CC BY 4.0; VN-Index from VPS; BTC-USD from Yahoo Finance; language-model prices from OpenRouter; RAG corpus from the VNEconomics AI Skills library.',
      zh: '数据：Hofmann, H.（1994），Statlog（German Credit Data），UCI 机器学习库，CC BY 4.0；VN 指数来自 VPS；BTC-USD 来自 Yahoo Finance；大模型价格来自 OpenRouter；RAG 语料来自 VNEconomics AI Skills 库。',
    })}{' '}
    {!lab.credit.real || !lab.series.vnindex.real || !lab.series.btc.real
      ? tx({ vi: 'Phần chưa tải được đang dùng dữ liệu tổng hợp/mô phỏng và được ghi rõ.', en: 'Parts that failed to load use clearly labelled synthetic or simulated data.', zh: '未能加载的部分使用明确标注的合成或模拟数据。' })
      : null}
  </p>
);

const ModuleCard: React.FC<{ m: AiModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#0D9488] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#0D9488]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/** Bảng số liệu nhanh ở trang tổng quan: mô hình chấm điểm thật trên dữ liệu đang có. */
const Snapshot: React.FC<{ lab: AiLabState; split: { train: number[]; test: number[] } }> = ({ lab, split }) => {
  const s = useMemo(() => {
    const m = fitLogistic(pick(lab.credit.X, split.train), pick(lab.credit.y, split.train), 0.01);
    const auc = roc(predictLogistic(m, pick(lab.credit.X, split.test)), pick(lab.credit.y, split.test)).auc;
    const cheapest = lab.prices.map((p) => ({ p, c: costPer1k(p, 2500, 400, 1200, true) })).sort((a, b) => a.c - b.c)[0];
    return { auc, bad: mean(lab.credit.y), cheapest };
  }, [lab, split]);
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="ai-snap">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="ai-snap" className="font-bold text-lg inline-flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-[#0D9488]" /> {tx({ vi: 'Phòng thí nghiệm đang chạy gì', en: 'What the lab is running now', zh: '实验室正在运行什么' })}
        </h2>
        <LiveBadge live={lab.credit.real} label={lab.credit.real ? tx({ vi: 'Dữ liệu thật', en: 'Real data', zh: '真实数据' }) : tx({ vi: 'Dữ liệu tổng hợp', en: 'Synthetic data', zh: '合成数据' })} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Stat label={tx({ vi: 'Hồ sơ tín dụng', en: 'Credit files', zh: '信用档案' })} value={fmtNum(lab.credit.X.length, 0)} hint={`${pct(s.bad, 0)} ${tx({ vi: 'nợ xấu', en: 'defaults', zh: '违约' })}`} />
        <Stat label={tx({ vi: 'AUC logistic (huấn luyện trực tiếp)', en: 'Logistic AUC (trained live)', zh: '逻辑回归 AUC（实时训练）' })} value={num(s.auc)} tone="good" hint={tx({ vi: 'trên 30% hồ sơ kiểm tra', en: 'on the 30% test files', zh: '基于 30% 测试档案' })} />
        <Stat label={lab.series.vnindex.real ? tx({ vi: 'Phiên giá thật', en: 'Real trading days', zh: '真实交易日' }) : tx({ vi: 'Phiên giá (mô phỏng)', en: 'Trading days (simulated)', zh: '交易日（模拟）' })} value={`${fmtNum(lab.series.vnindex.close.length, 0)} + ${fmtNum(lab.series.btc.close.length, 0)}`} hint="VN-Index + BTC" />
        <Stat label={tx({ vi: 'RAG rẻ nhất / 1.000 câu', en: 'Cheapest RAG / 1,000 q', zh: '最便宜 RAG / 1,000 次' })} value={s.cheapest ? `$${num(s.cheapest.c, 2)}` : '—'} hint={s.cheapest?.p.name} />
      </div>
    </section>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const AIDataLabPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const lab = useAiLab();
  const split = useMemo(() => stratifiedSplit(lab.credit.y, 0.3, 42), [lab.credit]);
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const labName = tx({ vi: 'Phòng Thí nghiệm AI & Dữ liệu', en: 'AI & Data Lab', zh: 'AI 与数据实验室' });
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx({
        vi: 'Phòng Thí nghiệm AI & Dữ liệu: học máy, chấm điểm tín dụng, RAG và MLOps trên dữ liệu thật | VNEconomics',
        en: 'AI & Data Lab: machine learning, credit scoring, RAG and MLOps on real data | VNEconomics',
        zh: 'AI 与数据实验室：基于真实数据的机器学习、信用评分、RAG 与 MLOps | VNEconomics',
      });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô hình chạy thật trên trình duyệt với dữ liệu thật, miễn phí.', en: 'Real models running in your browser on real data, free.', zh: '真实模型在浏览器中基于真实数据运行，免费。' })}`
    : tx({
        vi: '7 bài thực hành khoa học dữ liệu với mô hình chạy thật trên trình duyệt: làm sạch 1.000 hồ sơ tín dụng UCI, quá khớp và kiểm định chéo, hồi quy logistic với ROC/AUC và ma trận chi phí, cây quyết định và rừng ngẫu nhiên, dự báo VN-Index và Bitcoin với bẫy rò rỉ dữ liệu, RAG với BM25 và chi phí token, giám sát trôi dạt PSI.',
        en: '7 hands-on data-science lessons with real models running in your browser: clean 1,000 UCI credit files, overfitting and cross-validation, logistic regression with ROC/AUC and a cost matrix, decision trees and random forests, VN-Index and Bitcoin forecasting with the leakage trap, RAG with BM25 and token costs, and PSI drift monitoring.',
        zh: '7 个在浏览器中运行真实模型的数据科学实验：清洗 1,000 份 UCI 信用档案、过拟合与交叉验证、带 ROC/AUC 与成本矩阵的逻辑回归、决策树与随机森林、VN 指数与比特币预测及数据泄漏陷阱、BM25 检索与 token 成本的 RAG、PSI 漂移监控。',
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
          educationalLevel: 'Intermediate',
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${AI_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: AI_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: AI_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = AI_MODULES[idx - 1];
    const next = AI_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-teal-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{AI_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-teal-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={AI_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {AI_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#0f4c5c] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
        <DataStrip lab={lab} />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body lab={lab} split={split} done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#0D9488] px-4 py-2.5 text-sm font-semibold">
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> {tx(prev.title)}
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0b7d73] text-white px-4 py-2.5 text-sm font-bold">
              <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> {tx(next.title)} <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <Link to={BASE} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold">
              <Award className="w-4 h-4" /> {tx({ vi: 'Xem tổng kết', en: 'See your summary', zh: '查看总结' })}
            </Link>
          )}
        </div>
        <Sources lab={lab} />
      </div>
    );
  }

  const nextMod = AI_MODULES.find((m) => !done.has(m.id)) ?? AI_MODULES[0];
  const totalMin = AI_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= AI_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Mô hình chạy thật · dữ liệu thật · không tải dữ liệu của bạn lên', en: 'Real models · real data · your data stays on your device', zh: '真实模型 · 真实数据 · 你的数据不离开设备' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Phòng Thí nghiệm AI & Dữ liệu: tự tay huấn luyện, kiểm định và vận hành mô hình trên dữ liệu thật', en: 'AI & Data Lab: train, test and run real models on real data yourself', zh: 'AI 与数据实验室：亲手在真实数据上训练、检验和运行模型' })}
        </h1>
        <p className="text-sm sm:text-base text-teal-50/90 max-w-3xl">
          {tx({
            vi: `7 bài thực hành, khoảng ${totalMin} phút. Mọi mô hình đều được huấn luyện thật ngay trên trình duyệt của bạn: làm sạch 1.000 hồ sơ tín dụng thật, quá khớp và kiểm định chéo, chấm điểm tín dụng bằng logistic với ROC/AUC và ma trận chi phí, cây quyết định và rừng ngẫu nhiên, dự báo VN-Index và Bitcoin với bẫy rò rỉ dữ liệu, RAG trên kho AI Skills với chi phí token theo giá hôm nay, và giám sát trôi dạt PSI.`,
            en: `7 hands-on lessons, about ${totalMin} minutes. Every model is genuinely trained in your browser: clean 1,000 real credit files, overfitting and cross-validation, logistic credit scoring with ROC/AUC and a cost matrix, decision trees and random forests, VN-Index and Bitcoin forecasting with the leakage trap, RAG over the AI Skills library priced at today's token rates, and PSI drift monitoring.`,
            zh: `7 个动手实验，约 ${totalMin} 分钟。每个模型都在你的浏览器中真实训练：清洗 1,000 份真实信用档案、过拟合与交叉验证、带 ROC/AUC 与成本矩阵的逻辑回归信用评分、决策树与随机森林、VN 指数与比特币预测及数据泄漏陷阱、基于 AI Skills 库并按今日 token 价格计费的 RAG，以及 PSI 漂移监控。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={AI_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#0f4c5c] hover:bg-teal-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <DataStrip lab={lab} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 7 bài khoa học dữ liệu.', en: 'Congratulations! You have finished all 7 data-science lessons.', zh: '恭喜！你已完成全部 7 节数据科学课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Áp dụng tiếp với dữ liệu thị trường thật và các AI Skill nghiên cứu.', en: 'Keep going with real market data and research AI Skills.', zh: '继续使用真实市场数据与科研 AI Skills 实践吧。' })}</p>
          </div>
          <Link to="/mo-phong/san-vi-mo/" className="text-xs font-bold text-[#0D9488]">
            {tx({ vi: 'Sàn Vĩ mô', en: 'Macro Lab', zh: '宏观实验室' })} →
          </Link>
          <Link to="/ai-skills/" className="text-xs font-bold text-[#0D9488]">
            AI Skills →
          </Link>
        </div>
      )}

      <Snapshot lab={lab} split={split} />

      <section className="space-y-3" aria-labelledby="ai-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="ai-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0D9488]" /> {tx({ vi: 'Lộ trình 7 bài', en: 'The 7-lesson path', zh: '7 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {AI_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <Faq />
      <Sources lab={lab} />
    </div>
  );
};

export default AIDataLabPage;
