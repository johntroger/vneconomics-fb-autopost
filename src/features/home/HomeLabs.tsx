import React from 'react';
import { Link } from 'react-router-dom';
import { tx } from '../../core/i18n/i18nService.ts';
import { getSimMenuGroups, type SimMenuEntry } from '../sim/simLabsService.ts';
import { shortLabTitle } from './homeModel.ts';
import { FOCUS, SectionHead, WRAP } from './HomeSection.tsx';

const title = (m: SimMenuEntry) => shortLabTitle(tx({ vi: m.titleVi, en: m.titleEn, zh: m.titleZh }));
const desc = (m: SimMenuEntry) => tx({ vi: m.descVi, en: m.descEn, zh: m.descZh });

/** Toàn bộ phòng mô phỏng, đọc từ danh sách của menu nên phòng mới tự có mặt ở đây. */
export const HomeLabs: React.FC = () => {
  const groups = getSimMenuGroups().filter((g) => g.id !== 'hub');
  const exchanges = groups.find((g) => g.id === 'exchanges')!;
  const labs = groups.filter((g) => g.id !== 'exchanges');
  const total = groups.reduce((s, g) => s + g.items.length, 0);
  const groupName = (g: (typeof groups)[number]) => tx({ vi: g.titleVi, en: g.titleEn, zh: g.titleZh });

  return (
    <section aria-labelledby="home-labs" className={`${WRAP} space-y-6 sm:space-y-9`}>
      <SectionHead
        id="home-labs"
        title={tx({ vi: `${total} phòng mô phỏng để học bằng cách làm`, en: `${total} simulators for learning by doing`, zh: `${total} 个模拟实验室，边做边学` })}
        sub={tx({
          vi: 'Đặt lệnh, làm Thống đốc, gọi vốn, dò lừa đảo. Giá thật ở nơi có giá thật, tiền luôn là tiền giả lập.',
          en: 'Place orders, run a central bank, raise capital, spot scams. Prices are real where real prices exist; the money never is.',
          zh: '下单、当央行行长、融资、识破骗局。有真实行情就用真实行情，资金始终是模拟的。',
        })}
        to="/learn-and-earn/"
        more={tx({ vi: 'Xem lộ trình học và điểm thưởng', en: 'See learning paths and rewards', zh: '查看学习路线与积分' })}
      />

      <div>
        <h3 className="text-base font-bold text-ink-950 dark:text-paper-50">{groupName(exchanges)}</h3>
        <ul className="mt-3 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
          {exchanges.items.map((m) => (
            <li key={m.slug}>
              <Link to={m.to} className={`h-full min-h-[4.5rem] flex items-center rounded-xl p-3.5 sm:p-4 bg-[#DCEBE8] dark:bg-[#0F3B38] text-[#0B3B37] dark:text-emerald-50 text-[15px] sm:text-base font-bold leading-snug hover:bg-[#0B5A54] hover:text-white dark:hover:bg-[#0B5A54] transition-colors ${FOCUS}`}>
                {title(m)}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-10 gap-y-8">
        {labs.map((g) => (
          <div key={g.id} className={g.id === 'economy' ? 'order-first md:col-span-2' : ''}>
            <h3 className="pb-2 border-b-2 border-editorial-teal text-base font-bold text-ink-950 dark:text-paper-50">{groupName(g)}</h3>
            <ul className={g.id === 'economy' ? 'md:grid md:grid-cols-2 md:gap-x-10' : ''}>
              {g.items.map((m) => (
                <li key={m.slug} className="border-b border-paper-300 dark:border-ink-800">
                  <Link to={m.to} className={`group block py-2.5 sm:py-3 rounded ${FOCUS}`}>
                    <span className="block text-[15px] font-semibold leading-snug text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal dark:group-hover:text-emerald-400">{title(m)}</span>
                    <span className="mt-0.5 hidden sm:line-clamp-2 text-[13px] leading-snug text-ink-700 dark:text-paper-300">{desc(m)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
