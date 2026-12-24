import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ClipboardList, Loader2, Sparkles } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import type { MarketType } from '../../../core/types/index.ts';
import { MARKET_MENU_ITEMS, marketPage, marketText } from '../marketPages.ts';
import { plainLatin } from './text.ts';

// Chỉ tải khi người dùng bấm phân tích
const MarketAnalysis = lazy(() => import('../analysis/MarketAnalysis.tsx').then((m) => ({ default: m.MarketAnalysis })));
/** Mở thẳng khung phân tích từ liên kết, ví dụ /gia-vang/#phan-tich */
const HASH = '#phan-tich';

interface Props {
  type: MarketType;
  title: string;
  /** Số liệu hiện tại gửi kèm câu hỏi cho trợ lý AI, ví dụ "BTC=$90,000, USD/VND=26045" */
  aiContext: () => string;
}

/** Đầu trang dùng chung cho mọi trang thị trường: tiêu đề, nguồn, thẻ chuyển trang, nút trợ lý AI. */
export const MarketHeader: React.FC<Props> = ({ type, title, aiContext }) => {
  const lang = getLanguage();
  const page = marketPage(type);
  const [ai, setAi] = useState<{ loading: boolean; text: string; error: string }>({ loading: false, text: '', error: '' });
  const { hash } = useLocation();
  const [open, setOpen] = useState(hash === HASH);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(hash === HASH), [type, hash]);
  const navRef = useRef<HTMLElement>(null);

  // Hàng thẻ dài hơn màn hình: đưa thẻ đang mở vào tầm nhìn, không cuộn cả trang
  useEffect(() => {
    const nav = navRef.current;
    const tab = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && tab) nav.scrollLeft = tab.offsetLeft - nav.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  }, [type]);

  const analyze = async () => {
    setAi({ loading: true, text: '', error: '' });
    const name = marketText(page, 'title', lang);
    const desc = marketText(page, 'desc', lang);
    try {
      const { callUserAI } = await import('../../ai/userAIService.ts');
      const text = await callUserAI({
        prompt: tx({
          vi: `Hãy đưa ra khung phân tích nhanh cho chuyên mục "${name}" (${desc}). Số liệu hiện tại: ${aiContext()}. Trình bày 3 chỉ báo vĩ mô nhà đầu tư Việt Nam cần theo dõi hiện nay và 2 kịch bản quản trị rủi ro ngắn gọn.`,
          en: `Provide a concise analytical framework in English for "${name}" (${desc}). Live snapshot: ${aiContext()}. Include 3 key macroeconomic indicators investors should watch and 2 practical risk management scenarios.`,
          zh: `请用中文为"${name}"（${desc}）给出简明分析框架。当前数据：${aiContext()}。列出投资者应关注的 3 个宏观指标和 2 个风险管理情景。`,
        }),
      });
      setAi({ loading: false, text, error: '' });
    } catch (err) {
      setAi({ loading: false, text: '', error: err instanceof Error ? err.message : tx({ vi: 'Chưa kết nối API Key AI cá nhân.', en: 'Personal AI Key is not configured yet.', zh: '个人 AI 密钥尚未配置。' }) });
    }
  };

  return (
    <>
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {type !== 'overview' && (
                <Link
                  to="/thi-truong/"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-paper-200/80 dark:bg-ink-800 text-[11px] font-bold text-ink-700 dark:text-paper-200 hover:text-[#146EBE] transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  {tx({ vi: 'Tổng quan Thị trường', en: 'Market Hub', zh: '市场中心' })}
                </Link>
              )}
              <span className="text-xs font-semibold uppercase tracking-wider text-editorial-teal">
                {tx({ vi: 'Nguồn', en: 'Sources', zh: '来源' })}: {lang === 'vi' ? page.sourceLabel : plainLatin(page.sourceLabel)}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">{title}</h1>
            <p className="text-sm text-ink-700 dark:text-ink-400 max-w-3xl">{marketText(page, 'desc', lang)}</p>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-2">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => {
                setOpen(true);
                requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
              }}
              className="px-4 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
            >
              <ClipboardList className="w-4 h-4" />
              {tx({ vi: 'Phân tích và tải báo cáo', en: 'Analyse and save a report', zh: '分析并下载报告' })}
            </button>
            <button
              type="button"
              onClick={() => void analyze()}
              disabled={ai.loading}
              className="px-4 py-2.5 rounded-xl border border-violet-300 dark:border-violet-800 text-violet-800 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-950/40 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              {ai.loading ? tx({ vi: 'Đang phân tích...', en: 'Analyzing...', zh: '分析中...' }) : tx({ vi: 'Phân tích bằng Trợ lý AI', en: 'Analyze with Personal AI', zh: '使用个人 AI 分析' })}
            </button>
          </div>
        </div>

        <nav
          ref={navRef}
          aria-label={tx({ vi: 'Chuyên mục dữ liệu thị trường', en: 'Market data categories', zh: '市场数据分类' })}
          className="pt-4 border-t border-paper-200 dark:border-ink-800 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {MARKET_MENU_ITEMS.map((item) => {
            const active = type === item.type;
            return (
              <Link
                key={item.type}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-150 ${
                  active
                    ? 'bg-[#146EBE] text-white border-[#146EBE] shadow-xs'
                    : 'bg-paper-100/80 dark:bg-ink-950 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-paper-200 hover:border-[#146EBE]'
                }`}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: active ? '#FFFFFF' : item.accentColor }} />
                <span>{marketText(item, 'short', lang)}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div ref={panelRef} className="scroll-mt-24 empty:hidden">
        {open && (
          <Suspense fallback={<div className="p-6 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-[#146EBE]" /></div>}>
            <MarketAnalysis key={type} type={type} pageTitle={title} />
          </Suspense>
        )}
      </div>

      {ai.error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{ai.error}</span>
          <Link to="/ai-lab/" className="font-bold underline">{tx({ vi: 'Cài đặt AI Key →', en: 'Configure AI Key →', zh: '配置 AI 密钥 →' })}</Link>
        </div>
      )}
      {ai.text && (
        <div className="p-6 rounded-2xl border border-editorial-teal/40 bg-paper-50 dark:bg-ink-900 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-editorial-teal">
            {tx({ vi: 'Nhận định Trợ lý AI cho', en: 'Personal AI analysis for', zh: '个人 AI 分析：' })} {title}
          </div>
          <div className="text-sm whitespace-pre-wrap leading-relaxed">{ai.text}</div>
        </div>
      )}
    </>
  );
};
