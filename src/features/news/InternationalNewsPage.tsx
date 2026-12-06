import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, ExternalLink, Globe, KeyRound, Radio, RefreshCw } from 'lucide-react';
import { getPosts } from '../../core/data/catalogService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { PrNewswireWidget } from './PrNewswireWidget.tsx';
import { tx } from '../../core/i18n/i18nService.ts';

const INVESTING_RATES_IFRAME_EN =
  'https://sslirates.investing.com/index.php?rows=5&bg1=FFFFFF&bg2=F1F5F8&text_color=333333&enable_border=show&border_color=0452A1&header_bg=0452A1&header_text=FFFFFF&force_lang=1';
const INVESTING_RATES_IFRAME_VI =
  'https://sslirates.investing.com/index.php?rows=5&bg1=FFFFFF&bg2=F1F5F8&text_color=333333&enable_border=show&border_color=0452A1&header_bg=0452A1&header_text=FFFFFF&force_lang=52';

export const InternationalNewsPage: React.FC = () => {
  const { lang, isEn } = useTranslation();
  const [refreshSeed, setRefreshSeed] = useState(0);

  const globalPicks = useMemo(
    () =>
      getPosts(undefined, lang)
        .filter((p) => p.pillar_slug === 'ai-cong-nghe' || p.pillar_slug === 'kinh-te-so')
        .slice(0, 4),
    [lang],
  );

  useSEO({
    title: tx({ vi: "Tin Quốc tế — Kinh tế, Công nghệ & Tài chính Toàn cầu | VNEconomics", en: "International News — Global Economy, Tech & Finance | VNEconomics", zh: "国际新闻 — 全球经济、科技与金融 | VNEconomics" }),
    description: tx({ vi: "Dòng tin tức quốc tế tự động cập nhật từ PR Newswire, lãi suất ngân hàng trung ương toàn cầu và phân tích kinh tế số chuyên sâu.", en: "Auto-updating international press releases from PR Newswire, global central bank rates, and deep-dive digital economy analysis.", zh: "自动同步 PR Newswire 全球商业、央行利率及数字经济深度分析的国际新闻流。" }),
    canonicalPath: '/tin-quoc-te/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: tx({ vi: "Tin Quốc tế — VNEconomics", en: "International News — VNEconomics", zh: "国际新闻 — VNEconomics" }),
      url: 'https://vneconomics.com/tin-quoc-te/',
      inLanguage: tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }),
      publisher: {
        '@type': 'Organization',
        name: 'VNEconomics',
        url: 'https://vneconomics.com/',
      },
    },
  });

  const ratesIframeUrl = isEn ? INVESTING_RATES_IFRAME_EN : INVESTING_RATES_IFRAME_VI;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#1c244b] via-[#1e3a8a] to-[#146EBE] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2.5 max-w-3xl">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-200">
            <Link to="/" className="hover:underline">
              {tx({ vi: "Trang chủ", en: "Home", zh: "首页" })}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-white">
              {tx({ vi: "Tin Quốc tế", en: "International News", zh: "国际新闻" })}
            </span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {tx({ vi: "PR Newswire Official Feed • Tự động cập nhật", en: "PR Newswire Partner Wire • Auto-Updating", zh: "PR Newswire 官方源 • 自动更新" })}
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-snug">
            {tx({ vi: "Tin Quốc tế — Kinh tế, Công nghệ & Tài chính Toàn cầu", en: "International News — Global Economy, Tech & Finance", zh: "国际新闻 — 全球经济、科技与金融" })}
          </h1>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
            {tx({ vi: "Tổng hợp liên tục các thông cáo báo chí kinh doanh, tài chính, công nghệ AI và chuyển đổi số toàn cầu cập nhật tự động qua đối tác PR Newswire.", en: "Continuous stream of global business, technology, finance, and AI press releases synced automatically via our PR Newswire partner feed.", zh: "通过 PR Newswire 合作伙伴源自动实时同步全球商业、科技、金融及人工智能新闻稿。" })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/thi-truong/"
            className="px-4 py-2.5 rounded-xl bg-white text-[#1c244b] hover:bg-sky-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
          >
            {tx({ vi: "Trung tâm Thị trường", en: "Market Data Hub", zh: "市场数据中心" })}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/ai-cong-nghe/"
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            {tx({ vi: "Chuyên mục AI & Tech", en: "AI & Tech Pillar", zh: "AI 与科技支柱" })}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Main 12-Col Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Cols: Live PR Newswire Landing Feed */}
        <section className="lg:col-span-8 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-400 flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                  <span>{tx({ vi: "Dòng tin Quốc tế Trực tiếp (PR Newswire)", en: "Live Global Press Wire", zh: "全球实时新闻电讯" })}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    <Radio className="w-3 h-3" /> Live
                  </span>
                </h2>
                <p className="text-[11px] text-ink-500 dark:text-ink-400">
                  {tx({ vi: "Nguồn đối tác ID 23618 • Tự động cập nhật ngay khi có thông cáo mới", en: "Partner Feed ID 23618 • Automatically refreshed upon release", zh: "合作伙伴源 ID 23618 • 发布即自动刷新" })}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRefreshSeed((n) => n + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 text-xs font-semibold text-ink-800 dark:text-paper-200 hover:border-[#146EBE] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {tx({ vi: "Làm mới dòng tin", en: "Refresh Feed", zh: "刷新新闻流" })}
            </button>
          </div>

          <PrNewswireWidget key={refreshSeed} mode="landing" />
        </section>

        {/* Right 4 Cols: Central Bank Rates + VNE Global Analysis + BYOK AI */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Global Central Bank Interest Rates */}
          <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Lãi suất Ngân hàng Trung ương", en: "Central Bank Policy Rates", zh: "央行政策利率" })}
              </h2>
              <a
                href={ratesIframeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                {tx({ vi: "Mở rộng", en: "Open", zh: "展开" })} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="rounded-lg overflow-hidden border border-paper-200 dark:border-ink-800 bg-white">
              <iframe
                src={ratesIframeUrl}
                title={tx({ vi: "Bảng lãi suất quốc tế", en: "Global Central Bank Rates", zh: "全球央行利率" })}
                loading="lazy"
                className="w-full h-64 border-0"
              />
            </div>
          </div>

          {/* VNEconomics Global Tech & Digital Economy Picks */}
          <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Phân tích Kinh tế & AI Chọn lọc", en: "VNEconomics Deep-Dive Picks", zh: "VNEconomics 精选深度解析" })}
              </h2>
              <Link to="/kinh-te-so/" className="text-xs font-semibold text-[#146EBE] hover:underline">
                {tx({ vi: "Tất cả →", en: "All →", zh: "全部 →" })}
              </Link>
            </div>
            <div className="space-y-2.5">
              {globalPicks.map((post) => (
                <Link
                  key={post.slug}
                  to={`/${post.slug}/`}
                  className="block p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950/60 hover:border-[#146EBE] transition-colors space-y-1"
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-editorial-teal">
                    {post.pillar_slug === 'ai-cong-nghe' ? 'AI & Tech' : tx({ vi: "Kinh tế số", en: "Digital Economy", zh: "数字经济" })}
                  </div>
                  <div className="text-xs font-bold text-ink-950 dark:text-paper-50 line-clamp-2 leading-snug">
                    {post.title}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* BYOK AI Analyst CTA */}
          <div className="rounded-2xl border border-[#146EBE]/30 bg-[#CAE5EC]/40 dark:bg-ink-900 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
              <KeyRound className="w-4 h-4" />
              {tx({ vi: "Trợ lý AI Đọc hiểu Tin vĩ mô", en: "Personal AI Macro Assistant", zh: "个人宏观 AI 助手" })}
            </div>
            <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
              {tx({ vi: "Dùng API Key cá nhân tại AI Lab để tóm tắt tác động của tin vĩ mô quốc tế lên tỷ giá, lãi suất và tài sản số.", en: "Paste your own Gemini or OpenAI API key to summarize international news impact on Vietnam digital markets and equities.", zh: "输入你的 Gemini 或 OpenAI API 密钥，总结国际新闻对越南数字市场与股票的影响。" })}
            </p>
            <Link
              to="/ai-lab/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold transition-colors"
            >
              {tx({ vi: "Mở Trợ lý AI Ngay →", en: "Open Personal AI Assistant →", zh: "打开个人 AI 助手 →" })}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
