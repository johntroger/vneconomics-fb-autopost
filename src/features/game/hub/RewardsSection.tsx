import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Bot, Gift, LineChart, Search, Unlock } from 'lucide-react';
import { tx, getLanguage } from '../../../core/i18n/i18nService.ts';
import { ensureChineseCatalogLoaded, ensureEnglishCatalogLoaded } from '../../../core/data/catalogLoader.ts';
import { getCourses } from '../../../core/data/courses.ts';
import { coverImageProps, handleCoverImageError, resolveMediaUrl } from '../../../core/data/media.ts';
import { getProducts } from '../../../core/data/products.ts';
import { resolveUnlockedResource } from '../../account/profileHelpers.ts';
import type { Tri } from '../hubContent.ts';
import { getResourcePointCost, getUnlockedItemKeys } from '../vneGameService.ts';
import { BTN_GHOST, CARD, Heading, type SectionProps } from './hubUi.tsx';

interface Item {
  key: string;
  kind: 'book' | 'course';
  title: string;
  sub: string;
  to: string;
  cover?: string;
  cost: number;
}

const PAGE = 12;
const fold = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

const MORE: { to: string; icon: React.FC<{ className?: string }>; title: Tri; body: Tri }[] = [
  { to: '/ai-skills/', icon: Bot, title: { vi: 'AI Skills', en: 'AI Skills', zh: 'AI Skills' }, body: { vi: 'Bộ kỹ năng cho trợ lý AI, từ 10 VNE mỗi bộ.', en: 'Skill packs for AI assistants, from 10 VNE each.', zh: 'AI 助手技能包，每个 10 VNE 起。' } },
  { to: '/web3-hub/', icon: Award, title: { vi: 'Hộ chiếu và chứng chỉ NFT', en: 'Passport and certificate NFTs', zh: '通行证与证书 NFT' }, body: { vi: 'Đúc thật trên mạng thử, miễn phí, ai cũng kiểm được.', en: 'Real mints on a testnet: free and checkable by anyone.', zh: '在测试网真实铸造，免费且人人可验证。' } },
  { to: '/du-bao/', icon: LineChart, title: { vi: 'Thị trường dự báo', en: 'Prediction market', zh: '预测市场' }, body: { vi: 'Đặt điểm vào xác suất của sự kiện kinh tế thật.', en: 'Stake points on the odds of real economic events.', zh: '用积分押注真实经济事件的概率。' } },
];

export const RewardsSection: React.FC<SectionProps> = ({ hub }) => {
  const lang = getLanguage();
  const [ready, setReady] = useState(lang === 'vi');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    if (lang === 'vi') return;
    let on = true;
    void (lang === 'zh' ? ensureChineseCatalogLoaded() : ensureEnglishCatalogLoaded()).finally(() => on && setReady(true));
    return () => {
      on = false;
    };
  }, [lang]);

  const unlocked = getUnlockedItemKeys();
  const items = useMemo<Item[]>(() => {
    if (!ready) return [];
    const courses = getCourses(lang).map((c): Item => ({ key: `course:${c.slug}`, kind: 'course', title: c.title, sub: tx({ vi: 'Khóa học', en: 'Course', zh: '课程' }), to: `/course/${c.slug}/`, cover: resolveMediaUrl(c.cover_image), cost: getResourcePointCost() }));
    const books = getProducts(lang).map((p): Item => ({ key: `product:${p.slug}`, kind: 'book', title: p.title, sub: p.category_name, to: `/product/${p.slug}/`, cover: resolveMediaUrl(p.cover_image), cost: getResourcePointCost(p.points_cost) }));
    return [...courses, ...books];
  }, [lang, ready]);
  const open = new Set(unlocked);
  const needle = fold(q.trim());
  const list = items.filter((i) => !open.has(i.key) && (!needle || fold(`${i.title} ${i.sub}`).includes(needle)));
  const affordable = Math.floor(hub.points.totalPoints / getResourcePointCost());

  return (
    <div className="space-y-6">
      <section aria-labelledby="r-list" className="space-y-4">
        <Heading id="r-list" icon={<Gift className="w-5 h-5 text-[#146EBE]" />}>
          {affordable > 0
            ? tx({ vi: `${hub.points.totalPoints} VNE đủ mở khoảng ${affordable} tài liệu`, en: `${hub.points.totalPoints} VNE unlocks about ${affordable} items`, zh: `${hub.points.totalPoints} VNE 约可解锁 ${affordable} 项资源` })
            : tx({ vi: 'Chưa đủ điểm mở tài liệu mới', en: 'Not enough points for a new item yet', zh: '积分暂不足以解锁新资源' })}
        </Heading>
        <label className="relative block max-w-xl">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <span className="sr-only">{tx({ vi: 'Tìm sách hoặc khóa học', en: 'Search books or courses', zh: '搜索图书或课程' })}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(PAGE);
            }}
            placeholder={tx({ vi: 'Tìm sách hoặc khóa học', en: 'Search books or courses', zh: '搜索图书或课程' })}
            className="w-full rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 pl-9 pr-3 py-2.5 text-sm"
          />
        </label>
        {ready && list.length === 0 && <p className="text-sm text-ink-700 dark:text-ink-400">{tx({ vi: 'Không tìm thấy tài liệu phù hợp.', en: 'Nothing matches your search.', zh: '没有找到匹配的资源。' })}</p>}
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {list.slice(0, limit).map((i) => (
            <Link key={i.key} to={i.to} className={`${CARD} !p-3 flex gap-3 hover:border-[#146EBE] transition-colors`}>
              <span className="w-14 h-20 shrink-0 rounded-lg overflow-hidden bg-paper-200 dark:bg-ink-800">
                {i.cover && <img {...coverImageProps(i.cover, '56px')} alt="" onError={handleCoverImageError} className="w-full h-full object-cover" />}
              </span>
              <span className="min-w-0 flex flex-col gap-1">
                <span className="text-sm font-bold line-clamp-2">{i.title}</span>
                <span className="text-xs text-ink-600 dark:text-ink-400 truncate">{i.sub}</span>
                <span className={`mt-auto text-xs font-bold ${hub.points.totalPoints >= i.cost ? 'text-emerald-700 dark:text-emerald-400' : 'text-ink-600 dark:text-ink-400'}`}>
                  {i.cost} VNE
                </span>
              </span>
            </Link>
          ))}
        </div>
        {list.length > limit && (
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className={BTN_GHOST}>
            {tx({ vi: `Xem thêm (${list.length - limit})`, en: `Show more (${list.length - limit})`, zh: `查看更多 (${list.length - limit})` })}
          </button>
        )}
      </section>

      <section aria-labelledby="r-more" className="space-y-3">
        <Heading id="r-more">{tx({ vi: 'Điểm còn dùng vào việc gì', en: 'Other uses for points', zh: '积分的其他用途' })}</Heading>
        <div className="grid sm:grid-cols-3 gap-3">
          {MORE.map((m) => (
            <Link key={m.to} to={m.to} className={`${CARD} space-y-1.5 hover:border-[#146EBE] transition-colors`}>
              <m.icon className="w-5 h-5 text-[#146EBE]" />
              <span className="block font-bold text-sm">{tx(m.title)}</span>
              <span className="block text-sm text-ink-700 dark:text-ink-400">{tx(m.body)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="r-own" className={`${CARD} space-y-3`}>
        <Heading id="r-own" icon={<Unlock className="w-5 h-5 text-emerald-700" />}>
          {tx({ vi: 'Đã mở khóa', en: 'Already unlocked', zh: '已解锁' })} ({unlocked.length})
        </Heading>
        {unlocked.length === 0 ? (
          <p className="text-sm text-ink-700 dark:text-ink-400">{tx({ vi: 'Tài liệu bạn mở khóa sẽ nằm ở đây và mở lại miễn phí.', en: 'Items you unlock appear here and stay free to reopen.', zh: '你解锁的资源会显示在这里，可免费再次打开。' })}</p>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-x-6">
            {ready &&
              [...unlocked].reverse().slice(0, 20).map((k) => {
                const r = resolveUnlockedResource(k, lang);
                return (
                  <li key={k}>
                    <Link to={r.href} className="flex items-center gap-2 py-2 text-sm hover:text-[#146EBE]">
                      <span className="truncate font-semibold">{r.title}</span>
                      <ArrowRight className="ml-auto w-4 h-4 shrink-0" />
                    </Link>
                  </li>
                );
              })}
          </ul>
        )}
      </section>
    </div>
  );
};
