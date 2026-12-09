import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  ExternalLink,
  Filter,
  Flame,
  Layers,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Swords,
  Target,
  XCircle,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { markTermMastered } from '../account/accountService.ts';
import { claimPracticePoints, hasRegisteredAccount } from '../game/vneGameService.ts';
import { getLexiconEntries, type GlossaryDomain } from '../glossary/glossaryEnrichment.ts';
import {
  buildBalancedQuizSession,
  fetchArticlePracticeQuestions,
  getDailyQuests,
  getDiagnosticTagLabel,
  getLocalizedPracticeQuestions,
  getMistakeVault,
  getPracticeDomainLabel,
  getPracticeHistory,
  getSrsMap,
  isSrsDue,
  markQuestClaimed,
  normalizePracticeDomain,
  previewSrsInterval,
  recordPracticeMistake,
  resolvePracticeMistake,
  savePracticeSession,
  submitSrsReview,
  type DiagnosticTag,
  type PracticeDomain,
  type PracticeQuestion,
  type PracticeSourceType,
} from './practiceEngine.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type PracticeTab = 'arena' | 'flashcards' | 'mistakes' | 'quests' | 'analytics';
type ArenaMode = 'classic' | 'blitz60';

export const PracticeArenaPage: React.FC = () => {
  const { lang, isEn, t } = useTranslation();
  const [activeTab, setActiveTab] = useState<PracticeTab>('arena');
  const [domainFilter, setDomainFilter] = useState<'all' | PracticeDomain>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | PracticeSourceType>('all');
  const [articleQuestions, setArticleQuestions] = useState<PracticeQuestion[]>([]);
  const [arenaMode, setArenaMode] = useState<ArenaMode>('classic');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzSecondsLeft, setBlitzSecondsLeft] = useState(60);

  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(() => {
    try {
      return Number(localStorage.getItem('vne_practice_best_combo_v1') || 0);
    } catch {
      return 0;
    }
  });
  const [quizFinished, setQuizFinished] = useState(false);

  const [srsVersion, setSrsVersion] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);

  const [mistakeVersion, setMistakeVersion] = useState(0);
  const [revengeIndex, setRevengeIndex] = useState(0);
  const [revengeSelected, setRevengeSelected] = useState<number | null>(null);

  const [questVersion, setQuestVersion] = useState(0);
  const questState = useMemo(() => getDailyQuests(lang), [lang, questVersion]);
  const [toastMsg, setToastMsg] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useSEO({
    title: tx({ vi: "Đấu trường Luyện tập Kinh tế số, Blockchain & AI | VNEconomics", en: "Digital Economy, Blockchain & AI Practice Arena | VNEconomics", zh: "数字经济、区块链与 AI 实战竞技场 | VNEconomics" }),
    description: tx({ vi: "Luyện tập kiến thức Kinh tế số, Blockchain & AI bằng Flashcard SM-2, Trắc nghiệm Arena, Kho Lỗi sai (Mistake Vault) và Nhiệm vụ hằng ngày.", en: "Master Digital Economy, Blockchain & AI via SM-2 Spaced Repetition flashcards, diagnostic quiz sprints, and Mistake Vault.", zh: "通过 SM-2 间隔重复闪卡、诊断测试冲刺和错题本，精通数字经济、区块链与 AI。" }),
    canonicalPath: '/luyen-tap/',
  });

  useEffect(() => {
    let cancelled = false;
    void fetchArticlePracticeQuestions(lang).then((items) => {
      if (!cancelled) setArticleQuestions(items);
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const localizedBank = useMemo(
    () => [...getLocalizedPracticeQuestions(lang), ...articleQuestions],
    [lang, articleQuestions],
  );
  const questions = useMemo(
    () => buildBalancedQuizSession(localizedBank, domainFilter, sourceFilter, shuffleSeed, 10),
    [localizedBank, domainFilter, sourceFilter, shuffleSeed],
  );

  const practiceHistory = useMemo(() => getPracticeHistory(), [questVersion, quizFinished]);
  const analyticsStats = useMemo(() => {
    const totalAnswered = practiceHistory.reduce((s, h) => s + h.total, 0);
    const totalCorrect = practiceHistory.reduce((s, h) => s + h.score, 0);
    const accuracyPct = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    const allMistakes = getMistakeVault();
    const tagCounts: Record<DiagnosticTag, number> = {
      'nham-lan-khai-niem': 0,
      'bay-ky-thuat': 0,
      'ngu-canh-vi-mo': 0,
      'ao-giac-ai': 0,
    };
    allMistakes.forEach((m) => {
      const tag = m.question.diagnosticTag;
      if (tag in tagCounts) tagCounts[tag] += m.mistakeCount;
    });

    const domainScores: Record<PracticeDomain, { correct: number; total: number }> = {
      'kinh-te-so': { correct: 0, total: 0 },
      'blockchain-tai-san-so': { correct: 0, total: 0 },
      'ai-cong-nghe': { correct: 0, total: 0 },
      'digital-marketing': { correct: 0, total: 0 },
      'nghien-cuu-khoa-hoc': { correct: 0, total: 0 },
      'tin-kinh-te-viet-nam': { correct: 0, total: 0 },
      'tin-tai-san-so': { correct: 0, total: 0 },
      'tin-tri-tue-nhan-tao': { correct: 0, total: 0 },
    };
    practiceHistory.forEach((h) => {
      if (h.domain !== 'all') {
        const norm = normalizePracticeDomain(h.domain);
        if (norm in domainScores) {
          domainScores[norm].correct += h.score;
          domainScores[norm].total += h.total;
        }
      }
    });

    return { totalAnswered, totalCorrect, accuracyPct, tagCounts, domainScores };
  }, [practiceHistory, mistakeVersion]);

  const currentQuestion: PracticeQuestion | undefined = questions[quizIndex];

  const srsMap = useMemo(() => getSrsMap(), [srsVersion]);
  const flashcards = useMemo(() => {
    const mappedGlossaryDomain: 'all' | GlossaryDomain =
      domainFilter === 'blockchain-tai-san-so'
        ? 'blockchain'
        : domainFilter === 'ai-cong-nghe'
          ? 'ai'
          : domainFilter === 'kinh-te-so'
            ? 'kinh-te-so'
            : 'all';
    const entries = getLexiconEntries(lang).filter((e) => e.isFlagship || mappedGlossaryDomain === 'all' || e.domain === mappedGlossaryDomain);
    const filtered = mappedGlossaryDomain === 'all' ? entries : entries.filter((e) => e.domain === mappedGlossaryDomain);
    const dueFirst = [...filtered].sort((a, b) => Number(isSrsDue(srsMap[b.slug])) - Number(isSrsDue(srsMap[a.slug])));
    return dueFirst.slice(0, 30);
  }, [domainFilter, srsMap, lang]);

  const currentCard = flashcards[cardIndex % Math.max(1, flashcards.length)];

  const mistakes = useMemo(() => {
    const map = new Map(localizedBank.map((q) => [q.id, q]));
    return getMistakeVault()
      .filter((m) => !m.resolved)
      .map((m) => ({
        ...m,
        question: map.get(m.id) || m.question,
      }));
  }, [mistakeVersion, localizedBank]);

  const currentMistake = mistakes[revengeIndex % Math.max(1, mistakes.length)];

  const resetQuiz = (nextDomain?: 'all' | PracticeDomain, nextMode?: ArenaMode, nextSource?: 'all' | PracticeSourceType) => {
    if (nextDomain) setDomainFilter(nextDomain);
    if (nextMode) setArenaMode(nextMode);
    if (nextSource) setSourceFilter(nextSource);
    setQuizIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCombo(0);
    setQuizFinished(false);
    if ((nextMode ?? arenaMode) === 'blitz60') {
      setBlitzSecondsLeft(60);
      setBlitzActive(Boolean(nextMode === 'blitz60'));
    } else {
      setBlitzActive(false);
    }
  };

  // 60s Blitz countdown timer
  useEffect(() => {
    if (arenaMode !== 'blitz60' || !blitzActive || quizFinished) return;
    if (blitzSecondsLeft <= 0) {
      setBlitzActive(false);
      setQuizFinished(true);
      const earned = score * 6 + (score >= 5 ? 25 : 0);
      savePracticeSession(domainFilter, score, Math.max(1, quizIndex + 1), earned);
      if (earned > 0) {
        const res = claimPracticePoints(earned, `60s Blitz (${score} correct)`);
        setToastMsg(res.message);
      }
      setQuestVersion((v) => v + 1);
      return;
    }
    const id = setTimeout(() => setBlitzSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [arenaMode, blitzActive, blitzSecondsLeft, domainFilter, quizFinished, quizIndex, score]);

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    if (arenaMode === 'blitz60' && !blitzActive) setBlitzActive(true);
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
      setCombo((c) => {
        const nextC = c + 1;
        if (nextC > bestCombo) {
          setBestCombo(nextC);
          try {
            localStorage.setItem('vne_practice_best_combo_v1', String(nextC));
          } catch {
            // Ignore
          }
        }
        return nextC;
      });
    } else {
      setCombo(0);
      recordPracticeMistake(currentQuestion, idx);
      setMistakeVersion((v) => v + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < questions.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setBlitzActive(false);
      setQuizFinished(true);
      const earned = score * 5 + (score === questions.length ? 15 : 0) + (arenaMode === 'blitz60' && score >= 5 ? 25 : 0);
      savePracticeSession(domainFilter, score, questions.length, earned);
      if (earned > 0) {
        const res = claimPracticePoints(earned, `Arena Sprint (${score}/${questions.length})`);
        setToastMsg(res.message);
      }
      setQuestVersion((v) => v + 1);
    }
  };

  // Keyboard shortcuts (1-4 to pick A/B/C/D, Enter to advance)
  useEffect(() => {
    if (activeTab !== 'arena' || quizFinished || !currentQuestion) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['1', '2', '3', '4'].includes(e.key) && selectedOption === null) {
        const idx = Number(e.key) - 1;
        if (idx < currentQuestion.options.length) handleSelectOption(idx);
      } else if (e.key === 'Enter' && selectedOption !== null) {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleSrsGrade = (grade: 1 | 3 | 4 | 5) => {
    if (!currentCard) return;
    submitSrsReview(currentCard.slug, grade);
    if (grade >= 4) markTermMastered(currentCard.slug);
    setSrsVersion((v) => v + 1);
    setCardFlipped(false);
    setCardIndex((i) => (i + 1) % Math.max(1, flashcards.length));
    setQuestVersion((v) => v + 1);
  };

  const handleRevengeAnswer = (idx: number) => {
    if (!currentMistake || revengeSelected !== null) return;
    setRevengeSelected(idx);
    if (idx === currentMistake.question.correctIndex) {
      resolvePracticeMistake(currentMistake.id);
      const res = claimPracticePoints(10, `Mistake Vault cleared: ${currentMistake.question.domainLabel}`);
      setToastMsg(
        res.ok
          ? tx({ vi: "+10 VNE Points đã cộng vào ví! Đã giải quyết 1 lỗi trong Mistake Vault.", en: "+10 VNE Points credited to your wallet! Cleared 1 item from Mistake Vault.", zh: "+10 VNE 积分已存入您的钱包！已从错题本中清除 1 项。" })
          : res.message,
      );
      setQuestVersion((v) => v + 1);
    }
  };

  const handleNextRevenge = () => {
    setRevengeSelected(null);
    setMistakeVersion((v) => v + 1);
    setRevengeIndex(0);
  };

  const handleClaimQuest = (questId: 'arena_sprint' | 'srs_review' | 'revenge_mistake', reward: number, title: string) => {
    const res = claimPracticePoints(reward, `Daily Quest: ${title}`);
    if (!res.ok) {
      setToastMsg(res.message);
      return;
    }
    markQuestClaimed(questId);
    setQuestVersion((v) => v + 1);
    setToastMsg(
      isEn ? `+${reward} VNE Points claimed to your wallet!` : `+${reward} VNE Points đã cộng vào ví từ nhiệm vụ ngày!`,
    );
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-12">
      <section className="rounded-2xl bg-gradient-to-r from-[#1c244b] via-[#1e2d67] to-[#146EBE] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider">
            <Swords className="w-3.5 h-3.5 text-amber-300" />
            {t('practice.badge')}
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
            {t('practice.title')}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">{t('practice.desc')}</p>
        </div>
      </section>

      {!hasRegisteredAccount() && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-medium">
            {tx({ vi: "Mặc định bạn có 10 VNE Points (tự động reset 100 VNE mỗi ngày). Hãy đăng ký tài khoản miễn phí để tham gia luyện tập và kiếm thêm VNE Points vào ví!", en: "Default balance is 10 VNE Points (resets to 100 VNE daily). Register a free account to earn extra VNE Points from practice into your wallet!", zh: "默认余额为 10 VNE 积分（每日重置为 100 VNE）。注册免费账号，通过练习赚取额外 VNE 积分存入钱包！" })}
          </div>
          <Link
            to="/tai-khoan/"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold transition-colors"
          >
            {tx({ vi: "Đăng ký tài khoản", en: "Register Account", zh: "注册账号" })} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {toastMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-500" />
            {toastMsg}
          </span>
          <button type="button" onClick={() => setToastMsg('')} className="underline">
            {tx({ vi: "Ẩn", en: "Dismiss", zh: "忽略" })}
          </button>
        </div>
      )}

      {/* Mastery & Analytics KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs tabular-nums">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900">
          <div className="text-ink-500">{tx({ vi: "Độ chính xác & Phiên", en: "Accuracy & Sessions", zh: "准确率与场次" })}</div>
          <div className="text-xl font-extrabold text-[#146EBE]">
            {analyticsStats.accuracyPct}% <span className="text-xs font-semibold text-ink-500">({practiceHistory.length} {tx({ vi: "lượt", en: "runs", zh: "次" })})</span>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900">
          <div className="text-ink-500">{tx({ vi: "Thẻ SM-2 cần ôn", en: "SM-2 Cards Due", zh: "待复习 SM-2 卡片" })}</div>
          <div className="text-xl font-extrabold text-emerald-600">
            {flashcards.filter((c) => isSrsDue(srsMap[c.slug])).length} / {flashcards.length}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900">
          <div className="text-ink-500">{tx({ vi: "Chuỗi Combo Kỷ lục", en: "Best Streak Combo", zh: "最高连击组合" })}</div>
          <div className="text-xl font-extrabold text-amber-600 inline-flex items-center gap-1">
            <Flame className="w-4 h-4" /> x{bestCombo}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900">
          <div className="text-ink-500">{tx({ vi: "Lỗi cần phục thù", en: "Mistake Vault", zh: "错题本" })}</div>
          <div className="text-xl font-extrabold text-rose-600">{mistakes.length}</div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start">
        <button
          type="button"
          onClick={() => setMobileFilterOpen((v) => !v)}
          className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 text-xs font-bold shadow-xs"
        >
          <Filter className="w-3.5 h-3.5 text-[#146EBE]" />
          <span>{mobileFilterOpen ? (tx({ vi: "Thu gọn Bộ lọc", en: "Hide Filters", zh: "收起筛选" })) : (tx({ vi: "Bộ lọc Luyện tập", en: "Practice Filters", zh: "练习筛选" }))}</span>
        </button>

        <aside className={`${mobileFilterOpen ? 'block' : 'hidden'} lg:block w-full lg:w-64 xl:w-72 shrink-0 lg:sticky lg:top-20 rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 space-y-5 text-xs`}>
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-ink-900 dark:text-paper-50 pb-2 border-b border-slate-200 dark:border-ink-800">
            <Filter className="w-4 h-4 text-[#146EBE]" />
            <span>{tx({ vi: "Bộ lọc Luyện tập", en: "Practice Filters", zh: "练习筛选" })}</span>
          </div>

          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 px-2 pb-1">
              {tx({ vi: "Chuyên mục Kiến thức", en: "Knowledge Pillars", zh: "知识支柱" })}
            </div>
            {(
              [
                'all',
                'kinh-te-so',
                'blockchain-tai-san-so',
                'ai-cong-nghe',
                'digital-marketing',
                'nghien-cuu-khoa-hoc',
              ] as const
            ).map((dom) => {
              const cnt =
                dom === 'all'
                  ? localizedBank.length
                  : localizedBank.filter((q) => normalizePracticeDomain(q.domain) === dom).length;
              const label =
                dom === 'all'
                  ? tx({ vi: "Tất cả Trụ cột", en: "All Pillars", zh: "所有支柱" })
                  : getPracticeDomainLabel(dom, lang);
              return (
                <button
                  key={dom}
                  type="button"
                  onClick={() => resetQuiz(dom)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-colors ${
                    domainFilter === dom
                      ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                      : 'text-ink-700 dark:text-ink-300 hover:bg-slate-100 dark:hover:bg-ink-800 font-medium'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  <span className="tabular-nums text-[11px]">({cnt})</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-3 border-t border-slate-200 dark:border-ink-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 px-2 pb-1">
              {tx({ vi: "Nguồn câu hỏi", en: "Question Source", zh: "题目来源" })}
            </div>
            {(
              [
                ['all', tx({ vi: "Tất cả nguồn", en: "All Questions", zh: "所有题目" })],
                ['article', tx({ vi: "Từ Bài viết", en: "From Articles", zh: "来自文章" })],
                ['glossary', tx({ vi: "Từ Từ điển", en: "From Lexicon", zh: "来自词典" })],
              ] as const
            ).map(([srcKey, srcLabel]) => (
              <button
                key={srcKey}
                type="button"
                onClick={() => resetQuiz(undefined, undefined, srcKey)}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl transition-colors ${
                  sourceFilter === srcKey
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                    : 'text-ink-700 dark:text-ink-300 hover:bg-slate-100 dark:hover:bg-ink-800 font-medium'
                }`}
              >
                <span className="truncate">{srcLabel}</span>
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-ink-800">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 px-1">
              {tx({ vi: "Chế độ Đấu trường", en: "Arena Mode", zh: "竞技场模式" })}
            </div>
            {(['classic', 'blitz60'] as const).map((m) => (
              <label key={m} className="flex items-center gap-2.5 px-1 py-0.5 cursor-pointer text-ink-700 dark:text-ink-300">
                <input
                  type="checkbox"
                  checked={arenaMode === m}
                  onChange={() => {
                    setActiveTab('arena');
                    resetQuiz(undefined, m);
                  }}
                  className="rounded border-slate-300 text-[#146EBE] focus:ring-[#146EBE]"
                />
                <span className="font-medium">
                  {m === 'classic' ? (tx({ vi: "Luyện tập Tự do", en: "Classic Practice", zh: "自由练习" })) : tx({ vi: "Tốc độ 60s (+25 VNE)", en: "60s Blitz (+25 VNE)", zh: "60秒闪电战 (+25 VNE)" })}
                </span>
              </label>
            ))}
          </div>
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-ink-800 pb-3">
        {(
          [
            ['arena', t('practice.tabArena'), Swords],
            ['flashcards', t('practice.tabFlashcards'), Layers],
            ['mistakes', t('practice.tabMistakes', { count: mistakes.length }), AlertTriangle],
            ['quests', t('practice.tabQuests'), Target],
            ['analytics', tx({ vi: "Phân tích & Lịch sử", en: "Analytics & History", zh: "分析与历史" }), BarChart3],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === id
                ? 'bg-[#146EBE] text-white shadow-xs'
                : 'bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 text-ink-700 dark:text-ink-300 hover:border-[#146EBE]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: ARENA QUIZ */}
      {activeTab === 'arena' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 sm:p-8 space-y-5">
            {quizFinished ? (
              <div className="text-center space-y-4 py-6">
                <Award className="w-12 h-12 text-[#146EBE] mx-auto" />
                <h2 className="font-serif text-2xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Hoàn thành phiên luyện tập!", en: "Practice Session Completed!", zh: "练习会话已完成！" })}
                </h2>
                <p className="text-sm text-ink-600 dark:text-ink-400">
                  {tx({ vi: "Bạn trả lời đúng ", en: "You scored ", zh: "你答对了 " })}
                  <strong className="text-[#146EBE]">
                    {score}/{questions.length}
                  </strong>
                  {tx({ vi: " câu. Các câu sai đã tự động lưu vào ", en: ". Missed questions were automatically logged into your ", zh: "。错题已自动收录至你的" })}
                  <button
                    type="button"
                    onClick={() => setActiveTab('mistakes')}
                    className="text-amber-600 font-bold underline"
                  >
                    Mistake Vault
                  </button>
                  {tx({ vi: " để bạn ôn lại.", en: " for review.", zh: " 以供复习。" })}
                </p>
                <button
                  type="button"
                  onClick={() => resetQuiz()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold"
                >
                  <RotateCcw className="w-4 h-4" /> {tx({ vi: "Luyện lại lượt mới", en: "Start New Round", zh: "开始新一轮" })}
                </button>
              </div>
            ) : currentQuestion ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-ink-800 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => resetQuiz(undefined, 'classic')}
                      className={`px-3 py-1.5 rounded-lg font-bold border ${
                        arenaMode === 'classic'
                          ? 'bg-[#146EBE] text-white border-[#146EBE]'
                          : 'border-slate-200 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      {tx({ vi: "Luyện tập Tự do", en: "Classic Mode", zh: "经典模式" })}
                    </button>
                    <button
                      type="button"
                      onClick={() => resetQuiz(undefined, 'blitz60')}
                      className={`px-3 py-1.5 rounded-lg font-bold border inline-flex items-center gap-1 ${
                        arenaMode === 'blitz60'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'border-slate-200 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {tx({ vi: "Tốc độ 60s (+25 VNE)", en: "60s Blitz (+25 VNE)", zh: "60秒闪电战 (+25 VNE)" })}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShuffleSeed((s) => s + 1);
                        resetQuiz();
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-ink-700 font-semibold inline-flex items-center gap-1 hover:border-[#146EBE]"
                    >
                      <Shuffle className="w-3.5 h-3.5" /> {tx({ vi: "Trộn câu", en: "Shuffle", zh: "乱序" })}
                    </button>
                  </div>
                  {arenaMode === 'blitz60' && (
                    <span className={`px-3 py-1 rounded-full font-extrabold tabular-nums ${blitzSecondsLeft <= 10 ? 'bg-rose-600 text-white animate-pulse' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600'}`}>
                      ⏱ {blitzSecondsLeft}s
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#146EBE] dark:text-sky-300 font-bold">
                    {currentQuestion.domainLabel} • {tx({ vi: "Câu", en: "Question", zh: "题目" })} {quizIndex + 1}/{questions.length}
                  </span>
                  <div className="flex items-center gap-3 font-bold tabular-nums">
                    <span className="text-ink-400 hidden sm:inline font-normal">
                      {tx({ vi: "Phím 1-4 • Enter", en: "Keys 1-4 • Enter", zh: "按键 1-4 • 回车" })}
                    </span>
                    <span className="text-amber-600 inline-flex items-center gap-1">
                      <Flame className="w-4 h-4" /> Combo x{combo}
                    </span>
                    <span className="text-emerald-600">
                      {tx({ vi: "Đúng:", en: "Correct:", zh: "正确：" })} {score}
                    </span>
                  </div>
                </div>

                <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 leading-snug">
                  {currentQuestion.prompt}
                </h2>

                {currentQuestion.articleSlug && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 text-xs">
                    <span className="text-amber-900 dark:text-amber-200 font-medium">
                      {tx({ vi: "Chưa rõ kiến thức này? Đọc bài viết gốc để nắm ý chính:", en: "Unsure about this topic? Read the source article first:", zh: "对该主题感到疑惑？请先阅读源文章：" })}
                    </span>
                    <Link
                      to={`/${currentQuestion.articleSlug}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#146EBE] dark:text-sky-300 hover:underline max-w-full"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[260px] sm:max-w-[360px]">
                        {currentQuestion.articleTitle || currentQuestion.articleSlug}
                      </span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </Link>
                  </div>
                )}

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isAnswered = selectedOption !== null;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const isChosen = idx === selectedOption;
                    let cls =
                      'border-slate-200 dark:border-ink-700 bg-slate-50 dark:bg-ink-950 hover:border-[#146EBE]';
                    if (isAnswered) {
                      if (isCorrect) {
                        cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                      } else if (isChosen) {
                        cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-start gap-3 ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="flex-1 pt-0.5">{opt}</span>
                        {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        {isAnswered && isChosen && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#146EBE] dark:text-sky-300">
                      <span>{tx({ vi: "Giải thích chuyên sâu", en: "Expert Explanation", zh: "专家解析" })}</span>
                      <span className="px-2 py-0.5 rounded bg-white dark:bg-ink-900 border border-blue-200 dark:border-blue-800 text-[10px]">
                        {tx({ vi: "Chẩn đoán:", en: "Diagnosis:", zh: "诊断：" })} {getDiagnosticTagLabel(currentQuestion.diagnosticTag, lang)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-ink-800 dark:text-ink-200 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      {currentQuestion.articleSlug ? (
                        <Link
                          to={`/${currentQuestion.articleSlug}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#146EBE] hover:underline inline-flex items-center gap-1"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          {tx({ vi: "Đọc bài viết gốc", en: "Read Source Article", zh: "阅读源文章" })}
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      ) : currentQuestion.relatedSlug ? (
                        <Link
                          to={`/tu-dien/${currentQuestion.relatedSlug}/`}
                          className="text-xs font-semibold text-[#146EBE] hover:underline inline-flex items-center gap-1"
                        >
                          <BookOpen className="w-3.5 h-3.5" />{' '}
                          {tx({ vi: "Xem mục từ trong Từ điển", en: "Inspect in Lexicon", zh: "在词典中查看" })}
                        </Link>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        {quizIndex + 1 < questions.length
                          ? tx({ vi: "Câu tiếp theo", en: "Next Question", zh: "下一题" })
                          : tx({ vi: "Hoàn thành & Nhận VNE", en: "Finish & Claim VNE", zh: "完成并领取 VNE" })}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 space-y-3">
              <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50 inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#146EBE]" />
                {tx({ vi: "Quy trình Luyện tập 3 Vòng", en: "3-Loop Mastery Workflow", zh: "三轮精通工作流" })}
              </h3>
              <ol className="text-xs text-ink-600 dark:text-ink-400 space-y-2 list-decimal pl-4 leading-relaxed">
                <li>
                  <strong>{tx({ vi: "Vòng 1 (Flashcard SM-2):", en: "Loop 1 (SM-2 Flashcards):", zh: "第一轮（SM-2 闪卡）：" })}</strong>{' '}
                  {tx({ vi: "Ghi nhớ khái niệm cốt lõi & cạm bẫy theo lịch lặp lại ngắt quãng.", en: "Recall core definitions and conceptual traps at spaced intervals.", zh: "在间隔时间点回忆核心定义与概念陷阱。" })}
                </li>
                <li>
                  <strong>{tx({ vi: "Vòng 2 (Arena Sprint):", en: "Loop 2 (Arena Sprint):", zh: "第二轮（竞技场冲刺）：" })}</strong>{' '}
                  {tx({ vi: "Thi đấu trắc nghiệm tình huống vĩ mô, kiến trúc Blockchain & AI.", en: "Tackle scenario quizzes on macroeconomics, Blockchain architecture & AI.", zh: "攻克宏观经济、区块链架构与 AI 的情境测验。" })}
                </li>
                <li>
                  <strong>{tx({ vi: "Vòng 3 (Mistake Vault):", en: "Loop 3 (Mistake Vault):", zh: "第三轮（错题库）：" })}</strong>{' '}
                  {tx({ vi: "Tự động gom câu sai kèm nhãn chẩn đoán để luyện lại cho tới khi sạch lỗi.", en: "Missed items are logged with diagnostic tags for targeted Revenge Drills.", zh: "错题将打上诊断标签并记录，用于针对性复仇特训。" })}
                </li>
              </ol>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: FLASHCARD SM-2 */}
      {activeTab === 'flashcards' && currentCard && (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>
              {tx({ vi: "Thẻ", en: "Card", zh: "卡片" })} {cardIndex + 1}/{flashcards.length} • {currentCard.domainLabel}
            </span>
            <span className="font-semibold text-[#146EBE]">
              {isSrsDue(srsMap[currentCard.slug])
                ? tx({ vi: "Đến hạn ôn tập hôm nay", en: "Due for review today", zh: "今日待复习" })
                : tx({ vi: "Đã lên lịch ôn tập", en: "Scheduled for later", zh: "已排期后续复习" })}
            </span>
          </div>

          <div
            onClick={() => setCardFlipped((f) => !f)}
            className="cursor-pointer rounded-2xl border-2 border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-7 sm:p-10 min-h-[260px] flex flex-col justify-between shadow-sm hover:border-[#146EBE] transition-colors"
          >
            {!cardFlipped ? (
              <div className="my-auto text-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#146EBE] text-xs font-bold">
                  {currentCard.domainLabel}
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">
                  {currentCard.term}
                </h2>
                {currentCard.ipa && <p className="text-sm font-mono text-ink-400">{currentCard.ipa}</p>}
                <p className="text-xs text-ink-400 pt-2">
                  {tx({ vi: "Nhấp vào thẻ để lật xem định nghĩa & cạm bẫy học thuật", en: "Click card to flip for definition & conceptual traps", zh: "点击卡片翻面查看定义与概念陷阱" })}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg text-[#146EBE]">{currentCard.vietnamese}</h3>
                  <Link
                    to={`/tu-dien/${currentCard.slug}/`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-semibold text-[#146EBE] hover:underline"
                  >
                    {tx({ vi: "Mở từ điển →", en: "Open in Lexicon →", zh: "在词典中打开 →" })}
                  </Link>
                </div>
                <p className="text-sm text-ink-800 dark:text-ink-200 leading-relaxed">{currentCard.coreDefinition}</p>
                {currentCard.pitfalls && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                    <strong>{tx({ vi: "Cạm bẫy:", en: "Pitfall:", zh: "陷阱：" })}</strong> {currentCard.pitfalls}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(
              [
                [1, tx({ vi: "Quên hẳn", en: "Again", zh: "重来" }), 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'],
                [3, tx({ vi: "Nhớ khó", en: "Hard", zh: "困难" }), 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'],
                [4, tx({ vi: "Nhớ tốt", en: "Good", zh: "良好" }), 'bg-sky-50 border-sky-200 text-[#146EBE] hover:bg-sky-100'],
                [5, tx({ vi: "Rất dễ", en: "Easy", zh: "简单" }), 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'],
              ] as const
            ).map(([grade, label, style]) => (
              <button
                key={grade}
                type="button"
                onClick={() => handleSrsGrade(grade)}
                className={`p-3 rounded-xl border text-center transition-colors ${style}`}
              >
                <div className="text-xs font-bold">{label}</div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  {tx({ vi: "Ôn lại sau ", en: "Next: ", zh: "下次：" })}
                  {previewSrsInterval(srsMap[currentCard.slug], grade, lang)}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MISTAKE VAULT */}
      {activeTab === 'mistakes' && (
        <div className="max-w-3xl mx-auto">
          {!currentMistake ? (
            <div className="rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-10 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-emerald-500 mx-auto" />
              <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Kho Lỗi sai đang trống!", en: "Mistake Vault Is Empty!", zh: "错题库空空如也！" })}
              </h2>
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {tx({ vi: "Mọi câu trả lời sai ở Đấu trường Trắc nghiệm sẽ tự động được lưu tại đây để bạn luyện lại.", en: "Any incorrect answers from Quiz Arena are automatically queued here for targeted practice.", zh: "测验竞技场中的所有错题都会自动排队至此，供你针对性练习。" })}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('arena')}
                className="px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
              >
                {tx({ vi: "Vào Đấu trường Trắc nghiệm", en: "Go to Quiz Arena", zh: "前往实战竞技场" })}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-white dark:bg-ink-900 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold">
                  Revenge Drill • {mistakes.length} {tx({ vi: "lỗi chưa vá", en: "remaining", zh: "剩余" })}
                </span>
                <span className="text-ink-500 font-semibold">
                  {getDiagnosticTagLabel(currentMistake.question.diagnosticTag, lang)}
                </span>
              </div>
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                {currentMistake.question.prompt}
              </h2>
              {currentMistake.question.articleSlug && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 text-xs">
                  <span className="text-amber-900 dark:text-amber-200 font-medium">
                    {tx({ vi: "Xem lại bài viết gốc:", en: "Review source article:", zh: "复习源文章：" })}
                  </span>
                  <Link
                    to={`/${currentMistake.question.articleSlug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#146EBE] dark:text-sky-300 hover:underline"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate max-w-[260px] sm:max-w-[360px]">
                      {currentMistake.question.articleTitle || currentMistake.question.articleSlug}
                    </span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </Link>
                </div>
              )}
              <div className="space-y-2">
                {currentMistake.question.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={revengeSelected !== null}
                    onClick={() => handleRevengeAnswer(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium ${
                      revengeSelected === null
                        ? 'border-slate-200 dark:border-ink-700 hover:border-[#146EBE]'
                        : idx === currentMistake.question.correctIndex
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                          : idx === revengeSelected
                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
                            : 'border-slate-200 dark:border-ink-800 opacity-60'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {revengeSelected !== null && (
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-ink-600 dark:text-ink-300">{currentMistake.question.explanation}</span>
                  <button
                    type="button"
                    onClick={handleNextRevenge}
                    className="shrink-0 ml-3 px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: "Tiếp tục", en: "Continue", zh: "继续" })}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: DAILY QUESTS */}
      {activeTab === 'quests' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {questState.quests.map((q) => {
            const pct = Math.round((q.current / q.target) * 100);
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#146EBE]">+{q.rewardVne} VNE Points</span>
                    <span className="text-xs font-mono tabular-nums text-ink-500">
                      {q.current}/{q.target}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">{q.title}</h3>
                  <p className="text-xs text-ink-600 dark:text-ink-400">{q.desc}</p>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-ink-800 overflow-hidden">
                    <div className="h-full bg-[#146EBE] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {q.claimed ? (
                  <span className="text-xs font-bold text-emerald-600">
                    {tx({ vi: "✓ Đã nhận thưởng hôm nay", en: "✓ Claimed today", zh: "✓ 今日已领取" })}
                  </span>
                ) : q.completed ? (
                  <button
                    type="button"
                    onClick={() => handleClaimQuest(q.id, q.rewardVne, q.title)}
                    className="w-full py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold"
                  >
                    {isEn ? `Claim +${q.rewardVne} VNE Points` : `Nhận +${q.rewardVne} VNE Points`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab(q.id === 'arena_sprint' ? 'arena' : q.id === 'srs_review' ? 'flashcards' : 'mistakes')
                    }
                    className="w-full py-2 rounded-xl border border-slate-200 dark:border-ink-700 text-xs font-semibold hover:border-[#146EBE]"
                  >
                    {tx({ vi: "Thực hiện ngay →", en: "Start Quest →", zh: "立即开始 →" })}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: ANALYTICS & HISTORY */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#146EBE]" />
              {tx({ vi: "Phân tích Nhóm Lỗi sai (Diagnostic Tags)", en: "Diagnostic Error Breakdown", zh: "错误类型诊断" })}
            </h2>
            <div className="space-y-3 text-xs">
              {(Object.keys(analyticsStats.tagCounts) as DiagnosticTag[]).map((tag) => {
                const count = analyticsStats.tagCounts[tag];
                const maxVal = Math.max(1, ...Object.values(analyticsStats.tagCounts));
                const pct = Math.round((count / maxVal) * 100);
                return (
                  <div key={tag} className="space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span>{getDiagnosticTagLabel(tag, lang)}</span>
                      <span className="tabular-nums text-rose-600">{count} {tx({ vi: "lỗi", en: "misses", zh: "错误" })}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-ink-800 overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('mistakes')}
              className="px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
            >
              {tx({ vi: "Ôn ngay trong Mistake Vault →", en: "Drill Mistakes Now →", zh: "立即复习错题库 →" })}
            </button>
          </section>

          <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-6 space-y-4">
            <h2 className="font-serif text-lg font-bold">
              {tx({ vi: "Lịch sử Phiên Luyện tập Gần nhất", en: "Recent Practice Sessions", zh: "近期练习记录" })}
            </h2>
            {practiceHistory.length === 0 ? (
              <div className="text-xs text-ink-500 py-6 text-center">
                {tx({ vi: "Hãy hoàn thành 1 lượt luyện tập ở tab Arena để xem thống kê chi tiết.", en: "Complete a quiz round in Arena to view your session analytics.", zh: "请在竞技场完成一轮测验以查看会话分析。" })}
              </div>
            ) : (
              <div className="space-y-2 text-xs tabular-nums">
                {practiceHistory.slice(0, 8).map((h) => (
                  <div key={h.id} className="p-3 rounded-xl border border-slate-200 dark:border-ink-800 flex items-center justify-between">
                    <div>
                      <strong className="uppercase">{h.domain}</strong> • {h.score}/{h.total} {tx({ vi: "đúng", en: "correct", zh: "正确" })}
                    </div>
                    <span className="font-bold text-emerald-600">+{h.pointsEarned} VNE</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
        </div>
      </div>
    </div>
  );
};
