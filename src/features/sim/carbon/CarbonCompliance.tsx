import React, { useMemo, useState } from 'react';
import { Factory } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  BORROW_CAP_PCT,
  OFFSET_CAP_PCT,
  SECTORS,
  computeCompliance,
  formatTons,
  formatVnd,
  formatVndShort,
  locOf,
  pick,
  type CarbonLang,
  type Sector,
} from './carbonSimModel.ts';

interface Props {
  lang: CarbonLang;
  /** live VND prices per tonne */
  vn25Vnd: number;
  euaVnd: number;
  offsetDefaultVnd: number;
}

const Slider: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; display: string }> = ({ label, value, min, max, step, onChange, display }) => (
  <label className="block text-xs">
    <span className="flex justify-between gap-2 mb-1">
      <span className="font-semibold">{label}</span>
      <span className="tabular-nums font-bold text-emerald-700 dark:text-emerald-400">{display}</span>
    </span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-emerald-600" />
  </label>
);

/**
 * A covered Vietnamese facility in the 2025–2026 pilot: quota from an allocation benchmark,
 * verified emissions, then how to close the gap with VN2025 allowances, offsets (≤ 30%) and
 * borrowing (≤ 15%), compared with what the same gap would cost under EU ETS prices.
 */
export const CarbonCompliance: React.FC<Props> = ({ lang, vn25Vnd, euaVnd, offsetDefaultVnd }) => {
  const [sectorId, setSectorId] = useState<Sector['id']>('bfbof');
  const sector = SECTORS.find((s) => s.id === sectorId) || SECTORS[0];
  const [output, setOutput] = useState(sector.output);
  const [intensity, setIntensity] = useState(sector.intensity);
  const [allowanceVnd, setAllowanceVnd] = useState(vn25Vnd);
  const [offsetVnd, setOffsetVnd] = useState(Math.round(offsetDefaultVnd / 1000) * 1000);
  const [offsetPct, setOffsetPct] = useState(10);
  const [borrowPct, setBorrowPct] = useState(0);

  const choose = (s: Sector) => {
    setSectorId(s.id);
    setOutput(s.output);
    setIntensity(s.intensity);
  };

  const r = useMemo(
    () => computeCompliance({ output, intensity, benchmark: sector.benchmark, allowanceVnd, offsetVnd, offsetPct, borrowPct, euaVnd }),
    [output, intensity, sector.benchmark, allowanceVnd, offsetVnd, offsetPct, borrowPct, euaVnd],
  );
  const loc = locOf(lang);
  const unit = pick(sector.unit, lang);
  const short = r.gap > 0;
  const barMax = Math.max(r.quota, r.emissions, 1);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-5 space-y-4">
      <div>
        <h2 className="font-serif text-lg sm:text-xl font-bold flex items-center gap-2">
          <Factory className="w-5 h-5 text-emerald-600" />
          {tx({ vi: 'Mô phỏng nhà máy tuân thủ hạn ngạch', en: 'Plant compliance simulator', zh: '工厂配额履约模拟' })}
        </h2>
        <p className="text-xs text-ink-500 mt-1">
          {tx({
            vi: 'Bạn là giám đốc một trong 110 cơ sở được phân bổ hạn ngạch giai đoạn 2025–2026. Hạn ngạch = sản lượng × hệ số phân bổ; phát thải thật = sản lượng × cường độ phát thải. Thiếu thì mua VN2025, dùng tín chỉ bù trừ (tối đa 30%) hoặc vay hạn ngạch kỳ sau (tối đa 15%).',
            en: 'You run one of the 110 facilities with a 2025–2026 quota. Quota = output × allocation benchmark; real emissions = output × emission intensity. If you are short, buy VN2025, use offsets (up to 30%) or borrow from the next period (up to 15%).',
            zh: '您管理 2025–2026 年获配额的 110 家设施之一。配额 = 产量 × 分配基准；实际排放 = 产量 × 排放强度。若配额不足，可购买 VN2025、使用抵消信用（最多 30%）或向下一期借用（最多 15%）。',
          })}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SECTORS.map((s) => (
          <button key={s.id} type="button" onClick={() => choose(s)} className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${s.id === sectorId ? 'bg-emerald-700 text-white border-emerald-700' : 'border-paper-300 dark:border-ink-700 hover:border-emerald-600'}`}>
            {pick(s.name, lang)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-3">
          <p className="text-[11px] text-ink-500">{pick(sector.example, lang)}</p>
          <Slider
            label={tx({ vi: `Sản lượng năm (${unit})`, en: `Annual output (${unit})`, zh: `年产量（${unit}）` })}
            value={output}
            min={sector.outputMin}
            max={sector.outputMax}
            step={sector.outputMin / 5}
            onChange={setOutput}
            display={output.toLocaleString(loc)}
          />
          <Slider
            label={tx({ vi: `Cường độ phát thải (tCO2/${unit})`, en: `Emission intensity (tCO2/${unit})`, zh: `排放强度（吨二氧化碳/${unit}）` })}
            value={intensity}
            min={sector.intensityMin}
            max={sector.intensityMax}
            step={0.01}
            onChange={setIntensity}
            display={intensity.toLocaleString(loc, { minimumFractionDigits: 2 })}
          />
          <div className="text-[11px] text-ink-500 -mt-1">
            {tx({ vi: 'Hệ số phân bổ minh họa:', en: 'Illustrative benchmark:', zh: '示意分配基准：' })} <strong className="tabular-nums">{sector.benchmark.toLocaleString(loc)}</strong> tCO2/{unit}
          </div>
          <Slider
            label={tx({ vi: 'Giá hạn ngạch VN2025 (đ/tấn)', en: 'VN2025 price (VND/t)', zh: 'VN2025 价格（越南盾/吨）' })}
            value={allowanceVnd}
            min={50000}
            max={1500000}
            step={10000}
            onChange={setAllowanceVnd}
            display={formatVnd(allowanceVnd, lang)}
          />
          <Slider
            label={tx({ vi: 'Giá tín chỉ bù trừ (đ/tấn)', en: 'Offset credit price (VND/t)', zh: '抵消信用价格（越南盾/吨）' })}
            value={offsetVnd}
            min={20000}
            max={1000000}
            step={5000}
            onChange={setOffsetVnd}
            display={formatVnd(offsetVnd, lang)}
          />
          <Slider
            label={tx({ vi: `Tỷ lệ dùng tín chỉ bù trừ (tối đa ${OFFSET_CAP_PCT}% hạn ngạch)`, en: `Offsets used (max ${OFFSET_CAP_PCT}% of quota)`, zh: `使用抵消信用（最多配额的 ${OFFSET_CAP_PCT}%）` })}
            value={offsetPct}
            min={0}
            max={OFFSET_CAP_PCT}
            step={1}
            onChange={setOffsetPct}
            display={`${offsetPct}%`}
          />
          <Slider
            label={tx({ vi: `Vay hạn ngạch kỳ sau (tối đa ${BORROW_CAP_PCT}%)`, en: `Borrow from next period (max ${BORROW_CAP_PCT}%)`, zh: `向下一期借用（最多 ${BORROW_CAP_PCT}%）` })}
            value={borrowPct}
            min={0}
            max={BORROW_CAP_PCT}
            step={1}
            onChange={setBorrowPct}
            display={`${borrowPct}%`}
          />
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5 text-xs tabular-nums">
            {[
              { label: tx({ vi: 'Hạn ngạch được cấp', en: 'Quota allocated', zh: '分配配额' }), v: r.quota, color: '#10B981' },
              { label: tx({ vi: 'Phát thải thật', en: 'Actual emissions', zh: '实际排放' }), v: r.emissions, color: short ? '#E11D48' : '#0EA5E9' },
            ].map((b) => (
              <div key={b.label}>
                <div className="flex justify-between">
                  <span>{b.label}</span>
                  <strong>{formatTons(b.v, lang)}</strong>
                </div>
                <div className="h-3 rounded bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  <div className="h-full rounded" style={{ width: `${(b.v / barMax) * 100}%`, background: b.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className={`p-3 rounded-xl border ${short ? 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30' : 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30'}`}>
            <div className="text-[11px] text-ink-500">{short ? tx({ vi: 'Thiếu hạn ngạch', en: 'Shortfall', zh: '配额缺口' }) : tx({ vi: 'Dư hạn ngạch', en: 'Surplus', zh: '配额盈余' })}</div>
            <div className={`text-xl font-extrabold tabular-nums ${short ? 'text-rose-600' : 'text-emerald-600'}`}>{formatTons(Math.abs(r.gap), lang)}</div>
            {!short && (
              <p className="text-[11px] mt-1">
                {tx({ vi: 'Có thể bán trên sàn HNX, thu khoảng', en: 'Could be sold on HNX for about', zh: '可在 HNX 出售，约可获得' })} <strong>{formatVndShort(r.surplusValueVnd, lang)}</strong>
                {tx({ vi: ', hoặc chuyển sang kỳ sau.', en: ', or banked for the next period.', zh: '，或结转至下一期。' })}
              </p>
            )}
          </div>

          {short && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums">
                <tbody>
                  {[
                    [tx({ vi: 'Mua hạn ngạch VN2025', en: 'Buy VN2025', zh: '购买 VN2025' }), formatTons(r.bought, lang), formatVndShort(r.bought * allowanceVnd, lang)],
                    [tx({ vi: 'Dùng tín chỉ bù trừ', en: 'Use offsets', zh: '使用抵消信用' }), formatTons(r.offsetUsed, lang), formatVndShort(r.offsetUsed * offsetVnd, lang)],
                    [tx({ vi: 'Vay hạn ngạch kỳ sau', en: 'Borrow from next period', zh: '向下一期借用' }), formatTons(r.borrowed, lang), tx({ vi: 'trả ở kỳ sau', en: 'repaid next period', zh: '下期偿还' })],
                  ].map(([a, b, cc]) => (
                    <tr key={a} className="border-b border-paper-200 dark:border-ink-800">
                      <td className="py-1.5 pr-2">{a}</td>
                      <td className="py-1.5 pr-2 text-right">{b}</td>
                      <td className="py-1.5 text-right font-semibold">{cc}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-1.5 pr-2 font-bold">{tx({ vi: 'Chi phí tuân thủ năm nay', en: 'Compliance cost this year', zh: '本年度履约成本' })}</td>
                    <td />
                    <td className="py-1.5 text-right font-extrabold text-rose-600">{formatVndShort(r.costVnd, lang)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <div className="text-[10px] text-ink-500">{tx({ vi: `Chi phí carbon trên mỗi ${unit}`, en: `Carbon cost per ${unit}`, zh: `每${unit}碳成本` })}</div>
              <div className="font-extrabold tabular-nums">{formatVnd(r.costPerUnitVnd, lang)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
              <div className="text-[10px] text-ink-500">{tx({ vi: 'Tiết kiệm nhờ bù trừ', en: 'Saved with offsets', zh: '抵消节省' })}</div>
              <div className="font-extrabold tabular-nums text-emerald-600">{formatVndShort(r.savingVnd, lang)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 col-span-2">
              <div className="text-[10px] text-ink-500">{tx({ vi: 'Nếu cùng phần thiếu này phải mua theo giá EU ETS hôm nay', en: 'The same shortfall at today’s EU ETS price', zh: '同样缺口按今日欧盟碳价计算' })}</div>
              <div className="font-extrabold tabular-nums text-blue-700 dark:text-blue-300">{formatVndShort(r.euCostVnd, lang)}</div>
            </div>
          </div>
        </div>
      </div>

      <p className="text-[10px] text-ink-500">
        {tx({
          vi: 'Hệ số phân bổ và cường độ phát thải ở đây là số minh họa theo mức phổ biến của ngành, không phải số liệu chính thức trong Quyết định 263/QĐ-TTg. Hạn nộp trả hạn ngạch 2025–2026 là tháng 12/2027. Không nộp đủ hạn ngạch bị xử phạt theo quy định.',
          en: 'Benchmarks and intensities here are illustrative industry-typical values, not the official figures in Decision 263/QD-TTg. Allowances for 2025–2026 are due in December 2027. Failing to surrender enough is penalised under Vietnamese regulations.',
          zh: '此处的分配基准和排放强度为行业常见示意值，并非第 263/QD-TTg 号决定中的官方数据。2025–2026 年配额须于 2027 年 12 月清缴。清缴不足将依法受罚。',
        })}
      </p>
    </section>
  );
};
