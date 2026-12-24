/** Bức tranh chung của từng trang tại thời điểm phân tích: đọc bảng số của trang rồi tự viết nhận xét. */
import { getLanguage } from '../../../core/i18n/i18nService.ts';
import type { MarketType } from '../../../core/types/index.ts';
import { fmt, signed } from '../../sim/report/reportNumbers.ts';
import type { Block, Cell, ReportLang, Tone } from '../../sim/report/reportTypes.ts';
import { getFeed } from '../shared/feedCache.ts';
import type { Facts } from './engine.ts';

export interface FactsBuilder {
  t: (vi: string, en: string, zh: string) => string;
  f: (v: number, d?: number) => string;
  /** đầu vào đã là %, ví dụ 1,2 */
  sp: (v: number | null | undefined, d?: number) => string;
  say: (tone: Tone, text: string) => void;
  h: (text: string) => void;
  table: (title: string, head: string[], rows: Cell[][]) => void;
  done: () => Facts | null;
}
export function factsBuilder(lang: ReportLang): FactsBuilder {
  const out: Facts = { findings: [], blocks: [] };
  const b = (x: Block) => out.blocks.push(x);
  return {
    t: (vi, en, zh) => (lang === 'vi' ? vi : lang === 'zh' ? zh : en),
    f: (v, d = 1) => fmt(v, lang, d),
    sp: (v, d = 1) => (v === null || v === undefined || !Number.isFinite(v) ? '—' : `${signed(v, lang, d)}%`),
    say: (tone, text) => out.findings.push({ tone, text }),
    h: (text) => b({ t: 'h', text }),
    table: (title, head, rows) => rows.length && b({ t: 'table', title, head, rows }),
    done: () => (out.findings.length || out.blocks.length ? out : null),
  };
}

/** Trả null khi trang không có bảng số riêng hoặc nguồn đang lỗi. */
export async function pageFacts(type: MarketType, days: number, now: number): Promise<Facts | null> {
  const lang = getLanguage() as ReportLang;
  const k = factsBuilder(lang);
  const { t, f, sp, say } = k;

  if (type === 'stock') {
    const [{ fetchStockBoard }, m] = await Promise.all([import('../stock/stockService.ts'), import('../stock/stockModel.ts')]);
    const d = await fetchStockBoard();
    if (!d) return null;
    const b = m.breadth(d.stocks, 'HOSE');
    const ff = m.foreignFlow(d.stocks, 5);
    const liquid = [...d.stocks].sort((a, z) => z.val - a.val).slice(0, 150).map((s) => s.s);
    const sectors = m.heatmapGroups(d.stocks, liquid).slice(0, 12);
    const top10 = [...d.stocks].filter((s) => s.ex === 'HOSE').sort((a, z) => z.val - a.val).slice(0, 10).reduce((s, x) => s + x.val, 0);
    if (b.total) {
      const share = (b.up / b.total) * 100;
      const conc = b.valueMn > 0 ? (top10 / b.valueMn) * 100 : NaN;
      const tail = Number.isFinite(conc) ? t(` 10 mã giao dịch nhiều nhất chiếm ${f(conc, 0)}% giá trị.`, ` The 10 busiest stocks take ${f(conc, 0)}% of turnover.`, ` 成交最多的 10 只股票占 ${f(conc, 0)}%。`) : '';
      say('info', t(`Phiên gần nhất trên HOSE: ${b.up} mã tăng, ${b.down} mã giảm, ${b.flat} mã đứng giá (${f(share, 0)}% số mã tăng).${tail}`, `Latest HOSE session: ${b.up} up, ${b.down} down, ${b.flat} unchanged (${f(share, 0)}% advancing).${tail}`, `HOSE 最近交易日：${b.up} 涨、${b.down} 跌、${b.flat} 平（上涨占 ${f(share, 0)}%）。${tail}`));
    }
    if (ff.buyMn + ff.sellMn > 0) say('info', t(`Khối ngoại ${ff.netMn >= 0 ? 'mua ròng' : 'bán ròng'} ${m.formatMoneyMn(Math.abs(ff.netMn), lang)} trên ba sàn.`, `Foreign investors were net ${ff.netMn >= 0 ? 'buyers' : 'sellers'} of ${m.formatMoneyMn(Math.abs(ff.netMn), lang)} across the three exchanges.`, `外资在三个交易所${ff.netMn >= 0 ? '净买入' : '净卖出'} ${m.formatMoneyMn(Math.abs(ff.netMn), lang)}。`));
    k.h(t('Bức tranh phiên gần nhất', 'The latest session', '最近交易日概况'));
    k.table(t('Theo ngành', 'By sector', '按行业'), [t('Ngành', 'Sector', '行业'), t('Thay đổi', 'Change', '涨跌'), t('Giá trị giao dịch', 'Turnover', '成交额')], sectors.map((s) => [m.sectorLabel(s.sector, lang), sp(s.pct, 2), m.formatMoneyMn(s.valueMn, lang)]));
    k.table(t('Khối ngoại', 'Foreign flow', '外资'), [t('Mua ròng nhiều nhất', 'Most bought', '净买入最多'), '', t('Bán ròng nhiều nhất', 'Most sold', '净卖出最多'), ' '], ff.topBuy.map((x, i) => [x.s, m.formatMoneyMn(x.netMn, lang), ff.topSell[i]?.s ?? '', ff.topSell[i] ? m.formatMoneyMn(Math.abs(ff.topSell[i].netMn), lang) : '']));
  } else if (type === 'interest_rate') {
    const [{ fetchMarketBundle }, m, { fetchSbvRates }, { fetchMacroVn }, { imfSeries, valueAt }] = await Promise.all([import('../marketFeedService.ts'), import('../rates/ratesModel.ts'), import('../rates/ratesService.ts'), import('../macro/macroService.ts'), import('../macro/macroModel.ts')]);
    const [bundle, sbv, macro] = await Promise.all([fetchMarketBundle(), fetchSbvRates(), fetchMacroVn()]);
    const banks = bundle.rates.banks ?? [];
    if (!banks.length || bundle.rates.live === false) say('warn', t('Bảng lãi suất trực tuyến đang lỗi, số liệu dưới đây là bản lưu gần nhất.', 'The live rate table is unavailable; the figures below are the last stored copy.', '实时利率表暂不可用，以下为最近保存的数据。'));
    if (!banks.length) return k.done();
    const rows = (['m1', 'm3', 'm6', 'm12', 'm18', 'm24', 'm36'] as const).map((term) => ({ term, c: m.termStats(banks, term, 'counter'), o: m.termStats(banks, term, 'online') })).filter((x) => x.c.count);
    const y = rows.find((x) => x.term === 'm12');
    const cpi = valueAt(imfSeries(macro, 'PCPIPCH'), macro?.currentYear ?? new Date(now).getFullYear());
    if (y) {
      const top = y.o.max > y.c.max ? { v: y.o.max, b: y.o.best } : { v: y.c.max, b: y.c.best };
      const gap = top.v - y.c.big4Avg;
      say('info', t(`Kỳ hạn 12 tháng: bình quân ${f(y.c.avg, 2)}%, cao nhất ${f(top.v, 2)}% (${top.b.map((b) => b.bank).slice(0, 3).join(', ')}). Bốn ngân hàng lớn bình quân ${f(y.c.big4Avg, 2)}%, thấp hơn mức cao nhất ${f(gap, 2)} điểm.`, `12-month term: ${f(y.c.avg, 2)}% on average, ${f(top.v, 2)}% at best (${top.b.map((b) => b.bank).slice(0, 3).join(', ')}). The big four average ${f(y.c.big4Avg, 2)}%, ${f(gap, 2)} points below the best.`, `12 个月期：平均 ${f(y.c.avg, 2)}%，最高 ${f(top.v, 2)}%（${top.b.map((b) => b.bank).slice(0, 3).join('、')}）。四大行平均 ${f(y.c.big4Avg, 2)}%，比最高低 ${f(gap, 2)} 个百分点。`));
      if (cpi !== null) {
        const real = m.realRate(y.c.avg, cpi);
        say(real > 0 ? 'good' : 'warn', t(`Trừ lạm phát ${f(cpi)}% (ước tính IMF), gửi 12 tháng còn lãi thực ${sp(real, 2)}.`, `After ${f(cpi)}% inflation (IMF estimate), a 12-month deposit earns ${sp(real, 2)} in real terms.`, `扣除 ${f(cpi)}% 通胀（IMF 估计），12 个月存款实际收益 ${sp(real, 2)}。`));
      }
      const long = rows[rows.length - 1];
      const slope = long.c.avg - rows[0].c.avg;
      say('info', t(`Kỳ hạn dài nhất trả hơn kỳ hạn 1 tháng ${f(slope, 2)} điểm phần trăm; từ 12 lên ${m.TERM_MONTHS[long.term]} tháng chỉ thêm ${f(long.c.avg - y.c.avg, 2)} điểm.`, `The longest term pays ${f(slope, 2)} points more than one month; going from 12 to ${m.TERM_MONTHS[long.term]} months adds only ${f(long.c.avg - y.c.avg, 2)} points.`, `最长期限比 1 个月期高 ${f(slope, 2)} 个百分点；从 12 个月延长到 ${m.TERM_MONTHS[long.term]} 个月仅增加 ${f(long.c.avg - y.c.avg, 2)} 个百分点。`));
    }
    k.h(t('Mặt bằng lãi suất tiết kiệm', 'Deposit rates', '存款利率概况'));
    k.table(t('Theo kỳ hạn (%/năm)', 'By term (% a year)', '按期限（年利率 %）'), [t('Kỳ hạn', 'Term', '期限'), t('Bình quân', 'Average', '平均'), t('Bốn ngân hàng lớn', 'Big four', '四大行'), t('Cao nhất tại quầy', 'Best at counter', '柜台最高'), t('Cao nhất online', 'Best online', '线上最高')], rows.map((x) => [m.termLabel(x.term, lang), f(x.c.avg, 2), f(x.c.big4Avg, 2), f(x.c.max, 2), x.o.max > 0 ? f(x.o.max, 2) : '—']));
    k.table(t('Xếp hạng 12 tháng', '12-month ranking', '12 个月期排名'), [t('Ngân hàng', 'Bank', '银行'), t('Tại quầy (%)', 'Counter (%)', '柜台 (%)'), 'Online (%)'], m.rankBanks(banks, 'm12', 'counter').slice(0, 10).map((x) => [x.bank.bank, f(x.rate, 2), m.hasOnline(x.bank) ? f(m.rateOf(x.bank, 'm12', 'online'), 2) : '—']));
    if (sbv) k.table(t(`Liên ngân hàng ${sbv.interbankDate}`, `Interbank ${sbv.interbankDate}`, `银行间利率 ${sbv.interbankDate}`), [t('Kỳ hạn', 'Term', '期限'), t('Lãi suất (%)', 'Rate (%)', '利率 (%)')], sbv.interbank.map((x) => [lang === 'vi' ? x.label : x.term.toUpperCase(), f(x.rate, 2)]));
  } else if (type === 'gold') {
    const { fetchMarketBundle } = await import('../marketFeedService.ts');
    const { worldVndPerTael } = await import('../gold/goldModel.ts');
    const { gold: g, forex } = await fetchMarketBundle();
    const sell = g.sjcReferenceSellVnd;
    const buy = g.sjcReferenceBuyVnd ?? 0;
    const world = worldVndPerTael(g.xauUsd, g.usdVnd || forex.usdVnd) || g.globalVndPerTael;
    if (!g.domesticLive || !(sell > 0) || !(buy > 0) || !(world > 0)) return null;
    const tr = (v: number) => t(`${f(v / 1e6, 2)} triệu`, `${f(v / 1e6, 2)}M`, `${f(v / 1e4, 0)} 万`);
    const need = (sell / buy - 1) * 100;
    say('info', t(`Vàng miếng SJC bán ra ${tr(sell)} đồng/lượng, ${sell >= world ? 'cao hơn' : 'thấp hơn'} giá thế giới quy đổi ${tr(Math.abs(sell - world))} (${sp((sell / world - 1) * 100)}).`, `SJC bars sell at VND ${tr(sell)} a tael, ${tr(Math.abs(sell - world))} ${sell >= world ? 'above' : 'below'} the converted world price (${sp((sell / world - 1) * 100)}).`, `SJC 金条卖出价 ${tr(sell)}越南盾/两，比国际折算价${sell >= world ? '高' : '低'} ${tr(Math.abs(sell - world))}（${sp((sell / world - 1) * 100)}）。`));
    say('warn', t(`Chênh lệch mua bán ${tr(sell - buy)}: giá mua vào phải tăng ${f(need, 2)}% thì người mua hôm nay mới hòa vốn.`, `The buy/sell gap is ${tr(sell - buy)}: the buying price must rise ${f(need, 2)}% before today’s buyer breaks even.`, `买卖价差 ${tr(sell - buy)}：回购价需上涨 ${f(need, 2)}%，今天买入者才能保本。`));
    k.h(t('Giá trong nước và thế giới', 'Domestic and world prices', '国内与国际价格'));
    k.table(t('Vàng miếng SJC', 'SJC gold bar', 'SJC 金条'), [t('Khoản mục', 'Item', '项目'), t('Đồng/lượng', 'VND per tael', '越南盾/两')], [[t('Bán ra', 'Sell', '卖出'), sell], [t('Mua vào', 'Buy', '买入'), buy], [t('Thế giới quy đổi', 'World, converted', '国际折算'), Math.round(world)], [t('Chênh với thế giới', 'Gap to world', '与国际价差'), Math.round(sell - world)]]);
  } else if (type === 'silver') {
    const m = await import('../silver/silverModel.ts');
    const d = await getFeed<import('../silver/silverModel.ts').SilverBoard>('feed=silver_vn', 'vne_feed_feed=silver_vn', 60_000, (x) => Array.isArray(x?.items) && x.items.length > 0);
    const s = m.silverFacts(d);
    if (!(s.sell > 0)) return null;
    if (s.worldVnd > 0) say('info', t(`Bạc miếng bán ra ${m.vndTael(s.sell, lang)} đồng/lượng, chênh ${sp(s.premiumPct)} so với giá thế giới quy đổi.${s.ratio ? ` Một ounce vàng đổi được ${f(s.ratio, 0)} ounce bạc.` : ''}`, `Silver bars sell at VND ${m.vndTael(s.sell, lang)} a tael, ${sp(s.premiumPct)} against the converted world price.${s.ratio ? ` One ounce of gold buys ${f(s.ratio, 0)} ounces of silver.` : ''}`, `银条卖出价 ${m.vndTael(s.sell, lang)} 越南盾/两，较国际折算价 ${sp(s.premiumPct)}。${s.ratio ? `一盎司黄金可换 ${f(s.ratio, 0)} 盎司白银。` : ''}`));
    say('warn', t(`Mua xong bán lại ngay mất ${f(s.spreadPct, 2)}%.`, `Buying and selling back at once costs ${f(s.spreadPct, 2)}%.`, `买入后立即卖出损失 ${f(s.spreadPct, 2)}%。`));
  } else if (type === 'forex') {
    const [{ fetchFxBanks }, m] = await Promise.all([import('../fx/fxService.ts'), import('../fx/fxModel.ts')]);
    const d = await fetchFxBanks();
    if (!d) return null;
    const rows = ['USD', 'EUR', 'JPY', 'GBP', 'CNY', 'KRW', 'AUD', 'SGD', 'THB', 'TWD'].map((c) => ({ c, b: m.compareBanks(d.banks, c) })).filter((x) => x.b.bestSell && x.b.bestBuyTransfer);
    const u = rows.find((x) => x.c === 'USD')?.b;
    if (u?.bestSell && u.bestBuyTransfer) {
      const sells = u.quotes.map((q) => q.rate.sell).filter((v) => v > 0);
      say('info', t(`USD: nơi bán rẻ nhất là ${u.bestSell.bankName} (${m.formatRate(u.bestSell.rate.sell, lang)}), nơi mua chuyển khoản cao nhất là ${u.bestBuyTransfer.bankName} (${m.formatRate(u.bestBuyTransfer.rate.buyTransfer, lang)}). Giá bán giữa các ngân hàng lệch nhau tối đa ${f(Math.max(...sells) - Math.min(...sells), 0)} đồng.`, `USD: cheapest to buy at ${u.bestSell.bankName} (${m.formatRate(u.bestSell.rate.sell, lang)}); best transfer buying rate at ${u.bestBuyTransfer.bankName} (${m.formatRate(u.bestBuyTransfer.rate.buyTransfer, lang)}). Selling rates differ by up to VND ${f(Math.max(...sells) - Math.min(...sells), 0)}.`, `美元：${u.bestSell.bankName} 卖价最低（${m.formatRate(u.bestSell.rate.sell, lang)}），${u.bestBuyTransfer.bankName} 转账买价最高（${m.formatRate(u.bestBuyTransfer.rate.buyTransfer, lang)}）。各行卖价最多相差 ${f(Math.max(...sells) - Math.min(...sells), 0)} 越南盾。`));
      const pm = d.market ? m.premiumPct(u.bestSell.rate.sell, d.market.usdVnd) : null;
      if (pm !== null) say('info', t(`Giá bán USD rẻ nhất chênh ${sp(pm, 2)} so với giá quốc tế.`, `The cheapest USD selling rate is ${sp(pm, 2)} against the international rate.`, `最低美元卖价较国际价 ${sp(pm, 2)}。`));
    }
    k.h(t('So sánh ngân hàng', 'Bank comparison', '银行比较'));
    k.table(t('Tỷ giá tốt nhất', 'Best rates', '最优汇率'), [t('Ngoại tệ', 'Currency', '货币'), t('Bán rẻ nhất', 'Cheapest sell', '最低卖价'), t('Ngân hàng', 'Bank', '银行'), t('Mua chuyển khoản cao nhất', 'Best transfer buy', '最高转账买价'), t('Ngân hàng mua', 'Buying bank', '买入银行')], rows.map((x) => [x.c, m.formatRate(x.b.bestSell!.rate.sell, lang, x.c), x.b.bestSell!.bankName, m.formatRate(x.b.bestBuyTransfer!.rate.buyTransfer, lang, x.c), x.b.bestBuyTransfer!.bankName]));
  } else if (type === 'crypto') {
    const [{ fetchCryptoMarkets }, m, { fetchMarketBundle }] = await Promise.all([import('../crypto/cryptoMarketsService.ts'), import('../crypto/cryptoModel.ts'), import('../marketFeedService.ts')]);
    const [d, bundle] = await Promise.all([fetchCryptoMarkets(), fetchMarketBundle()]);
    if (!d?.coins.length) return null;
    const real = d.coins.filter((c) => !m.isStable(c) && !m.isWrapped(c));
    const b = m.marketBreadth(real);
    const btc = real.find((c) => c.id === 'bitcoin');
    const beat = btc?.ch30d != null ? real.filter((c) => c.id !== 'bitcoin' && c.ch30d !== null && c.ch30d > (btc.ch30d as number)).length : null;
    const n30 = real.filter((c) => c.id !== 'bitcoin' && c.ch30d !== null).length;
    say('info', t(`Trong ${real.length} đồng lớn nhất (không tính stablecoin), 24 giờ qua có ${b.up} đồng tăng, ${b.down} đồng giảm.${beat !== null ? ` 30 ngày qua ${beat}/${n30} đồng tăng hơn Bitcoin.` : ''}`, `Of the ${real.length} largest coins (stablecoins excluded), ${b.up} rose and ${b.down} fell in 24 hours.${beat !== null ? ` Over 30 days, ${beat} of ${n30} beat Bitcoin.` : ''}`, `前 ${real.length} 大币种（不含稳定币）24 小时内 ${b.up} 涨 ${b.down} 跌。${beat !== null ? `30 天内 ${beat}/${n30} 跑赢比特币。` : ''}`));
    const fg = bundle.crypto.fearAndGreed?.[0];
    const fresh = fg && now / 1000 - Number(fg.timestamp) < 3 * 86_400;
    if (fresh) say('info', t(`Chỉ số Sợ hãi & Tham lam ở mức ${fg.value}/100 (${m.fearGreedZone(fg.value, lang).label}).`, `The Fear & Greed Index stands at ${fg.value}/100 (${m.fearGreedZone(fg.value, lang).label}).`, `恐慌贪婪指数为 ${fg.value}/100（${m.fearGreedZone(fg.value, lang).label}）。`));
    k.h(t('Bức tranh thị trường', 'Market picture', '市场概况'));
    k.table(t('10 đồng lớn nhất', 'Ten largest coins', '前十大币种'), [t('Đồng', 'Coin', '币种'), t('Giá', 'Price', '价格'), '24h', t('7 ngày', '7 days', '7 天'), t('30 ngày', '30 days', '30 天'), t('Cách đỉnh', 'From high', '距高点')], real.slice(0, 10).map((c) => [c.symbol, m.formatUsdPrice(c.price), sp(c.ch24h), sp(c.ch7d), sp(c.ch30d), sp(c.athChangePct)]));
  } else if (type === 'defi') {
    const [s, m] = await Promise.all([import('../defi/defiService.ts'), import('../defi/defiModel.ts')]);
    const [o, st, y] = await Promise.all([s.fetchDefiOverview(), s.fetchDefiStablecoins(), s.fetchDefiYields()]);
    if (!o) return null;
    const top = o.chains.slice(0, 3);
    const hhi = o.chains.reduce((a, c) => a + (c.tvl / o.totalTvl) ** 2, 0);
    say('info', t(`Tổng giá trị khóa ${m.formatUsdCompact(o.totalTvl, lang)}. ${top[0].name} giữ ${f((top[0].tvl / o.totalTvl) * 100, 0)}%, ba chuỗi đầu giữ ${f((top.reduce((a, c) => a + c.tvl, 0) / o.totalTvl) * 100, 0)}% (chỉ số tập trung HHI ${f(hhi * 10_000, 0)}/10.000).`, `Total value locked is ${m.formatUsdCompact(o.totalTvl, lang)}. ${top[0].name} holds ${f((top[0].tvl / o.totalTvl) * 100, 0)}% and the top three chains ${f((top.reduce((a, c) => a + c.tvl, 0) / o.totalTvl) * 100, 0)}% (HHI concentration ${f(hhi * 10_000, 0)} of 10,000).`, `总锁仓量 ${m.formatUsdCompact(o.totalTvl, lang)}。${top[0].name} 占 ${f((top[0].tvl / o.totalTvl) * 100, 0)}%，前三条链占 ${f((top.reduce((a, c) => a + c.tvl, 0) / o.totalTvl) * 100, 0)}%（HHI 集中度 ${f(hhi * 10_000, 0)}/10,000）。`));
    if (st?.ch30d != null) say('info', t(`Nguồn cung stablecoin thay đổi ${sp(st.ch30d)} trong 30 ngày, còn tổng giá trị khóa ${sp(o.ch30d)}.`, `Stablecoin supply changed ${sp(st.ch30d)} in 30 days, against ${sp(o.ch30d)} for value locked.`, `稳定币供应 30 天变动 ${sp(st.ch30d)}，总锁仓量为 ${sp(o.ch30d)}。`));
    const off = (st?.top ?? []).filter((x) => m.pegStatus(x.price) === 'depeg');
    if (off.length) say('warn', t(`Stablecoin đang lệch xa mốc neo: ${off.map((x) => x.symbol).join(', ')}.`, `Stablecoins far from their peg: ${off.map((x) => x.symbol).join(', ')}.`, `明显脱锚的稳定币：${off.map((x) => x.symbol).join('、')}。`));
    if (y?.stableMedianApy != null) say('info', t(`Lợi suất trung vị của bể stablecoin là ${f(y.stableMedianApy, 2)}%/năm, kèm rủi ro hợp đồng và mất neo mà tiền gửi ngân hàng không có.`, `The median stablecoin pool yields ${f(y.stableMedianApy, 2)}% a year, with contract and depeg risks a bank deposit does not carry.`, `稳定币池收益率中位数为 ${f(y.stableMedianApy, 2)}%/年，但存在银行存款没有的合约与脱锚风险。`));
    k.h(t('Phân bổ theo chuỗi', 'Share by chain', '按链分布'));
    k.table(t('10 chuỗi lớn nhất', 'Ten largest chains', '前十大公链'), [t('Chuỗi', 'Chain', '公链'), 'TVL', t('Tỷ trọng', 'Share', '占比')], o.chains.slice(0, 10).map((c) => [c.name, m.formatUsdCompact(c.tvl, lang), `${f((c.tvl / o.totalTvl) * 100)}%`]));
  } else if (type === 'funds') {
    const [s, m] = await Promise.all([import('../funds/fundsService.ts'), import('../funds/fundsModel.ts')]);
    const [d, e, c] = await Promise.all([s.fetchOpenFunds(), s.fetchEtfBoard(), s.fetchBondCurve()]);
    if (d) {
      const vni = e?.benchmarks.VNINDEX?.y1 ?? null;
      const stock = d.funds.filter((x) => x.type === 'STOCK' && x.y1 !== null);
      if (vni !== null && stock.length) {
        const beat = stock.filter((x) => (x.y1 as number) > vni).length;
        say('info', t(`Một năm qua ${beat}/${stock.length} quỹ cổ phiếu tăng hơn VN-Index (${sp(vni)}); trung vị nhóm là ${sp(m.typeStats(d.funds, 'STOCK', 'y1').median)}.`, `Over a year, ${beat} of ${stock.length} stock funds beat the VN-Index (${sp(vni)}); the group median is ${sp(m.typeStats(d.funds, 'STOCK', 'y1').median)}.`, `过去一年 ${beat}/${stock.length} 只股票基金跑赢 VN-Index（${sp(vni)}）；同类中位数为 ${sp(m.typeStats(d.funds, 'STOCK', 'y1').median)}。`));
        say('info', t('Quỹ đã đóng cửa không còn trong bảng, nên bức tranh chung có thể đẹp hơn thực tế.', 'Closed funds have dropped out of the table, so the overall picture may look better than it was.', '已清盘基金不在表中，整体表现可能被高估。'));
      }
      k.h(t('Theo loại quỹ', 'By fund type', '按基金类型'));
      k.table(t('Mức tăng trung vị', 'Median growth', '中位涨幅'), [t('Loại quỹ', 'Type', '类型'), t('Số quỹ', 'Funds', '数量'), t('6 tháng', '6 months', '6 个月'), t('1 năm', '1 year', '1 年'), t('3 năm', '3 years', '3 年')], m.FUND_TYPES.map((x) => [m.fundTypeLabel(x, lang), d.funds.filter((q) => q.type === x).length, sp(m.typeStats(d.funds, x, 'm6').median), sp(m.typeStats(d.funds, x, 'y1').median), sp(m.typeStats(d.funds, x, 'y3').median)]));
    }
    const [a, b] = [c?.curve.y10, c?.curve.y2];
    if (c && a && b) say('info', t(`Trái phiếu Chính phủ 10 năm lợi suất ${f(a, 2)}%, ${a >= b ? 'cao hơn' : 'thấp hơn'} kỳ hạn 2 năm ${f(Math.abs(a - b), 2)} điểm (${m.formatDay(c.date, lang)}).`, `The 10-year government bond yields ${f(a, 2)}%, ${f(Math.abs(a - b), 2)} points ${a >= b ? 'above' : 'below'} the 2-year (${m.formatDay(c.date, lang)}).`, `10 年期国债收益率 ${f(a, 2)}%，比 2 年期${a >= b ? '高' : '低'} ${f(Math.abs(a - b), 2)} 个百分点（${m.formatDay(c.date, lang)}）。`));
  } else if (type === 'world_stock') {
    const m = await import('../world/worldModel.ts');
    const d = await getFeed<import('../world/worldModel.ts').WorldBoard>('feed=world_indices', 'vne_feed_feed=world_indices', 60_000, (x) => Array.isArray(x?.items) && x.items.length > 0);
    if (!d) return null;
    const a = m.advancers(d.items);
    const main = d.items.filter((i) => !['vnus', 'futures'].includes(m.specOf(i.symbol).group));
    const y = main.filter((i) => i.ch1y !== null).sort((p, q) => (q.ch1y as number) - (p.ch1y as number));
    say('info', t(`Phiên gần nhất ${a.up}/${a.total} chỉ số tăng.${y.length ? ` Một năm qua mạnh nhất là ${m.specOf(y[0].symbol).name} (${sp(y[0].ch1y)}), yếu nhất là ${m.specOf(y[y.length - 1].symbol).name} (${sp(y[y.length - 1].ch1y)}).` : ''}`, `${a.up} of ${a.total} indices rose in the latest session.${y.length ? ` Over a year the strongest is ${m.specOf(y[0].symbol).name} (${sp(y[0].ch1y)}) and the weakest ${m.specOf(y[y.length - 1].symbol).name} (${sp(y[y.length - 1].ch1y)}).` : ''}`, `最近交易日 ${a.up}/${a.total} 个指数上涨。${y.length ? `过去一年最强为 ${m.specOf(y[0].symbol).name}（${sp(y[0].ch1y)}），最弱为 ${m.specOf(y[y.length - 1].symbol).name}（${sp(y[y.length - 1].ch1y)}）。` : ''}`));
    k.h(t('Các chỉ số chính', 'Main indices', '主要指数'));
    k.table(t('Bảng chỉ số thế giới', 'World indices', '全球指数'), [t('Chỉ số', 'Index', '指数'), t('1 ngày', '1 day', '1 天'), t('1 tháng', '1 month', '1 个月'), t('1 năm', '1 year', '1 年'), t('Đi cùng VN-Index', 'With VN-Index', '与 VN-Index 相关')], main.map((i) => [m.specOf(i.symbol).name, sp(i.ch1d), sp(i.ch1m), sp(i.ch1y), i.corrVn === null || i.corrVn === undefined ? '—' : f(i.corrVn, 2)]));
  } else if (type === 'macro') {
    const [{ fetchCommodities, fetchMacroVn }, m] = await Promise.all([import('../macro/macroService.ts'), import('../macro/macroModel.ts')]);
    const [d, v] = await Promise.all([fetchCommodities(), fetchMacroVn()]);
    const cy = v?.currentYear ?? new Date(now).getFullYear();
    const [g, c] = [m.valueAt(m.imfSeries(v, 'NGDP_RPCH'), cy), m.valueAt(m.imfSeries(v, 'PCPIPCH'), cy)];
    if (g !== null && c !== null) say('info', t(`IMF ước GDP Việt Nam năm ${cy} tăng ${f(g)}%, lạm phát ${f(c)}%.`, `The IMF puts Vietnam’s ${cy} growth at ${f(g)}% and inflation at ${f(c)}%.`, `IMF 估计越南 ${cy} 年 GDP 增长 ${f(g)}%，通胀 ${f(c)}%。`));
    if (d) {
      const nm = (s: string) => { const x = m.specOf(s); return x ? m.pick(x.name, lang) : s; };
      const mv = m.movers(d.items, 'ch1m', 3);
      if (mv.up.length && mv.down.length) say('info', t(`Một tháng qua tăng mạnh nhất: ${mv.up.map((x) => `${nm(x.symbol)} ${sp(x.ch1m)}`).join(', ')}. Giảm mạnh nhất: ${mv.down.map((x) => `${nm(x.symbol)} ${sp(x.ch1m)}`).join(', ')}.`, `Biggest one-month rises: ${mv.up.map((x) => `${nm(x.symbol)} ${sp(x.ch1m)}`).join(', ')}. Biggest falls: ${mv.down.map((x) => `${nm(x.symbol)} ${sp(x.ch1m)}`).join(', ')}.`, `近一月涨幅最大：${mv.up.map((x) => `${nm(x.symbol)} ${sp(x.ch1m)}`).join('、')}。跌幅最大：${mv.down.map((x) => `${nm(x.symbol)} ${sp(x.ch1m)}`).join('、')}。`));
      k.h(t('Hàng hóa thế giới', 'World commodities', '国际大宗商品'));
      k.table(t('Mức thay đổi', 'Changes', '涨跌'), [t('Mặt hàng', 'Item', '品种'), t('1 ngày', '1 day', '1 天'), t('1 tháng', '1 month', '1 个月'), t('3 tháng', '3 months', '3 个月'), t('1 năm', '1 year', '1 年')], d.items.map((i) => [nm(i.symbol), sp(i.ch1d), sp(i.ch1m), sp(i.ch3m), sp(i.ch1y)]));
    }
  } else if (type === 'fuel') {
    const [{ fetchFuel }, m, { formatFullDate }] = await Promise.all([import('../macro/macroService.ts'), import('../fuel/fuelModel.ts'), import('../macro/macroModel.ts')]);
    const d = await fetchFuel();
    if (!d?.history?.length) return null;
    const rows = m.reviewRows(d.history);
    const year = new Date(now + 7 * 3600_000).getUTCFullYear();
    const s = m.yearStats(d.history, 'ron95-iii', year);
    if (s) say('info', t(`Năm ${year}, ${m.fuelName('ron95-iii', lang)} có ${s.ups} lần tăng và ${s.downs} lần giảm, hiện ${f(s.last, 0)} đồng/lít (${sp((s.last / s.first - 1) * 100)} so với đầu năm).`, `In ${year}, ${m.fuelName('ron95-iii', lang)} rose ${s.ups} times and fell ${s.downs} times; it is now VND ${f(s.last, 0)} a litre (${sp((s.last / s.first - 1) * 100)} since the start of the year).`, `${year} 年 ${m.fuelName('ron95-iii', lang)} 上调 ${s.ups} 次、下调 ${s.downs} 次，现价 ${f(s.last, 0)} 越南盾/升（年初至今 ${sp((s.last / s.first - 1) * 100)}）。`));
    k.h(t('Các kỳ điều hành gần nhất', 'Recent price reviews', '近期调价'));
    const ids = m.FUEL_PRODUCTS.map((p) => p.id).filter((id) => rows[0].prices[id]);
    k.table(t('Giá vùng 1 (đồng/lít)', 'Zone 1 prices (VND/litre)', '一区价格（越南盾/升）'), [t('Ngày', 'Date', '日期'), ...ids.map((id) => m.fuelName(id, lang))], rows.slice(0, 10).map((r) => [formatFullDate(r.t + 7 * 3600, lang), ...ids.map((id): Cell => r.prices[id] ?? '—')]));
  } else if (type === 'agri') {
    const [{ fetchAgri }, m] = await Promise.all([import('../agri/agriService.ts'), import('../agri/agriModel.ts')]);
    const d = await fetchAgri();
    if (!d) return null;
    const nm = (i: (typeof d.items)[number]) => [m.pickTri(i.name, lang), m.pickTri(i.region, lang)].filter(Boolean).join(', ');
    const fresh = d.items.filter((i) => i.ageDays <= 45 && i.ch1m !== null).sort((a, b) => (b.ch1m as number) - (a.ch1m as number));
    const [hi, lo] = [fresh[0], fresh[fresh.length - 1]];
    if (fresh.length > 1) say('info', t(`Một tháng qua có ${fresh.filter((i) => (i.ch1m as number) > 0).length}/${fresh.length} mặt hàng tăng giá. Tăng mạnh nhất: ${nm(hi)} (${sp(hi.ch1m)}); yếu nhất: ${nm(lo)} (${sp(lo.ch1m)}).`, `Over a month ${fresh.filter((i) => (i.ch1m as number) > 0).length} of ${fresh.length} items rose. Strongest: ${nm(hi)} (${sp(hi.ch1m)}); weakest: ${nm(lo)} (${sp(lo.ch1m)}).`, `近一月 ${fresh.filter((i) => (i.ch1m as number) > 0).length}/${fresh.length} 种产品上涨。最强：${nm(hi)}（${sp(hi.ch1m)}）；最弱：${nm(lo)}（${sp(lo.ch1m)}）。`));
    k.h(t('Giá nông sản hiện tại', 'Current farm prices', '当前农产品价格'));
    k.table(t('Mặt hàng cập nhật trong 45 ngày', 'Items updated within 45 days', '45 天内更新的产品'), [t('Mặt hàng', 'Item', '产品'), t('Giá', 'Price', '价格'), t('Đơn vị', 'Unit', '单位'), t('1 tháng', '1 month', '1 个月'), t('1 năm', '1 year', '1 年')], fresh.slice(0, 40).map((i) => [nm(i), m.formatPrice(i.price, lang, i.currency), m.unitLabel(i, lang), sp(i.ch1m), sp(i.ch1y)]));
  } else if (type === 'real_estate') {
    const m = await import('../realestate/realEstateModel.ts');
    const qs = m.pricedQuarters();
    const last = m.latestPriced();
    if (!last) return null;
    const [y, q] = last.q.split('Q').map(Number);
    const yrs = y - 2019 + (q - 1) / 4;
    const name = (c: (typeof m.RE.cities)[number]) => c[lang];
    const per = m.RE.cities.map((c) => ({ c, now: last.price[c.id], idx: last.vs2019[c.id], g: ((1 + last.vs2019[c.id] / 100) ** (1 / yrs) - 1) * 100 }));
    const best = [...per].sort((a, b) => b.g - a.g)[0];
    say('info', t(`Từ quý 1/2019 đến ${m.quarterLabel(last.q, lang)}, giá chung cư ${name(best.c)} tăng nhiều nhất: ${sp(best.idx, 0)}, bình quân ${sp(best.g)} mỗi năm.`, `From Q1 2019 to ${m.quarterLabel(last.q, lang)}, apartment prices rose most in ${name(best.c)}: ${sp(best.idx, 0)}, or ${sp(best.g)} a year.`, `2019 年第一季度至${m.quarterLabel(last.q, lang)}，${name(best.c)}公寓价格涨幅最大：${sp(best.idx, 0)}，年均 ${sp(best.g)}。`));
    say('info', t(`Lãi vay thả nổi tham khảo ${f(m.RE.loan.floatLow)}–${f(m.RE.loan.floatHigh)}%/năm. Người mua bằng tiền vay cần giá tăng hoặc tiền thuê bù được mức này.`, `Reference floating loan rates are ${f(m.RE.loan.floatLow)}–${f(m.RE.loan.floatHigh)}% a year. Buyers using debt need price growth or rent to cover that.`, `参考浮动贷款利率为每年 ${f(m.RE.loan.floatLow)}–${f(m.RE.loan.floatHigh)}%。贷款购房者需靠涨价或租金覆盖该成本。`));
    say('warn', t(`Chỉ có ${qs.length} quý công bố đủ giá nên chưa thể đo dao động hay xu hướng bằng thống kê.`, `Only ${qs.length} quarters have full prices, too few to test volatility or trend statistically.`, `仅有 ${qs.length} 个季度公布完整价格，不足以做波动或趋势的统计检验。`));
    k.h(t('Giá căn hộ theo thành phố', 'Apartment prices by city', '各城市公寓价格'));
    k.table(t('Giá và tốc độ tăng', 'Prices and growth', '价格与涨速'), [t('Thành phố', 'City', '城市'), t('Triệu đồng/m²', 'VND million/m²', '百万越南盾/m²'), t('So với quý 1/2019', 'Against Q1 2019', '较 2019 年第一季度'), t('Bình quân mỗi năm', 'A year', '年均')], per.map((x) => [name(x.c), x.now, sp(x.idx), sp(x.g)]));
    k.table(t('Các quý đã công bố', 'Published quarters', '已公布季度'), [t('Quý', 'Quarter', '季度'), ...m.RE.cities.map(name)], qs.map((x) => [m.quarterLabel(x.q, lang), ...m.RE.cities.map((c): Cell => x.price[c.id])]));
  } else if (type === 'calendar') {
    const m = await import('../calendar/calendarModel.ts');
    const end = m.vnDay(now + days * 86_400_000);
    const ev = m.upcoming(m.allEvents(), now).filter((e) => e.day <= end && !e.kind.holiday);
    const big = ev.filter((e) => e.kind.impact === 3);
    if (!ev.length) return null;
    const next = big[0] ?? ev[0];
    const busy = Object.entries(big.reduce<Record<string, number>>((a, e) => ({ ...a, [e.day.slice(0, 7)]: (a[e.day.slice(0, 7)] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0];
    say('info', t(`Từ nay đến ${m.formatDay(end, lang)} có ${ev.length} sự kiện, trong đó ${big.length} sự kiện ảnh hưởng cao. Gần nhất: ${next.kind.name[lang]} (${m.formatDay(next.day, lang)}).`, `${ev.length} events are due by ${m.formatDay(end, lang)}, ${big.length} of them high impact. Next: ${next.kind.name[lang]} (${m.formatDay(next.day, lang)}).`, `至 ${m.formatDay(end, lang)} 共有 ${ev.length} 个事件，其中 ${big.length} 个为高影响。最近：${next.kind.name[lang]}（${m.formatDay(next.day, lang)}）。`));
    if (busy && busy[1] > 1) say('info', t(`Tháng dày sự kiện lớn nhất là ${busy[0].slice(5)}/${busy[0].slice(0, 4)} với ${busy[1]} sự kiện.`, `The busiest month is ${busy[0].slice(5)}/${busy[0].slice(0, 4)} with ${busy[1]} major events.`, `大事最密集的月份是 ${busy[0]}，共 ${busy[1]} 个。`));
    k.h(t('Lịch sự kiện', 'Event list', '事件清单'));
    k.table(t('Sự kiện sắp tới', 'Upcoming events', '即将到来的事件'), [t('Ngày', 'Date', '日期'), t('Giờ Việt Nam', 'Vietnam time', '越南时间'), t('Sự kiện', 'Event', '事件'), t('Mức ảnh hưởng', 'Impact', '影响')], ev.slice(0, 40).map((e) => [m.formatDay(e.day, lang), e.at === null ? '—' : m.vnTime(e.at), e.kind.name[lang], e.kind.impact === 3 ? t('Cao', 'High', '高') : e.kind.impact === 2 ? t('Vừa', 'Medium', '中') : t('Thấp', 'Low', '低')]));
  } else if (type === 'carbon') {
    const m = await import('../../sim/carbon/carbonSimModel.ts');
    const d = await getFeed<import('../../sim/carbon/carbonSimModel.ts').CarbonFeedData>('feed=carbon_quotes', 'vne_an_carbon_quotes', 60_000, (x) => Array.isArray(x?.items) && x.items.length > 0);
    if (!d) return null;
    const by = m.feedById(d);
    const q = m.allQuotes(by, m.fxVnd(by));
    const rows = m.CARBON_INSTRUMENTS.map((i) => ({ i, q: q[i.symbol] })).filter((x) => x.q?.vnd > 0);
    const [eu, vn] = [q['CO2:EUA'], q['CO2:VN25']];
    if (eu?.vnd > 0 && vn?.vnd > 0) say('info', t(`Một tấn CO₂ ở châu Âu đắt gấp ${f(eu.vnd / vn.vnd, 0)} lần giá hạn ngạch Việt Nam. Khoảng cách này là phần chi phí CBAM có thể phát sinh khi xuất khẩu sang EU.`, `A tonne of CO₂ costs ${f(eu.vnd / vn.vnd, 0)} times more in the EU than under the Vietnamese allowance. That gap is what CBAM can charge on exports to the EU.`, `欧盟每吨 CO₂ 价格是越南配额的 ${f(eu.vnd / vn.vnd, 0)} 倍。该差距即对欧出口可能产生的 CBAM 成本。`));
    k.h(t('Giá theo thị trường', 'Prices by market', '各市场价格'));
    k.table(t('Quy ra đồng mỗi tấn', 'In VND per tonne', '折算越南盾/吨'), [t('Thị trường', 'Market', '市场'), t('Đồng/tấn', 'VND/tonne', '越南盾/吨')], rows.map((x) => [typeof x.i.name === 'string' ? x.i.name : (x.i.name as Record<string, string>)[lang], Math.round(x.q.vnd)]));
  }
  return k.done();
}
