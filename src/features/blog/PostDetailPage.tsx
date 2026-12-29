import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Clock, Coins, Copy, Globe, HelpCircle, List, Sparkles, TrendingDown, TrendingUp, XCircle } from 'lucide-react';
import { getLocalizedPillar, resolvePillarBySlug } from '../../core/config/pillars.ts';
import { coverImageProps, handlePostCoverError, postCoverUrl } from '../../core/data/media.ts';
import { getPostBySlug, getPosts } from '../../core/data/posts.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import {
  handleInternalLinkClick,
  useAutoLinkedHtml,
  useInternalLinks,
} from '../../core/seo/internalLinkClient.ts';
import { RelatedCrossSiloPanel } from '../../core/ui/RelatedCrossSiloPanel.tsx';
import type { LocalizedArticleChartSpec, LocalizedNewsMeta } from '../../core/types/index.ts';
import { sanitizeHtmlContent } from '../../core/utils/sanitize.ts';
import { VneArticleChart } from './VneArticleChart.tsx';
import { callUserAI } from '../ai/userAIService.ts';
import { claimArticleReadReward, hasClaimedArticleRead } from '../game/vneGameService.ts';
import { PublicProfilePage } from '../account/PublicProfilePage.tsx';
import {
  getCurrentUserOriginalHandle,
  getCurrentUserPublicHandle,
  hasPublicProfile,
  normalizeHandle,
} from '../account/publicProfileService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

interface ArticleQuizLocale {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  diagnosticTag?: string;
}

interface ArticleQuizBundle {
  vi?: ArticleQuizLocale;
  en?: ArticleQuizLocale;
  zh?: ArticleQuizLocale;
}

interface ArticleQuizBankFile {
  items?: Array<{ slug: string; quiz?: ArticleQuizBundle }>;
}

let cachedQuizBankPromise: Promise<Map<string, ArticleQuizBundle>> | null = null;

function loadArticleQuizBank(): Promise<Map<string, ArticleQuizBundle>> {
  if (!cachedQuizBankPromise) {
    cachedQuizBankPromise = fetch('/posts-content/article-quizzes.json')
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((data: ArticleQuizBankFile) => {
        const map = new Map<string, ArticleQuizBundle>();
        for (const item of data.items || []) {
          if (item?.slug && item?.quiz) {
            map.set(item.slug, item.quiz);
          }
        }
        return map;
      })
      .catch(() => new Map<string, ArticleQuizBundle>());
  }
  return cachedQuizBankPromise;
}

function parseQuizPayload(raw: unknown): ArticleQuizBundle | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as ArticleQuizBundle;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') {
    return raw as ArticleQuizBundle;
  }
  return null;
}

function parseJsonField<T>(raw: unknown): T | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object') {
    return raw as T;
  }
  return null;
}

function renderHtmlWithCharts(html: string, charts: LocalizedArticleChartSpec[]): React.ReactNode {
  if (!charts || charts.length === 0) {
    return (
      <div
        className="prose prose-slate dark:prose-invert max-w-none text-base leading-relaxed space-y-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:pt-4 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-bold [&_a]:text-editorial-teal [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  const byId = new Map(charts.map((c) => [c.id, c]));
  const figureRe = /<figure\b[^>]*\bdata-vne-chart\s*=\s*"([^"]+)"[^>]*>[\s\S]*?<\/figure>/gi;
  const parts: Array<{ kind: 'html'; content: string } | { kind: 'chart'; chart: LocalizedArticleChartSpec; key: string }> = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let seq = 0;
  while ((match = figureRe.exec(html)) !== null) {
    const chartSpec = byId.get(match[1]);
    if (!chartSpec) continue;
    if (match.index > lastIdx) {
      parts.push({ kind: 'html', content: html.slice(lastIdx, match.index) });
    }
    parts.push({ kind: 'chart', chart: chartSpec, key: `${chartSpec.id}-${seq++}` });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < html.length) {
    parts.push({ kind: 'html', content: html.slice(lastIdx) });
  }

  if (parts.length === 0) {
    return (
      <div
        className="prose prose-slate dark:prose-invert max-w-none text-base leading-relaxed space-y-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:pt-4 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-bold [&_a]:text-editorial-teal [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {parts.map((p, idx) =>
        p.kind === 'chart' ? (
          <VneArticleChart key={p.key} chart={p.chart} />
        ) : (
          <div
            key={`html-${idx}`}
            className="prose prose-slate dark:prose-invert max-w-none text-base leading-relaxed space-y-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:pt-4 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-bold [&_a]:text-editorial-teal [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
            dangerouslySetInnerHTML={{ __html: p.content }}
          />
        ),
      )}
    </div>
  );
}

const VN_CHAR_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

function stripDuplicateLeadingCover(html: string, featuredImage?: string | null): string {
  const trimmed = html.trimStart();
  if (!trimmed || !featuredImage) return html;
  const baseName = featuredImage.split('/').pop()?.split('?')[0]?.toLowerCase() || '';
  const leadMatch = trimmed.match(/^(?:<figure\b[^>]*>[\s\S]*?<\/figure>|<p\b[^>]*>\s*<img\b[^>]*>\s*<\/p>)/i);
  if (!leadMatch) return html;
  const blockLower = leadMatch[0].toLowerCase();
  if ((baseName && blockLower.includes(baseName)) || blockLower.includes('-cover-')) {
    return trimmed.slice(leadMatch[0].length).trimStart();
  }
  return html;
}

export const PostDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { lang, isEn, isZh, setLanguage } = useTranslation();
  const isNonVi = isEn || isZh;
  const catalogPost = getPostBySlug(slug, lang);
  const [serverPost, setServerPost] = useState<typeof catalogPost>(undefined);
  const post = catalogPost || serverPost;
  const rawPillar = resolvePillarBySlug(post?.pillar_slug);
  const pillar = rawPillar ? getLocalizedPillar(rawPillar, lang) : undefined;

  const [bodyHtml, setBodyHtml] = useState<string>('');
  const linkedBodyHtml = useAutoLinkedHtml(bodyHtml, `/${slug}/`, lang, { maxLinksPerDoc: 4, maxLinksPerBlock: 2 });
  const internalLinks = useInternalLinks(`/${slug}/`, lang);
  const [rawSourceHtml, setRawSourceHtml] = useState<string>('');
  const [hasFullEnglishBody, setHasFullEnglishBody] = useState(false);
  const [loadingBody, setLoadingBody] = useState(true);
  const [translatingFull, setTranslatingFull] = useState(false);
  const [progress, setProgress] = useState(0);

  const [aiResult, setAiResult] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [rewardMsg, setRewardMsg] = useState('');
  const [copiedCite, setCopiedCite] = useState(false);

  const [articleQuiz, setArticleQuiz] = useState<ArticleQuizBundle | null>(null);
  const [articleCharts, setArticleCharts] = useState<LocalizedArticleChartSpec[]>([]);
  const [articleNewsMeta, setArticleNewsMeta] = useState<LocalizedNewsMeta | null>(null);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizCooldownSec, setQuizCooldownSec] = useState(0);
  const [quizClaimed, setQuizClaimed] = useState(() => hasClaimedArticleRead(slug));

  useSEO({
    title: post?.seo_title || `${slug} | VNEconomics`,
    description:
      post?.seo_desc ||
      post?.tldr_summary ||
      (tx({ vi: "Bài viết phân tích trên VNEconomics.", en: "Research analysis article on VNEconomics.", zh: "VNEconomics 上的研究分析文章。" })),
    canonicalPath: `/${slug}/`,
    jsonLd: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.tldr_summary || post.excerpt,
          datePublished: post.published_at,
          author: { '@type': 'Person', name: post.author_name },
          publisher: { '@type': 'Organization', name: 'VNEconomics' },
        }
      : undefined,
  });

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = Math.max(1, h.scrollHeight - h.clientHeight);
      setProgress(Math.min(100, Math.round((window.scrollY / max) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setQuizSelected(null);
    setQuizCooldownSec(0);
    setQuizClaimed(hasClaimedArticleRead(slug));
  }, [slug]);

  const articleBodyRef = useRef<HTMLDivElement>(null);
  const [tocItems, setTocItems] = useState<Array<{ id: string; text: string; level: 2 | 3 }>>([]);

  useEffect(() => {
    const root = articleBodyRef.current;
    if (!root) {
      setTocItems([]);
      return;
    }
    const headings = Array.from(root.querySelectorAll('h2, h3'));
    const items: Array<{ id: string; text: string; level: 2 | 3 }> = [];
    headings.forEach((h, idx) => {
      const text = (h.textContent || '').trim();
      if (!text) return;
      if (!h.id) {
        h.id = `vne-sec-${idx + 1}`;
      }
      if (!h.classList.contains('scroll-mt-24')) {
        h.classList.add('scroll-mt-24');
      }
      items.push({
        id: h.id,
        text,
        level: h.tagName === 'H3' ? 3 : 2,
      });
    });
    setTocItems(items);
  }, [slug, bodyHtml, loadingBody]);

  useEffect(() => {
    if (quizCooldownSec <= 0) return;
    const timer = setTimeout(() => {
      setQuizCooldownSec((s) => {
        if (s <= 1) {
          setQuizSelected(null);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [quizCooldownSec]);

  useEffect(() => {
    let cancelled = false;
    setLoadingBody(true);
    setAiResult('');
    setAiError('');
    setRewardMsg('');
    setHasFullEnglishBody(false);
    setArticleQuiz(null);
    setArticleCharts([]);
    setArticleNewsMeta(post?.news_meta || null);

    async function loadQuizFallback() {
      const bank = await loadArticleQuizBank();
      const found = bank.get(slug) || null;
      if (!cancelled && found) {
        setArticleQuiz((prev) => prev || found);
      }
    }
    void loadQuizFallback();

    async function loadContent() {
      // 1. Check cached browser-translated EN / ZH edition
      if (isNonVi) {
        const cacheKey = isZh ? `vne_post_html_zh_${slug}` : `vne_post_html_en_${slug}`;
        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached && !VN_CHAR_RE.test(cached)) {
            if (!cancelled) {
              setBodyHtml(sanitizeHtmlContent(cached));
              setHasFullEnglishBody(true);
            }
            return;
          }
        } catch {
          // Ignore
        }
      }

      // 1b. Static EN / ZH edition shipped by content/incoming pipeline (/posts-content/<slug>.(en|zh).json)
      if (isNonVi) {
        const ext = isZh ? 'zh' : 'en';
        try {
          const locRes = await fetch(`/posts-content/${encodeURIComponent(slug)}.${ext}.json`);
          if (locRes.ok) {
            const locJson = await locRes.json();
            const parsedQuiz = parseQuizPayload(locJson?.quiz_json);
            if (parsedQuiz && !cancelled) setArticleQuiz(parsedQuiz);
            const parsedCharts = parseJsonField<LocalizedArticleChartSpec[]>(locJson?.charts);
            if (Array.isArray(parsedCharts) && !cancelled) setArticleCharts(parsedCharts);
            const parsedNm = parseJsonField<LocalizedNewsMeta>(locJson?.news_meta);
            if (parsedNm && !cancelled) setArticleNewsMeta(parsedNm);
            if (locJson?.content_html && !VN_CHAR_RE.test(locJson.content_html)) {
              if (!cancelled) {
                setBodyHtml(sanitizeHtmlContent(locJson.content_html));
                setHasFullEnglishBody(true);
              }
              return;
            }
          }
        } catch {
          // Fall through to API / summary
        }
      }

      // 2. Try backend PHP REST API
      let fetchedHtml = '';
      try {
        const res = await fetch(`/api/posts.php?slug=${encodeURIComponent(slug)}`);
        if (res.ok) {
          const json = await res.json();
          const apiQuiz = parseQuizPayload(json?.data?.quiz_json);
          if (apiQuiz && !cancelled) setArticleQuiz(apiQuiz);
          const apiCharts = parseJsonField<LocalizedArticleChartSpec[]>(json?.data?.charts_json);
          if (Array.isArray(apiCharts) && !cancelled) setArticleCharts(apiCharts);
          const apiNm = parseJsonField<LocalizedNewsMeta>(json?.data?.news_meta_json);
          if (apiNm && !cancelled) setArticleNewsMeta(apiNm);
          const apiLocHtml = isZh ? json?.data?.content_html_zh : lang === 'en' ? json?.data?.content_html_en : null;
          if (isNonVi && apiLocHtml && !VN_CHAR_RE.test(apiLocHtml)) {
            if (!cancelled) {
              setBodyHtml(sanitizeHtmlContent(apiLocHtml));
              setHasFullEnglishBody(true);
            }
            return;
          }
          if (json?.ok && json?.data?.content_html) {
            fetchedHtml = json.data.content_html;
            if (!cancelled && !catalogPost && json.data.title) {
              setServerPost({
                wp_id: Number(json.data.wp_id || json.data.id || 0),
                post_type: 'post',
                slug: String(json.data.slug || slug),
                title: String(json.data.title),
                tldr_summary: String(json.data.tldr_summary || ''),
                excerpt: String(json.data.excerpt || json.data.tldr_summary || ''),
                pillar_slug: (json.data.pillar_slug || 'kinh-te-so') as NonNullable<typeof catalogPost>['pillar_slug'],
                pillar_id: 1,
                author_name: String(json.data.author_name || 'Ban Biên Tập VNEconomics'),
                featured_image: json.data.featured_image || null,
                seo_title: String(json.data.seo_title || json.data.title),
                seo_desc: String(json.data.seo_desc || json.data.tldr_summary || ''),
                reading_minutes: Number(json.data.reading_minutes || 4),
                published_at: String(json.data.published_at || new Date().toISOString()),
              });
            }
          }
        }
      } catch {
        // Fallback below for local static Vite dev
      }

      // 3. Fallback static pre-extracted full article JSON (/posts-content/<slug>.json)
      if (!fetchedHtml) {
        try {
          const staticRes = await fetch(`/posts-content/${encodeURIComponent(slug)}.json`);
          if (staticRes.ok) {
            const staticJson = await staticRes.json();
            const staticQuiz = parseQuizPayload(staticJson?.quiz_json);
            if (staticQuiz && !cancelled) setArticleQuiz(staticQuiz);
            const staticCharts = parseJsonField<LocalizedArticleChartSpec[]>(staticJson?.charts);
            if (Array.isArray(staticCharts) && !cancelled) setArticleCharts(staticCharts);
            const staticNm = parseJsonField<LocalizedNewsMeta>(staticJson?.news_meta);
            if (staticNm && !cancelled) setArticleNewsMeta(staticNm);
            if (staticJson?.content_html) {
              fetchedHtml = staticJson.content_html;
            }
          }
        } catch {
          // Fallback to summary below
        }
      }

      if (!cancelled) {
        setRawSourceHtml(fetchedHtml);
        if (isNonVi) {
          // STRICT POLICY: Never leak raw Vietnamese HTML when lang is 'en' or 'zh'
          const locSummary = post?.tldr_summary || post?.excerpt || '';
          const safeNoVi = !VN_CHAR_RE.test(fetchedHtml);
          const safeForLang = lang === 'en' ? safeNoVi && !/[\u4e00-\u9fff]/.test(fetchedHtml) : safeNoVi;
          if (fetchedHtml && safeForLang && (!isZh || /[\u4e00-\u9fff]/.test(fetchedHtml))) {
            setBodyHtml(sanitizeHtmlContent(fetchedHtml));
            setHasFullEnglishBody(true);
          } else {
            setBodyHtml(`<p>${locSummary}</p>`);
            setHasFullEnglishBody(false);
          }
        } else {
          setBodyHtml(
            fetchedHtml
              ? stripDuplicateLeadingCover(sanitizeHtmlContent(fetchedHtml), post?.featured_image)
              : `<p>${post?.tldr_summary || post?.excerpt || ''}</p>`,
          );
        }
      }
    }

    loadContent().finally(() => {
      if (!cancelled) setLoadingBody(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug, post, isEn, isZh, isNonVi]);

  if (!post) {
    const cleanHandle = normalizeHandle(slug);
    const myPub = getCurrentUserPublicHandle();
    const myOrig = getCurrentUserOriginalHandle();
    const isProfileRoute =
      slug.startsWith('@') ||
      (cleanHandle.length >= 3 &&
        (hasPublicProfile(cleanHandle) || cleanHandle === myPub || cleanHandle === myOrig));

    if (isProfileRoute) {
      return <PublicProfilePage forcedHandle={slug} />;
    }

    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-2xl font-bold">
          {tx({ vi: "Không tìm thấy bài viết", en: "Article Not Found", zh: "未找到文章" })}
        </h1>
        <p className="text-sm text-ink-500">
          {tx({
            vi: `Đường dẫn /${slug}/ chưa có trong dữ liệu hiện tại.`,
            en: `The route /${slug}/ does not exist in the current catalog.`,
            zh: `当前目录中不存在路径 /${slug}/。`,
          })}
        </p>
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-editorial-teal">
          <ArrowLeft className="w-4 h-4" /> {tx({ vi: "Về Trang chủ", en: "Back to Home", zh: "返回首页" })}
        </Link>
      </div>
    );
  }

  const handleTranslateFullArticle = async () => {
    setTranslatingFull(true);
    setAiError('');
    try {
      const sourceText = rawSourceHtml
        ? rawSourceHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 9000)
        : post.tldr_summary;
      const prompt = isZh
        ? `请将以下文章忠实翻译为流畅、学术级的简体中文 HTML（仅使用 <p>, <h2>, <h3>, <ul>, <li> 标签）。严禁输出任何越南语词汇：\n\n标题: ${post.title}\n\n原文:\n${sourceText}`
        : `Translate the following article faithfully into clean, academic English HTML (<p>, <h2>, <h3>, <ul>, <li>). Output ONLY pure English HTML with ZERO Vietnamese words:\n\nTitle: ${post.title}\n\nSource:\n${sourceText}`;
      const translated = await callUserAI({ prompt });
      const sanitized = sanitizeHtmlContent(translated);
      if (VN_CHAR_RE.test(sanitized)) {
        throw new Error(
          isZh
            ? '翻译结果仍包含越南语字符，请重试。'
            : 'Translation output contained non-English characters. Please retry.',
        );
      }
      setBodyHtml(sanitized);
      setHasFullEnglishBody(true);
      try {
        localStorage.setItem(isZh ? `vne_post_html_zh_${slug}` : `vne_post_html_en_${slug}`, sanitized);
      } catch {
        // Ignore storage quota
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : tx({
              vi: 'Vui lòng cấu hình API Key cá nhân trong AI Lab trước.',
              en: 'Please configure your personal AI API Key in AI Lab first.',
              zh: '请先在 AI 实验室中配置您的个人 AI API 密钥。',
            }),
      );
    } finally {
      setTranslatingFull(false);
    }
  };

  const runContextualAI = async (instruction: string) => {
    setAiBusy(true);
    setAiError('');
    const plain = bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 7000);
    const langConstraint = tx({
      vi: 'Trả lời bằng tiếng Việt học thuật rõ ràng.',
      en: 'Respond strictly in pure English with zero Vietnamese words.',
      zh: '请严格使用规范简体中文学术表达回答，不得包含任何越南语词汇。',
    });
    try {
      const reply = await callUserAI({
        prompt: `${instruction}\n${langConstraint}\n\nTitle: ${post.title}\nContent:\n${plain || post.tldr_summary}`,
      });
      setAiResult(reply);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : tx({ vi: "Vui lòng cài đặt AI Key tại AI Lab.", en: "Please configure your API Key in AI Lab first.", zh: "请先在 AI 实验室中配置您的 API Key。" }),
      );
    } finally {
      setAiBusy(false);
    }
  };

  const apaCitation = `${post.author_name} (${post.published_at.slice(0, 4)}). ${post.title}. VNEconomics. https://vneconomics.com/${post.slug}/`;
  const fallbackRelated = getPosts(post.pillar_slug, lang).filter((p) => p.slug !== post.slug).slice(0, 4);
  const related = internalLinks.related.length > 0
    ? internalLinks.related.map((item) => ({
        slug: item.path.replace(/^\/|\/$/g, ''),
        title: item.title,
      }))
    : fallbackRelated;
  const periodSiblings = (() => {
    if ((post.pillar_slug !== 'tin-kinh-te-viet-nam' && post.pillar_slug !== 'tin-tai-san-so' && post.pillar_slug !== 'tin-tri-tue-nhan-tao') || !articleNewsMeta?.cadence) {
      return { prev: undefined, next: undefined };
    }
    const sameCadence = getPosts(post.pillar_slug, lang)
      .filter((p) => p.news_meta?.cadence === articleNewsMeta.cadence)
      .sort((a, b) => (a.news_meta?.period_key || a.published_at).localeCompare(b.news_meta?.period_key || b.published_at));
    const idx = sameCadence.findIndex((p) => p.slug === post.slug);
    if (idx < 0) return { prev: undefined, next: undefined };
    return { prev: sameCadence[idx - 1], next: sameCadence[idx + 1] };
  })();
  const coverUrl = postCoverUrl(post);
  const activeQuiz: ArticleQuizLocale | undefined = isZh
    ? articleQuiz?.zh || articleQuiz?.en
    : isEn
      ? articleQuiz?.en
      : articleQuiz?.vi || articleQuiz?.en;

  const handleSelectQuizOption = (idx: number) => {
    if (!activeQuiz || quizSelected !== null || quizCooldownSec > 0) return;
    setQuizSelected(idx);
    if (idx === activeQuiz.correctIndex) {
      if (!quizClaimed) {
        const res = claimArticleReadReward(post.slug, post.title);
        setQuizClaimed(true);
        setRewardMsg(
          isEn
            ? res.ok
              ? '+10 VNE Points credited to your learning balance!'
              : 'You have already claimed points for this article.'
            : res.message,
        );
      }
    } else {
      setQuizCooldownSec(10);
    }
  };

  return (
    <>
      <div className="fixed top-16 left-0 right-0 h-0.5 bg-paper-200 dark:bg-ink-800 z-30">
        <div className="h-full bg-editorial-teal transition-all duration-150" style={{ width: `${progress}%` }} />
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 space-y-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 sm:p-8">
          <nav className="flex items-center gap-2 text-xs text-ink-500">
            <Link to="/" className="hover:text-editorial-teal">{tx({ vi: "Trang chủ", en: "Home", zh: "首页" })}</Link>
            <span>/</span>
            <Link to={`/${post.pillar_slug}/`} className="text-editorial-teal font-medium">
              {pillar?.shortLabel || post.pillar_slug}
            </Link>
          </nav>

          <header className="space-y-3">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink-950 dark:text-paper-50 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-500 tabular-nums">
              <span>
                {tx({ vi: "Tác giả:", en: "Author:", zh: "作者：" })}{' '}
                <strong className="text-ink-800 dark:text-paper-200">{post.author_name}</strong>
              </span>
              <span>•</span>
              <span>
                {tx({ vi: "Ngày đăng:", en: "Published:", zh: "发布日期：" })} {post.published_at.slice(0, 10)}
              </span>
              <span>•</span>
              <span>
                {post.reading_minutes} {tx({ vi: "phút đọc", en: "min read", zh: "分钟阅读" })}
              </span>
            </div>
          </header>

          {/* Answer-First AEO TL;DR Box */}
          <section className="rounded-xl border border-[#146EBE]/30 bg-[#146EBE]/5 dark:bg-sky-950/30 p-5 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
              {tx({ vi: "Tóm tắt cốt lõi (AEO Answer Box)", en: "Executive Summary (AEO Answer Box)", zh: "执行摘要（AEO 答案框）" })}
            </div>
            <p className="text-sm text-ink-800 dark:text-paper-200 leading-relaxed">{post.tldr_summary || post.excerpt}</p>
          </section>

          {articleNewsMeta?.kpi_strip && articleNewsMeta.kpi_strip.length > 0 && (
            <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {articleNewsMeta.kpi_strip.map((kpi) => (
                <div key={kpi.label} className="p-3.5 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950/60 space-y-1">
                  <div className="text-[11px] font-medium text-ink-500 truncate">{kpi.label}</div>
                  <div className="font-mono text-lg font-bold text-ink-950 dark:text-paper-50 tabular-nums">{kpi.value}</div>
                  {kpi.change && (
                    <div className={`text-[11px] font-semibold inline-flex items-center gap-1 ${kpi.trend === 'down' ? 'text-rose-600' : kpi.trend === 'up' ? 'text-emerald-600' : 'text-ink-500'}`}>
                      {kpi.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                      {kpi.trend === 'down' && <TrendingDown className="w-3 h-3" />}
                      {kpi.change}
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}

          <img key={coverUrl} {...coverImageProps(coverUrl, '(min-width: 1024px) 800px, 94vw', true)} alt={post.title} onError={handlePostCoverError(post)} className="w-full rounded-xl border border-paper-300 dark:border-ink-800" />

          {/* Sanitized Article Content */}
          {loadingBody ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 bg-paper-300 dark:bg-ink-800 rounded w-full" />
              <div className="h-4 bg-paper-300 dark:bg-ink-800 rounded w-5/6" />
              <div className="h-4 bg-paper-300 dark:bg-ink-800 rounded w-4/6" />
            </div>
          ) : (
            <div
              ref={articleBodyRef}
              onClick={(e) => handleInternalLinkClick(e, navigate)}
              className="space-y-5"
            >
              {renderHtmlWithCharts(linkedBodyHtml, articleCharts)}

              {(periodSiblings.prev || periodSiblings.next) && (
                <nav className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-paper-200 dark:border-ink-800">
                  {periodSiblings.prev ? (
                    <Link
                      to={`/${periodSiblings.prev.slug}/`}
                      className="p-3.5 rounded-xl border border-paper-300 dark:border-ink-800 hover:border-[#146EBE] transition-colors flex items-center gap-2.5 text-xs"
                    >
                      <ArrowLeft className="w-4 h-4 text-[#146EBE] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-ink-500">
                          {tx({ vi: 'Kỳ trước', en: 'Previous Period', zh: '上一期' })}
                        </div>
                        <div className="font-semibold text-ink-900 dark:text-paper-100 truncate">{periodSiblings.prev.title}</div>
                      </div>
                    </Link>
                  ) : <div />}
                  {periodSiblings.next && (
                    <Link
                      to={`/${periodSiblings.next.slug}/`}
                      className="p-3.5 rounded-xl border border-paper-300 dark:border-ink-800 hover:border-[#146EBE] transition-colors flex items-center justify-end gap-2.5 text-xs text-right"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-ink-500">
                          {tx({ vi: 'Kỳ tiếp theo', en: 'Next Period', zh: '下一期' })}
                        </div>
                        <div className="font-semibold text-ink-900 dark:text-paper-100 truncate">{periodSiblings.next.title}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#146EBE] shrink-0" />
                    </Link>
                  )}
                </nav>
              )}

              {isNonVi && !hasFullEnglishBody && (
                <div className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#146EBE] dark:text-sky-300 uppercase tracking-wider">
                    <Globe className="w-4 h-4" />{' '}
                    {isZh ? '完整简体中文版（AI 即时精译）' : 'Full English Translation'}
                  </div>
                  <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                    {isZh
                      ? '根据多语言纯净规范，简体中文模式下不直接展示未翻译的越南语历史归档 HTML。您可以使用个人 AI 密钥即时生成全文精译，或切换至越南语原版阅读。'
                      : 'Under the strict English-only policy, the untranslated archival HTML body is omitted in English mode. Generate the full English article instantaneously using your personal AI key, or switch to the original Vietnamese edition below.'}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={translatingFull}
                      onClick={handleTranslateFullArticle}
                      className="px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {translatingFull
                        ? isZh
                          ? '正在翻译全文...'
                          : 'Translating full article...'
                        : isZh
                          ? '使用个人 AI 翻译全文'
                          : 'Translate Full Article with Personal AI'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('vi')}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-ink-700 text-xs font-semibold hover:border-[#146EBE]"
                    >
                      {isZh ? '阅读越南语原版' : 'Read Vietnamese Edition'}
                    </button>
                  </div>
                </div>
              )}

              {/* Reading Comprehension 4-Option Quiz (+10 VNE Points) */}
              {activeQuiz && (
                <section
                  id="article-read-quiz"
                  className="mt-8 rounded-2xl border-2 border-[#146EBE]/30 bg-sky-50/60 dark:bg-sky-950/20 p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#146EBE] text-white text-[11px] font-bold uppercase tracking-wider">
                      <HelpCircle className="w-3.5 h-3.5" />
                      {tx({ vi: "Kiểm tra đọc hiểu (+10 VNE)", en: "Reading Check (+10 VNE)", zh: "阅读检查（+10 VNE）" })}
                    </span>
                    {quizClaimed && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        {tx({ vi: "Đã xác nhận đọc xong (+10 VNE)", en: "Completed (+10 VNE earned)", zh: "已完成（获得 +10 VNE）" })}
                      </span>
                    )}
                  </div>

                  <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 leading-snug">
                    {activeQuiz.prompt}
                  </h2>

                  <div className="space-y-2.5">
                    {activeQuiz.options.map((opt, idx) => {
                      const isAnswered = quizSelected !== null;
                      const isCorrect = idx === activeQuiz.correctIndex;
                      const isChosen = idx === quizSelected;
                      let cls =
                        'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-[#146EBE]';
                      if (isAnswered) {
                        if (isCorrect && (isChosen || quizClaimed)) {
                          cls =
                            'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                        } else if (isChosen && !isCorrect) {
                          cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered || quizCooldownSec > 0}
                          onClick={() => handleSelectQuizOption(idx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-start gap-3 ${cls}`}
                        >
                          <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-bold shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1 pt-0.5">{opt}</span>
                          {isAnswered && isCorrect && (isChosen || quizClaimed) && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          )}
                          {isAnswered && isChosen && !isCorrect && (
                            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSelected !== null && quizSelected === activeQuiz.correctIndex && (
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                      <div className="font-bold flex items-center gap-1.5">
                        <Coins className="w-4 h-4 text-amber-500" />
                        {rewardMsg ||
                          (tx({ vi: "Chính xác! Đã xác nhận đọc xong (+10 VNE Points).", en: "Correct! Reading verified (+10 VNE Points).", zh: "回答正确！阅读已验证（+10 VNE 积分）。" }))}
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">{activeQuiz.explanation}</p>
                    </div>
                  )}

                  {quizCooldownSec > 0 && (
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs font-medium text-rose-800 dark:text-rose-200 flex items-center gap-2">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>
                        {isEn
                          ? `Not quite right. Please review the article above and try again in ${quizCooldownSec}s.`
                          : `Chưa chính xác! Hãy xem lại nội dung bài viết phía trên và thử lại sau ${quizCooldownSec} giây.`}
                      </span>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </article>

        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {tocItems.length >= 2 && (
            <nav
              aria-label={tx({ vi: 'Mục lục bài viết', en: 'Table of Contents', zh: '文章目录' })}
              className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-2.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink-900 dark:text-paper-100">
                <List className="w-3.5 h-3.5 text-editorial-teal" />
                <span>{tx({ vi: 'Mục lục bài viết', en: 'Table of Contents', zh: '文章目录' })}</span>
              </div>
              <ul className="space-y-1.5 max-h-60 overflow-y-auto pr-1 text-xs">
                {tocItems.map((item) => (
                  <li key={item.id} className={item.level === 3 ? 'pl-3' : ''}>
                    <a
                      href={`#${item.id}`}
                      className="block py-0.5 text-ink-600 dark:text-ink-400 hover:text-editorial-teal transition-colors line-clamp-2"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {/* Contextual BYOK AI Companion */}
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-editorial-teal" />
                {tx({ vi: "Trợ lý AI Đọc bài", en: "Personal AI Reading Assistant", zh: "个人 AI 阅读助手" })}
              </span>
              <Link to="/ai-lab/" className="text-[11px] font-semibold text-editorial-teal hover:underline">
                {tx({ vi: "Cài đặt Key →", en: "Configure Key →", zh: "配置密钥 →" })}
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={aiBusy}
                onClick={() =>
                  runContextualAI(
                    tx({ vi: "Tóm tắt 3 ý cốt lõi quan trọng nhất của bài viết dưới dạng gạch đầu dòng.", en: "Summarize the 3 most critical research takeaways in bullet points.", zh: "以要点形式总结 3 个最关键的研究结论。" }),
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-medium hover:border-editorial-teal"
              >
                {tx({ vi: "Tóm tắt 3 ý chính", en: "Summarize 3 Takeaways", zh: "总结 3 个要点" })}
              </button>
              <button
                type="button"
                disabled={aiBusy}
                onClick={() =>
                  runContextualAI(
                    tx({ vi: "Giải thích nội dung chính của bài viết thật đơn giản cho người mới bắt đầu.", en: "Explain the core concept in plain, beginner-friendly English.", zh: "用通俗易懂的语言向初学者解释核心概念。" }),
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-medium hover:border-editorial-teal"
              >
                {tx({ vi: "Giải thích dễ hiểu", en: "Explain Simply", zh: "通俗解释" })}
              </button>
              <button
                type="button"
                disabled={aiBusy}
                onClick={() =>
                  runContextualAI(
                    tx({ vi: "Tạo 5 câu hỏi trắc nghiệm ôn tập kèm đáp án ngắn dựa trên bài viết.", en: "Create 5 multiple-choice review questions with short answers based on this article.", zh: "根据本文创建 5 个附带简短答案的选择题。" }),
                  )
                }
                className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 text-xs font-medium hover:border-editorial-teal"
              >
                {tx({ vi: "Tạo 5 câu ôn tập", en: "5 Practice Questions", zh: "5 道练习题" })}
              </button>
            </div>
            {aiBusy && (
              <p className="text-xs text-ink-500">
                {tx({ vi: "Trợ lý AI đang phân tích bài viết...", en: "Your AI assistant is analyzing this article...", zh: "您的 AI 助手正在分析本文..." })}
              </p>
            )}
            {aiError && <p className="text-xs text-rose-600 dark:text-rose-400">{aiError}</p>}
            {aiResult && (
              <div className="p-3.5 rounded-lg bg-paper-100 dark:bg-ink-950 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                {aiResult}
              </div>
            )}
          </section>

          {/* Read-to-Earn + APA Citation */}
          <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
            <div className="space-y-2">
              {quizClaimed ? (
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('article-read-quiz')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-100/80 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {tx({ vi: "Đã xác nhận đọc xong (+10 VNE)", en: "Reading Verified (+10 VNE Earned)", zh: "阅读已验证（获得 +10 VNE）" })}
                </button>
              ) : activeQuiz ? (
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('article-read-quiz')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-amber-300" />
                  {tx({ vi: "Trả lời câu hỏi nhận +10 VNE", en: "Answer Quiz to Earn +10 VNE", zh: "回答测验以赚取 +10 VNE" })}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const res = claimArticleReadReward(post.slug, post.title);
                    if (res.ok) setQuizClaimed(true);
                    setRewardMsg(
                      isEn
                        ? res.ok
                          ? '+10 VNE Points credited to your learning balance!'
                          : 'You have already claimed points for this article.'
                        : res.message,
                    );
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Coins className="w-4 h-4 text-amber-300" />
                  {tx({ vi: "Xác nhận đã đọc xong (+10 VNE Points)", en: "Confirm Read & Earn (+10 VNE Points)", zh: "确认已读并赚取（+10 VNE 积分）" })}
                </button>
              )}
              {rewardMsg && <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">{rewardMsg}</div>}
            </div>

            <div className="pt-3 border-t border-paper-200 dark:border-ink-800 space-y-2">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-editorial-teal" />
                {tx({ vi: "Trích dẫn bài viết (GEO / APA 7)", en: "Cite This Article (GEO / APA 7)", zh: "引用本文（GEO / APA 7）" })}
              </div>
              <div className="p-3 rounded-lg bg-paper-100 dark:bg-ink-950 text-xs font-mono flex items-start justify-between gap-2">
                <span className="break-words">{apaCitation}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(apaCitation);
                    setCopiedCite(true);
                    setTimeout(() => setCopiedCite(false), 2000);
                  }}
                  className="shrink-0 p-1.5 rounded border border-paper-300 dark:border-ink-700"
                  title={tx({ vi: "Sao chép trích dẫn", en: "Copy citation", zh: "复制引文" })}
                >
                  {copiedCite ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </section>

          {related.length > 0 && (
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
              <h2 className="font-serif text-lg font-bold">
                {tx({ vi: "Bài viết liên quan", en: "Related Articles", zh: "相关文章" })}
              </h2>
              <div className="space-y-2.5">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    to={`/${r.slug}/`}
                    className="block p-3 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100 dark:bg-ink-950/60 hover:border-editorial-teal text-xs font-semibold line-clamp-2"
                  >
                    {r.title}
                  </Link>
                ))}
              </div>
            </section>
          )}

          <RelatedCrossSiloPanel items={internalLinks.crossSilo} compact />
        </aside>
      </div>
    </>
  );
};
