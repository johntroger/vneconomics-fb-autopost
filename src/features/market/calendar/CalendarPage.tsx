import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, ListFilter, Timer } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { marketPage } from '../marketPages.ts';
import { MarketPageFrame } from '../shared/MarketPageFrame.tsx';
import { Chips, FeedPlaceholder, Section, cardClass } from '../shared/marketUi.tsx';
import { pickTri } from '../shared/text.ts';
import { useFeed } from '../shared/useFeed.ts';
import { CALENDAR_SOURCES, calendarFaq, calendarSeoDesc } from './calendarContent.ts';
import { COUNTRIES, allEvents, countdown, formatDay, groupByMonth, nextMajor, toIcs, upcoming, vnDay, vnTime, weekday, type CalendarEvent, type Country, type WeekItem } from './calendarModel.ts';

const ACCENT = marketPage('calendar').accentColor;
const EVENTS = allEvents();

const Impact: React.FC<{ level: number }> = ({ level }) => {
  const label = level >= 3 ? tx({ vi: 'Quan trọng', en: 'High impact', zh: '重要' }) : level === 2 ? tx({ vi: 'Vừa', en: 'Medium', zh: '中等' }) : tx({ vi: 'Thấp', en: 'Low', zh: '较低' });
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-500 dark:text-ink-400 whitespace-nowrap">
      <span className="inline-flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((i) => <span key={i} className="w-1.5 h-3 rounded-sm" style={{ backgroundColor: i <= level ? ACCENT : 'rgba(148,163,184,.4)' }} />)}
      </span>
      {label}
    </span>
  );
};

function downloadIcs(events: CalendarEvent[]) {
  const url = URL.createObjectURL(new Blob([toIcs(events, getLanguage(), Date.now())], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'vneconomics-lich-kinh-te.ics';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const IcsButton: React.FC<{ events: CalendarEvent[]; children: React.ReactNode }> = ({ events, children }) => (
  <button type="button" onClick={() => downloadIcs(events)} disabled={!events.length} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-semibold text-ink-700 dark:text-paper-200 hover:border-ink-400">
    <Download className="w-3.5 h-3.5" />
    {children}
  </button>
);

const NextEvent: React.FC<{ event: CalendarEvent; now: number }> = ({ event, now }) => {
  const lang = getLanguage();
  const left = countdown(event, now);
  const units = left && [
    [left.days, tx({ vi: 'ngày', en: left.days === 1 ? 'day' : 'days', zh: '天' })],
    [left.hours, tx({ vi: 'giờ', en: left.hours === 1 ? 'hour' : 'hours', zh: '小时' })],
    [left.minutes, tx({ vi: 'phút', en: left.minutes === 1 ? 'minute' : 'minutes', zh: '分钟' })],
  ];
  return (
    <section aria-labelledby="cal-next" className="rounded-2xl p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5" style={{ backgroundColor: ACCENT }}>
      <div className="space-y-1 min-w-0">
        <p className="text-sm flex items-center gap-1.5"><Timer className="w-4 h-4" />{tx({ vi: 'Sự kiện lớn sắp tới', en: 'Next major event', zh: '下一项重要事件' })}</p>
        <h2 id="cal-next" className="font-serif text-xl sm:text-2xl font-bold">{pickTri(event.kind.name, lang)}{event.note && <span className="block text-base font-normal">{pickTri(event.note, lang)}</span>}</h2>
        <p className="text-sm tabular-nums">{weekday(event.day, lang)}{lang === 'zh' ? '，' : ', '}{formatDay(event.day, lang)}{event.at !== null && ` ${vnTime(event.at)}`} {tx({ vi: '(giờ Việt Nam)', en: '(Vietnam time)', zh: '（越南时间）' })}</p>
      </div>
      {units ? (
        <div className="flex gap-2 shrink-0" role="timer">
          {(event.at === null ? units.slice(0, 1) : units).map(([v, u]) => (
            <div key={u} className="min-w-[4.25rem] rounded-xl bg-black/20 px-3 py-2 text-center">
              <div className="text-2xl font-bold tabular-nums">{v}</div>
              <div className="text-xs">{u}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-lg font-bold">{tx({ vi: 'Công bố trong hôm nay', en: 'Due today', zh: '今日公布' })}</p>
      )}
    </section>
  );
};

export const CalendarPage: React.FC = () => {
  const lang = getLanguage();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const week = useFeed<{ items: WeekItem[]; live: boolean; updatedAt: string }>('feed=econ_calendar', { ttlMs: 30 * 60_000, pollMs: 30 * 60_000 });
  const [country, setCountry] = useState<Country | 'all'>('all');
  const [majorOnly, setMajorOnly] = useState(false);
  const [months, setMonths] = useState(3);

  const today = vnDay(now);
  const next = nextMajor(EVENTS, now);
  const filtered = useMemo(
    () => upcoming(EVENTS, now).filter((e) => (country === 'all' || e.kind.country === country) && (!majorOnly || e.kind.impact === 3)),
    [now, country, majorOnly],
  );
  const grouped = groupByMonth(filtered);
  // Bản lưu của tuần trước không được hiện như tuần này
  const weekDays = useMemo(() => {
    const items = (week.data?.items ?? []).filter((i) => vnDay(i.t * 1000) >= today);
    return [...new Set(items.map((i) => vnDay(i.t * 1000)))].map((day) => ({ day, items: items.filter((i) => vnDay(i.t * 1000) === day) }));
  }, [week.data, today]);
  const faq = useMemo(() => calendarFaq(Date.parse(`${today}T00:00:00+07:00`), lang), [today, lang]);
  const monthName = (m: string) => (lang === 'vi' ? `Tháng ${Number(m.slice(5))}/${m.slice(0, 4)}` : lang === 'zh' ? `${m.slice(0, 4)} 年 ${Number(m.slice(5))} 月` : new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }));

  return (
    <MarketPageFrame
      type="calendar"
      titleTail={tx({ vi: 'Fed, CPI Mỹ, GDP Việt Nam', en: 'Fed, US CPI, Vietnam GDP', zh: '美联储、美国 CPI、越南 GDP' })}
      seoDesc={calendarSeoDesc(next, lang)}
      faq={faq}
      sources={CALENDAR_SOURCES}
      note={tx({
        vi: 'Lịch có thể thay đổi. Sự kiện không ghi giờ là do nguồn không công bố giờ. Lịch nghỉ giao dịch chứng khoán Việt Nam 2027 theo thông báo chính thức của HOSE, HNX và VSDC. Lịch họp của Nhật và Anh lấy từ nguồn tổng hợp, chưa đối chiếu với trang của hai ngân hàng trung ương.',
        en: 'Dates can change. Events without a time are those whose source gives none. Vietnam’s 2027 market holidays follow the official HOSE, HNX and VSDC notice. The Japan and UK dates come from a compiled calendar and have not been checked against the central banks’ own pages.',
        zh: '日期可能调整。未标时间的事件是因为来源未注明时间。越南 2027 年股市休市日按 HOSE、HNX 与 VSDC 正式通知。日本与英国的会议日期来自汇总日历，尚未与两国央行网站核对。',
      })}
      related={[
        { to: '/chung-khoan-the-gioi/', title: tx({ vi: 'Chứng khoán thế giới', en: 'World stock markets', zh: '全球股市' }), desc: tx({ vi: 'Xem thị trường phản ứng sau mỗi lần công bố', en: 'See how markets react to each release', zh: '查看数据公布后的市场反应' }) },
        { to: '/ty-gia-ngoai-te/', title: tx({ vi: 'Tỷ giá ngoại tệ', en: 'Exchange rates', zh: '外汇汇率' }), desc: tx({ vi: 'USD, euro, yên tại bốn ngân hàng', en: 'USD, EUR and JPY at four banks', zh: '四家银行的美元、欧元、日元牌价' }) },
        { to: '/du-bao/', title: tx({ vi: 'Dự báo', en: 'Predictions', zh: '预测' }), desc: tx({ vi: 'Xác suất Fed đổi lãi suất, kèo GDP và CPI', en: 'Odds of a Fed move, GDP and CPI questions', zh: '美联储利率概率、GDP 与 CPI 竞猜' }) },
        { to: '/mo-phong/chinh-sach-tien-te/', title: tx({ vi: 'Thử làm Thống đốc', en: 'Play central banker', zh: '体验央行行长' }), desc: tx({ vi: 'Phòng Chính sách Tiền tệ', en: 'Monetary Policy Lab', zh: '货币政策实验室' }) },
      ]}
      aiContext={() => filtered.slice(0, 6).map((e) => `${e.day}: ${e.kind.name.en}`).join('; ')}
      sidebar={
        <div className={`${cardClass} p-5 space-y-3`}>
          <h2 className="font-serif text-lg font-bold flex items-center gap-2"><CalendarDays className="w-4 h-4" style={{ color: ACCENT }} />{tx({ vi: 'Thêm vào lịch của bạn', en: 'Add to your calendar', zh: '添加到您的日历' })}</h2>
          <p className="text-sm text-ink-700 dark:text-paper-300">{tx({ vi: 'Tệp này mở được bằng Google Calendar, Apple Calendar và Outlook. Sự kiện có giờ sẽ được nhắc trước 30 phút.', en: 'The file opens in Google Calendar, Apple Calendar and Outlook. Events with a time come with a 30-minute reminder.', zh: '该文件可用 Google 日历、Apple 日历和 Outlook 打开。有具体时间的事件会提前 30 分钟提醒。' })}</p>
          <div className="flex flex-wrap gap-2">
            <IcsButton events={upcoming(EVENTS, now).filter((e) => e.kind.impact === 3)}>{tx({ vi: 'Chỉ sự kiện quan trọng', en: 'Major events only', zh: '仅重要事件' })}</IcsButton>
            <IcsButton events={upcoming(EVENTS, now)}>{tx({ vi: 'Tất cả', en: 'All events', zh: '全部事件' })}</IcsButton>
          </div>
        </div>
      }
    >
      {next && <NextEvent event={next} now={now} />}

      <Section
        id="cal-week"
        icon={CalendarDays}
        accent={ACCENT}
        title={tx({ vi: 'Tuần này trên thế giới', en: 'This week around the world', zh: '本周全球数据' })}
        sub={tx({ vi: 'Số liệu có tác động vừa và cao, giờ Việt Nam. Tên sự kiện giữ nguyên tiếng Anh như nguồn.', en: 'Medium- and high-impact releases, Vietnam time.', zh: '中高影响数据，越南时间。事件名称保留来源英文。' })}
      >
        {weekDays.length ? (
          <div className="space-y-4">
            {weekDays.map(({ day, items }) => (
              <div key={day}>
                <h3 className="text-sm font-bold mb-1">{day === today ? tx({ vi: 'Hôm nay', en: 'Today', zh: '今天' }) : weekday(day, lang)} <span className="font-normal text-ink-500 tabular-nums">{formatDay(day, lang)}</span></h3>
                <table className="w-full text-xs tabular-nums">
                  <thead className="sr-only"><tr><th>{tx({ vi: 'Giờ', en: 'Time', zh: '时间' })}</th><th>{tx({ vi: 'Sự kiện', en: 'Event', zh: '事件' })}</th><th>{tx({ vi: 'Dự báo', en: 'Forecast', zh: '预测' })}</th><th>{tx({ vi: 'Kỳ trước', en: 'Previous', zh: '前值' })}</th></tr></thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 border-t border-paper-200 dark:border-ink-800">
                    {items.map((i) => (
                      <tr key={`${i.t}-${i.currency}-${i.title}`} className={i.t * 1000 < now ? 'opacity-60' : ''}>
                        <td className="py-2 pr-2 w-12 align-top font-semibold">{vnTime(i.t * 1000)}</td>
                        <td className="py-2 px-2"><span className="font-bold">{i.currency}</span> {i.title}<span className="block">{i.impact ? <Impact level={i.impact} /> : <span className="text-[11px] text-ink-500">{tx({ vi: 'Ngày nghỉ', en: 'Holiday', zh: '假日' })}</span>}</span></td>
                        <td className="py-2 px-2 text-right align-top whitespace-nowrap"><span className="block text-[10px] text-ink-500">{tx({ vi: 'Dự báo', en: 'Forecast', zh: '预测' })}</span>{i.forecast || '—'}</td>
                        <td className="py-2 pl-2 text-right align-top whitespace-nowrap"><span className="block text-[10px] text-ink-500">{tx({ vi: 'Kỳ trước', en: 'Previous', zh: '前值' })}</span>{i.previous || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        ) : week.loading || week.failed ? (
          <FeedPlaceholder loading={week.loading} onRetry={week.refresh} />
        ) : (
          <p className="text-sm text-ink-700 dark:text-paper-300">{tx({ vi: 'Tuần này không còn số liệu quan trọng nào.', en: 'No more major releases this week.', zh: '本周已无重要数据公布。' })}</p>
        )}
      </Section>

      <Section
        id="cal-list"
        icon={ListFilter}
        accent={ACCENT}
        title={tx({ vi: 'Lịch đến hết năm 2027', en: 'Calendar to the end of 2027', zh: '至 2027 年底的日程' })}
        sub={tx({ vi: `${filtered.length} sự kiện sắp tới. Bấm vào từng sự kiện để biết vì sao cần theo dõi.`, en: `${filtered.length} upcoming events. Open one to see why it matters.`, zh: `共 ${filtered.length} 项即将到来的事件，点开可查看其重要性。` })}
        right={
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={majorOnly} onChange={(e) => setMajorOnly(e.target.checked)} className="w-4 h-4" style={{ accentColor: ACCENT }} />
            {tx({ vi: 'Chỉ sự kiện quan trọng', en: 'Major events only', zh: '仅重要事件' })}
          </label>
        }
      >
        <Chips<Country | 'all'>
          accent={ACCENT}
          label={tx({ vi: 'Quốc gia', en: 'Country', zh: '国家' })}
          value={country}
          onChange={setCountry}
          options={[{ id: 'all', label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) }, ...COUNTRIES.map((c) => ({ id: c.id, label: pickTri(c.label, lang) }))]}
        />
        {grouped.length === 0 && <p className="text-sm text-ink-500">{tx({ vi: 'Không có sự kiện nào khớp bộ lọc.', en: 'No events match this filter.', zh: '没有符合筛选条件的事件。' })}</p>}
        {grouped.slice(0, months).map((g) => (
          <div key={g.month}>
            <h3 className="text-sm font-bold pb-1.5 border-b border-paper-300 dark:border-ink-700">{monthName(g.month)}</h3>
            <div className="divide-y divide-paper-200 dark:divide-ink-800">
              {g.events.map((e) => (
                <details key={e.id} className="group py-2.5">
                  <summary className="cursor-pointer list-none grid grid-cols-[5.5rem_1fr_auto] sm:grid-cols-[8.5rem_1fr_auto] gap-3 items-start text-sm">
                    <span className="tabular-nums">
                      <strong className="block">{formatDay(e.day, lang).replace(/^(\d\d\/\d\d)\/\d{4}$/, '$1').replace(/^\d{4}年/, '').replace(/^\d{4}-/, '')}{e.end !== e.day && ` – ${formatDay(e.end, lang).replace(/^(\d\d\/\d\d)\/\d{4}$/, '$1').replace(/^\d{4}年/, '').replace(/^\d{4}-/, '')}`}</strong>
                      <span className="text-xs text-ink-500">{e.end === e.day ? weekday(e.day, lang) : ''}{e.at !== null && ` ${vnTime(e.at)}`}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="font-semibold">{pickTri(e.kind.name, lang)}</span>
                      <span className="block text-xs text-ink-500 dark:text-ink-400">{pickTri(COUNTRIES.find((c) => c.id === e.kind.country)!.label, lang)}{e.note && ` · ${pickTri(e.note, lang)}`}</span>
                    </span>
                    <Impact level={e.kind.impact} />
                  </summary>
                  <p className="mt-2 text-sm text-ink-700 dark:text-paper-300 leading-relaxed">{pickTri(e.kind.why, lang)} <a href={e.kind.url} target="_blank" rel="noopener noreferrer" className="underline whitespace-nowrap">{tx({ vi: 'Xem nguồn', en: 'See source', zh: '查看来源' })}</a></p>
                </details>
              ))}
            </div>
          </div>
        ))}
        {grouped.length > months && (
          <button type="button" onClick={() => setMonths((m) => m + 3)} className="w-full py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 text-sm font-semibold hover:border-ink-400">
            {tx({ vi: 'Xem thêm 3 tháng', en: 'Show 3 more months', zh: '再显示 3 个月' })}
          </button>
        )}
      </Section>
    </MarketPageFrame>
  );
};
