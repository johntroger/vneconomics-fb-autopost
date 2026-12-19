import React, { useState } from 'react';
import { Award, Trees } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { CarbonRetirementRecord, CarbonRetirementStats, SimExchangePosition } from '../simExchangeService.ts';
import { KG_CO2_PER_TREE_YEAR, RETIRE_BONUS_CAP_VNE, RETIRE_BONUS_PER_DAY, canRetire, locOf, type CarbonLang } from './carbonSimModel.ts';

interface Props {
  lang: CarbonLang;
  positions: SimExchangePosition[];
  records: CarbonRetirementRecord[];
  stats: CarbonRetirementStats;
  onRetire: (p: SimExchangePosition, beneficiary: string, purpose: string) => void;
}

/** Retire fully paid credits for a named beneficiary and keep simulated certificates. */
export const CarbonRetirePanel: React.FC<Props> = ({ lang, positions, records, stats, onRetire }) => {
  const [beneficiary, setBeneficiary] = useState('');
  const [purpose, setPurpose] = useState('');
  const loc = locOf(lang);
  const retirable = positions.filter(canRetire);
  const dt = (iso: string) => new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));

  return (
    <section className="rounded-2xl border border-emerald-300 dark:border-emerald-900 bg-gradient-to-br from-emerald-50 to-paper-50 dark:from-emerald-950/30 dark:to-ink-900 p-3 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold flex items-center gap-2">
            <Trees className="w-5 h-5 text-emerald-600" />
            {tx({ vi: 'Khử tín chỉ (retire) và nhận chứng nhận', en: 'Retire credits and get a certificate', zh: '注销信用并获取证书' })}
          </h2>
          <p className="text-xs text-ink-500 mt-1 max-w-2xl">
            {tx({
              vi: 'Khử là hủy vĩnh viễn tín chỉ để tuyên bố bù trừ phát thải: tín chỉ biến khỏi danh mục và không bán lại được. Chỉ khử được vị thế Mua 1x đã trả đủ tiền.',
              en: 'Retiring permanently cancels a credit to claim an offset: it leaves your portfolio and can never be resold. Only fully paid 1x Buy positions can be retired.',
              zh: '注销即永久取消信用以声明抵消：信用将从组合中移除且不可再出售。只有全额支付的 1 倍买入仓位可以注销。',
            })}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
          {[
            [tx({ vi: 'Đã khử', en: 'Retired', zh: '已注销' }), `${stats.totalTonsRetired.toLocaleString(loc, { maximumFractionDigits: 3 })} t`],
            [tx({ vi: 'Cây-năm', en: 'Tree-years', zh: '树·年' }), stats.totalTreesEquivalent.toLocaleString(loc)],
            [tx({ vi: 'Lần khử', en: 'Retirements', zh: '次数' }), stats.retirementsCount.toLocaleString(loc)],
          ].map(([k, v]) => (
            <div key={k} className="px-3 py-2 rounded-xl bg-white/70 dark:bg-ink-950/60 border border-emerald-200 dark:border-emerald-900">
              <div className="text-[10px] text-ink-500">{k}</div>
              <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="block">
              <span className="font-semibold block mb-1">{tx({ vi: 'Khử thay cho (tên người/tổ chức)', en: 'Retired on behalf of', zh: '代表（个人/组织）注销' })}</span>
              <input value={beneficiary} maxLength={80} onChange={(e) => setBeneficiary(e.target.value)} placeholder={tx({ vi: 'VD: Lớp Kinh tế số K24', en: 'e.g. Digital Economics class', zh: '例如：数字经济班' })} className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950" />
            </label>
            <label className="block">
              <span className="font-semibold block mb-1">{tx({ vi: 'Mục đích', en: 'Purpose', zh: '用途' })}</span>
              <input value={purpose} maxLength={120} onChange={(e) => setPurpose(e.target.value)} placeholder={tx({ vi: 'VD: Bù phát thải chuyến thực tế', en: 'e.g. Offset a field trip', zh: '例如：抵消实地考察排放' })} className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950" />
            </label>
          </div>
          {retirable.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-emerald-300 dark:border-emerald-800 text-center text-ink-500">
              {tx({ vi: 'Chưa có tín chỉ để khử. Mua một tín chỉ ở phiếu lệnh phía trên (ví dụ VNE-TREE hoặc ARR) rồi quay lại đây.', en: 'Nothing to retire yet. Buy a credit in the order ticket above (e.g. VNE-TREE or ARR) and come back.', zh: '暂无可注销的信用。请先在上方下单买入（如 VNE-TREE 或 ARR）。' })}
            </div>
          ) : (
            <div className="space-y-1.5">
              {retirable.map((p) => (
                <div key={p.id} className="p-2.5 rounded-xl bg-white dark:bg-ink-950 border border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                  <div>
                    <div className="font-bold">{p.pairLabel}</div>
                    <div className="text-[11px] text-ink-500">
                      {p.units.toLocaleString(loc, { maximumFractionDigits: 4 })} tCO2e · {p.marginVne.toLocaleString(loc, { maximumFractionDigits: 2 })} VNE
                    </div>
                  </div>
                  <button type="button" onClick={() => onRetire(p, beneficiary, purpose)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1">
                    <Trees className="w-3.5 h-3.5" /> {tx({ vi: 'Khử', en: 'Retire', zh: '注销' })}
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="text-[10px] text-ink-500">
            {tx({
              vi: `Quy đổi cây chỉ để dễ hình dung: một cây trưởng thành hấp thụ khoảng ${KG_CO2_PER_TREE_YEAR} kg CO2 mỗi năm. Thưởng ESG bằng 5% giá trị tín chỉ, tối đa ${RETIRE_BONUS_CAP_VNE} VNE, tối đa ${RETIRE_BONUS_PER_DAY} lần mỗi ngày.`,
              en: `The tree figure is only illustrative: a mature tree absorbs about ${KG_CO2_PER_TREE_YEAR} kg of CO2 a year. The ESG bonus is 5% of the credit's value, at most ${RETIRE_BONUS_CAP_VNE} VNE, at most ${RETIRE_BONUS_PER_DAY} times a day.`,
              zh: `换算成树木仅为便于理解：一棵成年树每年约吸收 ${KG_CO2_PER_TREE_YEAR} 千克二氧化碳。ESG 奖励为信用价值的 5%，最多 ${RETIRE_BONUS_CAP_VNE} VNE，每天最多 ${RETIRE_BONUS_PER_DAY} 次。`,
            })}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-ink-500 flex items-center gap-1">
            <Award className="w-4 h-4 text-amber-500" /> {tx({ vi: 'Chứng nhận khử (mô phỏng)', en: 'Retirement certificates (simulated)', zh: '注销证书（模拟）' })}
          </h3>
          {records.length === 0 ? (
            <div className="text-xs text-ink-500">{tx({ vi: 'Chứng nhận sẽ hiện ở đây sau lần khử đầu tiên.', en: 'Certificates appear here after your first retirement.', zh: '首次注销后证书将显示在此处。' })}</div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {records.slice(0, 12).map((r) => (
                <div key={r.id} className="p-3 rounded-xl border-2 border-double border-emerald-400 dark:border-emerald-800 bg-white dark:bg-ink-950 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-mono text-[10px] text-ink-500">{r.serial}</span>
                    <span className="text-[10px] text-ink-500">{dt(r.retiredAt)}</span>
                  </div>
                  <div className="mt-1 font-bold text-emerald-700 dark:text-emerald-300">
                    {r.tons.toLocaleString(loc, { maximumFractionDigits: 4 })} tCO2e · {r.code}
                  </div>
                  <div className="text-[11px]">
                    {r.beneficiary ? `${tx({ vi: 'Thay cho', en: 'On behalf of', zh: '代表' })}: ${r.beneficiary}` : tx({ vi: 'Không ghi người thụ hưởng', en: 'No beneficiary named', zh: '未填写受益人' })}
                    {r.purpose ? ` · ${r.purpose}` : ''}
                  </div>
                  <div className="text-[10px] text-ink-500">
                    ≈ {r.trees.toLocaleString(loc)} {tx({ vi: 'cây-năm', en: 'tree-years', zh: '树·年' })}
                    {r.bonusVne > 0 ? ` · +${r.bonusVne} VNE ESG` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-[10px] text-ink-500">
            {tx({ vi: 'Chứng nhận chỉ lưu trên trình duyệt này để học quy trình, không có giá trị pháp lý và không phải tuyên bố trung hòa carbon.', en: 'Certificates are stored in this browser for learning only; they have no legal value and are not a carbon-neutral claim.', zh: '证书仅保存在本浏览器中供学习之用，不具法律效力，也不构成碳中和声明。' })}
          </p>
        </div>
      </div>
    </section>
  );
};
