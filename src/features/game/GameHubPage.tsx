/**
 * Trung tâm Learn & Earn.
 * - /learn-and-earn/          : tổng quan (học tiếp, nhiệm vụ hôm nay, phòng thí nghiệm, cách kiếm điểm, FAQ)
 * - /learn-and-earn/<mục>/    : nhiệm vụ, lộ trình, vận hành tài sản, danh mục giả lập, đổi thưởng, thành tích
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Coins, Flame, LogIn, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { AuthModal } from '../account/AuthModal.tsx';
import { HUB_BASE, HUB_FAQ, HUB_SECTIONS, PATHS, sectionBySlug, type HubSectionId } from './hubContent.ts';
import { AchievementsSection } from './hub/AchievementsSection.tsx';
import { AssetsSection } from './hub/AssetsSection.tsx';
import { OverviewSection } from './hub/OverviewSection.tsx';
import { PathsSection } from './hub/PathsSection.tsx';
import { PortfolioSection } from './hub/PortfolioSection.tsx';
import { QuestsSection } from './hub/QuestsSection.tsx';
import { RewardsSection } from './hub/RewardsSection.tsx';
import { Bar, fmt, useHubState, type SectionProps } from './hub/hubUi.tsx';
import { claimDailyCheckin, hasRegisteredAccount, TIER_THRESHOLDS } from './vneGameService.ts';

const SECTION_COMPONENTS: Record<HubSectionId, React.FC<SectionProps>> = {
  quests: QuestsSection,
  paths: PathsSection,
  assets: AssetsSection,
  portfolio: PortfolioSection,
  rewards: RewardsSection,
  achievements: AchievementsSection,
};

export const GameHubPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const section = sectionBySlug(slug);
  const hub = useHubState();
  const [notice, setNotice] = useState<{ ok: boolean; msg: string; n: number } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const notify = useCallback((ok: boolean, msg: string) => setNotice((p) => ({ ok, msg, n: (p?.n ?? 0) + 1 })), []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const hubName = tx({ vi: 'Learn & Earn', en: 'Learn & Earn', zh: '边学边赚 Learn & Earn' });
  const title = section
    ? `${tx(section.title)} | ${hubName} VNEconomics`
    : tx({
        vi: 'Learn & Earn: học kinh tế số bằng thực hành, tích VNE Points | VNEconomics',
        en: 'Learn & Earn: learn the digital economy by doing, collect VNE Points | VNEconomics',
        zh: '边学边赚：动手学习数字经济，积累 VNE 积分 | VNEconomics',
      });
  const desc = section
    ? tx(section.summary)
    : tx({
        vi: 'Trung tâm học thực hành miễn phí: 109 bài ở 14 phòng thí nghiệm, 7 lộ trình, nhiệm vụ mỗi ngày, danh mục đầu tư giả lập theo giá thật và VNE Points để mở khóa sách, khóa học, AI Skills.',
        en: 'A free hands-on learning hub: 109 lessons in 14 labs, 7 paths, daily quests, a paper portfolio at real prices and VNE Points that unlock books, courses and AI Skills.',
        zh: '免费的动手学习中心：14 个实验室 109 课、7 条路线、每日任务、按真实价格的模拟组合，以及可解锁图书、课程与 AI Skills 的 VNE 积分。',
      });
  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${HUB_BASE}${section ? `${section.slug}/` : ''}`;
    const page = { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url, isAccessibleForFree: true };
    if (section) return [page];
    return [
      page,
      { '@context': 'https://schema.org', '@type': 'ItemList', name: tx({ vi: 'Lộ trình học', en: 'Learning paths', zh: '学习路线' }), itemListElement: PATHS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: tx(p.title), description: tx(p.goal) })) },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: HUB_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
  }, [section, title, desc]);
  useSEO({ title, description: desc, canonicalPath: `${HUB_BASE}${section ? `${section.slug}/` : ''}`, jsonLd });

  if (slug && !section) return <Navigate to={HUB_BASE} replace />;

  const { points, streak } = hub;
  const Body = section ? SECTION_COMPONENTS[section.id] : OverviewSection;
  const nextAt = (TIER_THRESHOLDS as readonly number[])[points.tierLevel];
  const tierBase = Math.max(points.lifetimeEarned, points.totalPoints);
  const tabs = [{ slug: '', tab: tx({ vi: 'Tổng quan', en: 'Overview', zh: '概览' }) }, ...HUB_SECTIONS.map((s) => ({ slug: s.slug, tab: tx(s.tab) }))];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <header className="rounded-2xl bg-[#0B1F3F] text-white p-5 sm:p-7 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
        <div className="space-y-2 max-w-2xl">
          <h1 className={`font-serif font-bold leading-tight ${section ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`}>
            {section ? tx(section.title) : tx({ vi: 'Học bằng cách làm, tích điểm để học tiếp', en: 'Learn by doing, earn points to learn more', zh: '在实践中学习，用积分继续学习' })}
          </h1>
          <p className="text-sm sm:text-base text-sky-100/90">
            {section
              ? tx(section.summary)
              : tx({
                  vi: '109 bài thực hành về tiền bạc cá nhân, blockchain, AI, marketing và đầu tư. Mỗi việc học đem lại VNE Points để mở khóa sách, khóa học, AI Skills. Không dùng tiền thật.',
                  en: '109 hands-on lessons on personal finance, blockchain, AI, marketing and investing. Studying earns VNE Points that unlock books, courses and AI Skills. No real money involved.',
                  zh: '109 节关于个人理财、区块链、AI、营销与投资的实践课。学习可获得 VNE 积分，用于解锁图书、课程与 AI Skills。不涉及真实资金。',
                })}
          </p>
        </div>
        <div className="rounded-xl bg-white/10 p-4 space-y-3 lg:w-80">
          <div className="flex items-end justify-between gap-3">
            <p className="text-3xl font-bold tabular-nums inline-flex items-center gap-2">
              <Coins className="w-6 h-6 text-amber-300" /> {fmt(points.totalPoints)} <span className="text-base font-semibold">VNE</span>
            </p>
            <p className="text-sm font-semibold inline-flex items-center gap-1 tabular-nums">
              <Flame className="w-4 h-4 text-orange-300" /> {streak.current} {tx({ vi: 'ngày liên tiếp', en: 'day streak', zh: '天连胜' })}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs text-sky-100 flex justify-between gap-2">
              <span>{tx({ vi: `Cấp ${points.tierLevel}: ${points.tierTitle}`, en: `Tier ${points.tierLevel}: ${points.tierTitle}`, zh: `${points.tierLevel} 级：${points.tierTitle}` })}</span>
              {nextAt && <span className="tabular-nums">{fmt(tierBase)}/{nextAt}</span>}
            </p>
            <Bar className="!bg-white/20" value={nextAt ? tierBase : 1} max={nextAt ?? 1} color="#FCD34D" label={tx({ vi: 'Tiến độ lên cấp', en: 'Tier progress', zh: '升级进度' })} />
          </div>
          <button
            type="button"
            disabled={streak.checkedToday}
            onClick={() => {
              const r = claimDailyCheckin();
              notify(r.ok, r.message);
            }}
            className="w-full rounded-xl bg-white text-[#0B1F3F] disabled:bg-white/15 disabled:text-white font-bold text-sm py-2.5 hover:bg-sky-50 transition-colors"
          >
            {streak.checkedToday ? tx({ vi: 'Hôm nay đã điểm danh', en: 'Checked in today', zh: '今日已签到' }) : tx({ vi: 'Điểm danh nhận 20 VNE', en: 'Check in for 20 VNE', zh: '签到领取 20 VNE' })}
          </button>
        </div>
      </header>

      <nav aria-label={hubName} className="flex gap-1 overflow-x-auto border-b border-paper-300 dark:border-ink-800 -mx-4 px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => {
          const on = t.slug === (section?.slug ?? '');
          return (
            <Link
              key={t.slug}
              to={`${HUB_BASE}${t.slug ? `${t.slug}/` : ''}`}
              aria-current={on ? 'page' : undefined}
              ref={on ? (el) => el?.parentElement?.scrollTo?.({ left: Math.max(0, el.offsetLeft - 80) }) : undefined}
              className={`shrink-0 px-3 py-2.5 text-sm font-semibold border-b-2 -mb-px ${on ? 'border-[#146EBE] text-[#146EBE] dark:text-sky-300' : 'border-transparent text-ink-700 dark:text-ink-400 hover:text-[#146EBE]'}`}
            >
              {t.tab}
            </Link>
          );
        })}
      </nav>

      {!hasRegisteredAccount() && (
        <div className="flex flex-wrap items-center gap-3 text-sm rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-4 py-3">
          <span className="flex-1 min-w-[14rem]">
            {tx({ vi: 'Điểm đang lưu trên trình duyệt này. Đăng nhập miễn phí để giữ điểm và chuỗi học khi đổi máy.', en: 'Your points live in this browser. Sign in for free to keep points and streak across devices.', zh: '积分保存在当前浏览器中。免费登录即可在不同设备间保留积分与连胜。' })}
          </span>
          <button type="button" onClick={() => setAuthOpen(true)} className="inline-flex items-center gap-1.5 font-bold text-[#146EBE] dark:text-sky-300 hover:underline">
            <LogIn className="w-4 h-4" /> {tx({ vi: 'Đăng nhập', en: 'Sign in', zh: '登录' })}
          </button>
        </div>
      )}

      <Body hub={hub} notify={notify} />

      <div aria-live="polite" className="fixed inset-x-4 bottom-20 lg:bottom-6 z-40 flex justify-center pointer-events-none">
        {notice && (
          <div className={`pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${notice.ok ? 'bg-emerald-700' : 'bg-amber-700'}`}>
            {notice.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            {notice.msg}
            <button type="button" onClick={() => setNotice(null)} aria-label={tx({ vi: 'Đóng', en: 'Close', zh: '关闭' })}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onSuccess={() => { setAuthOpen(false); hub.refresh(); }} />
    </div>
  );
};
