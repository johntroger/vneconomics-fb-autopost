/** Các chuỗi giá phân tích được trên từng trang thị trường và cách tải chúng từ nguồn dữ liệu sẵn có của trang. */
import type { MarketType } from '../../../core/types/index.ts';
import type { MarketLang, Tri } from '../shared/text.ts';
import { getFeed } from '../shared/feedCache.ts';
import type { RangeId } from './engine.ts';
import type { Pt } from './stats.ts';
import { COMMODITIES } from '../macro/macroModel.ts';
import { fetchCommodityHistory, fetchFuel } from '../macro/macroService.ts';
import type { CommodityHistory } from '../macro/macroModel.ts';
import { INDEX_SYMBOLS, indexName } from '../stock/stockModel.ts';
import { fetchStockHistory } from '../stock/stockService.ts';

export interface Loaded {
  points: Pt[];
  /** chênh lệch mua bán thật của ngày mới nhất, % */
  costPct?: number;
}
export interface Asset {
  key: string;
  name: Tri;
  group: Tri;
  unit: Tri;
  vnd: boolean;
  tradable: boolean;
  /** phí và thuế ước tính cho một vòng mua rồi bán, % */
  costPct: number;
  /** nguồn có lịch sử 5 năm hay chỉ 1 năm */
  long: boolean;
  source: string;
  note?: Tri;
  load: (range: RangeId) => Promise<Loaded | null>;
}

export const same = (s: string): Tri => ({ vi: s, en: s, zh: s });
export const rangesOf = (a: Asset): RangeId[] => (a.long ? ['3m', '6m', '1y', '5y'] : ['3m', '6m', '1y']);

const G = {
  vn: { vi: 'Chứng khoán Việt Nam', en: 'Vietnamese stocks', zh: '越南股市' },
  stock: { vi: 'Cổ phiếu VN30', en: 'VN30 stocks', zh: 'VN30 成分股' },
  world: { vi: 'Chứng khoán thế giới', en: 'World stocks', zh: '全球股市' },
  metal: { vi: 'Vàng, bạc', en: 'Gold and silver', zh: '黄金与白银' },
  fx: { vi: 'Ngoại tệ', en: 'Currencies', zh: '外汇' },
  crypto: { vi: 'Tiền mã hóa', en: 'Crypto', zh: '加密货币' },
  comm: { vi: 'Hàng hóa thế giới', en: 'World commodities', zh: '国际大宗商品' },
  fuel: { vi: 'Xăng dầu trong nước', en: 'Vietnamese fuel', zh: '越南成品油' },
  farm: { vi: 'Nông sản trong nước', en: 'Vietnamese farm prices', zh: '越南农产品' },
  defi: { vi: 'DeFi', en: 'DeFi', zh: 'DeFi' },
  fund: { vi: 'Quỹ mở', en: 'Open-end funds', zh: '开放式基金' },
  etf: { vi: 'ETF Việt Nam', en: 'Vietnamese ETFs', zh: '越南 ETF' },
  carbon: { vi: 'Tín chỉ carbon', en: 'Carbon', zh: '碳信用' },
} satisfies Record<string, Tri>;

const POINTS: Tri = { vi: 'điểm', en: 'points', zh: '点' };
const TAEL: Tri = { vi: 'đ/lượng', en: 'VND/tael', zh: '越南盾/两' };
const KVND: Tri = { vi: 'nghìn đồng', en: 'thousand VND', zh: '千越南盾' };
const CONTINUOUS: Tri = {
  vi: 'Hợp đồng tương lai nối tiếp: lúc chuyển tháng giao hàng, giá có thể nhảy dù thị trường không đổi.',
  en: 'Continuous futures: the price can jump at contract rolls even when the market has not moved.',
  zh: '连续期货合约：换月时价格可能跳动，并不代表市场变化。',
};
const yr = (r: RangeId): '1y' | '5y' => (r === '5y' ? '5y' : '1y');

export function stockAsset(symbol: string, group: Tri = G.stock): Asset {
  const isIndex = (INDEX_SYMBOLS as readonly string[]).includes(symbol);
  return {
    key: `stock:${symbol}`,
    name: same(isIndex ? indexName(symbol) : symbol),
    group: isIndex ? G.vn : group,
    unit: isIndex ? POINTS : KVND,
    vnd: true,
    tradable: true,
    costPct: 0.4,
    long: true,
    source: 'VPS',
    ...(isIndex ? { note: { vi: 'Chỉ số không mua trực tiếp được; phần tiền minh họa giả định một danh mục đi sát chỉ số.', en: 'An index cannot be bought directly; money examples assume a portfolio that tracks it.', zh: '指数无法直接购买；金额示例假设持有紧跟指数的组合。' } } : {}),
    load: async (r) => {
      const h = await fetchStockHistory(symbol, yr(r));
      // Mã lạ: máy chủ có thể trả về VN-Index thay thế, không được nhận nhầm
      return h && h.symbol === symbol ? { points: h.bars.map((b) => ({ t: b.t, v: b.c })) } : null;
    },
  };
}

function yahooAsset(symbol: string, over: Partial<Asset> = {}): Asset {
  const s = COMMODITIES.find((c) => c.symbol === symbol)!;
  const quoteOnly = symbol === '^TNX' || symbol === 'DX-Y.NYB';
  return {
    key: `comm:${symbol}`,
    name: s.name,
    group: G.comm,
    unit: s.unit,
    vnd: symbol === 'USDVND=X',
    tradable: !quoteOnly,
    costPct: 0.1,
    long: true,
    source: 'Yahoo Finance',
    ...(symbol.endsWith('=F') ? { note: CONTINUOUS } : {}),
    load: async (r) => {
      const h = await fetchCommodityHistory(symbol, yr(r));
      if (!h || h.symbol !== symbol) return null;
      // Mỹ yết nhiều nông sản bằng cent, bảng giá của trang đã đổi sang đô la
      const k = h.currency === 'USX' ? 0.01 : 1;
      return { points: h.points.map((p) => ({ t: p.t, v: p.v * k })) };
    },
    ...over,
  };
}

const goldAsset = (kind: 'sjcBar' | 'sjcRing', name: Tri): Asset => ({
  key: `gold:${kind}`,
  name,
  group: G.metal,
  unit: TAEL,
  vnd: true,
  tradable: true,
  costPct: 2,
  long: false,
  source: 'SJC',
  note: { vi: 'Dùng giá bán ra của SJC. Phí một vòng lấy theo chênh lệch mua bán của ngày mới nhất.', en: 'Uses SJC’s selling price. The round-trip cost is the latest buy/sell gap.', zh: '采用 SJC 卖出价。往返成本取最新买卖价差。' },
  load: async () => {
    const { fetchGoldHistory } = await import('../gold/goldHistoryService.ts');
    const p = (await fetchGoldHistory(365))?.[kind];
    if (!p?.length) return null;
    const z = p[p.length - 1];
    return { points: p.map((x) => ({ t: x.t, v: x.sell })), costPct: z.sell > z.buy && z.buy > 0 ? (1 - z.buy / z.sell) * 100 : undefined };
  },
});

const silverVn: Asset = {
  key: 'silver:bar',
  name: { vi: 'Bạc miếng Phú Quý', en: 'Phu Quy silver bar', zh: 'Phu Quy 银条' },
  group: G.metal,
  unit: TAEL,
  vnd: true,
  tradable: true,
  costPct: 3,
  long: false,
  source: 'Phú Quý',
  note: { vi: 'Dùng giá bán ra của Phú Quý. Phí một vòng lấy theo chênh lệch mua bán của ngày mới nhất.', en: 'Uses Phu Quy’s selling price. The round-trip cost is the latest buy/sell gap.', zh: '采用 Phu Quy 卖出价。往返成本取最新买卖价差。' },
  load: async () => {
    const h = await getFeed<{ points: { t: number; buy: number; sell: number }[] }>('feed=silver_history&days=365', 'vne_feed_feed=silver_history&days=365', 30 * 60_000, (d) => Array.isArray(d?.points) && d.points.length > 1);
    if (!h) return null;
    const z = h.points[h.points.length - 1];
    return { points: h.points.map((x) => ({ t: x.t, v: x.sell })), costPct: z.sell > z.buy && z.buy > 0 ? (1 - z.buy / z.sell) * 100 : undefined };
  },
};

const fxAsset = (code: string, name: Tri): Asset => ({
  key: `fx:${code}`,
  name: { vi: `${name.vi} tại Vietcombank`, en: `${name.en} at Vietcombank`, zh: `Vietcombank ${name.zh}` },
  group: G.fx,
  unit: { vi: `đ/${code}`, en: `VND/${code}`, zh: `越南盾/${code}` },
  vnd: true,
  tradable: true,
  costPct: 1.5,
  long: false,
  source: 'Vietcombank',
  note: { vi: 'Dùng giá bán ra. Phí một vòng lấy theo chênh lệch giữa giá bán và giá mua chuyển khoản mới nhất.', en: 'Uses the bank’s selling rate. The round-trip cost is the latest gap to the transfer buying rate.', zh: '采用银行卖出价。往返成本取最新卖出价与转账买入价之差。' },
  load: async () => {
    const { fetchFxHistory } = await import('../fx/fxService.ts');
    const h = await fetchFxHistory(code, 365);
    if (!h || h.code !== code) return null;
    const z = h.points[h.points.length - 1];
    return { points: h.points.map((x) => ({ t: x.t, v: x.sell })), costPct: z.sell > z.buyTransfer && z.buyTransfer > 0 ? (1 - z.buyTransfer / z.sell) * 100 : undefined };
  },
});

const coinAsset = (symbol: string, id: string, name: string): Asset => ({
  key: `coin:${id}`,
  name: same(`${name} (${symbol})`),
  group: G.crypto,
  unit: same('USD'),
  vnd: false,
  tradable: true,
  costPct: 0.2,
  long: false,
  source: 'Binance, CoinGecko',
  load: async () => {
    const { fetchCryptoHistory } = await import('../crypto/cryptoMarketsService.ts');
    const h = await fetchCryptoHistory(symbol, id, '365d');
    return h && h.id === id ? { points: h.points.map((x) => ({ t: x.t, v: x.c })) } : null;
  },
});

const worldAsset = (symbol: string, name: string, place: Tri, group: string): Asset => ({
  key: `world:${symbol}`,
  name: same(name),
  group: { vi: G.world.vi, en: G.world.en, zh: G.world.zh },
  unit: ['VNM', 'VFS'].includes(symbol) ? same('USD') : POINTS,
  vnd: false,
  tradable: symbol !== '^VIX',
  costPct: 0.2,
  long: true,
  source: 'Yahoo Finance',
  note: group === 'futures' ? place : undefined,
  load: async (r) => {
    const q = `feed=world_history&symbol=${encodeURIComponent(symbol)}&range=${yr(r)}`;
    const h = await getFeed<CommodityHistory>(q, `vne_feed_${q}`, 30 * 60_000, (d) => Array.isArray(d?.points) && d.points.length > 1);
    return h && h.symbol === symbol ? { points: h.points } : null;
  },
});

const defiSeries = (kind: 'tvl' | 'stable'): Asset => ({
  key: `defi:${kind}`,
  name: kind === 'tvl' ? { vi: 'Tổng giá trị khóa DeFi (TVL)', en: 'DeFi total value locked (TVL)', zh: 'DeFi 总锁仓量 (TVL)' } : { vi: 'Tổng cung stablecoin', en: 'Total stablecoin supply', zh: '稳定币总供应' },
  group: G.defi,
  unit: same('USD'),
  vnd: false,
  tradable: false,
  costPct: 0,
  long: true,
  source: 'DefiLlama',
  note: { vi: 'Đây là quy mô thị trường, không phải giá của một tài sản mua bán được.', en: 'This measures market size, not the price of something you can buy.', zh: '该数据衡量市场规模，并非可交易资产的价格。' },
  load: async () => {
    const m = await import('../defi/defiService.ts');
    const h = (kind === 'tvl' ? await m.fetchDefiOverview() : await m.fetchDefiStablecoins())?.history;
    return h?.length ? { points: h.map(([t, v]) => ({ t: t > 1e12 ? t / 1000 : t, v })) } : null;
  },
});

const carbonAsset = (id: string, name: Tri, unit: string): Asset => ({
  key: `carbon:${id}`,
  name,
  group: G.carbon,
  unit: same(unit),
  vnd: false,
  tradable: true,
  costPct: 0.5,
  long: true,
  source: 'Yahoo Finance',
  note: { vi: 'Theo giá quỹ niêm yết bám giá hạn ngạch, không phải giá đấu giá trực tiếp.', en: 'Based on a listed fund that tracks the allowance, not the auction price itself.', zh: '依据跟踪配额价格的上市基金，并非直接拍卖价。' },
  load: async (r) => {
    const q = `feed=carbon_candles&symbol=${id}&range=${yr(r)}`;
    const h = await getFeed<{ symbol: string; bars: number[][] }>(q, `vne_an_${q}`, 60 * 60_000, (d) => Array.isArray(d?.bars) && d.bars.length > 1);
    return h && h.symbol === id ? { points: h.bars.map((b) => ({ t: b[0], v: b[4] })) } : null;
  },
});

export const VNINDEX = stockAsset('VNINDEX');
const GOLD_BAR = goldAsset('sjcBar', { vi: 'Vàng miếng SJC', en: 'SJC gold bar', zh: 'SJC 金条' });
const GOLD_RING = goldAsset('sjcRing', { vi: 'Nhẫn tròn SJC 9999', en: 'SJC 9999 gold ring', zh: 'SJC 9999 金戒指' });
const XAU = yahooAsset('GC=F', { group: G.metal, name: { vi: 'Vàng thế giới', en: 'World gold', zh: '国际黄金' } });
const XAG = yahooAsset('SI=F', { group: G.metal, name: { vi: 'Bạc thế giới', en: 'World silver', zh: '国际白银' } });
const USDVND = yahooAsset('USDVND=X', { group: G.fx, name: { vi: 'USD/VND thị trường quốc tế', en: 'USD/VND market rate', zh: 'USD/VND 国际市场价' }, costPct: 1 });
const BRENT = yahooAsset('BZ=F');
const BTC = coinAsset('BTC', 'bitcoin', 'Bitcoin');
const ETH = coinAsset('ETH', 'ethereum', 'Ethereum');
const SPX = worldAsset('^GSPC', 'S&P 500', same(''), 'us');
const TVL = defiSeries('tvl');
const STABLE = defiSeries('stable');

/** Danh sách ngắn dùng cho trang tổng quan, trang không có chuỗi giá riêng và ô "so với". */
export const CORE: Asset[] = [VNINDEX, stockAsset('VN30'), GOLD_BAR, XAU, silverVn, USDVND, BTC, ETH, SPX, BRENT, yahooAsset('DX-Y.NYB'), yahooAsset('KC=F'), TVL];

/** Kênh so sánh chọn sẵn cho từng trang. */
export const DEFAULT_PEERS: Record<MarketType, string[]> = {
  overview: [GOLD_BAR.key, USDVND.key, BTC.key, SPX.key],
  stock: [SPX.key, GOLD_BAR.key],
  world_stock: [VNINDEX.key, XAU.key],
  funds: [VNINDEX.key, GOLD_BAR.key],
  real_estate: [GOLD_BAR.key, VNINDEX.key],
  gold: [XAU.key, VNINDEX.key],
  silver: [XAG.key, XAU.key],
  forex: [GOLD_BAR.key, VNINDEX.key],
  interest_rate: [USDVND.key, GOLD_BAR.key],
  crypto: [SPX.key, XAU.key],
  defi: [ETH.key, BTC.key],
  carbon: [BRENT.key, SPX.key],
  fuel: [BRENT.key, USDVND.key],
  agri: ['comm:KC=F', USDVND.key],
  macro: [VNINDEX.key, XAU.key],
  calendar: [USDVND.key, XAU.key],
};

/** Trang mà số liệu tại chỗ quan trọng hơn chuỗi giá: mặc định không chọn chuỗi nào. */
export const FACTS_FIRST: MarketType[] = ['interest_rate', 'real_estate', 'calendar'];

/** Chuỗi giá của một trang. Có thể gọi mạng để lấy danh sách mã; lỗi thì trả phần có sẵn. */
export async function pageAssets(type: MarketType, lang: MarketLang): Promise<Asset[]> {
  switch (type) {
    case 'stock': {
      const { fetchStockBoard, getCachedStockBoard } = await import('../stock/stockService.ts');
      const b = getCachedStockBoard() ?? (await fetchStockBoard());
      return [...INDEX_SYMBOLS.map((s) => stockAsset(s)), ...[...(b?.vn30 ?? [])].sort().map((s) => stockAsset(s))];
    }
    case 'world_stock': {
      const { WORLD_SPECS } = await import('../world/worldModel.ts');
      return WORLD_SPECS.filter((s) => s.symbol !== 'VNINDEX').map((s) => worldAsset(s.symbol, s.name, s.place, s.group));
    }
    case 'gold':
      return [GOLD_BAR, GOLD_RING, XAU];
    case 'silver':
      return [silverVn, XAG];
    case 'forex': {
      const { CURRENCIES } = await import('../fx/fxModel.ts');
      return [...CURRENCIES.map((c) => fxAsset(c.code, { vi: c.vi, en: c.en, zh: c.zh })), USDVND];
    }
    case 'crypto': {
      const [{ fetchCryptoMarkets, getCachedCryptoMarkets }, { binancePair }] = await Promise.all([import('../crypto/cryptoMarketsService.ts'), import('../crypto/cryptoModel.ts')]);
      const m = getCachedCryptoMarkets() ?? (await fetchCryptoMarkets());
      const coins = (m?.coins ?? []).filter((c) => binancePair(c) && !['bitcoin', 'ethereum'].includes(c.id)).slice(0, 58);
      return [BTC, ETH, ...coins.map((c) => coinAsset(c.symbol, c.id, c.name))];
    }
    case 'defi':
      return [TVL, STABLE, ETH];
    case 'carbon':
      return [
        carbonAsset('EUA', { vi: 'Hạn ngạch châu Âu (EUA)', en: 'EU allowance (EUA)', zh: '欧盟配额 (EUA)' }, 'EUR'),
        carbonAsset('KCCA', { vi: 'Quỹ theo giá California (KCCA)', en: 'California allowance fund (KCCA)', zh: '加州配额基金 (KCCA)' }, 'USD'),
        carbonAsset('KRBN', { vi: 'Rổ carbon toàn cầu (KRBN)', en: 'Global carbon basket (KRBN)', zh: '全球碳组合 (KRBN)' }, 'USD'),
      ];
    case 'macro':
      return COMMODITIES.map((c) => yahooAsset(c.symbol));
    case 'fuel': {
      const { FUEL_PRODUCTS, stepSeries } = await import('../fuel/fuelModel.ts');
      return FUEL_PRODUCTS.map((p) => ({
        key: `fuel:${p.id}`,
        name: p.name,
        group: G.fuel,
        unit: { vi: 'đ/lít', en: 'VND/litre', zh: '越南盾/升' },
        vnd: true,
        tradable: false,
        costPct: 0,
        long: true,
        source: 'Petrolimex',
        note: { vi: 'Giá bán lẻ vùng 1, lấy tại mỗi tuần. Giá do cơ quan quản lý điều hành nên không dao động tự do như giá thị trường.', en: 'Zone 1 pump prices, sampled weekly. They are set at official reviews, so they do not move freely.', zh: '一区零售价，按周取值。价格由主管部门调控，并非自由波动。' },
        load: async (r) => {
          const f = await fetchFuel();
          if (!f?.history?.length) return null;
          return { points: weekly(stepSeries(f.history, p.id, r === '5y' ? 1830 : 366, Math.floor(Date.now() / 1000))) };
        },
      }));
    }
    case 'agri': {
      const [{ fetchAgri, getCachedAgri, fetchAgriHistory }, { unitLabel }] = await Promise.all([import('../agri/agriService.ts'), import('../agri/agriModel.ts')]);
      const d = getCachedAgri() ?? (await fetchAgri());
      return (d?.items ?? []).filter((i) => i.points >= 24).map((i) => {
        const nm = (l: MarketLang) => [i.name[l], i.region[l]].filter(Boolean).join(', ');
        return {
          key: `agri:${i.id}`,
          name: { vi: nm('vi'), en: nm('en'), zh: nm('zh') },
          group: G.farm,
          unit: { vi: unitLabel(i, 'vi'), en: unitLabel(i, 'en'), zh: unitLabel(i, 'zh') },
          vnd: i.currency === 'VND',
          tradable: false,
          costPct: 0,
          long: true,
          source: i.src === 'mae' ? 'thitruongnongsan.gov.vn' : i.src === 'chocaphe' ? 'chocaphe.vn' : 'giatieu.com',
          load: async (r: RangeId) => {
            const h = await fetchAgriHistory(i.id, yr(r));
            return h ? { points: h.points } : null;
          },
        };
      });
    }
    case 'funds': {
      const [m, { sortEtfs }] = await Promise.all([import('./../funds/fundsService.ts'), import('../funds/fundsModel.ts')]);
      const [f, e] = await Promise.all([m.fetchOpenFunds(), m.fetchEtfBoard()]);
      const etfs = e ? sortEtfs(e.etfs, 'avgValMn', 'desc').map((x) => stockAsset(x.s, G.etf)) : [];
      const funds = (f?.funds ?? []).map((x): Asset => ({
        key: `fund:${x.id}`,
        name: same(x.code),
        group: G.fund,
        unit: { vi: 'đ/CCQ', en: 'VND/unit', zh: '越南盾/份' },
        vnd: true,
        tradable: true,
        costPct: 1.1,
        long: true,
        source: 'Fmarket',
        note: { vi: 'Giá trị tài sản ròng mỗi chứng chỉ quỹ, đã trừ phí quản lý. Phí mua bán khác nhau theo quỹ và thời gian giữ.', en: 'Net asset value per unit, after management fees. Entry and exit fees vary by fund and holding time.', zh: '每份基金净值，已扣管理费。申赎费因基金与持有时间而异。' },
        load: async () => {
          const h = await m.fetchFundHistory(x.id);
          return h ? { points: h.points.map(([d, v]) => ({ t: Date.parse(`${d}T05:00:00Z`) / 1000, v })) } : null;
        },
      }));
      return [...etfs, ...funds.sort((a, b) => a.name[lang].localeCompare(b.name[lang]))];
    }
    default:
      return CORE;
  }
}

/** Một điểm mỗi 7 ngày, luôn có điểm cuối: dùng cho giá đổi theo kỳ. */
export function weekly(points: Pt[]): Pt[] {
  if (!points.length) return [];
  const out: Pt[] = [];
  const last = points[points.length - 1];
  let i = points.length - 1;
  for (let t = last.t; t >= points[0].t; t -= 7 * 86_400) {
    while (i > 0 && points[i].t > t) i--;
    out.push({ t, v: points[i].v });
  }
  return out.reverse();
}
