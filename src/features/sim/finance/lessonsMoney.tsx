/** Bài 1–3: lương thực nhận và ngân sách · quỹ khẩn cấp · lạm phát và sức mua. */
import React, { useEffect, useMemo, useState } from 'react';
import { LifeBuoy, PiggyBank, Receipt, ShoppingBasket, Target } from 'lucide-react';
import { CPI_YEARS, TAX, type RuleYear } from './pfData.ts';
import { emergencyCurve, futureCost, halvingYears, netSalary, priceLevel, realRate, unemploymentBenefit } from './pfModels.ts';
import { PF_QUIZZES } from './pfContent.ts';
import { C, Explain, fmtNum, fmtVnd, Formula, type LessonProps, LineChart, money, MoneyInput, Note, pc, Panel, SectionCard, Seg, Slider, SplitBar, Stat, t3, TriQuiz, TryIt } from './pfUi.tsx';

/* ─────────────── Bài 1 ─────────────── */

export const SalaryLesson: React.FC<LessonProps> = ({ profile, patch, done, onPass, onSummary }) => {
  const { gross, dependants, ruleYear } = profile;
  const [needs, setNeeds] = useState(8e6);
  const [wants, setWants] = useState(4e6);
  const s = useMemo(() => netSalary(gross, dependants, ruleYear), [gross, dependants, ruleYear]);
  const raise = useMemo(() => netSalary(gross + 1e6, dependants, ruleYear).net - s.net, [gross, dependants, ruleYear, s.net]);
  const curve = useMemo(() => Array.from({ length: 60 }, (_, i) => 3e6 + i * 2.5e6), []);
  const left = s.net - needs - wants;
  const setSpend = (n: number, w: number) => {
    setNeeds(n);
    setWants(w);
    patch({ expenses: Math.max(1e6, n + w) });
  };

  useEffect(() => {
    onSummary(
      `Gross salary ${gross} VND/month, ${dependants} dependants, rules ${ruleYear}. Insurance ${Math.round(s.insurance)}, taxable income ${Math.round(s.taxable)}, PIT ${Math.round(s.pit)}, net ${Math.round(s.net)}. Needs ${needs}, wants ${wants}, left to save ${Math.round(left)} (${((left / s.net) * 100).toFixed(0)}% of net).`,
    );
  }, [s, gross, dependants, ruleYear, needs, wants, left, onSummary]);

  const rows = [
    { k: t3('Thiết yếu: nhà, ăn, đi lại', 'Needs: housing, food, transport', '必需：住房、饮食、交通'), v: needs, goal: 0.5 },
    { k: t3('Mong muốn: giải trí, mua sắm', 'Wants: fun, shopping', '想要：娱乐、购物'), v: wants, goal: 0.3 },
    { k: t3('Tiết kiệm và trả nợ', 'Saving and debt', '储蓄与还债'), v: left, goal: 0.2 },
  ];

  return (
    <div className="space-y-4">
      <Explain title={t3('Con số trên hợp đồng không phải tiền vào túi', 'The contract figure is not what you pocket', '合同上的数字不是到手的钱')}>
        <p>
          {t3(
            'Công ty giữ lại 10,5% tiền bảo hiểm rồi mới tính thuế. Từ kỳ thuế 2026, mỗi người được trừ 15,5 triệu đồng trước khi tính thuế, thêm 6,2 triệu cho mỗi người phụ thuộc, và biểu thuế còn 5 bậc.',
            'Your employer withholds 10.5% for insurance before tax. From tax year 2026 everyone deducts 15.5 million dong first, plus 6.2 million per dependant, and the tax table has five brackets.',
            '公司先扣 10.5% 的保险，再计税。自 2026 税年起，每人先减免 1550 万越南盾，每名受抚养人再减 620 万，税率表为五级。',
          )}
        </p>
      </Explain>

      <SectionCard title={t3('Từ lương hợp đồng đến tiền thực nhận', 'From contract to cash in hand', '从合同工资到到手工资')} icon={<Receipt className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Lương hợp đồng mỗi tháng', 'Contract salary per month', '每月合同工资')} value={gross} min={3e6} max={150e6} step={5e5} onChange={(v) => patch({ gross: v })} />
            <Slider label={t3('Số người phụ thuộc', 'Dependants', '受抚养人数')} value={dependants} min={0} max={6} onChange={(v) => patch({ dependants: v })} display={String(dependants)} hint={t3('Con nhỏ, cha mẹ hết tuổi lao động đã đăng ký giảm trừ', 'Registered children or retired parents', '已登记减免的子女或退休父母')} />
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-ink-600 dark:text-ink-300">{t3('Lương tối thiểu vùng áp dụng:', 'Minimum-wage rules for:', '适用最低工资标准：')}</span>
              <Seg<RuleYear> size="xs" value={ruleYear} onChange={(v) => patch({ ruleYear: v })} options={[{ id: 2026, label: '2026' }, { id: 2027, label: '2027' }]} />
            </div>
            <p className="text-[11px] text-ink-500">
              {t3('Giả định công ty đóng bảo hiểm trên toàn bộ lương, vùng I. Trần đóng BHXH và BHYT là 50,6 triệu.', 'Assumes insurance on the full salary, region I. Social and health insurance cap at 50.6 million.', '假设公司按全额工资、一类地区缴纳保险。社保与医保缴费上限为 5060 万。')}
            </p>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Thực nhận', 'Take-home', '到手')} value={fmtVnd(s.net)} hint={`${pc((s.net / gross) * 100)} ${t3('lương hợp đồng', 'of contract salary', '占合同工资')}`} tone="good" />
              <Stat label={t3('Tăng lương 1 triệu thì nhận thêm', 'Extra cash from a 1M raise', '加薪 100 万实得')} value={fmtVnd(raise)} hint={`${t3('bậc thuế cao nhất', 'top bracket', '最高税级')} ${pc(s.topRate * 100, 0)}`} />
            </div>
            <SplitBar
              ariaLabel={t3('Lương chia thành thực nhận, bảo hiểm và thuế', 'Salary split into take-home, insurance and tax', '工资拆分为到手、保险与税')}
              parts={[
                { label: t3('Thực nhận', 'Take-home', '到手'), value: s.net, color: C.green, note: fmtVnd(s.net) },
                { label: t3('BHXH 8%', 'Social insurance 8%', '社保 8%'), value: s.bhxh, color: C.blue, note: fmtVnd(s.bhxh) },
                { label: t3('BHYT 1,5%', 'Health insurance 1.5%', '医保 1.5%'), value: s.bhyt, color: '#38BDF8', note: fmtVnd(s.bhyt) },
                { label: t3('BHTN 1%', 'Unemployment insurance 1%', '失业保险 1%'), value: s.bhtn, color: C.violet, note: fmtVnd(s.bhtn) },
                { label: t3('Thuế TNCN', 'Income tax', '个人所得税'), value: s.pit, color: C.red, note: fmtVnd(s.pit) },
              ]}
            />
            <p className="text-xs text-ink-600 dark:text-ink-400">
              {t3('Thu nhập tính thuế', 'Taxable income', '应税所得')}: {fmtVnd(gross)} − {fmtVnd(s.insurance)} − {fmtVnd(s.deductions)} = <strong>{fmtVnd(s.taxable)}</strong>
            </p>
          </div>
        </div>
        <LineChart
          series={[
            { points: curve.map((g) => [g / 1e6, (netSalary(g, dependants, ruleYear).net / g) * 100]), color: C.green, label: t3('Tỷ lệ thực nhận (% lương hợp đồng)', 'Take-home share (% of contract salary)', '到手比例（占合同工资 %）') },
          ]}
          dots={gross <= 150e6 ? [{ x: gross / 1e6, y: (s.net / gross) * 100, color: C.amber, label: t3('bạn', 'you', '你') }] : []}
          xFmt={(v) => `${fmtNum(v, 0)} ${t3('triệu', 'M', '百万')}`}
          yFmt={(v) => `${fmtNum(v, 0)}%`}
          height={190}
          ariaLabel={t3('Tỷ lệ thực nhận theo mức lương', 'Take-home share by salary', '不同工资的到手比例')}
        />
        <Formula>
          {TAX.brackets
            .map(([hi, r], i) => {
              const lo = i ? TAX.brackets[i - 1][0] / 1e6 : 0;
              return `${Number.isFinite(hi) ? `${lo}–${hi / 1e6}` : `> ${lo}`} ${t3('triệu', 'M', '百万')}: ${Math.round(r * 100)}%`;
            })
            .join('   ')}
        </Formula>
      </SectionCard>

      <SectionCard title={t3('Chia tiền theo 50/30/20', 'Split it 50/30/20', '按 50/30/20 分配')} icon={<PiggyBank className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Chi thiết yếu mỗi tháng', 'Needs per month', '每月必需支出')} value={needs} min={0} max={80e6} step={2.5e5} onChange={(v) => setSpend(v, wants)} />
            <MoneyInput label={t3('Chi cho mong muốn mỗi tháng', 'Wants per month', '每月想要支出')} value={wants} min={0} max={80e6} step={2.5e5} onChange={(v) => setSpend(needs, v)} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead>
                <tr className="text-left text-ink-500">
                  <th className="py-1 font-semibold">{t3('Nhóm', 'Group', '类别')}</th>
                  <th className="py-1 text-right font-semibold">{t3('Của bạn', 'Yours', '你的')}</th>
                  <th className="py-1 text-right font-semibold">{t3('Mốc gợi ý', 'Guide', '参考')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const share = (r.v / s.net) * 100;
                  const bad = i < 2 ? share > r.goal * 100 + 1 : share < r.goal * 100 - 1;
                  return (
                    <tr key={r.k} className="border-t border-paper-200 dark:border-ink-800">
                      <td className="py-1.5 pr-2">{r.k}</td>
                      <td className={`py-1.5 text-right font-semibold ${bad ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                        {money(r.v)} · {pc(share, 0)}
                      </td>
                      <td className="py-1.5 text-right text-ink-500">
                        {money(s.net * r.goal)} · {pc(r.goal * 100, 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <Note tone={left < 0 ? 'warn' : left / s.net >= 0.2 ? 'good' : 'info'}>
          {left < 0
            ? t3(`Bạn đang chi vượt thu ${money(-left)} mỗi tháng. Khoản này sẽ thành nợ thẻ hoặc ăn vào tiền để dành.`, `You overspend by ${money(-left)} a month. That turns into card debt or eats your savings.`, `你每月超支 ${money(-left)}，这会变成卡债或消耗储蓄。`)
            : t3(`Còn lại ${money(left)} mỗi tháng, tức ${money(left * 12)} mỗi năm. Nên chuyển khoản này đi ngay ngày nhận lương.`, `You keep ${money(left)} a month, or ${money(left * 12)} a year. Move it out on payday.`, `每月剩余 ${money(left)}，即每年 ${money(left * 12)}。最好在发薪日就转走。`)}
        </Note>
        <TryIt>{t3('Thêm một người phụ thuộc và xem thực nhận tăng bao nhiêu. Sau đó đẩy lương lên 60 triệu để thấy phần thuế lớn dần.', 'Add one dependant and watch take-home rise. Then raise the salary to 60 million to see the tax slice grow.', '增加一名受抚养人，看到手工资增加多少。再把工资提高到 6000 万，观察税负如何变大。')}</TryIt>
      </SectionCard>

      <TriQuiz items={PF_QUIZZES.salary} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const TARGETS = Array.from({ length: 13 }, (_, i) => i);

export const EmergencyLesson: React.FC<LessonProps> = ({ profile, patch, deposit, done, onPass, onSummary }) => {
  const [jobLoss, setJobLoss] = useState(10);
  const [jobMonths, setJobMonths] = useState(4);
  const [shock, setShock] = useState(25);
  const [shockSize, setShockSize] = useState(20e6);
  const [ui, setUi] = useState(true);
  const [months, setMonths] = useState(3);
  const net = useMemo(() => netSalary(profile.gross, profile.dependants, profile.ruleYear).net, [profile.gross, profile.dependants, profile.ruleYear]);
  const curve = useMemo(
    () => emergencyCurve({ net, gross: profile.gross, expenses: profile.expenses, jobLoss: jobLoss / 100, jobMonths, shock: shock / 100, shockSize, unemploymentInsurance: ui }, TARGETS),
    [net, profile.gross, profile.expenses, jobLoss, jobMonths, shock, shockSize, ui],
  );
  const cur = curve[months];
  const enough = curve.find((c) => c.borrowProb <= 0.1);
  const target = months * profile.expenses;
  const spare = net - profile.expenses;
  const wait = spare > 0 ? Math.max(0, target - profile.savings) / spare : Infinity;

  useEffect(() => {
    onSummary(
      `Net income ${Math.round(net)}, expenses ${profile.expenses} VND/month. Yearly job-loss probability ${jobLoss}%, average search ${jobMonths} months, yearly big-bill probability ${shock}% averaging ${shockSize} VND, unemployment insurance ${ui}. With a ${months}-month fund the 5-year probability of borrowing is ${(cur.borrowProb * 100).toFixed(1)}%, average peak debt ${Math.round(cur.avgPeakDebt)}. Smallest fund with at most 10% risk: ${enough ? enough.months : 'more than 12'} months.`,
    );
  }, [net, profile.expenses, jobLoss, jobMonths, shock, shockSize, ui, months, cur, enough, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Quỹ khẩn cấp mua cho bạn thời gian', 'An emergency fund buys you time', '应急基金为你买来时间')}>
        <p>
          {t3(
            'Lời khuyên hay gặp là 3 đến 6 tháng chi tiêu. Nhưng con số đúng tùy vào việc của bạn dễ mất không, tìm việc mới mất bao lâu và mỗi tháng còn dư bao nhiêu. Mô phỏng dưới đây cho 2.000 người giống bạn sống qua 5 năm.',
            'The usual advice is three to six months of spending. The right number depends on how shaky your job is, how long a new one takes and what you have left each month. Below, 2,000 people like you live through five years.',
            '常见建议是 3 到 6 个月的支出，但合适的数字取决于工作是否稳定、找新工作要多久以及每月结余。下面让 2,000 个像你一样的人经历五年。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Thử độ dày của quỹ', 'Test the size of your fund', '测试基金厚度')} icon={<LifeBuoy className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Chi tiêu mỗi tháng', 'Monthly spending', '每月支出')} value={profile.expenses} min={1e6} max={100e6} step={5e5} onChange={(v) => patch({ expenses: v })} hint={`${t3('Thực nhận', 'Take-home', '到手')}: ${money(net)}`} />
            <Slider label={t3('Khả năng mất việc mỗi năm', 'Yearly chance of losing your job', '每年失业概率')} value={jobLoss} min={0} max={40} onChange={setJobLoss} display={`${jobLoss}%`} />
            <Slider label={t3('Thời gian tìm việc trung bình', 'Average job search', '平均求职时间')} value={jobMonths} min={1} max={12} onChange={setJobMonths} display={duration0(jobMonths)} />
            <Slider label={t3('Khả năng có khoản chi lớn mỗi năm', 'Yearly chance of a big bill', '每年出现大额支出的概率')} value={shock} min={0} max={80} step={5} onChange={setShock} display={`${shock}%`} hint={t3('Viện phí, sửa xe, việc nhà', 'Hospital, repairs, family matters', '住院、修车、家事')} />
            <MoneyInput label={t3('Khoản chi lớn trung bình', 'Average big bill', '大额支出均值')} value={shockSize} min={1e6} max={150e6} step={1e6} onChange={setShockSize} />
            <label className="flex items-start gap-2 text-xs">
              <input type="checkbox" checked={ui} onChange={(e) => setUi(e.target.checked)} className="mt-0.5 accent-[#146EBE]" />
              <span>
                {t3(
                  `Có bảo hiểm thất nghiệp: nhận ${money(unemploymentBenefit(profile.gross, profile.ruleYear))} mỗi tháng trong 3 tháng`,
                  `Covered by unemployment insurance: ${money(unemploymentBenefit(profile.gross, profile.ruleYear))} a month for 3 months`,
                  `有失业保险：3 个月内每月领取 ${money(unemploymentBenefit(profile.gross, profile.ruleYear))}`,
                )}
              </span>
            </label>
          </div>
          <div className="space-y-3">
            <Slider label={t3('Quỹ của bạn', 'Your fund', '你的基金')} value={months} min={0} max={12} onChange={setMonths} display={`${duration0(months)} · ${money(target)}`} />
            <LineChart
              series={[{ points: curve.map((c) => [c.months, c.borrowProb * 100]), color: C.red, label: t3('Xác suất phải đi vay ít nhất một lần trong 5 năm', 'Chance of borrowing at least once in 5 years', '五年内至少借钱一次的概率') }]}
              dots={[{ x: months, y: cur.borrowProb * 100, color: C.amber }]}
              hLines={[{ y: 10, label: '10%', color: C.green }]}
              yMin={0}
              xFmt={(v) => t3(`${fmtNum(v, 0)} tháng`, `${fmtNum(v, 0)} mo`, `${fmtNum(v, 0)} 个月`)}
              yFmt={(v) => `${fmtNum(v, 0)}%`}
              height={230}
              ariaLabel={t3('Xác suất phải vay theo số tháng quỹ', 'Borrowing probability by fund size', '不同基金月数的借钱概率')}
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <Stat label={t3('Khả năng phải vay', 'Chance of borrowing', '借钱概率')} value={pc(cur.borrowProb * 100)} tone={cur.borrowProb <= 0.1 ? 'good' : 'bad'} />
              <Stat label={t3('Nợ trung bình nếu phải vay', 'Average debt if you borrow', '借钱时的平均债务')} value={cur.avgPeakDebt ? money(cur.avgPeakDebt) : '—'} />
              <Stat label={t3('Mức quỹ để rủi ro dưới 10%', 'Fund for under 10% risk', '风险低于 10% 所需基金')} value={enough ? duration0(enough.months) : t3('hơn 12 tháng', 'over 12 months', '超过 12 个月')} hint={enough ? money(enough.months * profile.expenses) : undefined} />
              <Stat label={t3('Thời gian gom đủ quỹ', 'Time to build it', '攒够所需时间')} value={Number.isFinite(wait) ? duration0(Math.ceil(wait)) : '—'} hint={`${t3('đã có', 'you have', '已有')} ${money(profile.savings)}`} />
            </div>
          </div>
        </div>
        <MoneyInput label={t3('Tiền để dành hiện có', 'Current savings', '现有储蓄')} value={profile.savings} min={0} max={2e9} step={5e6} onChange={(v) => patch({ savings: v })} />
        {spare <= 0 && <Note tone="warn">{t3('Bạn đang chi bằng hoặc hơn thu nhập, nên không quỹ nào giữ được lâu. Giảm chi trước, rồi mới tính số tháng quỹ.', 'You spend as much as you earn or more, so no fund can last. Cut spending first, then size the fund.', '你的支出等于或超过收入，任何基金都撑不久。请先削减支出，再考虑基金规模。')}</Note>}
        <Note>
          {t3(
            `Cái giá của việc giữ quỹ: ${money(target)} gửi tiết kiệm sinh khoảng ${money((target * deposit.rate) / 100)} mỗi năm. Chia quỹ thành nhiều sổ kỳ hạn ngắn để vừa có lãi vừa rút được khi cần.`,
            `The cost of holding it: ${money(target)} on deposit earns about ${money((target * deposit.rate) / 100)} a year. Split it into several short-term deposits to earn interest and still reach it.`,
            `持有成本：${money(target)} 存款每年约产生 ${money((target * deposit.rate) / 100)} 利息。可拆成多笔短期存款，既有利息又能随时取用。`,
          )}
        </Note>
        <TryIt>{t3('Bỏ dấu bảo hiểm thất nghiệp và tăng thời gian tìm việc lên 8 tháng để thấy cảnh của người làm tự do.', 'Untick unemployment insurance and set the job search to 8 months to see life as a freelancer.', '取消失业保险并把求职时间设为 8 个月，体验自由职业者的处境。')}</TryIt>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.emergency} onPass={onPass} done={done} />
    </div>
  );
};

const duration0 = (m: number): string => t3(`${fmtNum(m, 0)} tháng`, `${fmtNum(m, 0)} mo`, `${fmtNum(m, 0)} 个月`);

/* ─────────────── Bài 3 ─────────────── */

export const InflationLesson: React.FC<LessonProps> = ({ deposit, done, onPass, onSummary }) => {
  const last = CPI_YEARS[CPI_YEARS.length - 1];
  const avg = useMemo(() => (Math.pow(priceLevel(2015, 2025), 1 / 10) - 1) * 100, []);
  const [from, setFrom] = useState(2013);
  const [amount, setAmount] = useState(100e6);
  const [infl, setInfl] = useState(4);
  const [rate, setRate] = useState<number | null>(null);
  const [goal, setGoal] = useState(500e6);
  const [years, setYears] = useState(10);
  const r = rate ?? deposit.rate;
  const level = priceLevel(from, last.year);
  const buys = amount / level;
  const real = realRate(r, infl);
  const cost = futureCost(goal, infl, years);
  const rm = Math.pow(1 + r / 100, 1 / 12) - 1;
  const n = years * 12;
  const monthly = rm > 0 ? (cost * rm) / (Math.pow(1 + rm, n) - 1) : cost / n;

  useEffect(() => {
    onSummary(
      `${amount} VND of ${from} money buys only ${Math.round(buys)} VND worth in ${last.year} (price level ×${level.toFixed(2)}). Deposit ${r}% vs inflation ${infl}%: real return ${real.toFixed(2)}%. A goal costing ${goal} today will cost ${Math.round(cost)} in ${years} years and needs ${Math.round(monthly)} VND/month of saving at the deposit rate.`,
    );
  }, [amount, from, buys, level, last.year, r, infl, real, goal, cost, years, monthly, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Tiền đứng yên thì vẫn mất giá', 'Money that sits still loses value', '静止不动的钱也会贬值')}>
        <p>
          {t3(
            `Trong 10 năm 2016–2025, giá tiêu dùng ở Việt Nam tăng bình quân ${pc(avg)} mỗi năm. Riêng 11 tháng đầu năm 2026 là 4,44%. Nghe nhỏ, nhưng cộng dồn thì đáng kể.`,
            `Over 2016–2025 consumer prices in Vietnam rose ${pc(avg)} a year on average. In the first 11 months of 2026 it was 4.44%. It sounds small but it compounds.`,
            `2016–2025 年越南消费价格年均上涨 ${pc(avg)}，2026 年前 11 个月为 4.44%。看似不大，但会不断累积。`,
          )}
        </p>
        <Formula>{t3('Lãi thực = (1 + lãi danh nghĩa) / (1 + lạm phát) − 1', 'Real return = (1 + nominal rate) / (1 + inflation) − 1', '实际收益 = (1 + 名义利率) / (1 + 通胀) − 1')}</Formula>
      </Explain>

      <SectionCard title={t3('Cỗ máy thời gian: tiền cũ mua được gì hôm nay', 'Time machine: what old money buys today', '时光机：过去的钱今天能买什么')} icon={<ShoppingBasket className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[20rem_1fr] gap-4">
          <div className="space-y-2">
            <MoneyInput label={t3('Số tiền cất đi', 'Cash put away', '存放的现金')} value={amount} min={1e6} max={1e9} step={1e6} onChange={setAmount} />
            <Slider label={t3('Cất từ năm', 'Put away in', '存放年份')} value={from} min={2012} max={2025} onChange={setFrom} display={String(from)} />
            <Stat label={t3(`Sức mua năm ${last.year}, tính theo giá ${from}`, `Buying power in ${last.year}, in ${from} prices`, `${last.year} 年购买力（按 ${from} 年价格）`)} value={money(buys)} tone="bad" hint={t3(`mất ${pc((1 - buys / amount) * 100, 0)} giá trị`, `lost ${pc((1 - buys / amount) * 100, 0)} of its value`, `损失 ${pc((1 - buys / amount) * 100, 0)} 的价值`)} />
            <Stat label={t3(`Cần bao nhiêu để mua được như năm ${from}`, `Needed to buy what it bought in ${from}`, `要达到 ${from} 年的购买力需要`)} value={money(amount * level)} />
          </div>
          <LineChart
            series={[{ points: Array.from({ length: last.year - from + 1 }, (_, i) => [from + i, amount / priceLevel(from, from + i) / 1e6]), color: C.red, label: t3(`Sức mua của tiền mặt (triệu, giá ${from})`, `Buying power of cash (million, ${from} prices)`, `现金购买力（百万，${from} 年价格）`) }]}
            xFmt={(v) => String(Math.round(v))}
            yFmt={(v) => fmtNum(v, 0)}
            height={260}
            ariaLabel={t3('Sức mua của tiền mặt giảm theo năm', 'Buying power of cash over time', '现金购买力随时间下降')}
          />
        </div>
        <div className="flex items-end gap-1 h-24" role="img" aria-label={t3('CPI bình quân từng năm', 'Average CPI by year', '各年平均 CPI')}>
          {CPI_YEARS.map((y) => (
            <div key={y.year} className="flex-1 flex flex-col items-center justify-end h-full text-[9px] sm:text-[10px] tabular-nums text-ink-500">
              <span>{fmtNum(y.cpi, 1)}</span>
              <span className="w-full rounded-t" style={{ height: `${(y.cpi / 7) * 60}px`, background: y.year > from ? C.red : '#CBD5E1' }} />
              <span>{String(y.year).slice(2)}{y.partial ? '*' : ''}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-ink-500">{t3('CPI bình quân năm (%), Cục Thống kê. *2026: bình quân 11 tháng.', 'Average annual CPI (%), statistics office. *2026: 11-month average.', '年均 CPI（%），统计局。*2026 年为前 11 个月均值。')}</p>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={t3('Tiền gửi có thắng lạm phát không?', 'Does a deposit beat inflation?', '存款能跑赢通胀吗？')}>
          <Slider label={t3('Lãi tiết kiệm 12 tháng', '12-month deposit rate', '12 个月存款利率')} value={r} min={0} max={12} step={0.1} onChange={setRate} display={pc(r, 2)} hint={deposit.live ? t3(`Bình quân các ngân hàng hôm nay: ${pc(deposit.rate, 2)}`, `Bank average today: ${pc(deposit.rate, 2)}`, `今日银行平均：${pc(deposit.rate, 2)}`) : t3('Mức mẫu, chưa tải được bảng lãi suất', 'Sample rate; the live table has not loaded', '示例利率，实时利率表未加载')} />
          <Slider label={t3('Lạm phát giả định', 'Assumed inflation', '假设通胀')} value={infl} min={0} max={12} step={0.1} onChange={setInfl} display={pc(infl)} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t3('Lãi thực mỗi năm', 'Real return per year', '每年实际收益')} value={pc(real, 2)} tone={real > 0 ? 'good' : 'bad'} />
            <Stat label={t3('Tiền mặt mất nửa sức mua sau', 'Cash loses half its value in', '现金购买力减半需')} value={Number.isFinite(halvingYears(infl)) ? t3(`${fmtNum(halvingYears(infl), 0)} năm`, `${fmtNum(halvingYears(infl), 0)} years`, `${fmtNum(halvingYears(infl), 0)} 年`) : '—'} />
          </div>
        </Panel>
        <Panel title={<><Target className="w-4 h-4 text-[#146EBE]" /> {t3('Giá của một mục tiêu trong tương lai', 'The future price of a goal', '未来目标的价格')}</>}>
          <MoneyInput label={t3('Mục tiêu theo giá hôm nay', 'Goal at today’s price', '目标（今日价格）')} value={goal} min={10e6} max={5e9} step={10e6} onChange={setGoal} hint={t3('Tiền đại học cho con, đám cưới, mua xe…', 'University for a child, a wedding, a car…', '孩子上大学、婚礼、购车……')} />
          <Slider label={t3('Còn bao nhiêu năm', 'Years to go', '还有几年')} value={years} min={1} max={30} onChange={setYears} display={t3(`${years} năm`, `${years} years`, `${years} 年`)} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t3('Lúc đó sẽ tốn', 'It will cost', '届时将花费')} value={money(cost)} />
            <Stat label={t3('Cần gửi mỗi tháng', 'Save each month', '每月需存')} value={money(monthly)} hint={t3(`với lãi ${pc(r, 2)}`, `at ${pc(r, 2)}`, `按利率 ${pc(r, 2)}`)} />
          </div>
        </Panel>
      </div>
      <TryIt>{t3('Kéo lạm phát lên cao hơn lãi tiết kiệm. Số dư trong sổ vẫn tăng, nhưng lãi thực chuyển sang âm.', 'Push inflation above the deposit rate. The balance still grows, but the real return turns negative.', '把通胀调到高于存款利率：账面余额仍在增长，但实际收益变为负数。')}</TryIt>
      <TriQuiz items={PF_QUIZZES.inflation} onPass={onPass} done={done} />
    </div>
  );
};
