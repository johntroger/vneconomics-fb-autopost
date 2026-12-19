import React, { useMemo, useState } from 'react';
import { Ship } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  CBAM_DE_MINIMIS_TONNES,
  CBAM_PRICES,
  CBAM_PRODUCTS,
  CBAM_YEARS,
  computeCbam,
  formatDate,
  formatVndShort,
  locOf,
  pick,
  type CarbonLang,
  type CbamProduct,
} from './carbonSimModel.ts';

interface Props {
  lang: CarbonLang;
  euaEur: number;
  eurVnd: number;
  vn25Vnd: number;
}

/**
 * EU CBAM cost on Vietnamese exports: certificates for the embedded emissions not covered by
 * EU free allocation in that year, minus the carbon price effectively paid in Vietnam.
 */
export const CarbonCbam: React.FC<Props> = ({ lang, euaEur, eurVnd, vn25Vnd }) => {
  const [productId, setProductId] = useState<CbamProduct['id']>('steel_bf');
  const product = CBAM_PRODUCTS.find((p) => p.id === productId) || CBAM_PRODUCTS[0];
  const [tonnes, setTonnes] = useState(50000);
  const [intensity, setIntensity] = useState(product.intensity);
  const [priceMode, setPriceMode] = useState<'live' | 'q'>('live');
  const [paidPct, setPaidPct] = useState(0);
  const [year, setYear] = useState(2030);

  const latest = CBAM_PRICES[CBAM_PRICES.length - 1];
  const cbamEur = priceMode === 'live' && euaEur > 0 ? euaEur : latest.eur;
  const paidVnd = (vn25Vnd * paidPct) / 100;
  const loc = locOf(lang);

  const rows = useMemo(
    () => CBAM_YEARS.map((y) => ({ y, r: computeCbam({ tonnes, intensity, year: y, cbamEur, eurVnd, paidVnd }) })),
    [tonnes, intensity, cbamEur, eurVnd, paidVnd],
  );
  const cur = rows.find((x) => x.y === year)?.r ?? rows[0].r;
  const maxNet = Math.max(...rows.map((x) => x.r.netVnd), 1);

  const choose = (p: CbamProduct) => {
    setProductId(p.id);
    setIntensity(p.intensity);
  };

  const input = 'w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums text-xs';

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-5 space-y-4">
      <div>
        <h2 className="font-serif text-lg sm:text-xl font-bold flex items-center gap-2">
          <Ship className="w-5 h-5 text-blue-600" />
          {tx({ vi: 'Máy tính CBAM cho hàng xuất khẩu sang EU', en: 'CBAM calculator for exports to the EU', zh: '出口欧盟 CBAM 计算器' })}
        </h2>
        <p className="text-xs text-ink-500 mt-1">
          {tx({
            vi: 'Từ 01/01/2026 EU áp dụng CBAM chính thức. Nhà nhập khẩu mua chứng chỉ cho phần phát thải ẩn không được EU cấp miễn phí: 2,5% năm 2026, tăng dần lên 100% năm 2034. Giá carbon đã thực trả ở Việt Nam được khấu trừ; hạn ngạch được cấp miễn phí thì không.',
            en: 'CBAM’s definitive period started on 1 Jan 2026. Importers buy certificates for the embedded emissions not covered by EU free allocation: 2.5% in 2026, rising to 100% in 2034. Carbon prices actually paid in Vietnam are deducted; free allowances are not.',
            zh: 'CBAM 于 2026 年 1 月 1 日进入正式阶段。进口商须为欧盟免费配额未覆盖的隐含排放购买证书：2026 年为 2.5%，2034 年逐步升至 100%。在越南实际支付的碳价可扣除；免费配额不可扣除。',
          })}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CBAM_PRODUCTS.map((p) => (
          <button key={p.id} type="button" onClick={() => choose(p)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${p.id === productId ? 'bg-blue-700 text-white border-blue-700' : 'border-paper-300 dark:border-ink-700 hover:border-blue-600'}`}>
            {pick(p.name, lang)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-3 text-xs">
          <label className="block">
            <span className="font-semibold block mb-1">{tx({ vi: 'Lượng xuất sang EU mỗi năm (tấn hàng)', en: 'Exports to the EU per year (t of goods)', zh: '每年出口欧盟数量（吨）' })}</span>
            <input type="number" min={0} step={1000} value={tonnes} onChange={(e) => setTonnes(Math.max(0, Number(e.target.value) || 0))} className={input} />
          </label>
          <label className="block">
            <span className="font-semibold block mb-1">{tx({ vi: 'Phát thải ẩn (tCO2e/tấn hàng)', en: 'Embedded emissions (tCO2e/t)', zh: '隐含排放（吨二氧化碳当量/吨）' })}</span>
            <input type="number" min={0} step={0.05} value={intensity} onChange={(e) => setIntensity(Math.max(0, Number(e.target.value) || 0))} className={input} />
            <span className="text-[10px] text-ink-500">
              {tx({ vi: 'Số mặc định là mức minh họa; thực tế dùng số liệu đo đạc của nhà máy hoặc giá trị mặc định EU công bố (thường cao hơn).', en: 'The default is illustrative; in practice use the plant’s verified data or the EU default values (usually higher).', zh: '默认值仅为示意；实际应使用工厂核查数据或欧盟公布的默认值（通常更高）。' })}
            </span>
          </label>
          <div>
            <span className="font-semibold block mb-1">{tx({ vi: 'Giá chứng chỉ CBAM', en: 'CBAM certificate price', zh: 'CBAM 证书价格' })}</span>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" onClick={() => setPriceMode('live')} className={`px-2.5 py-1 rounded-lg font-bold border ${priceMode === 'live' ? 'bg-blue-700 text-white border-blue-700' : 'border-paper-300 dark:border-ink-700'}`}>
                EUA {tx({ vi: 'hôm nay', en: 'today', zh: '今日' })} €{euaEur.toLocaleString(loc, { maximumFractionDigits: 2 })}
              </button>
              <button type="button" onClick={() => setPriceMode('q')} className={`px-2.5 py-1 rounded-lg font-bold border ${priceMode === 'q' ? 'bg-blue-700 text-white border-blue-700' : 'border-paper-300 dark:border-ink-700'}`}>
                {latest.quarter} €{latest.eur.toLocaleString(loc)}
              </button>
            </div>
            <div className="text-[10px] text-ink-500 mt-1">
              {tx({ vi: 'Giá EU công bố:', en: 'EU published prices:', zh: '欧盟公布价格：' })} {CBAM_PRICES.map((p) => `${p.quarter} €${p.eur.toLocaleString(loc)} (${formatDate(p.published, lang)})`).join(' · ')}.{' '}
              {tx({ vi: 'Từ 2027 công bố theo tuần.', en: 'Weekly from 2027.', zh: '2027 年起按周公布。' })}
            </div>
          </div>
          <label className="block">
            <span className="flex justify-between font-semibold mb-1">
              <span>{tx({ vi: 'Phần phát thải đã thực trả giá carbon ở Việt Nam', en: 'Share of emissions with a carbon price actually paid in Vietnam', zh: '在越南实际支付碳价的排放比例' })}</span>
              <span className="tabular-nums text-blue-700 dark:text-blue-300">{paidPct}%</span>
            </span>
            <input type="range" min={0} max={100} step={5} value={paidPct} onChange={(e) => setPaidPct(Number(e.target.value))} className="w-full accent-blue-600" />
            <span className="text-[10px] text-ink-500">
              {tx({ vi: 'Hạn ngạch thí điểm được cấp miễn phí nên mặc định 0%: chỉ phần doanh nghiệp phải mua thêm VN2025 mới được tính là giá đã trả.', en: 'Pilot quotas are free, so the default is 0%: only VN2025 bought on top counts as a price paid.', zh: '试点配额为免费分配，因此默认为 0%：只有额外购买的 VN2025 才算已支付碳价。' })}
            </span>
          </label>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {CBAM_YEARS.map((y) => (
              <button key={y} type="button" onClick={() => setYear(y)} className={`px-2 py-1 rounded-lg text-[11px] font-bold ${y === year ? 'bg-blue-700 text-white' : 'bg-paper-200 dark:bg-ink-800'}`}>
                {y}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
            {[
              [tx({ vi: 'Phát thải ẩn', en: 'Embedded emissions', zh: '隐含排放' }), `${cur.embedded.toLocaleString(loc)} t`],
              [tx({ vi: `Phải mua chứng chỉ (${cur.coveragePct.toLocaleString(loc)}%)`, en: `Certificates needed (${cur.coveragePct.toLocaleString(loc)}%)`, zh: `需购证书（${cur.coveragePct.toLocaleString(loc)}%）` }), cur.certificates.toLocaleString(loc)],
              [tx({ vi: 'Được khấu trừ', en: 'Deduction', zh: '可扣除' }), `€${cur.deductionEur.toLocaleString(loc)}`],
              [tx({ vi: 'Chi phí CBAM', en: 'CBAM cost', zh: 'CBAM 成本' }), `€${cur.netEur.toLocaleString(loc)}`],
            ].map(([k, v]) => (
              <div key={k} className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                <div className="text-[10px] text-ink-500">{k}</div>
                <div className="font-extrabold">{v}</div>
              </div>
            ))}
            <div className="col-span-2 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
              <div className="text-[10px] text-ink-500">{tx({ vi: `Năm ${year}: chi phí quy đổi`, en: `${year}: cost in VND`, zh: `${year} 年：折合越南盾` })}</div>
              <div className="text-xl font-extrabold text-blue-700 dark:text-blue-300">{cur.exempt ? tx({ vi: 'Miễn (≤ 50 tấn/năm)', en: 'Exempt (≤ 50 t/yr)', zh: '豁免（≤ 50 吨/年）' }) : formatVndShort(cur.netVnd, lang)}</div>
              {!cur.exempt && <div className="text-[11px] text-ink-600 dark:text-ink-300">≈ {cur.perTonneProductVnd.toLocaleString(loc)} ₫ / {tx({ vi: 'tấn hàng', en: 't of goods', zh: '吨产品' })}</div>}
            </div>
          </div>
          <div className="space-y-1">
            {rows.map(({ y, r }) => (
              <button key={y} type="button" onClick={() => setYear(y)} className="w-full grid grid-cols-[36px_1fr_auto] items-center gap-2 text-[11px] tabular-nums">
                <span className={`font-bold ${y === year ? 'text-blue-700 dark:text-blue-300' : ''}`}>{y}</span>
                <span className="h-3 rounded bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  <span className={`block h-full rounded ${y === year ? 'bg-blue-600' : 'bg-blue-400/70'}`} style={{ width: `${Math.max(0.5, (r.netVnd / maxNet) * 100)}%` }} />
                </span>
                <span className="text-right">{formatVndShort(r.netVnd, lang)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[10px] text-ink-500">
        {tx({
          vi: `Ước tính giữ nguyên giá và sản lượng qua các năm. Nhà nhập khẩu nhập không quá ${CBAM_DE_MINIMIS_TONNES} tấn hàng CBAM mỗi năm được miễn. Chứng chỉ cho hàng nhập năm 2026 được bán từ tháng 2/2027. Đây là công cụ học tập, không thay thế tư vấn tuân thủ.`,
          en: `Assumes constant prices and volumes. Importers bringing in ${CBAM_DE_MINIMIS_TONNES} t of CBAM goods or less a year are exempt. Certificates for 2026 imports go on sale in February 2027. A learning tool, not compliance advice.`,
          zh: `假设价格和数量逐年不变。每年进口 CBAM 商品不超过 ${CBAM_DE_MINIMIS_TONNES} 吨的进口商可豁免。2026 年进口对应的证书自 2027 年 2 月起出售。本工具仅供学习，不构成合规建议。`,
        })}
      </p>
    </section>
  );
};
