import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Info,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  XCircle,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { getPersonalActivitiesMatrix } from './i18n/legalQuantI18n.ts';
import { CitationBadge, CitationDownloadList } from './LegalCitationLinks.tsx';
import {
  computeTransitionCountdown,
  PERSONAL_ACTIVITIES_MATRIX,
  SCEX_LICENSE_DATE,
  TRANSITION_DEADLINE_DATE,
  type ActivityPostDeadlineStatus,
  type PersonalActivityComparison,
} from './personalTransitionData.ts';

export {
  computeTransitionCountdown,
  PERSONAL_ACTIVITIES_MATRIX,
  SCEX_LICENSE_DATE,
  TRANSITION_DEADLINE_DATE,
  type ActivityPostDeadlineStatus,
  type PersonalActivityComparison,
};

export const PersonalTransitionGuideView: React.FC = () => {
  const { lang } = useTranslation();
  const [filterStatus, setFilterStatus] = useState<ActivityPostDeadlineStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<PersonalActivityComparison['category'] | 'all'>('all');
  const [activityQuery, setActivityQuery] = useState<string>('');
  const [checkedIds, setCheckedIds] = useState<string[]>([
    'spot-offshore',
    'p2p-offshore',
    'self-custody-hodl',
  ]);

  const activities = useMemo(() => getPersonalActivitiesMatrix(lang), [lang]);
  const countdown = useMemo(() => computeTransitionCountdown(new Date()), []);

  const filteredActivities = useMemo(() => {
    const kw = activityQuery.trim().toLowerCase();
    return activities.filter((a) => {
      if (filterStatus !== 'all' && a.statusAfter !== filterStatus) return false;
      if (filterCategory !== 'all' && a.category !== filterCategory) return false;
      if (!kw) return true;
      return [a.title, a.beforeDec2026, a.duringTransition, a.afterJun24_2027, a.penaltyOrRisk]
        .join(' ')
        .toLowerCase()
        .includes(kw);
    });
  }, [activities, filterStatus, filterCategory, activityQuery]);

  const applyProfilePreset = (preset: 'offshore_trader' | 'defi_hodler' | 'kol_affiliate' | 'clear') => {
    if (preset === 'offshore_trader') {
      setCheckedIds(['spot-offshore', 'p2p-offshore', 'futures-margin-offshore', 'large-fiat-onofframp']);
    } else if (preset === 'defi_hodler') {
      setCheckedIds(['self-custody-hodl', 'defi-dex-bridge', 'airdrop-staking-earn', 'vpn-proxy-account-sharing']);
    } else if (preset === 'kol_affiliate') {
      setCheckedIds(['kol-affiliate-promo', 'foreign-only-rwa-token', 'spot-offshore']);
    } else {
      setCheckedIds([]);
    }
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedActivities = useMemo(
    () => activities.filter((a) => checkedIds.includes(a.id)),
    [activities, checkedIds],
  );
  const prohibitedCount = selectedActivities.filter((a) => a.statusAfter === 'prohibited').length;
  const cautionCount = selectedActivities.filter((a) => a.statusAfter === 'caution_gap').length;

  const statusBadge = (st: ActivityPostDeadlineStatus) => {
    if (st === 'allowed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5" />{' '}
          {tx({ vi: 'Được phép', en: 'Allowed', zh: '允许' })}
        </span>
      );
    }
    if (st === 'caution_gap') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-3.5 h-3.5" />{' '}
          {tx({
            vi: 'Cần lưu ý / Vùng thận trọng',
            en: 'Caution / Grey Zone',
            zh: '需谨慎 / 审慎区',
          })}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300">
        <XCircle className="w-3.5 h-3.5" />{' '}
        {tx({
          vi: 'Không được phép / Rủi ro phạt',
          en: 'Prohibited / Penalty Risk',
          zh: '禁止 / 处罚风险',
        })}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner Đếm ngược mốc 24/12/2026 -> 24/06/2027 */}
      <section className="rounded-2xl border-2 border-amber-400/80 dark:border-amber-700/70 bg-gradient-to-br from-amber-50/90 via-paper-50 to-red-50/40 dark:from-amber-950/30 dark:via-ink-900 dark:to-red-950/20 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-600/15 text-amber-900 dark:text-amber-300">
              <CalendarClock className="w-3.5 h-3.5" />
              {tx({
                vi: 'Chuyên mục Đặc biệt cho NĐT Cá nhân • Mốc 06 Tháng Chuyển tiếp',
                en: 'Special Guide for Individual Investors • 06-Month Transition Window',
                zh: '个人投资者专题指南 • 06个月过渡期节点',
              })}
            </span>
            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-ink-950 dark:text-paper-50 leading-tight">
              {tx({
                vi: (
                  <>
                    Được phép & Không được phép: Trước{' '}
                    <span className="font-mono text-amber-800 dark:text-amber-300">24/12/2026</span>, Giai đoạn Chuyển tiếp & Sau{' '}
                    <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
                  </>
                ),
                en: (
                  <>
                    Allowed vs. Prohibited: Before{' '}
                    <span className="font-mono text-amber-800 dark:text-amber-300">24/12/2026</span>, Transition Period & After{' '}
                    <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
                  </>
                ),
                zh: (
                  <>
                    允许与禁止边界：
                    <span className="font-mono text-amber-800 dark:text-amber-300">2026/12/24</span>前、过渡期及
                    <span className="font-mono text-red-700 dark:text-red-400">2027/06/24</span>后
                  </>
                ),
              })}
            </h2>
            <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
              {tx({
                vi: (
                  <>
                    Kể từ ngày sàn giao dịch tài sản mã hóa đầu tiên <strong>SCEX</strong> được cấp phép (<strong>24/12/2026</strong>), đồng hồ <strong>06 tháng chuyển tiếp</strong> theo{' '}
                    <CitationBadge text="Khoản 2 Điều 7 Nghị quyết 05/2025/NQ-CP" /> chính thức chạy đến hết ngày <strong>24/06/2027</strong>. Chuyên mục này đối chiếu 12 hoạt động quen thuộc nhất của nhà đầu tư cá nhân trên sàn quốc tế để bạn nhìn rõ ranh giới pháp lý.
                  </>
                ),
                en: (
                  <>
                    Starting from the licensing date of the first crypto-asset exchange <strong>SCEX</strong> (<strong>24/12/2026</strong>), the <strong>06-month transition clock</strong> under{' '}
                    <CitationBadge text="Clause 2, Article 7, Resolution 05/2025/NQ-CP" /> officially runs through <strong>24/06/2027</strong>. This guide compares the 12 most common retail investor activities on offshore exchanges so you can clearly see the legal boundary.
                  </>
                ),
                zh: (
                  <>
                    自越南首家加密资产交易所 <strong>SCEX</strong> 获批牌照之日（<strong>2026年12月24日</strong>）起，依据{' '}
                    <CitationBadge text="第05/2025/NQ-CP号决议第7条第2款" /> 的<strong>06个月过渡期</strong>正式启动，截至<strong>2027年06月24日</strong>。本专题对比个人投资者在境外交易所最常见的12项操作，助您看清合规边界。
                  </>
                ),
              })}
            </p>
          </div>

          {/* Đồng hồ đếm ngược trực quan */}
          <div className="rounded-2xl border border-amber-400/70 dark:border-amber-700 bg-white/90 dark:bg-ink-950/80 p-4 min-w-[230px] text-center space-y-1.5 shadow-xs shrink-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {countdown.isExpired
                ? tx({
                    vi: 'Đã hết 06 tháng chuyển tiếp',
                    en: '06-month transition period ended',
                    zh: '06个月过渡期已届满',
                  })
                : tx({
                    vi: 'Thời gian chuyển tiếp còn lại đến 24/06/2027',
                    en: 'Transition time remaining until 24/06/2027',
                    zh: '距离2027/06/24过渡期截止剩余',
                  })}
            </div>
            <div className="font-serif font-bold text-3xl sm:text-4xl text-red-700 dark:text-red-400 tabular-nums">
              {countdown.isExpired
                ? tx({ vi: '0 ngày', en: '0 days', zh: '0 天' })
                : tx({
                    vi: `${countdown.remainingDays} ngày`,
                    en: `${countdown.remainingDays} days`,
                    zh: `${countdown.remainingDays} 天`,
                  })}
            </div>
            <div className="w-full h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-red-600 transition-all"
                style={{ width: `${countdown.progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-ink-500 dark:text-ink-400">
              <span>24/12/2026 (SCEX)</span>
              <span>24/06/2027</span>
            </div>
          </div>
        </div>

        {/* Khung Miễn trừ trách nhiệm rõ ràng theo yêu cầu */}
        <div className="rounded-xl border border-[#146EBE]/30 bg-white/80 dark:bg-ink-950/60 p-3.5 flex items-start gap-2.5 text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
          <Info className="w-4 h-4 text-[#146EBE] shrink-0 mt-0.5" />
          <div>
            {tx({
              vi: (
                <>
                  <strong className="text-ink-950 dark:text-paper-50">Tuyên bố Miễn trừ Trách nhiệm (Chỉ mang tính chất tham khảo):</strong>{' '}
                  Các phân tích và khuyến nghị pháp lý dưới đây được tổng hợp từ văn bản quy phạm pháp luật hiện hành nhằm mục đích <em>cung cấp thông tin tham khảo và phổ cập kiến thức</em> — <strong>KHÔNG phải là lời khuyên đầu tư tài chính hay ý kiến tư vấn pháp lý chính thức</strong>. Đối với các tình huống tài sản phức tạp, nhà đầu tư nên theo dõi thông báo mới nhất của Bộ Tài chính / UBCKNN hoặc tham vấn luật sư hành nghề.
                </>
              ),
              en: (
                <>
                  <strong className="text-ink-950 dark:text-paper-50">Disclaimer (For Reference Only):</strong>{' '}
                  The legal analyses and reference notes below are compiled from current Vietnamese statutory texts for <em>informational and educational purposes only</em> — they do <strong>NOT constitute financial investment advice or formal legal counsel</strong>. For complex asset situations, investors should monitor the latest Ministry of Finance / SSC announcements or consult a licensed attorney.
                </>
              ),
              zh: (
                <>
                  <strong className="text-ink-950 dark:text-paper-50">免责声明（仅供参考）：</strong>{' '}
                  以下法律分析与参考建议均整理自现行法律法规，仅用于<em>信息参考与知识普及</em>，<strong>不构成财务投资建议或正式法律意见</strong>。涉及复杂资产情形时，建议投资者密切关注越南财政部/国家证监会最新公告或咨询执业律师。
                </>
              ),
            })}
          </div>
        </div>
      </section>

      {/* CÔNG CỤ TƯƠNG TÁC: BỘ TỰ RÀ SOÁT HÀNH VI CÁ NHÂN TRƯỚC MỐC 24/06/2027 */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-paper-200 dark:border-ink-800 pb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
              {tx({
                vi: 'Công cụ Tương tác • Cá nhân hóa theo thói quen giao dịch của bạn',
                en: 'Interactive Tool • Personalized to Your Trading Habits',
                zh: '互动工具 • 按您的交易习惯定制自查',
              })}
            </span>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2 mt-0.5">
              <ClipboardCheck className="w-5 h-5 text-[#146EBE]" />
              <span>
                {tx({
                  vi: (
                    <>
                      Tự Rà soát Hành vi của Bạn trước Mốc{' '}
                      <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
                    </>
                  ),
                  en: (
                    <>
                      Self-Check Your Activities Before{' '}
                      <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
                    </>
                  ),
                  zh: (
                    <>
                      在<span className="font-mono text-red-700 dark:text-red-400">2027/06/24</span>节点前自查您的操作行为
                    </>
                  ),
                })}
              </span>
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-ink-500 font-semibold inline-flex items-center gap-1 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-[#146EBE]" />{' '}
              {tx({ vi: 'Mẫu nhanh:', en: 'Quick presets:', zh: '快捷场景：' })}
            </span>
            <button
              type="button"
              onClick={() => applyProfilePreset('offshore_trader')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-600/12 text-sky-800 dark:text-sky-300 border border-sky-600/25 hover:bg-sky-600/20"
            >
              {tx({
                vi: 'Trader Sàn quốc tế & P2P',
                en: 'Offshore & P2P Trader',
                zh: '境外交易所与P2P交易者',
              })}
            </button>
            <button
              type="button"
              onClick={() => applyProfilePreset('defi_hodler')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-violet-600/12 text-violet-800 dark:text-violet-300 border border-violet-600/25 hover:bg-violet-600/20"
            >
              {tx({
                vi: 'HODL Ví lạnh & DeFi',
                en: 'Cold Wallet HODL & DeFi',
                zh: '冷钱包长持与DeFi',
              })}
            </button>
            <button
              type="button"
              onClick={() => applyProfilePreset('kol_affiliate')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-600/12 text-amber-900 dark:text-amber-300 border border-amber-600/25 hover:bg-amber-600/20"
            >
              {tx({
                vi: 'KOL / Chia sẻ Link Ref',
                en: 'KOL / Referral Sharing',
                zh: 'KOL / 返佣链接推广',
              })}
            </button>
            {checkedIds.length > 0 && (
              <button
                type="button"
                onClick={() => applyProfilePreset('clear')}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300 hover:bg-paper-300"
              >
                {tx({
                  vi: `Bỏ chọn (${checkedIds.length})`,
                  en: `Clear (${checkedIds.length})`,
                  zh: `清空 (${checkedIds.length})`,
                })}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Cột chọn hành vi */}
          <div className="lg:col-span-6 space-y-2">
            <div className="text-xs font-bold text-ink-700 dark:text-paper-300 mb-1">
              {tx({
                vi: 'Tick vào những hoạt động bạn đang làm (hoặc từng làm trên sàn quốc tế):',
                en: 'Check the activities you currently do (or have done on offshore exchanges):',
                zh: '勾选您正在进行（或曾在境外交易所进行）的操作：',
              })}
            </div>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {activities.map((act) => {
                const isChecked = checkedIds.includes(act.id);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleCheck(act.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs flex items-start gap-2.5 transition-colors ${
                      isChecked
                        ? 'border-[#146EBE] bg-[#146EBE]/8 dark:bg-sky-500/12 text-ink-950 dark:text-paper-50 font-semibold'
                        : 'border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 text-ink-700 dark:text-paper-300 hover:border-ink-400'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#146EBE] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-ink-400 shrink-0 mt-0.5" />
                    )}
                    <span className="leading-snug">{act.selfCheckPrompt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cột kết quả rà soát & Khuyến nghị tham khảo */}
          <div className="lg:col-span-6 space-y-3.5">
            <div
              className={`rounded-xl border p-4 space-y-1.5 ${
                prohibitedCount > 0
                  ? 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/30'
                  : cautionCount > 0
                    ? 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
              }`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                {tx({
                  vi: 'Đánh giá Sơ bộ Danh mục Hành vi Sau Ngày 24/06/2027',
                  en: 'Preliminary Post-24/06/2027 Compliance Assessment',
                  zh: '2027年06月24日后合规风险初步评估',
                })}
              </div>
              <div className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50">
                {prohibitedCount > 0
                  ? tx({
                      vi: `Phát hiện ${prohibitedCount} hành vi KHÔNG ĐƯỢC PHÉP & ${cautionCount} vùng cần thận trọng`,
                      en: `Detected ${prohibitedCount} PROHIBITED activity(ies) & ${cautionCount} caution zone(s)`,
                      zh: `检测到 ${prohibitedCount} 项禁止行为及 ${cautionCount} 项需谨慎区域`,
                    })
                  : cautionCount > 0
                    ? tx({
                        vi: `Không có hành vi cấm trực tiếp, nhưng có ${cautionCount} vùng cần lưu ý chứng từ`,
                        en: `No directly prohibited activities, but ${cautionCount} area(s) require source documentation`,
                        zh: `无直接禁止行为，但有 ${cautionCount} 项需注意保存资金来源凭证`,
                      })
                    : tx({
                        vi: 'Các hành vi bạn chọn đều phù hợp khung tuân thủ sau 24/06/2027',
                        en: 'Your selected activities align with the post-24/06/2027 compliance framework',
                        zh: '您选择的操作均符合2027年06月24日后的合规框架',
                      })}
              </div>
            </div>

            {selectedActivities.length > 0 ? (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {selectedActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong className="text-ink-950 dark:text-paper-50">{act.title}</strong>
                      {statusBadge(act.statusAfter)}
                    </div>
                    <p className="text-red-700 dark:text-red-300 font-medium leading-snug">
                      <strong>
                        {tx({
                          vi: 'Rủi ro / Chế tài:',
                          en: 'Risk / Penalty:',
                          zh: '风险 / 处罚：',
                        })}
                      </strong>{' '}
                      {act.penaltyOrRisk}
                    </p>
                    <p className="text-ink-700 dark:text-ink-300 leading-relaxed bg-paper-100 dark:bg-ink-900 rounded-lg p-2.5">
                      {act.referenceNote}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {act.citations.map((c) => (
                        <CitationBadge key={c} text={c} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-6 text-center text-xs text-ink-500">
                {tx({
                  vi: 'Hãy tick chọn ít nhất 1 hành vi ở cột bên trái để xem phân tích rủi ro và khuyến nghị tham khảo.',
                  en: 'Check at least 1 activity on the left to view risk analysis and reference notes.',
                  zh: '请在左侧至少勾选1项行为，以查看风险分析与参考建议。',
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MA TRẬN SO SÁNH CHI TIẾT 12 HÀNH VI QUA 3 GIAI ĐOẠN THỜI GIAN */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#146EBE]" />
              <span>
                {tx({
                  vi: (
                    <>
                      Bảng Đối chiếu 12 Hoạt động Quen thuộc: Trước{' '}
                      <span className="font-mono">24/12/2026</span> → Chuyển tiếp → Sau{' '}
                      <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
                    </>
                  ),
                  en: (
                    <>
                      Comparison Matrix of 12 Common Activities: Before{' '}
                      <span className="font-mono">24/12/2026</span> → Transition → After{' '}
                      <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>
                    </>
                  ),
                  zh: (
                    <>
                      12项常见操作三阶段对比表：
                      <span className="font-mono">2026/12/24</span>前 → 过渡期 →{' '}
                      <span className="font-mono text-red-700 dark:text-red-400">2027/06/24</span>后
                    </>
                  ),
                })}
              </span>
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Lọc theo trạng thái pháp lý, nhóm nghiệp vụ hoặc tìm nhanh hoạt động bạn quan tâm.',
                en: 'Filter by legal status, activity category, or search for a specific activity.',
                zh: '按法律状态、业务类别筛选，或快速搜索您关注的操作。',
              })}
            </p>
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={activityQuery}
              onChange={(e) => setActivityQuery(e.target.value)}
              placeholder={tx({
                vi: 'Tìm nhanh (P2P, Futures, ví lạnh, KOL, VPN...)',
                en: 'Quick search (P2P, Futures, cold wallet, KOL, VPN...)',
                zh: '快速搜索（P2P、合约、冷钱包、KOL、VPN...）',
              })}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs text-ink-900 dark:text-paper-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <div className="flex flex-wrap gap-1.5">
            {[
              {
                id: 'all' as const,
                label: tx({
                  vi: `Tất cả (${activities.length})`,
                  en: `All (${activities.length})`,
                  zh: `全部（${activities.length}）`,
                }),
              },
              {
                id: 'allowed' as const,
                label: tx({ vi: 'Được phép (2)', en: 'Allowed (2)', zh: '允许（2）' }),
              },
              {
                id: 'caution_gap' as const,
                label: tx({ vi: 'Cần lưu ý (3)', en: 'Caution (3)', zh: '需注意（3）' }),
              },
              {
                id: 'prohibited' as const,
                label: tx({ vi: 'Không được phép (7)', en: 'Prohibited (7)', zh: '禁止（7）' }),
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  filterStatus === f.id
                    ? 'bg-[#146EBE] text-white'
                    : 'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300 hover:bg-paper-300/70'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all' as const, label: tx({ vi: 'Mọi nhóm', en: 'All groups', zh: '全部分类' }) },
              { id: 'exchange' as const, label: tx({ vi: 'Sàn & P2P', en: 'Exchange & P2P', zh: '交易所与P2P' }) },
              { id: 'wallet_defi' as const, label: tx({ vi: 'Ví lạnh & DeFi', en: 'Wallets & DeFi', zh: '冷钱包与DeFi' }) },
              { id: 'payment_promo' as const, label: tx({ vi: 'Thanh toán & KOL', en: 'Payments & KOL', zh: '支付与KOL' }) },
              { id: 'aml_tax' as const, label: tx({ vi: 'AML & Ngân hàng', en: 'AML & Banking', zh: '反洗钱与银行' }) },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  filterCategory === cat.id
                    ? 'bg-ink-900 text-white dark:bg-paper-100 dark:text-ink-950 border-transparent'
                    : 'bg-white dark:bg-ink-950 text-ink-600 dark:text-ink-300 border-paper-300 dark:border-ink-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3.5">
          {filteredActivities.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/70 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="font-serif font-bold text-sm sm:text-base text-ink-950 dark:text-paper-50">
                  {item.title}
                </h4>
                {statusBadge(item.statusAfter)}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg bg-paper-100/90 dark:bg-ink-900 p-3 space-y-1">
                  <div className="font-bold text-[10px] uppercase tracking-wider text-ink-500">
                    {tx({
                      vi: 'Trước 24/12/2026 (Vùng xám)',
                      en: 'Before 24/12/2026 (Grey Zone)',
                      zh: '2026/12/24前（灰色地带）',
                    })}
                  </div>
                  <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{item.beforeDec2026}</p>
                </div>
                <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 p-3 space-y-1">
                  <div className="font-bold text-[10px] uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    {tx({
                      vi: '24/12/2026 → 24/06/2027 (06 tháng chuyển tiếp)',
                      en: '24/12/2026 → 24/06/2027 (06-Month Transition)',
                      zh: '2026/12/24 → 2027/06/24（06个月过渡期）',
                    })}
                  </div>
                  <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{item.duringTransition}</p>
                </div>
                <div
                  className={`rounded-lg p-3 space-y-1 border ${
                    item.statusAfter === 'allowed'
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                      : item.statusAfter === 'caution_gap'
                        ? 'bg-amber-50/50 dark:bg-amber-950/15 border-amber-300/70 dark:border-amber-900/50'
                        : 'bg-red-50/70 dark:bg-red-950/25 border-red-200 dark:border-red-900/50'
                  }`}
                >
                  <div className="font-bold text-[10px] uppercase tracking-wider text-ink-800 dark:text-paper-200">
                    {tx({
                      vi: 'Từ sau ngày 24/06/2027',
                      en: 'After 24/06/2027',
                      zh: '2027年06月24日之后',
                    })}
                  </div>
                  <p className="text-ink-900 dark:text-paper-100 font-medium leading-relaxed">
                    {item.afterJun24_2027}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-paper-200 dark:border-ink-800 text-xs">
                <span className="text-ink-700 dark:text-ink-300">
                  <strong>
                    {tx({
                      vi: 'Khung chế tài / Hệ quả:',
                      en: 'Sanctions / Consequences:',
                      zh: '处罚幅度 / 后果：',
                    })}
                  </strong>{' '}
                  {item.penaltyOrRisk}
                </span>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  {item.citations.map((c) => (
                    <CitationBadge key={c} text={c} />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LỘ TRÌNH THAM KHẢO 4 BƯỚC TRONG 06 THÁNG CHUYỂN TIẾP (CHỈ MANG TÍNH CHẤT THAM KHẢO) */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              {tx({
                vi: 'Lộ trình Tham khảo 4 Bước cho Nhà đầu tư Cá nhân (Q1/2027 → 24/06/2027)',
                en: '4-Step Reference Roadmap for Individual Investors (Q1/2027 → 24/06/2027)',
                zh: '个人投资者四步合规过渡参考路线图（2027年Q1 → 2027/06/24）',
              })}
            </h3>
            <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Mang tính chất tham khảo về quản trị tuân thủ pháp lý cá nhân — không phải lời khuyên đầu tư.',
                en: 'For personal legal compliance reference only — not investment advice.',
                zh: '仅供个人合规管理参考，不构成投资建议。',
              })}
            </p>
          </div>
          <CitationDownloadList
            citations={tx({
              vi: ['Nghị quyết 05/2025/NQ-CP', 'Nghị định 284/2026/NĐ-CP', 'Thông tư 41/2026/TT-BTC'],
              en: ['Resolution 05/2025/NQ-CP', 'Decree 284/2026/NĐ-CP', 'Circular 41/2026/TT-BTC'],
              zh: ['第05/2025/NQ-CP号决议', '第284/2026/NĐ-CP号议定', '第41/2026/TT-BTC号通知'],
            })}
            label={tx({
              vi: 'Tải bộ 3 văn bản gốc:',
              en: 'Download 3 core official texts:',
              zh: '下载3份核心法规原文：',
            })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {[
            {
              step: tx({
                vi: 'Bước 1 • Tháng 01 – 02/2027',
                en: 'Step 1 • Jan – Feb 2027',
                zh: '第1步 • 2027年01–02月',
              }),
              title: tx({
                vi: 'Kiểm kê & Xuất Chứng từ Nguồn gốc',
                en: 'Audit Holdings & Export Source Records',
                zh: '盘点资产并导出资金来源凭证',
              }),
              body: tx({
                vi: 'Tổng hợp toàn bộ tài sản đang nằm trên sàn quốc tế/ví cá nhân; xuất file lịch sử giao dịch (CSV/PDF), TxHash và sao kê chuyển khoản ngân hàng để lưu trữ bằng chứng nguồn gốc hợp pháp.',
                en: 'Inventory all crypto assets held on offshore exchanges and self-custody wallets; export transaction histories (CSV/PDF), TxHashes, and bank transfer statements to preserve proof of lawful source of funds.',
                zh: '汇总境外交易所及个人钱包中的全部资产；导出交易历史（CSV/PDF）、链上哈希（TxHash）及银行转账流水，留存合法资金来源证明。',
              }),
            },
            {
              step: tx({
                vi: 'Bước 2 • Tháng 02 – 04/2027',
                en: 'Step 2 • Feb – Apr 2027',
                zh: '第2步 • 2027年02–04月',
              }),
              title: tx({
                vi: 'Chấm dứt Hành vi Cấm Ngay Lập Tức',
                en: 'Cease Immediately Prohibited Conduct',
                zh: '立即停止现行禁止行为',
              }),
              body: tx({
                vi: 'Dừng quảng cáo/chia sẻ link ref cho sàn chưa cấp phép (đã bị phạt 90–100tr từ 01/09/2026), dừng thanh toán hàng hóa bằng crypto, không dùng VPN/mixer, không đứng tên hộ tài khoản.',
                en: 'Stop promoting or sharing referral links for unlicensed exchanges (fined 90–100M VND since 01/09/2026), stop paying for goods with crypto, avoid VPN/mixers, and never share or lend accounts.',
                zh: '停止推广或分享无牌交易所返佣链接（自2026年09月01日起已处9,000万–1亿罚款），停止使用加密货币支付货款，禁用VPN/混币器，严禁代持账户。',
              }),
            },
            {
              step: tx({
                vi: 'Bước 3 • Tháng 04 – 05/2027',
                en: 'Step 3 • Apr – May 2027',
                zh: '第3步 • 2027年04–05月',
              }),
              title: tx({
                vi: 'Mở Tài khoản VASP Cấp phép & Chuyển dịch',
                en: 'Open Licensed VASP Account & Migrate',
                zh: '开立持牌VASP账户并分批迁移',
              }),
              body: tx({
                vi: 'Theo dõi danh sách VASP chính thức (SCEX và các sàn tiếp theo trong tối đa 05 sàn) trên website Bộ Tài chính/UBCKNN; hoàn tất eKYC chính chủ và chuyển dần tài sản cần giao dịch về lưu ký nội địa.',
                en: 'Monitor the official VASP list (SCEX and upcoming exchanges among the max 05 pilot licenses) on MOF/SSC portals; complete personal eKYC and gradually migrate active trading assets to domestic custody.',
                zh: '关注财政部/国家证监会官网公布的持牌VASP名单（SCEX及最多05家试点交易所）；完成本人实名eKYC并将拟交易资产逐步转回境内托管。',
              }),
            },
            {
              step: tx({
                vi: 'Bước 4 • Trước 24/06/2027',
                en: 'Step 4 • Before 24/06/2027',
                zh: '第4步 • 2027年06月24日前',
              }),
              title: tx({
                vi: 'Hoàn tất Đóng Vị thế Offshore & Lưu Chứng từ Thuế',
                en: 'Close Offshore Positions & Archive Tax Certificates',
                zh: '平仓境外头寸并留存完税凭证',
              }),
              body: tx({
                vi: 'Đóng các vị thế Spot/Futures trên sàn chưa được cấp phép trước hạn 24/06/2027; từ nay giao dịch bằng VNĐ qua VASP cấp phép và lưu Chứng từ khấu trừ thuế điện tử năm Mẫu 01/CTKT-TSMH.',
                en: 'Close Spot/Futures positions on unlicensed exchanges before the 24/06/2027 deadline; trade in VND via licensed VASPs going forward and retain annual electronic tax withholding certificates (Form 01/CTKT-TSMH).',
                zh: '在2027年06月24日截止前平仓无牌交易所的现货/合约头寸；此后通过持牌VASP以越南盾交易，并妥善保存年度电子扣税凭证（01/CTKT-TSMH表）。',
              }),
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-2"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
                {item.step}
              </div>
              <h4 className="font-serif font-bold text-sm text-ink-950 dark:text-paper-50 flex items-center gap-1">
                <span>{item.title}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-ink-400" />
              </h4>
              <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ghi chú nhấn mạnh về khoảng trống đang chờ hướng dẫn */}
      <section className="rounded-xl border border-amber-300/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/15 p-4 flex items-start gap-2.5 text-xs text-ink-800 dark:text-paper-200 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          {tx({
            vi: (
              <>
                <strong>Lưu ý về các điểm cần theo dõi văn bản hướng dẫn tiếp theo trong năm 2027:</strong>{' '}
                Một số nghiệp vụ đặc thù như quy trình kỹ thuật chuyển tài sản từ ví tự quản (self-custody) hoặc từ sàn quốc tế về lưu ký tại SCEX/VASP nội địa, danh mục cụ thể các mã tài sản mã hóa được phép niêm yết cho NĐT trong nước, và chính sách thuế đối với staking/airdrop sẽ tiếp tục được Bộ Tài chính, UBCKNN và các VASP công bố chi tiết trong quá trình vận hành thí điểm. Chuyên mục này sẽ cập nhật ngay khi có văn bản mới.
              </>
            ),
            en: (
              <>
                <strong>Regulatory Guidance Points to Watch in 2027:</strong>{' '}
                Certain technical details—such as the exact procedure for transferring assets from self-custody wallets or offshore exchanges into domestic SCEX/VASP custody, the specific whitelist of crypto-assets permitted for domestic retail investors, and tax treatment of staking/airdrops—will be further detailed by the Ministry of Finance, SSC, and licensed VASPs during the pilot rollout. This section will be updated as soon as new guidance is issued.
              </>
            ),
            zh: (
              <>
                <strong>2027年需持续关注的配套细则与政策空白：</strong>{' '}
                部分具体业务细则——例如从自托管钱包或境外交易所将资产转入境内SCEX/持牌VASP托管的技术流程、允许境内投资者交易的具体加密资产白名单，以及质押/空投收益的税收政策——将在试点运行过程中由财政部、国家证监会及持牌VASP陆续发布。本专题将在新规出台后第一时间更新。
              </>
            ),
          })}
        </div>
      </section>
    </div>
  );
};
