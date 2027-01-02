/** Bài 4–6: trả góp và thẻ tín dụng · vay mua nhà · thuê hay mua. */
import React, { useEffect, useMemo, useState } from 'react';
import { CreditCard, Home, KeyRound, ListOrdered, Smartphone, Wallet } from 'lucide-react';
import { FLOAT_ASSUMPTION, HOME_LOAN_OFFERS } from './pfData.ts';
import { breakEvenGrowth, cardPayoff, installment, maxLoan, mortgage, netSalary, payoffPlan, rentVsBuy, type Debt } from './pfModels.ts';
import { PF_QUIZZES } from './pfContent.ts';
import { C, duration, Explain, fmtNum, Formula, type LessonProps, LineChart, money, MoneyInput, Note, pc, Panel, SectionCard, Seg, Slider, SplitBar, Stat, t3, TriQuiz, TryIt } from './pfUi.tsx';

const yrs = (v: number): string => t3(`năm ${fmtNum(v, 0)}`, `yr ${fmtNum(v, 0)}`, `第 ${fmtNum(v, 0)} 年`);

/* ─────────────── Bài 4 ─────────────── */

type PresetId = 'zero' | 'fee' | 'flat';
const PRESETS: Record<PresetId, { months: number; downPct: number; flatPct: number; upfrontPct: number; cashDiscountPct: number }> = {
  zero: { months: 12, downPct: 0, flatPct: 0, upfrontPct: 0, cashDiscountPct: 5 },
  fee: { months: 12, downPct: 0, flatPct: 1.5, upfrontPct: 0, cashDiscountPct: 0 },
  flat: { months: 24, downPct: 30, flatPct: 2, upfrontPct: 5, cashDiscountPct: 0 },
};

const DEBTS0 = [
  { balance: 25e6, aprPct: 33, minPay: 1.25e6 },
  { balance: 12e6, aprPct: 24, minPay: 0.84e6 },
  { balance: 60e6, aprPct: 14, minPay: 1.8e6 },
];

export const CreditLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [preset, setPreset] = useState<PresetId>('zero');
  const [price, setPrice] = useState(25e6);
  const [f, setF] = useState(PRESETS.zero);
  const [balance, setBalance] = useState(30e6);
  const [apr, setApr] = useState(33);
  const [minPct, setMinPct] = useState(5);
  const [fixed, setFixed] = useState(2e6);
  const [debts, setDebts] = useState(DEBTS0);
  const [budget, setBudget] = useState(6e6);

  const r = useMemo(() => installment({ price, ...f }), [price, f]);
  const min = useMemo(() => cardPayoff(balance, apr, { minPct, minFloor: 100_000 }), [balance, apr, minPct]);
  const fix = useMemo(() => cardPayoff(balance, apr, { fixed }), [balance, apr, fixed]);
  const names = [t3('Thẻ tín dụng', 'Credit card', '信用卡'), t3('Trả góp điện thoại', 'Phone installment', '手机分期'), t3('Vay mua xe', 'Motorbike loan', '摩托车贷款')];
  const list: Debt[] = debts.map((d, i) => ({ ...d, name: names[i] }));
  const minSum = debts.reduce((s, d) => s + (d.balance > 0 ? d.minPay : 0), 0);
  const pay = Math.max(budget, minSum);
  const av = payoffPlan(list, pay, 'avalanche');
  const sn = payoffPlan(list, pay, 'snowball');

  useEffect(() => {
    onSummary(
      `Installment: price ${price}, ${f.months} months, down ${f.downPct}%, flat ${f.flatPct}%/month, upfront fee ${f.upfrontPct}%, cash discount forgone ${f.cashDiscountPct}%. True APR ${r.aprPct.toFixed(1)}%, extra cost ${Math.round(r.extra)} VND. Card balance ${balance} at ${apr}%: minimum payments (${minPct}%) take ${min.months} months and ${Math.round(min.interest)} interest; fixed ${fixed}/month takes ${fix.months} months and ${Math.round(fix.interest)}. Debts plan ${pay}/month: avalanche ${av.months} months, interest ${Math.round(av.interest)}; snowball ${sn.months} months, interest ${Math.round(sn.interest)}.`,
    );
  }, [price, f, r, balance, apr, minPct, min, fixed, fix, pay, av.months, av.interest, sn.months, sn.interest, onSummary]);

  const set = (p: Partial<typeof f>) => setF((s) => ({ ...s, ...p }));

  return (
    <div className="space-y-4">
      <Explain title={t3('Mọi gói trả góp đều quy được về một con số', 'Every installment plan reduces to one number', '任何分期方案都能换算成一个数字')}>
        <p>
          {t3(
            'Người bán thích nói "0%", "chỉ 1,5% mỗi tháng" hay "mỗi ngày một ly cà phê". Để so các lời mời, hãy tìm lãi suất năm làm cho các khoản bạn trả đúng bằng số tiền bạn thật sự được vay.',
            'Sellers like to say "0%", "just 1.5% a month" or "a coffee a day". To compare offers, find the annual rate that makes your payments equal to the money you truly borrowed.',
            '商家喜欢说“0%”“每月仅 1.5%”或“每天一杯咖啡”。要比较这些方案，需求出使你的还款恰好等于实际借款的年利率。',
          )}
        </p>
        <Formula>{t3('Tiền thật được vay = Σ khoản trả / (1 + r)^tháng     Lãi năm = r × 12', 'Money truly borrowed = Σ payment / (1 + r)^month     Annual rate = r × 12', '实际借款 = Σ 还款 / (1 + r)^月     年利率 = r × 12')}</Formula>
      </Explain>

      <SectionCard title={t3('Bóc lãi thật của gói trả góp', 'Uncover the real installment rate', '揭示分期的真实利率')} icon={<Smartphone className="w-5 h-5 text-[#146EBE]" />}>
        <Seg<PresetId>
          value={preset}
          onChange={(id) => {
            setPreset(id);
            setF(PRESETS[id]);
          }}
          options={[
            { id: 'zero', label: t3('"0%", trả thẳng giảm 5%', '"0%", 5% off for cash', '“0%”，现金减 5%') },
            { id: 'fee', label: t3('Phí chuyển đổi 1,5%/tháng', '1.5% monthly conversion fee', '每月 1.5% 手续费') },
            { id: 'flat', label: t3('Lãi phẳng 2%/tháng + bảo hiểm 5%', '2% flat + 5% insurance', '固定月息 2% + 保险 5%') },
          ]}
        />
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="grid sm:grid-cols-2 gap-2 content-start">
            <MoneyInput label={t3('Giá niêm yết', 'List price', '标价')} value={price} min={1e6} max={200e6} step={5e5} onChange={setPrice} />
            <Slider label={t3('Số tháng trả', 'Months', '期数')} value={f.months} min={3} max={36} step={1} onChange={(v) => set({ months: v })} display={String(f.months)} />
            <Slider label={t3('Trả trước', 'Down payment', '首付')} value={f.downPct} min={0} max={60} step={5} onChange={(v) => set({ downPct: v })} display={`${f.downPct}%`} />
            <Slider label={t3('Lãi hoặc phí phẳng mỗi tháng', 'Flat monthly rate or fee', '每月固定利息或手续费')} value={f.flatPct} min={0} max={4} step={0.1} onChange={(v) => set({ flatPct: v })} display={pc(f.flatPct)} hint={t3('Tính trên số vay ban đầu', 'Charged on the original amount', '按最初借款计算')} />
            <Slider label={t3('Phí thu một lần', 'One-off fee', '一次性费用')} value={f.upfrontPct} min={0} max={12} step={0.5} onChange={(v) => set({ upfrontPct: v })} display={pc(f.upfrontPct)} hint={t3('Bảo hiểm khoản vay, phí hồ sơ', 'Loan insurance, paperwork', '贷款保险、手续费')} />
            <Slider label={t3('Giảm giá nếu trả thẳng', 'Discount for cash', '现金折扣')} value={f.cashDiscountPct} min={0} max={20} step={0.5} onChange={(v) => set({ cashDiscountPct: v })} display={pc(f.cashDiscountPct)} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Lãi thật mỗi năm', 'Real annual rate', '真实年利率')} value={pc(r.aprPct)} tone={r.aprPct > 20 ? 'bad' : r.aprPct < 1 ? 'good' : 'default'} hint={`${t3('tính cả lãi kép', 'with compounding', '含复利')}: ${pc(r.earPct)}`} />
              <Stat label={t3('Trả đắt hơn trả thẳng', 'Extra versus paying cash', '比现金多付')} value={money(r.extra)} tone={r.extra > 0 ? 'bad' : 'good'} />
              <Stat label={t3('Trả mỗi tháng', 'Monthly payment', '每月还款')} value={money(r.monthly)} />
              <Stat label={t3('Tổng tiền bỏ ra', 'Total paid', '总支付')} value={money(r.totalPaid)} hint={`${t3('giá trả thẳng', 'cash price', '现金价')} ${money(r.cashPrice)}`} />
            </div>
            <SplitBar
              ariaLabel={t3('So lãi quảng cáo và lãi thật', 'Advertised versus real rate', '宣传利率与真实利率')}
              parts={[
                { label: t3('Giá trả thẳng', 'Cash price', '现金价'), value: r.cashPrice, color: C.blue, note: money(r.cashPrice) },
                { label: t3('Tiền trả thêm', 'Extra cost', '额外成本'), value: Math.max(0, r.extra), color: C.red, note: money(Math.max(0, r.extra)) },
              ]}
            />
            <Note tone={r.aprPct > 20 ? 'warn' : 'info'}>
              {f.flatPct > 0
                ? t3(`Lời mời ghi ${pc(f.flatPct)} mỗi tháng, nghe như ${pc(f.flatPct * 12, 0)} một năm. Lãi thật là ${pc(r.aprPct)}, vì bạn trả gốc dần mà lãi vẫn tính trên số ban đầu.`, `The offer says ${pc(f.flatPct)} a month, which sounds like ${pc(f.flatPct * 12, 0)} a year. The real rate is ${pc(r.aprPct)}, because you repay principal while interest stays on the original amount.`, `方案写着每月 ${pc(f.flatPct)}，听起来像每年 ${pc(f.flatPct * 12, 0)}。真实利率是 ${pc(r.aprPct)}，因为你逐月归还本金，而利息仍按最初金额计算。`)
                : r.extra > 0
                  ? t3(`Quảng cáo ghi 0%, nhưng bạn mất ${money(r.extra)} so với trả thẳng. Khoản đó tương đương lãi ${pc(r.aprPct)} một năm.`, `The ad says 0%, but you pay ${money(r.extra)} more than cash. That equals ${pc(r.aprPct)} a year.`, `广告写 0%，但你比现金多付 ${money(r.extra)}，相当于年利率 ${pc(r.aprPct)}。`)
                  : t3('Gói này đúng là 0%: không phí, không mất giảm giá. Trả góp ở đây có lợi, miễn là bạn trả đúng hạn.', 'This one truly is 0%: no fee and no discount lost. It works in your favour as long as you pay on time.', '该方案确实是 0%：没有费用，也没有失去折扣。只要按时还款，分期对你有利。')}
            </Note>
          </div>
        </div>
        <p className="text-[11px] text-ink-500">
          {t3('Mốc tham khảo: thẻ Home Credit từ 04/9/2026 thu phí chuyển đổi 1,5% mỗi tháng trong chương trình trả góp mua sắm, lãi thẻ tới 49,5% một năm.', 'For reference: from 4 September 2026 Home Credit cards charge a 1.5% monthly conversion fee in shopping installment programmes and card interest of up to 49.5% a year.', '参考：Home Credit 信用卡自 2026 年 9 月 4 日起，购物分期活动收取每月 1.5% 手续费，信用卡年利率最高 49.5%。')}
        </p>
      </SectionCard>

      <SectionCard title={t3('Bẫy trả tối thiểu của thẻ tín dụng', 'The minimum-payment trap', '信用卡最低还款陷阱')} icon={<CreditCard className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Dư nợ thẻ', 'Card balance', '卡债余额')} value={balance} min={1e6} max={200e6} step={1e6} onChange={setBalance} />
            <Slider label={t3('Lãi thẻ mỗi năm', 'Card rate per year', '信用卡年利率')} value={apr} min={12} max={50} step={0.5} onChange={setApr} display={pc(apr)} />
            <Slider label={t3('Tỷ lệ trả tối thiểu', 'Minimum payment', '最低还款比例')} value={minPct} min={2} max={15} onChange={setMinPct} display={`${minPct}%`} hint={t3('Thường 5–7% dư nợ', 'Usually 5–7% of the balance', '通常为余额的 5–7%')} />
            <MoneyInput label={t3('Hoặc trả cố định mỗi tháng', 'Or a fixed payment', '或每月固定还款')} value={fixed} min={2e5} max={30e6} step={1e5} onChange={setFixed} />
          </div>
          <div className="space-y-3">
            <LineChart
              series={[
                { points: min.balances.map((b, i) => [i, b / 1e6]), color: C.red, label: t3('Trả tối thiểu', 'Minimum payment', '最低还款') },
                { points: fix.balances.map((b, i) => [i, b / 1e6]), color: C.green, label: t3('Trả cố định', 'Fixed payment', '固定还款') },
              ]}
              yMin={0}
              xFmt={(v) => t3(`tháng ${fmtNum(v, 0)}`, `mo ${fmtNum(v, 0)}`, `第 ${fmtNum(v, 0)} 月`)}
              yFmt={(v) => `${fmtNum(v, 0)}`}
              height={220}
              ariaLabel={t3('Dư nợ thẻ theo tháng, triệu đồng', 'Card balance by month, million VND', '每月卡债余额（百万越南盾）')}
            />
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Trả tối thiểu: hết nợ sau', 'Minimum: debt-free in', '最低还款：还清需')} value={duration(min.months)} tone="bad" hint={min.never ? t3('khoản trả không đủ bù lãi', 'payments do not cover interest', '还款不足以抵息') : `${t3('tiền lãi', 'interest', '利息')} ${money(min.interest)}`} />
              <Stat label={t3('Trả cố định: hết nợ sau', 'Fixed: debt-free in', '固定还款：还清需')} value={duration(fix.months)} tone={fix.never ? 'bad' : 'good'} hint={fix.never ? t3('khoản trả không đủ bù lãi', 'payments do not cover interest', '还款不足以抵息') : `${t3('tiền lãi', 'interest', '利息')} ${money(fix.interest)}`} />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={t3('Nhiều khoản nợ: trả khoản nào trước?', 'Several debts: which first?', '多笔债务：先还哪笔？')} icon={<ListOrdered className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-3 gap-3">
          {debts.map((d, i) => (
            <div key={i} className="space-y-2">
              <p className="text-xs font-bold">{names[i]}</p>
              <MoneyInput label={t3('Dư nợ', 'Balance', '余额')} value={d.balance} min={0} max={200e6} step={1e6} onChange={(v) => setDebts((s) => s.map((x, j) => (j === i ? { ...x, balance: v, minPay: Math.max(2e5, v * [0.05, 0.07, 0.03][i]) } : x)))} hint={`${t3('trả tối thiểu', 'minimum', '最低还款')} ${money(d.minPay)}`} />
              <Slider label={t3('Lãi năm', 'Annual rate', '年利率')} value={d.aprPct} min={0} max={60} step={0.5} onChange={(v) => setDebts((s) => s.map((x, j) => (j === i ? { ...x, aprPct: v } : x)))} display={pc(d.aprPct)} />
            </div>
          ))}
        </div>
        <MoneyInput label={t3('Tổng tiền trả nợ mỗi tháng', 'Total paid per month', '每月还债总额')} value={pay} min={minSum} max={Math.max(50e6, minSum * 2)} step={2.5e5} onChange={setBudget} />
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { k: t3('Lãi cao trước', 'Highest rate first', '高利率优先'), p: av },
            { k: t3('Khoản nhỏ trước', 'Smallest first', '小额优先'), p: sn },
          ].map(({ k, p }) => (
            <Panel key={k} title={k}>
              <div className="grid grid-cols-2 gap-2">
                <Stat label={t3('Hết nợ sau', 'Debt-free in', '还清需')} value={duration(p.months)} />
                <Stat label={t3('Tổng tiền lãi', 'Total interest', '总利息')} value={p.never ? '—' : money(p.interest)} />
              </div>
              <p className="text-xs text-ink-600 dark:text-ink-400">{p.cleared.map((c) => `${c.name}: ${duration(c.month)}`).join(' → ')}</p>
            </Panel>
          ))}
        </div>
        <Note>
          {av.never || sn.never
            ? t3('Số tiền trả mỗi tháng chưa đủ để hết nợ. Hãy tăng khoản trả hoặc thương lượng giảm lãi.', 'The monthly amount cannot clear the debt. Pay more or negotiate a lower rate.', '每月还款额不足以还清债务。请增加还款或协商降低利率。')
            : sn.interest - av.interest < 1e4
              ? t3('Với các khoản nợ này, hai cách cho kết quả gần như nhau.', 'For these debts the two methods come out almost the same.', '对这些债务而言，两种方法结果几乎相同。')
              : t3(`Trả khoản lãi cao trước tiết kiệm ${money(sn.interest - av.interest)}. Nếu cần thấy kết quả sớm để có động lực, đó là cái giá của cách còn lại.`, `Highest rate first saves ${money(sn.interest - av.interest)}. If you need early wins to stay motivated, that is what the other way costs.`, `高利率优先可节省 ${money(sn.interest - av.interest)}。若需要尽早看到成果来保持动力，这就是另一种方法的代价。`)}
        </Note>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.credit} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

export const MortgageLesson: React.FC<LessonProps> = ({ profile, patch, deposit, done, onPass, onSummary }) => {
  const bankM12 = deposit.bankM12 ?? {};
  const estFloatOf = (id: string, disclosed: number | null) => {
    if (disclosed !== null) return disclosed;
    const m12 = bankM12[id];
    return typeof m12 === 'number' && m12 > 0 ? Math.round((m12 + 3.5) * 10) / 10 : FLOAT_ASSUMPTION;
  };
  const [offer, setOffer] = useState(HOME_LOAN_OFFERS[0].id);
  const [price, setPrice] = useState(2.5e9);
  const [down, setDown] = useState(40);
  const [years, setYears] = useState(25);
  const [promo, setPromo] = useState(HOME_LOAN_OFFERS[0].promoRate);
  const [promoM, setPromoM] = useState(HOME_LOAN_OFFERS[0].promoMonths);
  const [flo, setFlo] = useState(() => estFloatOf(HOME_LOAN_OFFERS[0].id, HOME_LOAN_OFFERS[0].floatRate));
  const [method, setMethod] = useState<'annuity' | 'linear'>('annuity');
  const [extra, setExtra] = useState(3e6);
  const [fee, setFee] = useState(2);
  const [partner, setPartner] = useState(15e6);
  const [dsr, setDsr] = useState(40);

  const loan = price * (1 - down / 100);
  const base = useMemo(() => mortgage({ loan, months: years * 12, promoRate: promo, promoMonths: promoM, floatRate: flo, method }), [loan, years, promo, promoM, flo, method]);
  const more = useMemo(() => mortgage({ loan, months: years * 12, promoRate: promo, promoMonths: promoM, floatRate: flo, method, extra, feePct: fee, feeMonths: 60 }), [loan, years, promo, promoM, flo, method, extra, fee]);
  const net = netSalary(profile.gross, profile.dependants, profile.ruleYear).net + partner;
  const cap = maxLoan(net, dsr / 100, flo, years * 12);
  const ratio = net > 0 ? (base.peak / net) * 100 : Infinity;
  const cur = HOME_LOAN_OFFERS.find((o) => o.id === offer);
  const saved = base.interest - more.interest - more.fees;

  useEffect(() => {
    onSummary(
      `Home price ${price}, down payment ${down}%, loan ${Math.round(loan)} VND over ${years} years (${method}). Teaser ${promo}% for ${promoM} months, floating ${flo}%. First payment ${Math.round(base.first)}, after teaser ${Math.round(base.afterPromo)}, total interest ${Math.round(base.interest)}. Household net income ${Math.round(net)}; peak payment is ${ratio.toFixed(0)}% of it; max affordable loan at ${dsr}% ratio ${Math.round(cap)}. Extra ${extra}/month: done in ${more.months} months, net saving ${Math.round(saved)} after ${Math.round(more.fees)} fees.`,
    );
  }, [price, down, loan, years, method, promo, promoM, flo, base, net, ratio, dsr, cap, extra, more, saved, onSummary]);

  const pay = (m: typeof base) => m.rows.map((r) => [r.month / 12, r.payment / 1e6] as [number, number]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Ưu đãi một năm, trả nợ hai mươi lăm năm', 'One teaser year, twenty-five years of payments', '一年优惠，二十五年还款')}>
        <p>
          {t3(
            'Tháng 12/2026, các gói vay mua nhà phổ biến có lãi cố định khoảng 7–12% trong 1–3 năm đầu. Sau đó lãi thả nổi theo lãi cơ sở cộng biên độ: hai ngân hàng nêu rõ mức này đang ở 12,8% và 14,3%. Khoản trả nhảy lên đúng lúc nhiều gia đình đã quen với mức cũ.',
            'In December 2026 common home loans carry fixed rates of about 7–12% for the first one to three years. After that the rate floats at a base rate plus a margin: the two banks that disclose it stand at 12.8% and 14.3%. The payment jumps just when many families have settled into the old one.',
            '2026 年 12 月，常见房贷前 1 至 3 年固定利率约为 7–12%，之后按基准利率加利差浮动：两家披露该数据的银行目前为 12.8% 和 14.3%。月供跳升时，许多家庭刚好已习惯原来的水平。',
          )}
        </p>
      </Explain>

      <SectionCard title={t3('Khoản trả trước và sau ưu đãi', 'Payments before and after the teaser', '优惠期前后的月供')} icon={<Home className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap gap-1.5">
          {HOME_LOAN_OFFERS.map((o) => {
            const m12 = bankM12[o.id];
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={offer === o.id}
                onClick={() => {
                  setOffer(o.id);
                  setPromo(o.promoRate);
                  setPromoM(o.promoMonths);
                  setFlo(estFloatOf(o.id, o.floatRate));
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${offer === o.id ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
              >
                {o.bank} {pc(o.promoRate)} · {o.promoMonths} {t3('th', 'mo', '个月')}
                {typeof m12 === 'number' && m12 > 0 ? ` (${t3('gửi 12T', '12M dep', '12月存')} ${pc(m12)})` : ''}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-ink-500">
          {t3('Mức lãi ưu đãi theo khảo sát 12/2026; lãi gửi 12T cập nhật trực tiếp từ bảng lãi suất 34 ngân hàng.', 'Teaser rates from the Dec 2026 survey; 12M deposit rates are linked live from the 34-bank table.', '优惠利率来自 2026 年 12 月调查；12 个月存款利率实时取自 34 家银行利率表。')}{' '}
          {cur && cur.floatRate === null
            ? typeof bankM12[cur.id] === 'number' && bankM12[cur.id] > 0
              ? t3(`${cur.bank} không công bố lãi thả nổi trong bài báo, nên trang ước tính theo lãi gửi 12T thật (${pc(bankM12[cur.id])}) + biên độ 3,5% = ${pc(estFloatOf(cur.id, null))}.`, `No post-teaser rate is disclosed for ${cur.bank}, so this estimate uses its live 12M deposit rate (${pc(bankM12[cur.id])}) + 3.5% margin = ${pc(estFloatOf(cur.id, null))}.`, `报道未披露 ${cur.bank} 的浮动利率，本页按其实时 12 个月定存利率（${pc(bankM12[cur.id])}）+ 3.5% 利差估算为 ${pc(estFloatOf(cur.id, null))}。`)
              : t3(`${cur.bank} không công bố lãi sau ưu đãi trong bài báo, nên trang dùng mức giả định ${pc(FLOAT_ASSUMPTION)}.`, `The reports give no post-teaser rate for ${cur.bank}, so the page assumes ${pc(FLOAT_ASSUMPTION)}.`, `报道未提供 ${cur.bank} 优惠期后的利率，本页假设为 ${pc(FLOAT_ASSUMPTION)}。`)
            : ''}
        </p>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Giá nhà', 'Home price', '房价')} value={price} min={300e6} max={15e9} step={50e6} onChange={setPrice} hint={money(price)} />
            <Slider label={t3('Vốn tự có', 'Own funds', '自有资金')} value={down} min={0} max={90} step={5} onChange={setDown} display={`${down}% · ${money(price * (down / 100))}`} />
            <Slider label={t3('Thời hạn vay', 'Term', '贷款期限')} value={years} min={5} max={40} onChange={setYears} display={t3(`${years} năm`, `${years} years`, `${years} 年`)} />
            <Slider label={t3('Lãi ưu đãi', 'Teaser rate', '优惠利率')} value={promo} min={3} max={15} step={0.1} onChange={setPromo} display={pc(promo)} />
            <Slider label={t3('Số tháng ưu đãi', 'Teaser months', '优惠月数')} value={promoM} min={0} max={60} step={6} onChange={setPromoM} display={String(promoM)} />
            <Slider label={t3('Lãi thả nổi sau đó', 'Floating rate afterwards', '之后的浮动利率')} value={flo} min={5} max={20} step={0.1} onChange={setFlo} display={pc(flo)} />
            <Seg
              size="xs"
              value={method}
              onChange={setMethod}
              options={[
                { id: 'annuity', label: t3('Trả đều mỗi tháng', 'Equal payments', '等额本息') },
                { id: 'linear', label: t3('Gốc chia đều', 'Equal principal', '等额本金') },
              ]}
            />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={t3('Tháng đầu', 'First month', '首月')} value={money(base.first)} />
              <Stat label={t3('Tháng đầu sau ưu đãi', 'First month after teaser', '优惠结束后首月')} value={money(base.afterPromo)} tone={base.afterPromo > base.first ? 'bad' : 'default'} hint={base.first > 0 ? `${base.afterPromo >= base.first ? '+' : ''}${pc((base.afterPromo / base.first - 1) * 100, 0)}` : undefined} />
              <Stat label={t3('Số tiền vay', 'Loan', '贷款额')} value={money(loan)} />
              <Stat label={t3('Tổng tiền lãi', 'Total interest', '总利息')} value={money(base.interest)} tone="bad" hint={loan > 0 ? `${pc((base.interest / loan) * 100, 0)} ${t3('số vay', 'of the loan', '占贷款额')}` : undefined} />
            </div>
            {base.rows.length > 1 && (
              <LineChart
                series={[
                  { points: pay(base), color: C.blue, label: t3('Khoản trả mỗi tháng', 'Monthly payment', '每月还款') },
                  { points: base.rows.map((r) => [r.month / 12, r.interest / 1e6]), color: C.red, dashed: true, label: t3('trong đó tiền lãi', 'of which interest', '其中利息') },
                ]}
                yMin={0}
                xFmt={yrs}
                yFmt={(v) => `${fmtNum(v, 0)} ${t3('tr', 'M', '百万')}`}
                height={240}
                ariaLabel={t3('Khoản trả hằng tháng theo năm', 'Monthly payment over the years', '历年每月还款')}
              />
            )}
          </div>
        </div>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={<><Wallet className="w-4 h-4 text-[#146EBE]" /> {t3('Thu nhập của bạn vay được bao nhiêu?', 'How much can your income carry?', '你的收入能承担多少贷款？')}</>}>
          <MoneyInput label={t3('Lương hợp đồng của bạn', 'Your contract salary', '你的合同工资')} value={profile.gross} min={3e6} max={150e6} step={5e5} onChange={(v) => patch({ gross: v })} />
          <MoneyInput label={t3('Thu nhập thực nhận của người cùng trả', 'Partner’s take-home income', '共同还款人的到手收入')} value={partner} min={0} max={150e6} step={5e5} onChange={setPartner} />
          <Slider label={t3('Tỷ lệ trả nợ tối đa trên thu nhập', 'Maximum payment-to-income ratio', '最高还款收入比')} value={dsr} min={20} max={70} step={5} onChange={setDsr} display={`${dsr}%`} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t3('Vay tối đa ở lãi thả nổi', 'Max loan at the floating rate', '浮动利率下最高贷款')} value={money(cap)} />
            <Stat label={t3('Khoản trả cao nhất / thu nhập', 'Peak payment / income', '最高月供 / 收入')} value={pc(ratio, 0)} tone={ratio <= dsr ? 'good' : 'bad'} />
          </div>
          <Note tone={ratio <= dsr ? 'good' : 'warn'}>
            {ratio <= dsr
              ? t3('Khoản vay này nằm trong khả năng, kể cả khi hết ưu đãi.', 'This loan stays affordable even after the teaser ends.', '即使优惠期结束，这笔贷款仍在承受范围内。')
              : t3(`Khoản vay vượt sức khoảng ${money(Math.max(0, loan - cap))}. Bạn có thể chọn nhà rẻ hơn, tăng vốn tự có hoặc kéo dài thời hạn.`, `The loan is about ${money(Math.max(0, loan - cap))} too large. Choose a cheaper home, put in more of your own money or extend the term.`, `贷款约超出承受能力 ${money(Math.max(0, loan - cap))}。可选择更便宜的房子、增加自有资金或延长期限。`)}
          </Note>
        </Panel>
        <Panel title={t3('Trả thêm mỗi tháng có đáng không?', 'Are extra payments worth it?', '每月多还值得吗？')}>
          <MoneyInput label={t3('Trả thêm vào gốc mỗi tháng', 'Extra principal per month', '每月额外还本金')} value={extra} min={0} max={50e6} step={5e5} onChange={setExtra} />
          <Slider label={t3('Phí trả trước hạn trong 5 năm đầu', 'Early-repayment fee, first 5 years', '前 5 年提前还款费')} value={fee} min={0} max={5} step={0.5} onChange={setFee} display={pc(fee)} hint={t3('Thường 1–3% số gốc trả sớm', 'Usually 1–3% of the amount repaid early', '通常为提前还款额的 1–3%')} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t3('Hết nợ sau', 'Debt-free in', '还清需')} value={duration(more.months)} tone="good" hint={t3(`sớm hơn ${duration(base.months - more.months)}`, `${duration(base.months - more.months)} sooner`, `提前 ${duration(base.months - more.months)}`)} />
            <Stat label={t3('Tiết kiệm sau khi trừ phí', 'Saved after fees', '扣除费用后节省')} value={money(saved)} tone={saved >= 0 ? 'good' : 'bad'} hint={`${t3('phí', 'fees', '费用')} ${money(more.fees)}`} />
          </div>
          {base.rows.length > 1 && (
            <LineChart
              series={[
                { points: base.rows.map((r) => [r.month / 12, r.balance / 1e9]), color: C.slate, dashed: true, label: t3('Dư nợ nếu trả bình thường (tỷ)', 'Balance, normal (billion)', '正常还款余额（十亿）') },
                { points: more.rows.map((r) => [r.month / 12, r.balance / 1e9]), color: C.green, label: t3('Dư nợ khi trả thêm (tỷ)', 'Balance with extra (billion)', '多还时余额（十亿）') },
              ]}
              yMin={0}
              xFmt={yrs}
              yFmt={(v) => fmtNum(v, 1)}
              height={190}
              ariaLabel={t3('Dư nợ theo năm', 'Balance over the years', '历年余额')}
            />
          )}
        </Panel>
      </div>
      <TryIt>{t3('Chuyển lần lượt giữa Vietcombank và TPBank. Rồi giữ nguyên mọi thứ, chỉ hạ lãi thả nổi 1 điểm: tổng tiền lãi đổi nhiều hơn cả khi hạ lãi ưu đãi 1 điểm.', 'Switch between Vietcombank and TPBank. Then keep everything and lower only the floating rate by one point: total interest moves more than when you cut the teaser by one point.', '在 Vietcombank 与 TPBank 之间切换。然后保持其他不变，只把浮动利率降 1 个百分点：总利息的变化大于把优惠利率降 1 个百分点。')}</TryIt>
      <TriQuiz items={PF_QUIZZES.mortgage} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

export const RentBuyLesson: React.FC<LessonProps> = ({ deposit, done, onPass, onSummary }) => {
  const [price, setPrice] = useState(3e9);
  const [rent, setRent] = useState(10e6);
  const [down, setDown] = useState(30);
  const [growth, setGrowth] = useState(6);
  const [rentG, setRentG] = useState(4);
  const [inv, setInv] = useState<number | null>(null);
  const [flo, setFlo] = useState(12);
  const [upkeep, setUpkeep] = useState(0.7);
  const [years, setYears] = useState(15);
  const invest = inv ?? Math.round(deposit.rate * 10) / 10;
  const p = useMemo(
    () => ({ price, downPct: down, loanYears: 25, promoRate: Math.min(9, flo), promoMonths: 12, floatRate: flo, rent, rentGrowth: rentG, priceGrowth: growth, investReturn: invest, upkeepPct: upkeep, buyCostPct: 1, sellCostPct: 3, years }),
    [price, down, flo, rent, rentG, growth, invest, upkeep, years],
  );
  const r = useMemo(() => rentVsBuy(p), [p]);
  const be = useMemo(() => breakEvenGrowth(p), [p]);
  const last = r.years[r.years.length - 1];
  const buyWins = last.buy >= last.rent;
  const yieldPct = ((rent * 12) / price) * 100;

  useEffect(() => {
    onSummary(
      `Home ${price} VND vs rent ${rent}/month (gross rental yield ${yieldPct.toFixed(1)}%). Down ${down}%, floating rate ${flo}%, price growth ${growth}%, rent growth ${rentG}%, investment return ${invest}%, upkeep ${upkeep}%, horizon ${years} years. Final net worth: buyer ${Math.round(last.buy)}, renter ${Math.round(last.rent)}. First year buying wins: ${r.breakEven ?? 'never within horizon'}. Price growth needed to break even: ${be.toFixed(1)}%/year.`,
    );
  }, [price, rent, yieldPct, down, flo, growth, rentG, invest, upkeep, years, last, r, be, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('"Thuê nhà là ném tiền qua cửa sổ" có đúng không?', 'Is renting really throwing money away?', '“租房等于扔钱”对吗？')}>
        <p>
          {t3(
            'Người mua cũng mất tiền: lãi vay, phí quản lý, sửa chữa, thuế phí khi mua bán. Cách so công bằng là cho hai người cùng số vốn và cùng dòng tiền mỗi tháng. Người thuê đem phần chênh đi đầu tư, rồi ta đếm tài sản ròng của cả hai.',
            'Buyers lose money too: interest, management fees, repairs, taxes and transaction costs. A fair test gives both people the same capital and monthly cash flow. The renter invests the difference, and we count both net worths.',
            '买房者同样有损失：贷款利息、物业费、维修、交易税费。公平的比较是让两人本金和每月现金流相同，租房者把差额用于投资，再计算双方净资产。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Hai con đường, một dòng tiền', 'Two paths, one cash flow', '两条路，同一现金流')} icon={<KeyRound className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Giá nhà', 'Home price', '房价')} value={price} min={300e6} max={15e9} step={50e6} onChange={setPrice} hint={money(price)} />
            <MoneyInput label={t3('Tiền thuê căn tương đương', 'Rent for a similar home', '同等房屋租金')} value={rent} min={1e6} max={80e6} step={5e5} onChange={setRent} hint={t3(`Tiền thuê một năm bằng ${pc(yieldPct)} giá nhà`, `A year of rent is ${pc(yieldPct)} of the price`, `一年租金为房价的 ${pc(yieldPct)}`)} />
            <Slider label={t3('Vốn tự có', 'Own funds', '自有资金')} value={down} min={10} max={100} step={5} onChange={setDown} display={`${down}%`} />
            <Slider label={t3('Lãi vay thả nổi', 'Floating loan rate', '浮动贷款利率')} value={flo} min={5} max={18} step={0.1} onChange={setFlo} display={pc(flo)} />
            <Slider label={t3('Giá nhà tăng mỗi năm', 'Home price growth', '房价年涨幅')} value={growth} min={-5} max={20} step={0.5} onChange={setGrowth} display={pc(growth)} />
            <Slider label={t3('Tiền thuê tăng mỗi năm', 'Rent growth', '租金年涨幅')} value={rentG} min={0} max={12} step={0.5} onChange={setRentG} display={pc(rentG)} />
            <Slider label={t3('Lợi suất tiền đầu tư của người thuê', 'Renter’s investment return', '租房者投资收益率')} value={invest} min={0} max={15} step={0.1} onChange={setInv} display={pc(invest)} hint={t3('Mặc định bằng lãi tiết kiệm bình quân', 'Defaults to the average deposit rate', '默认取平均存款利率')} />
            <Slider label={t3('Phí quản lý và sửa chữa', 'Upkeep', '物业与维修')} value={upkeep} min={0} max={3} step={0.1} onChange={setUpkeep} display={`${pc(upkeep)} ${t3('giá nhà / năm', 'of price / year', '房价/年')}`} />
          </div>
          <div className="space-y-3">
            <Slider label={t3('Bạn định ở bao lâu?', 'How long will you stay?', '打算住多久？')} value={years} min={1} max={30} onChange={setYears} display={t3(`${years} năm`, `${years} years`, `${years} 年`)} />
            <LineChart
              series={[
                { points: r.years.map((y) => [y.year, y.buy / 1e9]), color: C.blue, label: t3('Người mua: tài sản ròng nếu bán nhà (tỷ)', 'Buyer: net worth if sold (billion)', '买房者：卖房后净资产（十亿）') },
                { points: r.years.map((y) => [y.year, y.rent / 1e9]), color: C.amber, label: t3('Người thuê: tiền đầu tư (tỷ)', 'Renter: invested money (billion)', '租房者：投资资产（十亿）') },
              ]}
              vMarkers={r.breakEven ? [{ x: r.breakEven, label: r.breakEven <= years * 0.6 ? t3('mua bắt đầu lợi hơn', 'buying pulls ahead', '买房开始占优') : '', color: C.green }] : []}
              xFmt={yrs}
              yFmt={(v) => fmtNum(v, 1)}
              height={270}
              ariaLabel={t3('Tài sản ròng của người mua và người thuê', 'Net worth of buyer and renter', '买房者与租房者净资产')}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={t3(`Người mua sau ${years} năm`, `Buyer after ${years} years`, `${years} 年后买房者`)} value={money(last.buy)} tone={buyWins ? 'good' : 'default'} />
              <Stat label={t3(`Người thuê sau ${years} năm`, `Renter after ${years} years`, `${years} 年后租房者`)} value={money(last.rent)} tone={buyWins ? 'default' : 'good'} />
              <Stat label={t3('Mua bắt đầu lợi hơn từ', 'Buying pulls ahead in', '买房开始占优于')} value={r.breakEven ? yrs(r.breakEven) : t3('chưa tới', 'not yet', '尚未')} />
              <Stat label={t3('Giá nhà cần tăng để hòa', 'Price growth to break even', '持平所需房价涨幅')} value={t3(`${pc(be)}/năm`, `${pc(be)}/yr`, `${pc(be)}/年`)} />
            </div>
            <Note tone="info">
              {t3(
                `Tháng đầu, giữ nhà tốn ${money(r.firstBuyCost)}, thuê tốn ${money(rent)}. Để hai người hòa nhau sau ${years} năm, giá nhà phải tăng khoảng ${pc(be)} mỗi năm. Câu hỏi thật sự là: bạn có tin mức đó không?`,
                `In month one, owning costs ${money(r.firstBuyCost)} and renting ${money(rent)}. For a tie after ${years} years, prices must rise about ${pc(be)} a year. The real question is whether you believe that.`,
                `第一个月，持有成本 ${money(r.firstBuyCost)}，租金 ${money(rent)}。若要在 ${years} 年后打平，房价需每年上涨约 ${pc(be)}。真正的问题是：你相信这个涨幅吗？`,
              )}
            </Note>
          </div>
        </div>
        <p className="text-[11px] text-ink-500">
          {t3('Giả định: vay 25 năm, lãi năm đầu tối đa 9%, chi phí mua 1% và chi phí bán 3% giá nhà. Mô hình không tính giá trị tinh thần của việc có nhà hay rủi ro bị chủ lấy lại nhà.', 'Assumes a 25-year loan, a first-year rate of at most 9%, buying costs of 1% and selling costs of 3% of the price. It ignores the comfort of owning and the risk of a landlord ending the lease.', '假设：贷款 25 年，首年利率最高 9%，买入成本 1%、卖出成本 3%。模型未计入拥有住房的心理价值及房东收回房屋的风险。')}
        </p>
      </SectionCard>
      <TryIt>{t3('Đặt thời gian ở là 3 năm, rồi 20 năm, và so kết quả. Sau đó cho giá nhà đứng yên để thấy đòn bẩy làm đau người mua thế nào.', 'Set the stay to 3 years, then 20, and compare. Then freeze home prices to see how leverage hurts the buyer.', '把居住时间设为 3 年，再设为 20 年并比较。然后让房价不变，看看杠杆如何伤害买房者。')}</TryIt>
      <TriQuiz items={PF_QUIZZES.rentbuy} onPass={onPass} done={done} />
    </div>
  );
};
