import React, { useState } from 'react';
import { Banknote, BarChart3, Building2, Home, Landmark, Warehouse } from 'lucide-react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { formatNum } from '../macro/macroModel.ts';
import { marketPage } from '../marketPages.ts';
import { MarketPageFrame } from '../shared/MarketPageFrame.tsx';
import { Pct, Section, Stat, cardClass, inputClass, labelClass } from '../shared/marketUi.tsx';
import { pickTri } from '../shared/text.ts';
import { realEstateFaq, realEstateSeoDesc } from './realEstateContent.ts';
import { RE, SAFE_DEBT_SHARE, buyHome, latestPriced, priceChange, quarterLabel, quarterShort, type CityId } from './realEstateModel.ts';

const ACCENT = marketPage('real_estate').accentColor;
const LAST = latestPriced();
const YEAR_AGO = `${Number(LAST.q.slice(0, 4)) - 1}${LAST.q.slice(4)}`;

/** Cột theo quý; quý không có số thì để trống và ghi rõ, không nội suy. */
const PriceBars: React.FC = () => {
  const lang = getLanguage();
  const max = Math.max(...RE.quarters.flatMap((q) => (q.price ? Object.values(q.price) : [])));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {RE.cities.map((c) => <span key={c.id} className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c.color }} />{pickTri(c, lang)}</span>)}
      </div>
      <div className="grid gap-1.5 sm:gap-3" style={{ gridTemplateColumns: `repeat(${RE.quarters.length}, minmax(0, 1fr))` }}>
        {RE.quarters.map((q) => (
          <div key={q.q} className="text-center min-w-0">
            <div className="h-44 flex items-end justify-center gap-0.5 sm:gap-1 border-b border-paper-300 dark:border-ink-700">
              {q.price ? (
                RE.cities.map((c) => (
                  <div key={c.id} className="flex-1 max-w-8 flex flex-col justify-end h-full" title={`${pickTri(c, lang)}: ${formatNum(q.price![c.id], lang, 1)}`}>
                    <span className="hidden sm:block text-[10px] tabular-nums text-ink-700 dark:text-paper-300">{formatNum(q.price![c.id], lang, 0)}</span>
                    <span className="block rounded-t" style={{ height: `${(q.price![c.id] / max) * 86}%`, backgroundColor: c.color }} />
                  </div>
                ))
              ) : (
                <span className="self-center text-[10px] text-ink-500 leading-tight px-0.5">{tx({ vi: 'chưa có số', en: 'no data', zh: '无数据' })}</span>
              )}
            </div>
            <div className="mt-1 text-[10px] sm:text-xs text-ink-500 tabular-nums">{quarterShort(q.q)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const HomeCalculator: React.FC = () => {
  const lang = getLanguage();
  const [city, setCity] = useState<CityId>('hn');
  const [f, setF] = useState({ area: '60', income: '40', downPct: '30', years: '25', rate: String(RE.loan.floatLow) });
  const r = buyHome({ pricePerM2: LAST.price[city], area: Number(f.area), income: Number(f.income), downPct: Number(f.downPct), years: Number(f.years), rate: Number(f.rate) });
  const mn = (v: number) => (v >= 1000 ? tx({ vi: `${formatNum(v / 1000, 'vi', 2)} tỷ`, en: `${formatNum(v / 1000, 'en', 2)} bn VND`, zh: `${formatNum(v / 100, 'zh', 1)} 亿越南盾` }) : tx({ vi: `${formatNum(v, 'vi', 1)} triệu`, en: `${formatNum(v, 'en', 1)} m VND`, zh: `${formatNum(v, 'zh', 1)} 百万越南盾` }));
  const field = (k: keyof typeof f, label: string, step = 1) => (
    <label className="space-y-1">
      <span className={labelClass}>{label}</span>
      <input type="number" min={0} step={step} inputMode="decimal" value={f[k]} onChange={(e) => setF((p) => ({ ...p, [k]: e.target.value }))} className={inputClass} />
    </label>
  );
  return (
    <div className={`${cardClass} p-5 space-y-4`}>
      <h2 className="font-serif text-lg font-bold flex items-center gap-2"><Home className="w-4 h-4" style={{ color: ACCENT }} />{tx({ vi: 'Bao nhiêu năm thu nhập mua được nhà?', en: 'How many years of income is a home?', zh: '买房需要几年收入？' })}</h2>
      <div className="grid grid-cols-2 gap-3 items-end">
        <label className="space-y-1">
          <span className={labelClass}>{tx({ vi: 'Thành phố', en: 'City', zh: '城市' })}</span>
          <select value={city} onChange={(e) => setCity(e.target.value as CityId)} className={inputClass}>{RE.cities.map((c) => <option key={c.id} value={c.id}>{pickTri(c, lang)}</option>)}</select>
        </label>
        {field('area', tx({ vi: 'Diện tích (m2)', en: 'Area (m2)', zh: '面积（平方米）' }))}
        {field('income', tx({ vi: 'Thu nhập cả nhà (triệu/tháng)', en: 'Household income (m VND/month)', zh: '家庭月收入（百万越南盾）' }))}
        {field('downPct', tx({ vi: 'Trả trước (%)', en: 'Down payment (%)', zh: '首付（%）' }), 5)}
        {field('years', tx({ vi: 'Vay trong (năm)', en: 'Loan term (years)', zh: '贷款年限' }))}
        {field('rate', tx({ vi: 'Lãi vay (%/năm)', en: 'Interest (%/year)', zh: '年利率（%）' }), 0.1)}
      </div>
      {r ? (
        <>
          <div className="rounded-xl p-4 text-white" style={{ backgroundColor: ACCENT }}>
            <div className="text-2xl font-bold tabular-nums">{formatNum(r.yearsOfIncome, lang, 1)} {tx({ vi: 'năm thu nhập', en: 'years of income', zh: '年收入' })}</div>
            <div className="text-xs">{tx({ vi: `Căn hộ giá ${mn(r.price)}, nếu để dành toàn bộ`, en: `For a ${mn(r.price)} home, saving every dong`, zh: `房价 ${mn(r.price)}，按全部收入存起计算` })}</div>
          </div>
          <dl className="text-sm divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
            {[
              [tx({ vi: 'Tiền trả trước', en: 'Down payment', zh: '首付' }), mn(r.down)],
              [tx({ vi: 'Trả nợ mỗi tháng', en: 'Monthly payment', zh: '月供' }), mn(r.monthly)],
              [tx({ vi: 'Chiếm thu nhập', en: 'Share of income', zh: '占收入' }), `${formatNum(r.debtShare, lang, 0)}%`],
            ].map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-ink-500 dark:text-ink-400">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          <p className="text-xs text-ink-700 dark:text-paper-300">
            {r.debtShare > SAFE_DEBT_SHARE
              ? tx({ vi: `Để tiền trả nợ không quá ${SAFE_DEBT_SHARE}% thu nhập, cả nhà cần kiếm khoảng ${mn(r.incomeNeeded)} mỗi tháng.`, en: `To keep payments within ${SAFE_DEBT_SHARE}% of income, the household needs about ${mn(r.incomeNeeded)} a month.`, zh: `若要月供不超过收入的 ${SAFE_DEBT_SHARE}%，家庭月收入约需 ${mn(r.incomeNeeded)}。` })
              : tx({ vi: `Tiền trả nợ nằm trong mốc ${SAFE_DEBT_SHARE}% thu nhập.`, en: `Payments stay within ${SAFE_DEBT_SHARE}% of income.`, zh: `月供未超过收入的 ${SAFE_DEBT_SHARE}%。` })}
            {' '}
            {tx({
              vi: `Theo báo chí, lãi vay mua nhà ưu đãi khoảng ${formatNum(RE.loan.prefLow, 'vi', 1)} đến ${RE.loan.prefHigh}%/năm, sau ưu đãi ${RE.loan.floatLow} đến ${RE.loan.floatHigh}%.`,
              en: `Press reports put promotional mortgage rates at about ${formatNum(RE.loan.prefLow, 'en', 1)} to ${RE.loan.prefHigh}% a year, then ${RE.loan.floatLow} to ${RE.loan.floatHigh}% afterwards.`,
              zh: `据媒体报道，房贷优惠利率约 ${formatNum(RE.loan.prefLow, 'zh', 1)} 至 ${RE.loan.prefHigh}%，优惠期后为 ${RE.loan.floatLow} 至 ${RE.loan.floatHigh}%。`,
            })}
          </p>
        </>
      ) : (
        <p className="text-xs text-ink-500">{tx({ vi: 'Hãy nhập đủ các ô bằng số lớn hơn 0.', en: 'Fill every field with a number above 0.', zh: '请在各项中填写大于 0 的数字。' })}</p>
      )}
    </div>
  );
};

export const RealEstatePage: React.FC = () => {
  const lang = getLanguage();
  const deals = RE.quarters.filter((q) => q.deals);
  const maxDeals = Math.max(...deals.map((q) => q.deals!.total));
  const tn = (v: number, d = 2) => tx({ vi: `${formatNum(v, 'vi', d)} triệu tỷ`, en: `${formatNum(v, 'en', d)} quadrillion VND`, zh: `${formatNum(v * 1000, 'zh', 0)} 万亿越南盾` });
  const asOf = lang === 'vi' ? RE.credit.asOf.split('-').reverse().join('/') : RE.credit.asOf;
  const faq = React.useMemo(() => realEstateFaq(lang), [lang]);
  return (
    <MarketPageFrame
      type="real_estate"
      period={quarterLabel(RE.latest, lang)}
      titleTail={tx({ vi: 'chung cư Hà Nội, TP.HCM, Đà Nẵng', en: 'Hanoi, Ho Chi Minh City, Da Nang', zh: '河内、胡志明市、岘港' })}
      seoDesc={realEstateSeoDesc(lang)}
      faq={faq}
      sources={Object.values(RE.sources).map((s) => ({ ...s, label: lang === 'vi' ? s.label : new URL(s.url).hostname.replace(/^www\./, '') }))}
      note={tx({
        vi: 'Số liệu công bố theo quý, trang cập nhật bằng tay sau mỗi kỳ báo cáo. Số của Bộ Xây dựng được lấy qua báo chí. Quý nào không tìm được số công bố thì để trống. Trang không phải lời khuyên mua bán.',
        en: 'Figures are published quarterly and updated here by hand after each report. Ministry of Construction figures come via the press. Quarters without a published figure are left blank. Not investment advice.',
        zh: '数据按季度公布，本页在每期报告后人工更新。建设部数据来自媒体报道。未找到公布数据的季度留空。不构成投资建议。',
      })}
      related={[
        { to: '/lai-suat-vay-ngan-hang/', title: tx({ vi: 'Lãi suất vay ngân hàng', en: 'Bank loan rates', zh: '银行贷款利率' }), desc: tx({ vi: 'Mô phỏng khoản vay mua nhà theo từng ngân hàng', en: 'Simulate a home loan bank by bank', zh: '按银行模拟房贷' }) },
        { to: '/mo-phong/tai-chinh-ca-nhan/', title: tx({ vi: 'Phòng Tài chính cá nhân', en: 'Personal Finance Lab', zh: '个人理财实验室' }), desc: tx({ vi: 'Mua hay thuê, trả nợ, quỹ dự phòng', en: 'Rent or buy, debt, emergency fund', zh: '买房或租房、还债、应急资金' }) },
        { to: '/gia-chung-khoan/', title: tx({ vi: 'Cổ phiếu bất động sản', en: 'Property stocks', zh: '房地产股票' }), desc: tx({ vi: 'Xem nhóm ngành trên bảng giá HOSE', en: 'See the sector on the HOSE board', zh: '在 HOSE 行情中查看该板块' }) },
      ]}
      aiContext={() => RE.cities.map((c) => `${c.en}=${LAST.price[c.id]}m VND/m2 (${LAST.q})`).join(', ')}
      sidebar={<HomeCalculator />}
    >
      <Section
        id="re-price"
        icon={Building2}
        accent={ACCENT}
        title={tx({ vi: `Giá chung cư bình quân ${quarterLabel(LAST.q, 'vi')}`, en: `Average apartment price, ${quarterLabel(LAST.q, 'en')}`, zh: `${quarterLabel(LAST.q, 'zh')}公寓均价` })}
        sub={tx({ vi: 'Triệu đồng/m2, theo nhóm dự án VARS theo dõi cố định.', en: 'Million VND per m2, in the fixed group of projects tracked by VARS.', zh: '百万越南盾/平方米，VARS 固定跟踪项目组。' })}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {RE.cities.map((c) => (
            <Stat key={c.id} big label={pickTri(c, lang)} value={formatNum(LAST.price[c.id], lang, 1)} sub={<span className="flex flex-wrap gap-x-3"><span><Pct v={priceChange(c.id, YEAR_AGO, LAST.q)} decimals={1} /> {tx({ vi: 'so với cùng kỳ', en: 'year on year', zh: '同比' })}</span><span><Pct v={LAST.vs2019[c.id]} decimals={0} /> {tx({ vi: 'so với quý 1/2019', en: 'since Q1 2019', zh: '较 2019 年第 1 季度' })}</span></span>} />
          ))}
        </div>
        <PriceBars />
      </Section>

      <Section
        id="re-primary"
        icon={Landmark}
        accent={ACCENT}
        title={tx({ vi: `Giá chủ đầu tư chào bán, ${quarterLabel(RE.primary.q, 'vi')}`, en: `Developers’ asking prices, ${quarterLabel(RE.primary.q, 'en')}`, zh: `${quarterLabel(RE.primary.q, 'zh')}开发商报价` })}
        sub={tx({
          vi: 'Triệu đồng/m2. Đây là thước đo khác với bảng trên nên không trừ cho nhau được. VARS IRE gọi là giá sơ cấp, một số báo dẫn cùng mức này là giá thứ cấp.',
          en: 'Million VND per m2. This is a different measure from the one above, so do not subtract one from the other. VARS IRE calls it the primary price; some papers quote the same level as resale.',
          zh: '百万越南盾/平方米。该口径与上表不同，不可直接相减。VARS IRE 称其为一手价，部分媒体将同一数值引述为二手价。',
        })}
      >
        <ul className="space-y-2.5">
          {RE.primary.rows.map((r) => (
            <li key={r.en} className="grid grid-cols-[7rem_1fr_3rem] sm:grid-cols-[9rem_1fr_4rem] items-center gap-3 text-sm">
              <span className="font-semibold">{pickTri(r, lang)}</span>
              <span className="h-3 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${(r.price / RE.primary.rows[0].price) * 100}%`, backgroundColor: ACCENT }} /></span>
              <span className="text-right font-bold tabular-nums">{formatNum(r.price, lang, 0)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="re-deals"
        icon={BarChart3}
        accent={ACCENT}
        title={tx({ vi: 'Số giao dịch thành công cả nước', en: 'Completed transactions nationwide', zh: '全国成交宗数' })}
        sub={tx({ vi: 'Theo Bộ Xây dựng. Phần đậm là căn hộ và nhà ở, phần nhạt là đất nền.', en: 'Ministry of Construction. Dark is homes, light is land plots.', zh: '建设部数据。深色为住宅，浅色为地块。' })}
      >
        <ul className="space-y-3">
          {deals.map((q) => (
            <li key={q.q} className="text-sm space-y-1">
              <div className="flex justify-between gap-3"><span className="font-semibold">{quarterShort(q.q)}</span><span className="tabular-nums"><strong>{formatNum(q.deals!.total, lang, 0)}</strong></span></div>
              <div className="h-5 flex rounded overflow-hidden" style={{ width: `${(q.deals!.total / maxDeals) * 100}%` }}>
                <span style={{ width: `${(q.deals!.homes / q.deals!.total) * 100}%`, backgroundColor: ACCENT }} />
                <span className="flex-1" style={{ backgroundColor: ACCENT, opacity: 0.35 }} />
              </div>
              <div className="text-xs text-ink-500 dark:text-ink-400 tabular-nums">
                {tx({ vi: `${formatNum(q.deals!.homes, 'vi', 0)} nhà ở, ${formatNum(q.deals!.land, 'vi', 0)} đất nền`, en: `${formatNum(q.deals!.homes, 'en', 0)} homes, ${formatNum(q.deals!.land, 'en', 0)} land plots`, zh: `住宅 ${formatNum(q.deals!.homes, 'zh', 0)}，地块 ${formatNum(q.deals!.land, 'zh', 0)}` })}
                {q.absorption !== undefined && q.supply !== undefined && ` · ${tx({ vi: `VARS: ${formatNum(q.supply, 'vi', 0)} căn mở bán mới, bán được ${formatNum(q.absorption, 'vi', 0)}%`, en: `VARS: ${formatNum(q.supply, 'en', 0)} units launched, ${formatNum(q.absorption, 'en', 0)}% sold`, zh: `VARS：新开盘 ${formatNum(q.supply, 'zh', 0)} 套，售出 ${formatNum(q.absorption, 'zh', 0)}%` })}`}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Section id="re-stock" icon={Warehouse} accent={ACCENT} title={tx({ vi: 'Tồn kho dự án', en: 'Unsold stock', zh: '项目库存' })} sub={tx({ vi: `Số ${quarterLabel(RE.inventory.q, 'vi')}, 27 trên 34 tỉnh thành có báo cáo.`, en: `${quarterLabel(RE.inventory.q, 'en')}, from 27 of 34 provinces.`, zh: `${quarterLabel(RE.inventory.q, 'zh')}，34 个省市中 27 个上报。` })}>
          <table className="w-full text-sm tabular-nums">
            <thead><tr className="text-xs text-ink-500 border-b border-paper-200 dark:border-ink-800"><th className="py-2 text-left font-semibold">{tx({ vi: 'Loại', en: 'Type', zh: '类型' })}</th><th className="py-2 text-right font-semibold">{tx({ vi: 'Số lượng', en: 'Units', zh: '数量' })}</th><th className="py-2 text-right font-semibold">{tx({ vi: 'So với quý trước', en: 'On quarter', zh: '环比' })}</th></tr></thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {RE.inventory.rows.map((r) => <tr key={r.id}><td className="py-2.5 font-semibold">{pickTri(r, lang)}</td><td className="py-2.5 text-right">{formatNum(r.units, lang, 0)}</td><td className="py-2.5 text-right font-semibold">+{formatNum(r.qoq, lang, 1)}%</td></tr>)}
            </tbody>
          </table>
        </Section>
        <Section id="re-credit" icon={Banknote} accent={ACCENT} title={tx({ vi: 'Tín dụng bất động sản', en: 'Property credit', zh: '房地产信贷' })} sub={tx({ vi: `Dư nợ đến ${asOf}, mức tăng so với đầu năm.`, en: `Outstanding at ${asOf}, change since the start of the year.`, zh: `截至 ${asOf} 的余额及年初以来增幅。` })}>
          <dl className="text-sm divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
            {([
              [tx({ vi: 'Tổng dư nợ', en: 'Total', zh: '总额' }), RE.credit.total, RE.credit.ytd],
              [tx({ vi: 'Kinh doanh bất động sản', en: 'Developers', zh: '房地产经营' }), RE.credit.business, RE.credit.businessYtd],
              [tx({ vi: 'Người dân vay mua nhà', en: 'Home buyers', zh: '居民购房' }), RE.credit.home, RE.credit.homeYtd],
            ] as Array<[string, number, number]>).map(([k, v, ch]) => <div key={k} className="flex justify-between gap-3 py-2.5"><dt>{k}</dt><dd className="text-right"><strong>{tn(v)}</strong> <span className="text-ink-500">+{formatNum(ch, lang, 1)}%</span></dd></div>)}
          </dl>
          <p className="text-xs text-ink-700 dark:text-paper-300">{tx({ vi: `Chiếm ${formatNum(RE.credit.share, 'vi', 1)}% dư nợ toàn nền kinh tế, nợ xấu ${formatNum(RE.credit.npl, 'vi', 1)}%.`, en: `${formatNum(RE.credit.share, 'en', 1)}% of all lending, with ${formatNum(RE.credit.npl, 'en', 1)}% non-performing.`, zh: `占全社会贷款 ${formatNum(RE.credit.share, 'zh', 1)}%，不良率 ${formatNum(RE.credit.npl, 'zh', 1)}%。` })}</p>
        </Section>
      </div>
    </MarketPageFrame>
  );
};
