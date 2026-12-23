import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tx } from '../../core/i18n/i18nService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import type { MarketType } from '../../core/types/index.ts';
import type { MarketBundle } from '../market/marketFeedService.ts';
import { getMarketMenuGroups, marketText, MARKET_MENU_ITEMS } from '../market/marketPages.ts';
import type { AgriItem } from '../market/agri/agriModel.ts';
import type { CommoditiesData, FuelData } from '../market/macro/macroModel.ts';
import { fetchCommodities, fetchFuel } from '../market/macro/macroService.ts';
import type { SilverBoard } from '../market/silver/silverModel.ts';
import { getFeed } from '../market/shared/feedCache.ts';
import { useFeed } from '../market/shared/useFeed.ts';
import { nextEvent } from './homeModel.ts';
import { FOCUS, SectionHead, WRAP } from './HomeSection.tsx';
import { useSeen } from './useSeen.ts';

interface Row {
  /** con số thuộc về cái gì, vì tên trang không nói hết */
  what: string;
  value?: string;
  change?: number | null;
}
interface Quote { symbol: string; price: number; ch1d: number | null }
interface CarbonQuote { id: string; price: number; prevClose: number }
interface BondCurve { curve: Record<string, number> }
interface WeekEvent { title: string; t: number; impact: number }

const LOCALE = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' } as const;

export const HomeMarkets: React.FC<{ bundle: MarketBundle; bestRate: number | null }> = ({ bundle, bestRate }) => {
  const { lang } = useTranslation();
  const { ref, seen } = useSeen<HTMLElement>();
  const world = useFeed<{ items: Quote[] }>(seen ? 'feed=world_indices' : null).data;
  const silver = useFeed<SilverBoard>(seen ? 'feed=silver_vn' : null).data;
  const carbon = useFeed<{ items: CarbonQuote[] }>(seen ? 'feed=carbon_quotes' : null).data;
  const agri = useFeed<{ items: AgriItem[] }>(seen ? 'feed=agri_prices' : null).data;
  const week = useFeed<{ items: WeekEvent[] }>(seen ? 'feed=econ_calendar' : null).data;
  const [comm, setComm] = useState<CommoditiesData | null>(null);
  const [fuel, setFuel] = useState<FuelData | null>(null);
  const [bond, setBond] = useState<BondCurve | null>(null);
  useEffect(() => {
    if (!seen) return;
    let on = true;
    void fetchCommodities().then((d) => on && setComm(d));
    void fetchFuel().then((d) => on && setFuel(d));
    void getFeed<BondCurve>('feed=bond_curve', 'vne_home_bond_curve', 60 * 60_000, (d) => Number(d?.curve?.y10) > 0).then((d) => on && setBond(d));
    return () => {
      on = false;
    };
  }, [seen]);

  const n = (v: number | null | undefined, d = 0) => (v && Number.isFinite(v) ? v.toLocaleString(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d }) : undefined);
  const wrap = (v: string | undefined, before: string, after = '') => (v === undefined ? undefined : `${before}${v}${after}`);
  const vni = world?.items.find((i) => i.symbol === 'VNINDEX');
  const spx = world?.items.find((i) => i.symbol === '^GSPC');
  const brent = comm?.items.find((i) => i.symbol === 'BZ=F');
  const eua = carbon?.items.find((i) => i.id === 'EUA');
  const coffee = agri?.items.find((i) => i.id === 'cf-dak-lak');
  const btc = bundle.crypto.tickers.BTCUSDT;
  const event = nextEvent(week?.items, Date.now() / 1000);
  const eventAt = event ? new Date((event.t + 7 * 3600) * 1000).toISOString() : '';
  const mn = (v: number | null | undefined, d = 1) => {
    const s = n(v ? v / 1e6 : null, d);
    return s && tx({ vi: `${s} tr`, en: `${s}M`, zh: `${n((v as number) / 1e4)} 万` });
  };

  const rows: Partial<Record<MarketType, Row>> = {
    stock: { what: 'VN-Index', value: n(vni?.price, 2), change: vni?.ch1d },
    world_stock: { what: 'S&P 500', value: n(spx?.price, 2), change: spx?.ch1d },
    funds: { what: tx({ vi: 'Trái phiếu Chính phủ 10 năm', en: '10-year government bond', zh: '10 年期国债' }), value: wrap(n(bond?.curve.y10, 2), '', '%') },
    real_estate: { what: tx({ vi: 'Căn hộ Hà Nội, TP.HCM, Đà Nẵng theo quý', en: 'Apartments in Hanoi, HCMC and Da Nang by quarter', zh: '河内、胡志明市、岘港公寓季度价格' }) },
    gold: { what: tx({ vi: 'SJC bán ra, một lượng', en: 'SJC sell price, per tael', zh: 'SJC 卖出价，每两' }), value: bundle.gold.domesticLive ? mn(bundle.gold.sjcReferenceSellVnd) : undefined },
    silver: { what: tx({ vi: 'Phú Quý bán ra, một lượng', en: 'Phu Quy sell price, per tael', zh: 'Phu Quy 卖出价，每两' }), value: mn(silver?.items.find((i) => i.id === 'bar1')?.sell, 2), change: silver?.ch1d },
    forex: { what: tx({ vi: 'Đô la Mỹ, đồng', en: 'US dollar, in dong', zh: '美元兑越南盾' }), value: n(bundle.forex.usdVnd) },
    interest_rate: { what: tx({ vi: 'Tiết kiệm 12 tháng cao nhất', en: 'Best 12-month deposit', zh: '12 个月定存最高' }), value: wrap(n(bestRate, 2), '', '%') },
    crypto: { what: 'Bitcoin', value: wrap(n(btc?.price), '$'), change: btc?.changePercent24h },
    defi: { what: tx({ vi: 'Tổng tiền khóa trong DeFi', en: 'Total value locked', zh: '总锁仓量' }), value: wrap(n(bundle.defi.totalDefiTvlUsd / 1e9, 1), '$', tx({ vi: ' tỷ', en: 'B', zh: 'B' })) },
    carbon: { what: tx({ vi: 'Hạn ngạch châu Âu, một tấn', en: 'EU allowance, per tonne', zh: '欧盟配额，每吨' }), value: wrap(n(eua?.price, 2), '€'), change: eua && eua.prevClose > 0 ? (eua.price / eua.prevClose - 1) * 100 : null },
    fuel: { what: tx({ vi: 'Xăng E10 RON 95 mức 3, đồng/lít', en: 'E10 RON 95, dong per litre', zh: 'E10 RON 95 汽油，越南盾/升' }), value: n(fuel?.items.find((i) => i.id === 'ron95-iii')?.zone1) },
    agri: { what: tx({ vi: 'Cà phê Đắk Lắk, đồng/kg', en: 'Dak Lak coffee, dong per kg', zh: 'Dak Lak 咖啡，越南盾/公斤' }), value: n(coffee?.price), change: coffee?.change && coffee.price ? (coffee.change / (coffee.price - coffee.change)) * 100 : null },
    macro: { what: tx({ vi: 'Dầu Brent, một thùng', en: 'Brent crude, per barrel', zh: '布伦特原油，每桶' }), value: wrap(n(brent?.price, 2), '$'), change: brent?.ch1d },
    calendar: event
      ? { what: event.title, value: `${eventAt.slice(11, 16)}, ${tx({ vi: `${eventAt.slice(8, 10)}/${eventAt.slice(5, 7)}`, en: `${eventAt.slice(5, 7)}/${eventAt.slice(8, 10)}`, zh: `${eventAt.slice(5, 7)}/${eventAt.slice(8, 10)}` })}` }
      : { what: tx({ vi: 'Fed, ECB, CPI, GDP theo giờ Việt Nam', en: 'Fed, ECB, CPI and GDP in Vietnam time', zh: '美联储、欧央行、CPI、GDP（越南时间）' }) },
  };

  const pct = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toLocaleString(LOCALE[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

  return (
    <section ref={ref} aria-labelledby="home-markets" className="bg-paper-50 dark:bg-ink-900 border-y border-paper-300 dark:border-ink-800 py-10 sm:py-16">
      <div className={`${WRAP} space-y-6 sm:space-y-9`}>
        <SectionHead
          id="home-markets"
          title={tx({ vi: 'Giá hôm nay', en: 'Today’s prices', zh: '今日价格' })}
          sub={tx({
            vi: `${MARKET_MENU_ITEMS.length - 1} bảng giá từ nguồn gốc, mỗi bảng có biểu đồ nhiều năm và máy tính riêng.`,
            en: `${MARKET_MENU_ITEMS.length - 1} price boards from primary sources, each with long-run charts and its own calculator.`,
            zh: `${MARKET_MENU_ITEMS.length - 1} 个行情面板，数据来自原始来源，均附多年走势图与计算器。`,
          })}
          to="/thi-truong/"
          more={tx({ vi: 'So sánh các thị trường', en: 'Compare all markets', zh: '比较各市场' })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-10 gap-y-8">
          {getMarketMenuGroups().map((g) => (
            <div key={g.id}>
              <h3 className="pb-2 border-b-2 border-ink-950 dark:border-paper-300 text-base font-bold text-ink-950 dark:text-paper-50">{tx({ vi: g.titleVi, en: g.titleEn, zh: g.titleZh })}</h3>
              <ul className="divide-y divide-paper-300 dark:divide-ink-800">
                {g.items.map((m) => {
                  const r = rows[m.type];
                  const up = (r?.change ?? 0) >= 0;
                  return (
                    <li key={m.type}>
                      <Link to={m.path} className={`group flex items-start justify-between gap-3 py-3 rounded ${FOCUS}`}>
                        <span className="min-w-0">
                          <span className="block text-[15px] font-semibold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal dark:group-hover:text-emerald-400">{marketText(m, 'short', lang)}</span>
                          <span className="block text-[13px] leading-snug text-ink-700 dark:text-paper-300">{r?.what}</span>
                        </span>
                        {r?.value && (
                          <span className="shrink-0 text-right tabular-nums">
                            <span className="block text-[15px] font-semibold text-ink-950 dark:text-paper-50">{r.value}</span>
                            {typeof r.change === 'number' && Number.isFinite(r.change) && (
                              <span className={`block text-[13px] font-medium ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{pct(r.change)}</span>
                            )}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
