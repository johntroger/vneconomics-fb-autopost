import React, { useMemo, useState } from 'react';
import { Leaf, LineChart, Milestone } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { CarbonCbam } from '../../sim/carbon/CarbonCbam.tsx';
import { TIMELINE } from '../../sim/carbon/carbonSimContent.ts';
import { CARBON_INSTRUMENTS, GROUPS, allQuotes, feedById, formatDate, formatNative, formatVnd, fxVnd, instrumentOf } from '../../sim/carbon/carbonSimModel.ts';
import { useCarbonCandles, useCarbonFeed } from '../../sim/carbon/useCarbonFeed.ts';
import { vnTodayLabel } from '../gold/goldModel.ts';
import { HISTORY_RANGES, formatNum, vnDateTime } from '../macro/macroModel.ts';
import { marketPage } from '../marketPages.ts';
import { MarketPageFrame } from '../shared/MarketPageFrame.tsx';
import { Chips, HistoryBlock, Pct, Section, Stat, cardClass } from '../shared/marketUi.tsx';
import { pickTri } from '../shared/text.ts';
import { CARBON_SOURCES, carbonPageFaq, carbonSeoDesc } from './carbonPageContent.ts';

const ACCENT = marketPage('carbon').accentColor;
const EUA = instrumentOf('CO2:EUA')!;
const CCA = instrumentOf('CO2:CCA')!;
const VN25 = instrumentOf('CO2:VN25')!;
type ChartRange = '1mo' | '6mo' | '1y' | '5y';
type ChartId = 'EUA' | 'KCCA' | 'KRBN';

/** KCCA là quỹ ETF theo giá California: nhân hệ số neo để ra USD/tấn như bảng giá. */
const CHARTS: Array<{ id: ChartId; scale: number; color: string; unit: string }> = [
  { id: 'EUA', scale: 1, color: EUA.color, unit: 'EUR/t' },
  { id: 'KCCA', scale: CCA.refPrice / CCA.proxyAnchor!, color: CCA.color, unit: 'USD/t' },
  { id: 'KRBN', scale: 1, color: ACCENT, unit: 'USD' },
];

export const CarbonPage: React.FC = () => {
  const lang = getLanguage();
  const feed = useCarbonFeed();
  const byId = useMemo(() => feedById(feed.data), [feed.data]);
  const fx = useMemo(() => fxVnd(byId), [byId]);
  const quotes = useMemo(() => allQuotes(byId, fx), [byId, fx]);
  const eua = quotes[EUA.symbol];
  const vn25 = quotes[VN25.symbol];
  const [chartId, setChartId] = useState<ChartId>('EUA');
  const [range, setRange] = useState<ChartRange>('1y');
  const chart = CHARTS.find((c) => c.id === chartId)!;
  const { candles, loading } = useCarbonCandles(chartId, range);
  const points = useMemo(() => (candles?.bars ?? []).filter((b) => b[4] > 0).map((b) => ({ t: b[0], v: b[4] * chart.scale })), [candles, chart]);
  const faqKey = Math.round(eua.native * 10);
  // Giá nhúc nhích từng phút, hỏi đáp chỉ dựng lại khi đổi đáng kể
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const faq = useMemo(() => carbonPageFaq(eua, lang), [faqKey, lang]);
  const chartName: Record<ChartId, string> = {
    EUA: tx({ vi: 'Châu Âu', en: 'EU', zh: '欧盟' }),
    KCCA: 'California',
    KRBN: tx({ vi: 'Rổ toàn cầu', en: 'Global basket', zh: '全球组合' }),
  };

  return (
    <MarketPageFrame
      type="carbon"
      titleTail={tx({ vi: 'EU, Việt Nam, CBAM', en: 'EU, Vietnam, CBAM', zh: '欧盟、越南、CBAM' })}
      seoDesc={carbonSeoDesc(eua, vnTodayLabel(), lang)}
      faq={faq}
      sources={CARBON_SOURCES}
      note={tx({
        vi: 'Giá châu Âu theo quỹ SparkChange EUA ETC. Giá California là giá đấu giá gần nhất, điều chỉnh theo quỹ KCCA. Các giá còn lại là số đã công bố, có ghi ngày. Không phải lời khuyên đầu tư.',
        en: 'The EU price follows the SparkChange EUA ETC. The California price is the latest auction price adjusted by the KCCA fund. Other prices are published figures with their date. Not investment advice.',
        zh: '欧盟价格参照 SparkChange EUA ETC。加州价格为最近拍卖价并按 KCCA 基金调整。其余为已公布数据并注明日期。不构成投资建议。',
      })}
      related={[
        { to: '/mo-phong/san-tin-chi-carbon/', title: tx({ vi: 'Tập giao dịch carbon', en: 'Practise trading carbon', zh: '模拟碳交易' }), desc: tx({ vi: 'Mua hạn ngạch, khử tín chỉ, vai nhà máy tuân thủ', en: 'Buy allowances, retire credits, run a regulated plant', zh: '购买配额、注销信用、模拟控排企业' }) },
        { to: '/thi-truong/vi-mo-hang-hoa/', title: tx({ vi: 'Giá năng lượng và hàng hóa', en: 'Energy and commodities', zh: '能源与大宗商品' }), desc: tx({ vi: 'Dầu, khí, thép, nhôm', en: 'Oil, gas, steel, aluminium', zh: '石油、天然气、钢铁、铝' }) },
        { to: '/lich-kinh-te/', title: tx({ vi: 'Lịch kinh tế', en: 'Economic calendar', zh: '财经日历' }), desc: tx({ vi: 'Các mốc công bố số liệu năm 2027', en: '2027 data release dates', zh: '2027 年数据公布日期' }) },
      ]}
      aiContext={() => `EUA=${eua.native} EUR/t, CCA=${quotes[CCA.symbol].native} USD/t, VN2025=${vn25.vnd} VND/t, EUR/VND=${Math.round(fx.EUR)}`}
      sidebar={
        <div className={`${cardClass} p-5 space-y-4`}>
          <h2 className="font-serif text-lg font-bold flex items-center gap-2"><Milestone className="w-4 h-4" style={{ color: ACCENT }} />{tx({ vi: 'Lộ trình thị trường carbon Việt Nam', en: 'Vietnam’s carbon market roadmap', zh: '越南碳市场路线图' })}</h2>
          <ol className="border-l-2 border-paper-300 dark:border-ink-700 ml-1.5 space-y-4">
            {TIMELINE.map((x) => (
              <li key={x.title.en} className="relative pl-5">
                <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full border-2" style={{ borderColor: ACCENT, backgroundColor: x.done ? ACCENT : 'white' }} />
                <details>
                  <summary className="cursor-pointer list-none">
                    <span className="block text-xs text-ink-500 tabular-nums">{pickTri(x.date, lang)}{!x.done && ` · ${tx({ vi: 'sắp tới', en: 'upcoming', zh: '即将到来' })}`}</span>
                    <span className="text-sm font-semibold">{pickTri(x.title, lang)}</span>
                  </summary>
                  <p className="mt-1 text-xs text-ink-700 dark:text-paper-300 leading-relaxed">{pickTri(x.body, lang)}</p>
                </details>
              </li>
            ))}
          </ol>
        </div>
      }
    >
      <Section
        id="carbon-board"
        icon={Leaf}
        accent={ACCENT}
        title={tx({ vi: 'Giá một tấn CO2 ở từng thị trường', en: 'The price of one tonne of CO2, market by market', zh: '各市场每吨二氧化碳价格' })}
        sub={feed.data ? tx({ vi: `Cập nhật ${vnDateTime(feed.data.updatedAt)}, đổi ra đồng theo tỷ giá Yahoo.`, en: `Updated ${vnDateTime(feed.data.updatedAt)} Vietnam time, converted at Yahoo exchange rates.`, zh: `更新于 ${vnDateTime(feed.data.updatedAt)}（越南时间），按 Yahoo 汇率折算。` }) : undefined}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Stat big label={tx({ vi: 'Châu Âu (EU ETS)', en: 'European Union (EU ETS)', zh: '欧盟（EU ETS）' })} value={formatNative(eua.native, 'EUR', lang)} sub={<>{eua.fromFeed && <Pct v={eua.changePct} />} ≈ {formatVnd(eua.vnd, lang)}</>} />
          <Stat big label={tx({ vi: 'Việt Nam (HNX)', en: 'Vietnam (HNX)', zh: '越南（HNX）' })} value={formatVnd(vn25.vnd, lang)} sub={tx({ vi: `Phiên ${formatDate(VN25.refAsOf, 'vi')}`, en: `Session of ${formatDate(VN25.refAsOf, 'en')}`, zh: `${formatDate(VN25.refAsOf, 'zh')}场次` })} />
          <Stat big label={tx({ vi: 'EU đắt gấp', en: 'EU price versus Vietnam', zh: '欧盟为越南的' })} value={`${formatNum(eua.vnd / vn25.vnd, lang, 0)} ${tx({ vi: 'lần Việt Nam', en: 'times', zh: '倍' })}`} sub={tx({ vi: 'Đây là lý do CBAM nhắm vào hàng nhập khẩu', en: 'The gap CBAM is designed to close', zh: 'CBAM 正是针对这一差距' })} />
        </div>
        {GROUPS.filter((g) => g.id !== 'project').map((g) => (
          <div key={g.id}>
            <h3 className="text-sm font-bold">{pickTri(g.label, lang)}</h3>
            <p className="text-xs text-ink-500 dark:text-ink-400 mb-1">{pickTri(g.hint, lang)}</p>
            <table className="w-full text-sm tabular-nums">
              <thead className="sr-only"><tr><th>{tx({ vi: 'Thị trường', en: 'Market', zh: '市场' })}</th><th>{tx({ vi: 'Giá gốc', en: 'Price', zh: '原价' })}</th><th>{tx({ vi: 'Quy đổi', en: 'In VND', zh: '折合' })}</th></tr></thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800 border-t border-paper-200 dark:border-ink-800">
                {CARBON_INSTRUMENTS.filter((c) => c.group === g.id).map((c) => {
                  const q = quotes[c.symbol];
                  return (
                    <tr key={c.symbol}>
                      <td className="py-2.5 pr-2">
                        <span className="font-semibold">{pickTri(c.name, lang)}</span>
                        <span className="block text-xs text-ink-500 dark:text-ink-400">
                          {q.fromFeed ? (c.kind === 'live' ? tx({ vi: 'Giá trực tiếp', en: 'Live price', zh: '实时价格' }) : tx({ vi: 'Ước theo quỹ ETF', en: 'Estimated from an ETF', zh: '按 ETF 估算' })) : tx({ vi: `Giá ngày ${formatDate(c.refAsOf, 'vi')}`, en: `Price as of ${formatDate(c.refAsOf, 'en')}`, zh: `${formatDate(c.refAsOf, 'zh')}价格` })}
                          {' · '}<a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{tx({ vi: 'nguồn', en: 'source', zh: '来源' })}</a>
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap align-top">{c.currency !== 'VND' && formatNative(q.native, c.currency, lang)}{q.fromFeed && <span className="block text-xs"><Pct v={q.changePct} /></span>}</td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap font-bold align-top">{formatVnd(q.vnd, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
      </Section>

      <Section
        id="carbon-chart"
        icon={LineChart}
        accent={ACCENT}
        title={tx({ vi: `Diễn biến giá: ${chartName[chartId]}`, en: `Price history: ${chartName[chartId]}`, zh: `价格走势：${chartName[chartId]}` })}
        sub={chartId === 'KRBN' ? tx({ vi: 'Giá chứng chỉ quỹ KRBN, gồm hạn ngạch của EU, California, Đông Bắc Mỹ và Anh.', en: 'Share price of the KRBN fund, which holds EU, California, RGGI and UK allowances.', zh: 'KRBN 基金份额价格，持有欧盟、加州、美国东北部与英国配额。' }) : undefined}
        right={<Chips<ChartRange> accent={ACCENT} label={tx({ vi: 'Khoảng thời gian', en: 'Time range', zh: '时间范围' })} value={range} onChange={setRange} options={(['1mo', '6mo', '1y', '5y'] as const).map((id) => ({ id, label: pickTri(HISTORY_RANGES.find((r) => r.id === id)!.label, lang) }))} />}
      >
        <Chips<ChartId> accent={ACCENT} label={tx({ vi: 'Thị trường', en: 'Market', zh: '市场' })} value={chartId} onChange={setChartId} options={CHARTS.map((c) => ({ id: c.id, label: chartName[c.id] }))} />
        <HistoryBlock points={points} range={range} color={chart.color} decimals={2} unit={chart.unit} loading={loading} />
      </Section>

      <CarbonCbam lang={lang} euaEur={eua.native} eurVnd={fx.EUR} vn25Vnd={vn25.vnd} />
    </MarketPageFrame>
  );
};
