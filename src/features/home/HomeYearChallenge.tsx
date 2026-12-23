import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../core/i18n/index.ts';
import type { GoldHistory } from '../market/gold/goldModel.ts';
import { fetchGoldHistory } from '../market/gold/goldHistoryService.ts';
import { fetchCommodities } from '../market/macro/macroService.ts';
import type { CommoditiesData } from '../market/macro/macroModel.ts';
import { useFeed } from '../market/shared/useFeed.ts';
import { CHANNELS, START_MN, yearOutcomes, type ChannelKey } from './homeModel.ts';

const LOCALE = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' } as const;
const PANEL_FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

interface Quote { symbol: string; ch1y: number | null }
interface History { points: Array<{ t: number; c: number }> }

/** Câu đố mở trang: một năm trước có 100 triệu thì đặt vào đâu. Chỉ gọi số liệu khi người đọc chạm vào. */
export const HomeYearChallenge: React.FC<{ depositRate: number | null }> = ({ depositRate }) => {
  const { lang } = useTranslation();
  const t = (vi: string, en: string, zh: string) => (lang === 'zh' ? zh : lang === 'en' ? en : vi);
  const [wanted, setWanted] = useState(false);
  const [pick, setPick] = useState<ChannelKey | null>(null);
  const [gold, setGold] = useState<GoldHistory | null>(null);
  const [comm, setComm] = useState<CommoditiesData | null>(null);
  const [settled, setSettled] = useState(false);
  const world = useFeed<{ items: Quote[] }>(wanted ? 'feed=world_indices' : null);
  const btc = useFeed<History>(wanted ? 'feed=crypto_history&symbol=BTC&id=bitcoin&range=365d' : null, { ttlMs: 30 * 60_000 });
  const result = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!wanted) return;
    let on = true;
    void Promise.all([fetchGoldHistory(365), fetchCommodities()]).then(([g, c]) => {
      if (!on) return;
      setGold(g);
      setComm(c);
      setSettled(true);
    });
    return () => {
      on = false;
    };
  }, [wanted]);

  const loading = !settled || world.loading || btc.loading;
  const rows = useMemo(
    () =>
      yearOutcomes({
        nowSec: Math.floor(Date.now() / 1000),
        stockCh1y: world.data?.items.find((i) => i.symbol === 'VNINDEX')?.ch1y,
        gold: gold?.sjcBar,
        usdCh1y: comm?.items.find((i) => i.symbol === 'USDVND=X')?.ch1y,
        btc: btc.data?.points,
        depositRate,
      }),
    [world.data, gold, comm, btc.data, depositRate],
  );
  const mine = rows.find((r) => r.key === pick);
  const best = rows[0];
  const show = pick !== null && !loading && rows.length >= 3;
  useEffect(() => {
    if (show) result.current?.focus({ preventScroll: true });
  }, [show]);

  const name = (k: ChannelKey) => CHANNELS.find((c) => c.key === k)!.name[lang];
  const money = (v: number) => {
    const n = v.toLocaleString(LOCALE[lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return t(`${n} triệu`, `${n}M`, `${Math.round(v * 100).toLocaleString('zh-CN')} 万`);
  };
  const max = Math.max(START_MN, ...rows.map((r) => r.value));
  const sentence = () => {
    if (!mine || !best) return t(`Chưa có đủ số liệu cho ${name(pick!)}. Các kênh còn lại:`, `Not enough data for ${name(pick!)} right now. The others:`, `${name(pick!)}暂无足够数据，其他渠道如下：`);
    if (mine.key === best.key) return t(`Bạn chọn đúng kênh dẫn đầu: ${money(START_MN)} thành ${money(mine.value)}.`, `You picked the winner: ${money(START_MN)} became ${money(mine.value)}.`, `您选中了第一名：${money(START_MN)}变成${money(mine.value)}。`);
    return t(`${name(mine.key)}: ${money(START_MN)} nay là ${money(mine.value)}. Dẫn đầu là ${name(best.key)}.`, `${name(mine.key)}: ${money(START_MN)} is now ${money(mine.value)}. ${name(best.key)} came first.`, `${name(mine.key)}：${money(START_MN)}现为${money(mine.value)}。第一名是${name(best.key)}。`);
  };

  return (
    <section
      aria-labelledby="home-year"
      onPointerEnter={() => setWanted(true)}
      onFocus={() => setWanted(true)}
      className="rounded-3xl bg-[#0B5A54] text-white p-5 sm:p-7 flex flex-col gap-5 lg:min-h-[27rem]"
    >
      <h2 id="home-year" className="font-serif text-2xl sm:text-[2rem] font-bold leading-[1.18] [text-wrap:balance]">
        {t('Một năm trước có 100 triệu đồng, bạn đặt vào đâu?', 'A year ago you had 100 million dong. Where would you put it?', '一年前您有 1 亿越\u2060南\u2060盾，会放在哪里？')}
      </h2>

      {!show ? (
        <div className="flex-1 flex flex-col gap-2" aria-busy={pick !== null && loading}>
          {CHANNELS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => {
                setWanted(true);
                setPick(c.key);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-[15px] font-semibold transition-colors ${PANEL_FOCUS} ${pick === c.key ? 'bg-amber-300 text-ink-950' : 'bg-white/10 hover:bg-white/20'}`}
            >
              {c.name[lang]}
            </button>
          ))}
          <p className="pt-1 text-sm text-white/85" role="status">
            {pick === null
              ? t('Chọn một kênh để xem kết quả từ giá thật.', 'Pick one to see what really happened.', '选择一项，查看真实价格下的结果。')
              : loading
                ? t('Đang lấy giá một năm qua…', 'Fetching a year of prices…', '正在获取过去一年的价格…')
                : t('Chưa lấy được đủ giá. Bạn thử lại sau ít phút, hoặc mở trang Thị trường.', 'Prices are unavailable right now. Try again in a few minutes, or open the Markets page.', '暂时无法获取价格，请稍后再试，或打开市场页面。')}
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-4">
          <p ref={result} tabIndex={-1} className="text-[15px] sm:text-base leading-relaxed outline-none">{sentence()}</p>
          <ol className="space-y-2.5">
            {rows.map((r) => {
              const on = r.key === pick;
              return (
                <li key={r.key}>
                  <Link to={CHANNELS.find((c) => c.key === r.key)!.path} className={`block rounded-md group ${PANEL_FOCUS}`}>
                    <span className="flex items-baseline justify-between gap-3 text-sm">
                      <span className={`group-hover:underline ${on ? 'font-bold' : ''}`}>{name(r.key)}</span>
                      <span className="font-semibold tabular-nums whitespace-nowrap">{money(r.value)}</span>
                    </span>
                    <span className="relative block mt-1 h-2.5 rounded-sm bg-white/10" aria-hidden="true">
                      <span className={`absolute inset-y-0 left-0 rounded-sm ${on ? 'bg-amber-300' : 'bg-white/60'}`} style={{ width: `${(r.value / max) * 100}%` }} />
                      <span className="absolute -inset-y-0.5 w-0.5 bg-ink-950" style={{ left: `calc(${(START_MN / max) * 100}% - 1px)` }} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <Link to="/mo-phong/san-vi-mo/" className={`rounded-xl bg-white text-[#0B5A54] px-4 py-2.5 hover:bg-paper-200 ${PANEL_FOCUS}`}>
              {t('Tự chia vốn trong phòng mô phỏng', 'Split it yourself in the simulator', '在模拟实验室中自行配置')}
            </Link>
            <button type="button" onClick={() => setPick(null)} className={`underline underline-offset-4 hover:no-underline rounded ${PANEL_FOCUS}`}>
              {t('Chọn lại', 'Pick again', '重新选择')}
            </button>
          </div>
          <p className="text-xs leading-relaxed text-white/80">
            {t(
              'Vạch đen là 100 triệu ban đầu. Vàng: mua theo giá bán ra, bán theo giá mua vào. Tiết kiệm: tính theo lãi 12 tháng cao nhất hiện nay. Chưa trừ phí, thuế, cổ tức. Giá quá khứ không báo trước tương lai.',
              'The black mark is the original 100 million. Gold: bought at the shop’s selling price, sold at its buying price. Deposit: today’s best 12-month rate. Fees, taxes and dividends excluded. Past prices do not predict the future.',
              '黑线为最初的 1 亿（10,000 万）。黄金按店家卖出价买入、按买入价卖出；定存按当前最高 12 个月利率计算。未计费用、税费与股息。历史价格不代表未来。',
            )}
          </p>
        </div>
      )}
    </section>
  );
};
