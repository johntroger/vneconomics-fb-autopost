import React from 'react';
import { BookOpenCheck, Dumbbell, Flame, FlaskConical, PieChart, ScrollText } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { Tri } from '../hubContent.ts';
import { eventLabel, getHubBadges, getLedger, type HubBadge } from '../hubService.ts';
import { TIER_THRESHOLDS } from '../vneGameService.ts';
import { Bar, CARD, fmt, Heading, type SectionProps } from './hubUi.tsx';

const GROUPS: { id: HubBadge['group']; icon: React.FC<{ className?: string }>; name: Tri; tone: string }[] = [
  { id: 'learn', icon: FlaskConical, name: { vi: 'Học thực hành', en: 'Hands-on learning', zh: '动手学习' }, tone: '#146EBE' },
  { id: 'habit', icon: Flame, name: { vi: 'Thói quen', en: 'Habits', zh: '习惯' }, tone: '#C2410C' },
  { id: 'practice', icon: Dumbbell, name: { vi: 'Luyện tập', en: 'Practice', zh: '练习' }, tone: '#7C3AED' },
  { id: 'invest', icon: PieChart, name: { vi: 'Đầu tư và tích lũy', en: 'Investing and collecting', zh: '投资与积累' }, tone: '#047857' },
];

export const AchievementsSection: React.FC<SectionProps> = ({ hub }) => {
  const badges = getHubBadges(hub.labs, hub.sim, hub.streak);
  const got = badges.filter((b) => b.current >= b.target).length;
  const events = getLedger();
  const next = (TIER_THRESHOLDS as readonly number[])[hub.points.tierLevel];
  return (
    <div className="grid xl:grid-cols-[1fr_24rem] gap-4 items-start">
      <section aria-labelledby="b-list" className={`${CARD} space-y-6`}>
        <Heading id="b-list" icon={<BookOpenCheck className="w-5 h-5 text-[#146EBE]" />} right={<span className="text-sm font-bold tabular-nums">{got}/{badges.length}</span>}>
          {tx({ vi: 'Huy hiệu', en: 'Badges', zh: '徽章' })}
        </Heading>
        {GROUPS.map((g) => (
          <div key={g.id} className="space-y-2">
            <h3 className="text-sm font-bold text-ink-700 dark:text-ink-400">{tx(g.name)}</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {badges.filter((b) => b.group === g.id).map((b) => {
                const ok = b.current >= b.target;
                return (
                  <div key={b.id} className={`rounded-xl border p-3 space-y-2 ${ok ? 'border-transparent text-white' : 'border-paper-300 dark:border-ink-800'}`} style={ok ? { background: g.tone } : undefined}>
                    <g.icon className={`w-6 h-6 ${ok ? '' : 'text-ink-400'}`} />
                    <p className="text-sm font-bold leading-snug">{tx(b.name)}</p>
                    <p className={`text-xs ${ok ? 'text-white/90' : 'text-ink-600 dark:text-ink-400'}`}>{tx(b.how)}</p>
                    {!ok && b.target > 1 && (
                      <div className="flex items-center gap-2">
                        <Bar className="flex-1" value={b.current} max={b.target} color={g.tone} label={tx(b.name)} />
                        <span className="text-[11px] tabular-nums">{b.current}/{b.target}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="b-log" className={`${CARD} space-y-3`}>
        <Heading id="b-log" icon={<ScrollText className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Nhật ký điểm', en: 'Points ledger', zh: '积分账本' })}
        </Heading>
        <p className="text-sm text-ink-700 dark:text-ink-400">
          {tx({ vi: `Đã kiếm ${fmt(hub.points.lifetimeEarned)} VNE.`, en: `${fmt(hub.points.lifetimeEarned)} VNE earned so far.`, zh: `累计获得 ${fmt(hub.points.lifetimeEarned)} VNE。` })}{' '}
          {next
            ? tx({ vi: `Cấp tiếp theo ở mốc ${next}.`, en: `Next tier at ${next}.`, zh: `下一等级需 ${next}。` })
            : tx({ vi: 'Bạn đã ở cấp cao nhất.', en: 'You are at the top tier.', zh: '你已达到最高等级。' })}
        </p>
        {events.length === 0 ? (
          <p className="text-sm text-ink-700 dark:text-ink-400">{tx({ vi: 'Chưa có biến động nào.', en: 'Nothing here yet.', zh: '暂无记录。' })}</p>
        ) : (
          <ul className="divide-y divide-paper-200 dark:divide-ink-800 max-h-[36rem] overflow-y-auto pr-1">
            {events.map((e) => (
              <li key={e.id} className="py-2 flex items-start gap-3 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block">{eventLabel(e)}</span>
                  <span className="block text-xs text-ink-500">{new Date(e.createdAt).toLocaleString(tx({ vi: 'vi-VN', en: 'en-GB', zh: 'zh-CN' }), { dateStyle: 'short', timeStyle: 'short' })}</span>
                </span>
                <span className={`font-bold tabular-nums shrink-0 ${e.delta >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {e.delta >= 0 ? `+${e.delta}` : `−${Math.abs(e.delta)}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
