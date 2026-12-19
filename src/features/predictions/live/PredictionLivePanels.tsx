import React, { useMemo, useState } from 'react';
import { Activity, ExternalLink, Globe2, Landmark, LineChart, Scale, Target, TrendingDown, TrendingUp } from 'lucide-react';
import type { PredictionMarket } from '../predictionMarketService.ts';
import { outcomeText } from '../predictionMarketService.ts';
import {
  type AnchorKey,
  type PredLang,
  type PredictionsLive,
  type WorldGroup,
  ANCHOR_META,
  WORLD_GROUPS,
  biggestMovers,
  brierScore,
  daysUntil,
  fedMoveOdds,
  filterWorld,
  formatAnchor,
  formatDate,
  formatNum,
  formatProb,
  formatProbChange,
  formatUsdCompact,
  pick,
  realityReading,
  translateOutcome,
  translateWorldTitle,
} from './predictionLiveModel.ts';
import { DISCLAIMER, HOW_IT_WORKS, forecastsWithLiveImf } from './predictionContent.ts';

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const T = (lang: PredLang, vi: string, en: string, zh: string) => (lang === 'zh' ? zh : lang === 'en' ? en : vi);

function timeAgo(iso: string | undefined, lang: PredLang): string {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return '';
  const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (mins < 1) return T(lang, 'vừa xong', 'just now', '刚刚');
  if (mins < 60) return T(lang, `${mins} phút trước`, `${mins} min ago`, `${mins} 分钟前`);
  const h = Math.round(mins / 60);
  return T(lang, `${h} giờ trước`, `${h} h ago`, `${h} 小时前`);
}

/* ───────────────────────────── Hero ticker ───────────────────────────── */

const TICKER: AnchorKey[] = ['btc', 'vnindex', 'sjcSell', 'usdVcbSell', 'eua', 'sbvRefinancing'];

export const LiveTicker: React.FC<{ live: PredictionsLive | null; lang: PredLang; currentFedUpper: number | null }> = ({ live, lang, currentFedUpper }) => {
  const fed = live?.fedPath?.[0];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-7 gap-2">
      {TICKER.map((k) => {
        const a = live?.anchors?.[k] ?? null;
        const ch = a?.ch24h;
        return (
          <div key={k} className="rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950/40 px-3 py-2 min-w-0">
            <div className="text-[10px] font-semibold text-ink-500 truncate">{pick(ANCHOR_META[k].label, lang)}</div>
            <div className="text-sm font-extrabold tabular-nums text-ink-950 dark:text-paper-50 truncate">{a ? formatAnchor(k, a.value, lang) : '—'}</div>
            {typeof ch === 'number' && ch !== 0 && (
              <div className={`text-[10px] font-bold tabular-nums ${ch > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {ch > 0 ? '+' : '−'}
                {formatNum(Math.abs(ch), lang, 2)}%
              </div>
            )}
          </div>
        );
      })}
      <div className="rounded-xl border border-[#146EBE]/30 bg-[#146EBE]/5 px-3 py-2 min-w-0 col-span-2 sm:col-span-1">
        <div className="text-[10px] font-semibold text-ink-500 truncate">{T(lang, 'Trần lãi suất Fed kỳ vọng', 'Expected Fed upper bound', '美联储利率上限预期')}</div>
        <div className="text-sm font-extrabold tabular-nums text-[#146EBE] truncate">
          {fed ? `${formatNum(fed.expectedUpper, lang, 2)}%` : '—'}
        </div>
        {fed && (
          <div className="text-[10px] text-ink-500 truncate">
            {formatDate(fed.date, lang)}
            {currentFedUpper !== null ? ` · ${T(lang, 'hiện', 'now', '当前')} ${formatNum(currentFedUpper, lang, 2)}%` : ''}
          </div>
        )}
      </div>
    </div>
  );
};

/* ───────────────────────────── House market vs reality ───────────────────────────── */

export const RealityStrip: React.FC<{ market: PredictionMarket; live: PredictionsLive | null; lang: PredLang; compact?: boolean }> = ({ market, live, lang, compact }) => {
  const r = useMemo(
    () =>
      realityReading(market.reference, live, lang, (id) => {
        const o = market.outcomes.find((x) => x.id === id);
        return o ? outcomeText(o, lang) : id;
      }),
    [market, live, lang],
  );
  if (!market.reference) return null;
  const houseYes = market.outcomes[0]?.yesPct ?? null;
  const diff = r.worldProb !== null && houseYes !== null ? houseYes - Math.round(r.worldProb * 100) : null;

  if (compact) {
    const line = r.worldProb !== null
      ? `${T(lang, 'Thế giới', 'World', '全球')}: Polymarket ${formatProb(r.worldProb)}`
      : r.current
        ? `${r.current}${r.gap ? ` · ${r.gap}` : ''}`
        : r.note;
    if (!line) return null;
    return (
      <div className="flex items-start gap-1.5 rounded-lg bg-[#146EBE]/5 dark:bg-sky-500/10 px-2.5 py-1.5 text-[11px] text-ink-700 dark:text-paper-200">
        <Target className="w-3 h-3 mt-0.5 shrink-0 text-[#146EBE]" />
        <span className="line-clamp-2">{line}</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#146EBE]/25 bg-[#146EBE]/5 dark:bg-sky-500/10 p-3 space-y-1.5 text-xs">
      <div className="flex items-center gap-1.5 font-bold text-[#146EBE] text-[11px] uppercase tracking-wider">
        <Target className="w-3.5 h-3.5" />
        <span>{T(lang, 'Đối chiếu với thực tế', 'Reality check', '与现实对照')}</span>
      </div>
      {r.current && (
        <p className="text-ink-800 dark:text-paper-100">
          <span className="font-semibold">{r.current}</span>
          {r.gap ? <span className="text-ink-600 dark:text-ink-300"> · {r.gap}</span> : null}
        </p>
      )}
      {r.worldProb !== null && (
        <p className="text-ink-800 dark:text-paper-100">
          {T(lang, 'Polymarket (tiền thật) định giá', 'Polymarket (real money) prices it at', 'Polymarket（真金白银）定价为')}{' '}
          <span className="font-extrabold">{formatProb(r.worldProb)}</span>
          {diff !== null && Math.abs(diff) >= 1 && (
            <span className="text-ink-600 dark:text-ink-300">
              {' · '}
              {T(
                lang,
                `kèo VNEconomics ${diff > 0 ? 'cao hơn' : 'thấp hơn'} ${Math.abs(diff)} điểm`,
                `VNEconomics is ${Math.abs(diff)} pts ${diff > 0 ? 'higher' : 'lower'}`,
                `VNEconomics ${diff > 0 ? '高' : '低'} ${Math.abs(diff)} 个百分点`,
              )}
            </span>
          )}
          {r.worldUrl && (
            <a href={r.worldUrl} target="_blank" rel="noopener noreferrer nofollow" className="ml-1.5 inline-flex items-center gap-0.5 text-[#146EBE] font-semibold hover:underline">
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </p>
      )}
      {r.note && (
        <p className="text-ink-700 dark:text-paper-200">
          {r.note}
          {market.reference.noteUrl && (
            <a href={market.reference.noteUrl} target="_blank" rel="noopener noreferrer" className="ml-1.5 inline-flex items-center gap-0.5 text-[#146EBE] font-semibold hover:underline">
              {T(lang, 'Nguồn', 'Source', '来源')}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </p>
      )}
    </div>
  );
};

/* ───────────────────────────── World markets ───────────────────────────── */

function ProbBar({ prob, color = '#146EBE' }: { prob: number; color?: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${Math.max(1, Math.min(100, prob * 100))}%`, backgroundColor: color }} />
    </div>
  );
}

const OUTCOME_COLORS = ['#146EBE', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

export const WorldOddsSection: React.FC<{ live: PredictionsLive | null; loading: boolean; lang: PredLang }> = ({ live, loading, lang }) => {
  const [group, setGroup] = useState<WorldGroup | 'all'>('all');
  const [sort, setSort] = useState<'volume' | 'active' | 'ending'>('volume');
  const [showAll, setShowAll] = useState(false);
  const events = useMemo(() => filterWorld(live?.world ?? [], group, sort), [live, group, sort]);
  const movers = useMemo(() => biggestMovers(live?.world ?? [], 4), [live]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: live?.world.length ?? 0 };
    for (const e of live?.world ?? []) c[e.group] = (c[e.group] ?? 0) + 1;
    return c;
  }, [live]);
  const shown = showAll ? events : events.slice(0, 9);

  return (
    <section id="du-bao-the-gioi" className={`${card} p-4 sm:p-5 space-y-4`}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#146EBE]">
            <Globe2 className="w-3.5 h-3.5" />
            <span>{T(lang, 'Thị trường dự báo thế giới · tiền thật', 'World prediction markets · real money', '全球预测市场 · 真金白银')}</span>
          </div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50">
            {T(lang, 'Đám đông toàn cầu đang đặt cược điều gì?', 'What is the global crowd betting on?', '全球群体正在押注什么？')}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400 max-w-2xl">
            {T(
              lang,
              'Xác suất lấy trực tiếp từ Polymarket cho các sự kiện kinh tế, crypto, hàng hóa và công nghệ (đã lọc bỏ thể thao, chính trị, chiến sự). Tiêu đề được dịch tự động theo mẫu; số liệu giữ nguyên.',
              'Odds pulled live from Polymarket for economy, crypto, commodity and tech events (sports, politics and conflicts filtered out).',
              '概率实时取自 Polymarket 的经济、加密、商品与科技事件（已过滤体育、政治与冲突类）。标题按模板自动翻译，数据保持原样。',
            )}
          </p>
        </div>
        <div className="text-[11px] text-ink-500 shrink-0">
          {live?.worldUpdatedAt ? `${T(lang, 'Cập nhật', 'Updated', '更新于')} ${timeAgo(live.worldUpdatedAt, lang)}` : loading ? T(lang, 'Đang tải…', 'Loading…', '加载中…') : ''}
          {live && !live.worldLive && live.world.length > 0 ? ` · ${T(lang, 'bản lưu gần nhất', 'last saved copy', '最近保存的数据')}` : ''}
        </div>
      </div>

      {movers.length > 0 && (
        <div className="rounded-xl bg-paper-100 dark:bg-ink-950/50 border border-paper-200 dark:border-ink-800 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-2">
            <Activity className="w-3.5 h-3.5 text-amber-500" />
            <span>{T(lang, 'Dịch chuyển mạnh nhất 24 giờ', 'Biggest 24-hour moves', '24 小时变动最大')}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {movers.map(({ event, outcome }) => {
              const up = (outcome.ch1d ?? 0) > 0;
              return (
                <a key={event.id + outcome.label} href={event.url} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center gap-2 text-xs min-w-0 hover:text-[#146EBE]">
                  {up ? <TrendingUp className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> : <TrendingDown className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                  <span className="truncate flex-1">
                    {translateWorldTitle(event.title, lang).text}
                    {event.kind === 'multi' ? ` — ${translateOutcome(outcome.label, lang)}` : ''}
                  </span>
                  <span className="font-extrabold tabular-nums">{formatProb(outcome.prob)}</span>
                  <span className={`font-bold tabular-nums ${up ? 'text-emerald-600' : 'text-rose-600'}`}>{formatProbChange(outcome.ch1d, lang)}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {WORLD_GROUPS.map((g) => {
            const n = counts[g.id] ?? 0;
            if (g.id !== 'all' && n === 0) return null;
            const active = group === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setGroup(g.id);
                  setShowAll(false);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  active ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#146EBE]'
                }`}
              >
                {pick(g.label, lang)} <span className="opacity-70">({n})</span>
              </button>
            );
          })}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as 'volume' | 'active' | 'ending')}
          aria-label={T(lang, 'Sắp xếp kèo thế giới', 'Sort world markets', '全球市场排序')}
          className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-xs font-bold"
        >
          <option value="volume">{T(lang, 'Tổng khối lượng', 'Total volume', '总交易量')}</option>
          <option value="active">{T(lang, 'Sôi động 24 giờ', 'Most active 24h', '24 小时最活跃')}</option>
          <option value="ending">{T(lang, 'Sắp chốt', 'Ending soon', '即将截止')}</option>
        </select>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-8 text-center text-xs text-ink-500">
          {loading
            ? T(lang, 'Đang tải xác suất từ Polymarket…', 'Loading odds from Polymarket…', '正在从 Polymarket 加载概率…')
            : T(lang, 'Chưa lấy được dữ liệu thị trường thế giới. Vui lòng thử lại sau ít phút.', 'World market data is not available right now. Please try again in a few minutes.', '暂时无法获取全球市场数据，请稍后再试。')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {shown.map((e) => {
            const tr = translateWorldTitle(e.title, lang);
            const days = daysUntil(e.endDate);
            const outs = e.kind === 'binary' ? e.outcomes : e.outcomes.slice(0, 4);
            return (
              <article key={e.id} className="rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3.5 flex flex-col gap-3 hover:border-[#146EBE] transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-sm font-bold leading-snug text-ink-950 dark:text-paper-50 line-clamp-2">{tr.text}</h3>
                    {lang !== 'en' && tr.translated && <p className="text-[10px] text-ink-400 truncate" lang="en">{e.title}</p>}
                  </div>
                  {e.kind === 'binary' && (
                    <div className="text-right shrink-0">
                      <div className="text-xl font-extrabold tabular-nums text-[#146EBE]">{formatProb(e.outcomes[0].prob)}</div>
                      <div className={`text-[10px] font-bold tabular-nums ${(e.outcomes[0].ch1d ?? 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatProbChange(e.outcomes[0].ch1d, lang)}</div>
                    </div>
                  )}
                </div>
                {e.kind === 'binary' ? (
                  <ProbBar prob={e.outcomes[0].prob} />
                ) : (
                  <div className="space-y-2">
                    {outs.map((o, i) => (
                      <div key={o.label} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate text-ink-700 dark:text-paper-200">{translateOutcome(o.label, lang)}</span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            {formatProbChange(o.ch1d, lang) && (
                              <span className={`text-[10px] font-bold tabular-nums ${(o.ch1d ?? 0) > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatProbChange(o.ch1d, lang)}</span>
                            )}
                            <span className="font-extrabold tabular-nums text-ink-950 dark:text-paper-50">{formatProb(o.prob)}</span>
                          </span>
                        </div>
                        <ProbBar prob={o.prob} color={OUTCOME_COLORS[i % OUTCOME_COLORS.length]} />
                      </div>
                    ))}
                    {e.outcomeCount > outs.length && (
                      <div className="text-[10px] text-ink-400">
                        +{e.outcomeCount - outs.length} {T(lang, 'kịch bản khác', 'more outcomes', '个其他结果')}
                      </div>
                    )}
                  </div>
                )}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-paper-200 dark:border-ink-800 text-[10px] text-ink-500">
                  <span className="truncate">
                    {formatUsdCompact(e.volume, lang)} · {e.endDate ? formatDate(e.endDate, lang) : '—'}
                    {days !== null && days >= 0 && days <= 45 ? ` (${T(lang, `còn ${days} ngày`, `${days}d left`, `剩 ${days} 天`)})` : ''}
                  </span>
                  <a href={e.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-0.5 font-semibold text-[#146EBE] hover:underline shrink-0">
                    Polymarket
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {events.length > 9 && (
        <div className="text-center">
          <button type="button" onClick={() => setShowAll((v) => !v)} className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-bold hover:border-[#146EBE]">
            {showAll ? T(lang, 'Thu gọn', 'Show less', '收起') : T(lang, `Xem thêm ${events.length - 9} kèo`, `Show ${events.length - 9} more`, `再显示 ${events.length - 9} 个`)}
          </button>
        </div>
      )}
      <p className="text-[10px] text-ink-400">
        {T(lang, 'Nguồn: Polymarket (gamma-api.polymarket.com). Xác suất = giá giữa mua/bán khi chênh lệch ≤ 10 xu, nếu không là giá khớp gần nhất.', 'Source: Polymarket (gamma-api.polymarket.com). Probability = bid/ask midpoint when the spread is 10¢ or less, otherwise the last trade.', '来源：Polymarket (gamma-api.polymarket.com)。买卖价差 ≤ 10 美分时概率取中间价，否则取最近成交价。')}
      </p>
    </section>
  );
};

/* ───────────────────────────── Fed path (Kalshi) ───────────────────────────── */

export const FedPathCard: React.FC<{ live: PredictionsLive | null; lang: PredLang; currentFedUpper: number | null }> = ({ live, lang, currentFedUpper }) => {
  const path = live?.fedPath ?? [];
  return (
    <section className={`${card} p-4 sm:p-5 space-y-3`}>
      <div className="flex items-center gap-2">
        <Landmark className="w-4 h-4 text-[#146EBE]" />
        <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
          {T(lang, 'Đường lãi suất Fed thị trường kỳ vọng', 'The Fed path the market expects', '市场预期的美联储利率路径')}
        </h2>
      </div>
      <p className="text-xs text-ink-600 dark:text-ink-400">
        {T(
          lang,
          'Tính từ thang kèo "trần lãi suất quỹ liên bang trên k%" của Kalshi cho từng cuộc họp FOMC. Fed tăng lãi suất thường làm USD mạnh lên và gây sức ép lên tỷ giá USD/VND.',
          'Derived from Kalshi’s "fed funds upper bound above k%" ladder for each FOMC meeting. Fed hikes tend to lift the dollar and press on USD/VND.',
          '根据 Kalshi 每次 FOMC 会议“联邦基金利率上限高于 k%”的阶梯合约推算。美联储加息往往推高美元并给美元/越南盾汇率带来压力。',
        )}
      </p>
      {path.length === 0 || currentFedUpper === null ? (
        <div className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-6 text-center text-xs text-ink-500">
          {T(lang, 'Chưa có dữ liệu Kalshi.', 'Kalshi data is not available yet.', '暂无 Kalshi 数据。')}
        </div>
      ) : (
        <>
          <div className="text-xs text-ink-700 dark:text-paper-200">
            {T(lang, 'Biên độ hiện tại', 'Current range', '当前区间')}:{' '}
            <span className="font-extrabold">
              {formatNum(currentFedUpper - 0.25, lang, 2)}–{formatNum(currentFedUpper, lang, 2)}%
            </span>
          </div>
          <div className="space-y-3">
            {path.map((m) => {
              const odds = fedMoveOdds(m, currentFedUpper);
              const move = Math.round((m.expectedUpper - currentFedUpper) * 100);
              return (
                <div key={m.ticker} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ink-900 dark:text-paper-100">{formatDate(m.date, lang)}</span>
                    <span className="tabular-nums text-ink-600 dark:text-ink-300">
                      {T(lang, 'Kỳ vọng', 'Expected', '预期')} <span className="font-extrabold text-ink-950 dark:text-paper-50">{formatNum(m.expectedUpper, lang, 2)}%</span>
                      {move !== 0 ? ` (${move > 0 ? '+' : '−'}${Math.abs(move)} ${T(lang, 'điểm cơ bản', 'bps', '个基点')})` : ''}
                    </span>
                  </div>
                  <div className="flex h-5 w-full rounded-lg overflow-hidden text-[10px] font-bold text-white">
                    {odds.cut >= 0.005 && <div className="bg-sky-500 flex items-center justify-center" style={{ width: `${odds.cut * 100}%` }}>{odds.cut >= 0.08 ? formatProb(odds.cut) : ''}</div>}
                    {odds.hold >= 0.005 && <div className="bg-slate-400 dark:bg-slate-600 flex items-center justify-center" style={{ width: `${odds.hold * 100}%` }}>{odds.hold >= 0.08 ? formatProb(odds.hold) : ''}</div>}
                    {odds.hike >= 0.005 && <div className="bg-rose-500 flex items-center justify-center" style={{ width: `${odds.hike * 100}%` }}>{odds.hike >= 0.08 ? formatProb(odds.hike) : ''}</div>}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-ink-500">
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />{T(lang, 'Giảm', 'Cut', '降息')}</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-slate-400" />{T(lang, 'Giữ nguyên', 'Hold', '维持')}</span>
            <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />{T(lang, 'Tăng', 'Hike', '加息')}</span>
            <span className="ml-auto">
              {T(lang, 'So với biên độ hiện tại. Nguồn', 'Versus today’s range. Source', '相对当前区间。来源')}:{' '}
              <a href="https://kalshi.com/markets/kxfed" target="_blank" rel="noopener noreferrer nofollow" className="text-[#146EBE] font-semibold hover:underline">Kalshi</a>
            </span>
          </div>
        </>
      )}
    </section>
  );
};

/* ───────────────────────────── Vietnam forecasts ───────────────────────────── */

export const VnForecastCard: React.FC<{ live: PredictionsLive | null; lang: PredLang }> = ({ live, lang }) => {
  const rows = forecastsWithLiveImf(live?.anchors);
  const cell = (v: number | null | undefined) => (typeof v === 'number' ? `${formatNum(v, lang, v % 1 === 0 ? 1 : 2)}%` : '—');
  const max = 10;
  return (
    <section className={`${card} p-4 sm:p-5 space-y-3`}>
      <div className="flex items-center gap-2">
        <LineChart className="w-4 h-4 text-[#146EBE]" />
        <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
          {T(lang, 'Các tổ chức dự báo kinh tế Việt Nam', 'Institutional forecasts for Vietnam', '各机构对越南经济的预测')}
        </h2>
      </div>
      <p className="text-xs text-ink-600 dark:text-ink-400">
        {T(
          lang,
          'So sánh với kèo GDP và CPI của VNEconomics: đám đông có lạc quan hơn chuyên gia không?',
          'Compare with the VNEconomics GDP and CPI markets: is the crowd more optimistic than the experts?',
          '与 VNEconomics 的 GDP 和 CPI 市场对比：群体比专家更乐观吗？',
        )}
      </p>
      <div className="overflow-x-auto -mx-1">
        <table className="w-full text-xs min-w-[420px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-wider text-ink-500 border-b border-paper-200 dark:border-ink-800">
              <th className="text-left font-bold py-2 px-1">{T(lang, 'Tổ chức', 'Institution', '机构')}</th>
              <th className="text-right font-bold py-2 px-1">GDP 2026</th>
              <th className="text-right font-bold py-2 px-1">GDP 2027</th>
              <th className="text-right font-bold py-2 px-1">CPI 2026</th>
              <th className="text-right font-bold py-2 px-1">CPI 2027</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id} className="border-b border-paper-100 dark:border-ink-800/60 align-top">
                <td className="py-2 px-1">
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink-900 dark:text-paper-100 hover:text-[#146EBE]">{pick(f.name, lang)}</a>
                  <div className="text-[10px] text-ink-400">{pick(f.released, lang)}</div>
                  {typeof f.gdp['2026'] === 'number' && (
                    <div className="mt-1 h-1 w-full max-w-[140px] rounded-full bg-paper-200 dark:bg-ink-800">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, ((f.gdp['2026'] as number) / max) * 100)}%` }} />
                    </div>
                  )}
                </td>
                <td className="text-right py-2 px-1 font-extrabold tabular-nums">{cell(f.gdp['2026'])}</td>
                <td className="text-right py-2 px-1 tabular-nums">{cell(f.gdp['2027'])}</td>
                <td className="text-right py-2 px-1 tabular-nums">{cell(f.cpi['2026'])}</td>
                <td className="text-right py-2 px-1 tabular-nums">{cell(f.cpi['2027'])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-ink-400">
        {T(
          lang,
          'Dòng "Thực tế" là số đã công bố đến nay (GDP 9 tháng, CPI bình quân 11 tháng), chưa phải số cả năm.',
          'The "Actual" row shows figures published so far (GDP Jan–Sep, CPI Jan–Nov average), not full-year numbers.',
          '“实际”一行为截至目前已公布的数据（GDP 前 9 个月、CPI 前 11 个月平均），并非全年数据。',
        )}
      </p>
    </section>
  );
};

/* ───────────────────────────── Guide + Brier + FAQ ───────────────────────────── */

export const PredictionGuide: React.FC<{ lang: PredLang; faq: { q: string; a: string }[] }> = ({ lang, faq }) => {
  const [p, setP] = useState(70);
  const sYes = brierScore(p / 100, true);
  const sNo = brierScore(p / 100, false);
  return (
    <section className="space-y-4">
      <div className={`${card} p-4 sm:p-5 space-y-4`}>
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#146EBE]" />
          <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
            {T(lang, 'Thị trường dự báo hoạt động thế nào?', 'How do prediction markets work?', '预测市场如何运作？')}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {HOW_IT_WORKS.map((h, i) => (
            <div key={h.id} className="rounded-xl border border-paper-200 dark:border-ink-800 p-3 space-y-1.5">
              <div className="text-[10px] font-extrabold text-[#146EBE]">0{i + 1}</div>
              <h3 className="text-sm font-bold text-ink-950 dark:text-paper-50">{pick(h.title, lang)}</h3>
              <p className="text-xs leading-relaxed text-ink-600 dark:text-ink-300">{pick(h.body, lang)}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-paper-100 dark:bg-ink-950/50 border border-paper-200 dark:border-ink-800 p-3 sm:p-4 space-y-3">
          <div className="text-xs font-bold text-ink-900 dark:text-paper-100">
            {T(lang, 'Thử chấm điểm Brier cho dự báo của bạn', 'Try scoring your own forecast', '试着给自己的预测打布里尔分')}
          </div>
          <label className="flex items-center gap-3 text-xs">
            <span className="shrink-0 w-28 text-ink-600 dark:text-ink-300">{T(lang, 'Bạn dự báo', 'Your forecast', '你的预测')}</span>
            <input type="range" min={1} max={99} value={p} onChange={(e) => setP(Number(e.target.value))} className="flex-1 accent-[#146EBE]" aria-label={T(lang, 'Xác suất dự báo', 'Forecast probability', '预测概率')} />
            <span className="w-12 text-right font-extrabold tabular-nums">{p}%</span>
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5">
              <div className="text-ink-600 dark:text-ink-300">{T(lang, 'Nếu sự kiện xảy ra', 'If it happens', '若事件发生')}</div>
              <div className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">{formatNum(sYes, lang, 3)}</div>
            </div>
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-2.5">
              <div className="text-ink-600 dark:text-ink-300">{T(lang, 'Nếu không xảy ra', 'If it does not', '若事件未发生')}</div>
              <div className="text-lg font-extrabold tabular-nums text-rose-700 dark:text-rose-300">{formatNum(sNo, lang, 3)}</div>
            </div>
          </div>
          <p className="text-[11px] text-ink-500">
            {T(
              lang,
              'Càng gần 0 càng tốt. Đoán 50% luôn được 0,25; tự tin 99% mà sai bị phạt gần 1. Vì thế dự báo giỏi là dám nói 90% khi chắc chắn và chỉ khi chắc chắn.',
              'Closer to 0 is better. A 50% guess always scores 0.25; saying 99% and being wrong costs almost 1. Good forecasters say 90% when they are sure, and only then.',
              '越接近 0 越好。猜 50% 永远得 0.25；说 99% 却猜错会被罚近 1 分。所以好的预测者只在确有把握时才说 90%。',
            )}
          </p>
        </div>
      </div>

      <div className={`${card} p-4 sm:p-5 space-y-2`}>
        <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
          {T(lang, 'Câu hỏi thường gặp', 'Frequently asked questions', '常见问题')}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((f) => (
            <details key={f.q} className="group py-2.5">
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm font-semibold text-ink-900 dark:text-paper-100">
                <span>{f.q}</span>
                <span className="text-[#146EBE] group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-ink-500 px-1">{pick(DISCLAIMER, lang)}</p>
    </section>
  );
};
