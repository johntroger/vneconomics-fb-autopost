/** Bài 1–3: dòng tiền · chia cổ phần sáng lập · định giá. */
import React, { useEffect, useMemo, useState } from 'react';
import { Hourglass, Scale, UserMinus, Users } from 'lucide-react';
import { FAIL_REASONS } from './suData.ts';
import { SU_QUIZZES } from './suContent.ts';
import { afterLeave, cashflow, clamp, dcf, founderSplit, scenarioValue, vcMethod, vested } from './suModels.ts';
import { AmountInput, bn, btnGhost, C, CompareTable, CsvButton, Explain, fmtNum, Formula, type LessonProps, LineChart, money, Note, Panel, pc, SectionCard, Seg, Slider, StackRow, Stat, t3, TriQuiz, TryIt } from './suUi.tsx';

const mo = (n: number) => t3(`tháng ${n}`, `month ${n}`, `第 ${n} 个月`);

/* ─────────────── Bài 1 ─────────────── */

export const RunwayLesson: React.FC<LessonProps> = ({ project: p, patch, done, onPass, onSummary }) => {
  const [cut, setCut] = useState(0);
  const base = useMemo(() => cashflow(p), [p]);
  const alt = useMemo(() => cashflow({ ...p, fixed: p.fixed * (1 - cut / 100) }), [p, cut]);
  const cushion = 6 * p.fixed;
  const startBy = base.outMonth ? Math.max(0, base.outMonth - 6) : null;
  useEffect(() => {
    onSummary(
      `36-month cash plan. Cash ${p.cash} VND, monthly revenue ${p.revenue}, growth ${p.growth}%/month slowing ${p.decay}%/month, gross margin ${p.margin}%, fixed costs ${p.fixed}/month, customers pay after ${p.collectDays} days. Cash runs out: ${base.outMonth ? `month ${base.outMonth}` : 'never within 36 months'}. First profitable month: ${base.profitMonth ?? 'none'}. Minimum extra funding ${Math.round(base.gap)}. Burn multiple ${base.burnMultiple?.toFixed(2) ?? 'n/a'}. Fixed-cost cut tested: ${cut}% -> out in ${alt.outMonth ?? 'never'}.`,
    );
  }, [p, base, cut, alt.outMonth, onSummary]);
  const bm = base.burnMultiple;
  return (
    <div className="space-y-4">
      <Explain title={t3('Startup không chết vì lỗ, mà chết vì hết tiền', 'Startups do not die of losses, they die of empty accounts', '初创公司不是死于亏损，而是死于没钱')}>
        <p>
          {t3(
            `CB Insights xem 431 startup có vốn mạo hiểm đóng cửa từ năm 2023: ${FAIL_REASONS[0].pct}% nêu hết vốn, ${FAIL_REASONS[1].pct}% nêu sản phẩm không hợp thị trường. Hết vốn thường là bước cuối, nên cần thấy trước nó đến vào tháng nào.`,
            `CB Insights studied 431 venture-backed startups that closed since 2023: ${FAIL_REASONS[0].pct}% cited running out of capital and ${FAIL_REASONS[1].pct}% poor product-market fit. An empty account is usually the last step, so it pays to see the month it arrives.`,
            `CB Insights 分析了 2023 年以来关闭的 431 家获风投支持的初创公司：${FAIL_REASONS[0].pct}% 提到资金耗尽，${FAIL_REASONS[1].pct}% 提到产品与市场不匹配。资金耗尽通常是最后一步，因此应提前看清它会在哪个月到来。`,
          )}
        </p>
      </Explain>

      <SectionCard
        title={t3('Dòng tiền 36 tháng của dự án', 'Your project’s 36-month cash flow', '你的项目 36 个月现金流')}
        icon={<Hourglass className="w-5 h-5 text-[#146EBE]" />}
        right={
          <CsvButton
            name="dong-tien-36-thang"
            rows={() => [
              [t3('Tháng', 'Month', '月份'), t3('Doanh thu', 'Revenue', '收入'), t3('Tiền thu được', 'Cash collected', '实收现金'), t3('Giá vốn', 'Cost of sales', '销售成本'), t3('Chi phí cố định', 'Fixed costs', '固定成本'), t3('Lãi / lỗ', 'Profit / loss', '盈亏'), t3('Dòng tiền', 'Cash flow', '现金流'), t3('Tiền cuối tháng', 'Closing cash', '月末现金')],
              ...base.rows.map((r) => [r.month, r.revenue, r.collected, r.cogs, r.fixed, r.profit, r.flow, r.cash].map(Math.round)),
            ]}
          />
        }
      >
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="grid sm:grid-cols-2 gap-2 content-start">
            <AmountInput label={t3('Tiền mặt hiện có', 'Cash on hand', '现有现金')} value={p.cash} max={20e9} step={1e8} onChange={(v) => patch({ cash: v })} />
            <AmountInput unit="M" label={t3('Doanh thu mỗi tháng', 'Monthly revenue', '每月收入')} value={p.revenue} max={2e9} step={1e7} onChange={(v) => patch({ revenue: v })} />
            <AmountInput unit="M" label={t3('Chi phí cố định mỗi tháng', 'Fixed costs per month', '每月固定成本')} value={p.fixed} max={2e9} step={1e7} onChange={(v) => patch({ fixed: Math.max(1e6, v) })} hint={t3('lương, mặt bằng, quảng bá', 'salaries, rent, marketing', '工资、租金、营销')} />
            <Slider label={t3('Biên lãi gộp', 'Gross margin', '毛利率')} value={p.margin} min={5} max={95} onChange={(v) => patch({ margin: v })} display={pc(p.margin, 0)} hint={t3('phần còn lại sau giá vốn', 'what is left after cost of sales', '扣除销售成本后所剩')} />
            <Slider label={t3('Tăng trưởng mỗi tháng', 'Monthly growth', '每月增长')} value={p.growth} min={-10} max={30} step={0.5} onChange={(v) => patch({ growth: v })} display={pc(p.growth)} />
            <Slider label={t3('Tăng trưởng chậm dần', 'Growth slows by', '增长逐月放缓')} value={p.decay} min={0} max={15} onChange={(v) => patch({ decay: v })} display={`${pc(p.decay, 0)} ${t3('mỗi tháng', 'a month', '每月')}`} />
            <Slider label={t3('Khách trả tiền sau', 'Customers pay after', '客户付款延迟')} value={p.collectDays} min={0} max={120} step={15} onChange={(v) => patch({ collectDays: v })} display={t3(`${p.collectDays} ngày`, `${p.collectDays} days`, `${p.collectDays} 天`)} />
            <Slider label={t3('Thử cắt chi phí cố định', 'Try cutting fixed costs', '试着削减固定成本')} value={cut} min={0} max={50} step={5} onChange={setCut} display={pc(cut, 0)} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Cạn tiền vào', 'Cash runs out in', '资金耗尽于')} value={base.outMonth ? mo(base.outMonth) : t3('không cạn trong 36 tháng', 'not within 36 months', '36 个月内不会')} tone={base.outMonth ? 'bad' : 'good'} />
              <Stat label={t3('Bắt đầu có lãi', 'Turns a profit in', '开始盈利于')} value={base.profitMonth ? mo(base.profitMonth) : t3('chưa thấy trong 36 tháng', 'not within 36 months', '36 个月内未见')} tone={base.profitMonth ? 'good' : 'bad'} />
              <Stat label={t3('Cần gọi thêm ít nhất', 'Minimum to raise', '至少需融资')} value={money(base.gap)} hint={base.gap > 0 ? `${t3('kèm đệm 6 tháng chi phí:', 'with a 6-month buffer:', '含 6 个月成本缓冲：')} ${money(base.gap + cushion)}` : undefined} />
              <Stat label={t3('Đốt bao nhiêu để thêm 1 đồng doanh thu năm', 'Burn per 1 dong of new annual revenue', '每新增 1 盾年收入所烧资金')} value={bm === null ? t3('không đốt tiền', 'no burn', '未烧钱') : fmtNum(bm, 2)} hint={bm === null ? undefined : t3('mốc hay dùng: dưới 2 là tạm ổn', 'common yardstick: under 2 is acceptable', '常用标准：低于 2 尚可')} tone={bm === null || bm < 2 ? 'good' : 'bad'} />
            </div>
            <LineChart
              series={[
                { points: base.rows.map((r) => [r.month, r.cash]), color: C.blue, label: t3('Tiền mặt', 'Cash', '现金') },
                ...(cut > 0 ? [{ points: alt.rows.map((r) => [r.month, r.cash] as [number, number]), color: C.green, dashed: true, label: t3(`Khi cắt ${cut}% chi phí`, `With costs cut ${cut}%`, `成本削减 ${cut}% 时`) }] : []),
              ]}
              hLines={[{ y: 0, color: C.red }]}
              xFmt={(v) => `T${Math.round(v)}`}
              yFmt={(v) => bn(v)}
              height={220}
              ariaLabel={t3('Tiền mặt theo tháng, tỷ đồng', 'Cash by month, billion dong', '各月现金，十亿越南盾')}
            />
            <p className="text-[11px] text-ink-500">{t3('Trục đứng: tỷ đồng. Đường đỏ là mốc hết tiền.', 'Vertical axis: billion dong. The red line marks zero cash.', '纵轴：十亿越南盾。红线为现金归零。')}</p>
          </div>
        </div>
        {base.outMonth ? (
          <Note tone="warn">
            {startBy === 0
              ? t3('Tiền còn không tới 6 tháng: phải gọi vốn hoặc cắt chi phí ngay bây giờ.', 'Less than six months left: raise money or cut costs right now.', '剩余不足 6 个月：须立即融资或削减成本。')
              : t3(`Gọi vốn thường mất nhiều tháng, nên hãy bắt đầu chậm nhất vào tháng ${startBy}.`, `Raising money usually takes months, so start no later than month ${startBy}.`, `融资通常需数月，因此最迟应在第 ${startBy} 个月启动。`)}{' '}
            {base.profitMonth ? t3(`Công ty có lãi từ tháng ${base.profitMonth} nhưng cạn tiền trước đó hoặc vì tiền khách chưa về.`, `The company turns a profit in month ${base.profitMonth}, but cash runs dry first or because customers have not paid yet.`, `公司在第 ${base.profitMonth} 个月盈利，但在此之前或因客户未付款而资金耗尽。`) : ''}
          </Note>
        ) : (
          <Note tone="good">{t3(`Với giả định này, dự án tự sống được. Tiền thấp nhất là ${money(base.low.cash)} ở tháng ${base.low.month}. Gọi vốn khi đó là để lớn nhanh hơn, không phải để cứu công ty.`, `On these assumptions the project supports itself. Cash bottoms at ${money(base.low.cash)} in month ${base.low.month}. Raising then buys speed, not survival.`, `按此假设，项目可自给自足。现金最低为第 ${base.low.month} 个月的 ${money(base.low.cash)}。此时融资是为了加速，而非求生。`)}</Note>
        )}
        <Formula>{t3('Tiền cuối tháng = tiền đầu tháng + tiền khách đã trả − giá vốn − chi phí cố định', 'Closing cash = opening cash + cash collected − cost of sales − fixed costs', '月末现金 = 月初现金 + 实收款 − 销售成本 − 固定成本')}</Formula>
        <TryIt>{t3('Giữ nguyên mọi thứ, kéo số ngày khách trả chậm từ 0 lên 90. Lợi nhuận không đổi, vậy tháng cạn tiền dời bao nhiêu? Sau đó so hiệu quả của việc cắt 20% chi phí với việc tăng trưởng thêm 2% mỗi tháng.', 'Keep everything else fixed and move the payment delay from 0 to 90 days. Profit does not change, so how far does the cash-out month move? Then compare a 20% cost cut with 2 points of extra monthly growth.', '其他条件不变，将付款延迟从 0 天拉到 90 天。利润不变，资金耗尽的月份移动多少？再比较削减 20% 成本与每月多增长 2 个百分点的效果。')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.runway} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const COLORS = ['#146EBE', '#0F766E', '#D97706'];

export const SplitLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const names = [t3('Bạn', 'You', '你'), t3('Người làm sản phẩm', 'Product lead', '产品负责人'), t3('Người bán hàng', 'Sales lead', '销售负责人')];
  const criteria = [
    { label: t3('Làm toàn thời gian, chịu rủi ro', 'Full-time commitment and risk', '全职投入与风险'), w: 4 },
    { label: t3('Năng lực then chốt', 'Critical skills', '关键能力'), w: 3 },
    { label: t3('Tiền góp ban đầu', 'Initial cash', '初始出资'), w: 2 },
    { label: t3('Ý tưởng và mối quan hệ', 'Idea and network', '创意与人脉'), w: 1 },
  ];
  const [scores, setScores] = useState([[9, 7, 8, 8], [9, 9, 2, 4], [5, 6, 3, 6]]);
  const [leaver, setLeaver] = useState(2);
  const [month, setMonth] = useState(10);
  const [years, setYears] = useState(4);
  const [cliff, setCliff] = useState(12);
  const split = useMemo(() => founderSplit(scores.map((s, i) => ({ name: String(i), scores: s })), criteria.map((c) => c.w)), [scores]); // eslint-disable-line react-hooks/exhaustive-deps
  const keep = vested(month, years * 12, cliff);
  const withV = afterLeave(split, leaver, keep);
  const slices = (v: number[]) => v.map((x, i) => ({ label: names[i], value: x, color: COLORS[i] }));
  useEffect(() => {
    onSummary(`Three founders with weighted split ${split.map((v) => v.toFixed(1)).join(' / ')}%. Founder ${leaver + 1} leaves in month ${month}. Vesting ${years} years with a ${cliff}-month cliff: keeps ${(keep * 100).toFixed(0)}% of their shares. After leaving, ownership with vesting ${withV.map((v) => v.toFixed(1)).join(' / ')}%; without vesting it stays ${split.map((v) => v.toFixed(1)).join(' / ')}%.`);
  }, [split, leaver, month, years, cliff, keep, withV, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('Chia xong là chuyện của nhiều năm sau', 'The split will matter for years', '分配结果会影响多年')}>
        <p>
          {t3(
            'Nhiều nhóm chia cổ phần ngay tuần đầu, khi chưa biết ai sẽ gắn bó. Hai việc giúp tránh tranh cãi: chia theo đóng góp đã thống nhất và giữ dần cổ phần theo thời gian làm việc. Thỏa thuận này thường nằm trong hợp đồng giữa những người sáng lập.',
            'Many teams split shares in week one, before knowing who will stay. Two habits prevent fights: agree on what counts as contribution, and let shares vest as people keep working. This usually sits in an agreement between the founders.',
            '许多团队在第一周就分配股权，却不知谁会坚持下来。两种做法可避免争执：先约定贡献的衡量标准，再让股份随工作时间逐步归属。这通常写入创始人之间的协议。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Chấm điểm đóng góp', 'Score the contributions', '为贡献打分')} icon={<Users className="w-5 h-5 text-[#146EBE]" />} right={<button type="button" className={btnGhost} onClick={() => setScores([[5, 5, 5, 5], [5, 5, 5, 5], [5, 5, 5, 5]])}>{t3('Chia đều', 'Equal split', '平均分配')}</button>}>
        <div className="grid lg:grid-cols-3 gap-3">
          {scores.map((s, i) => (
            <Panel key={i} title={<span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-sm" style={{ background: COLORS[i] }} />{names[i]}: {pc(split[i])}</span>}>
              {criteria.map((c, k) => (
                <Slider key={k} label={`${c.label} (×${c.w})`} value={s[k]} min={0} max={10} onChange={(v) => setScores((all) => all.map((r, a) => (a === i ? r.map((x, b) => (b === k ? v : x)) : r)))} display={`${s[k]}/10`} />
              ))}
            </Panel>
          ))}
        </div>
        <StackRow title={t3('Tỷ lệ theo điểm', 'Split by score', '按得分分配')} slices={slices(split)} />
        <p className="text-[11px] text-ink-500">{t3('Trọng số ×4, ×3, ×2, ×1 là ví dụ của bài này. Nhóm của bạn nên tự thống nhất trọng số trước khi chấm điểm.', 'The ×4, ×3, ×2, ×1 weights are this lesson’s example. Agree on your own weights before scoring.', '权重 ×4、×3、×2、×1 仅为本课示例。你的团队应先商定权重再打分。')}</p>
      </SectionCard>
      <SectionCard title={t3('Một người rời đi giữa chừng', 'One founder walks away', '一人中途离开')} icon={<UserMinus className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">{t3('Người rời đi:', 'Who leaves:', '离开的人：')}</span>
          <Seg options={names.map((n, i) => ({ id: i, label: n }))} value={leaver} onChange={setLeaver} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={t3('Rời đi sau', 'Leaves after', '离开时间')} value={month} min={1} max={60} onChange={setMonth} display={t3(`${month} tháng`, `${month} months`, `${month} 个月`)} />
          <Slider label={t3('Giữ dần trong', 'Vesting period', '归属期')} value={years} min={1} max={6} onChange={setYears} display={t3(`${years} năm`, `${years} years`, `${years} 年`)} />
          <Slider label={t3('Mốc đầu tiên', 'Cliff', '起算期')} value={cliff} min={0} max={24} step={3} onChange={setCliff} display={t3(`${cliff} tháng`, `${cliff} months`, `${cliff} 个月`)} />
        </div>
        <div className="space-y-3">
          <StackRow title={t3('Không có điều khoản giữ dần', 'Without vesting', '无归属条款')} right={`${names[leaver]}: ${pc(split[leaver])}`} slices={slices(split)} />
          <StackRow title={t3('Có điều khoản giữ dần', 'With vesting', '有归属条款')} right={`${names[leaver]}: ${pc(withV[leaver])}`} slices={slices(withV)} />
        </div>
        <Note tone={split[leaver] - withV[leaver] > 1 ? 'good' : 'info'}>
          {t3(
            `Người rời đi giữ ${fmtNum(keep * 100, 0)}% số cổ phần được chia, phần còn lại thu hồi và hủy. Nếu sau này công ty đáng giá 100 tỷ đồng, chênh lệch giữa hai cách là ${fmtNum(split[leaver] - withV[leaver], 1)} tỷ cho những người ở lại.`,
            `The leaver keeps ${fmtNum(keep * 100, 0)}% of their allotted shares; the rest is taken back and cancelled. If the company is later worth 100 billion dong, the gap between the two cases is ${fmtNum(split[leaver] - withV[leaver], 1)} billion for those who stay.`,
            `离开者保留其份额的 ${fmtNum(keep * 100, 0)}%，其余收回并注销。若公司日后价值 1000 亿越南盾，两种情形的差额为 ${fmtNum((split[leaver] - withV[leaver]) * 10, 0)} 亿，归留下的人所有。`,
          )}
        </Note>
        <LineChart series={[{ points: Array.from({ length: 61 }, (_, m) => [m, vested(m, years * 12, cliff) * 100]), color: C.blue, label: t3('Phần đã giữ hẳn', 'Vested share', '已归属比例') }]} vMarkers={[{ x: month, label: t3('rời đi', 'leaves', '离开'), color: C.red }]} yMin={0} yMax={100} xFmt={(v) => `T${Math.round(v)}`} yFmt={(v) => `${Math.round(v)}%`} height={180} ariaLabel={t3('Tỷ lệ cổ phần đã giữ hẳn theo tháng', 'Vested share by month', '各月已归属比例')} />
        <TryIt>{t3('Cho người rời đi ở tháng 11 rồi tháng 12. Vì sao chỉ một tháng lại chênh nhiều như vậy, và điều này tạo ra áp lực gì cho cả hai phía?', 'Have the founder leave in month 11, then month 12. Why does one month matter so much, and what pressure does that put on each side?', '让其分别在第 11 个月和第 12 个月离开。为何仅差一个月结果就如此不同？这给双方带来什么压力？')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.split} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

export const ValuationLesson: React.FC<LessonProps> = ({ project, patch, done, onPass, onSummary }) => {
  const annual = project.revenue * 12;
  const [invest, setInvest] = useState(3e9);
  const [exitRev, setExitRev] = useState(60e9);
  const [multiple, setMultiple] = useState(3);
  const [years, setYears] = useState(5);
  const [irr, setIrr] = useState(50);
  const [dil, setDil] = useState(40);
  const [prob, setProb] = useState([10, 30, 60]);
  const [exits, setExits] = useState([500e9, 100e9, 5e9]);
  const [growth, setGrowth] = useState(120);
  const [margin, setMargin] = useState(20);
  const [rate, setRate] = useState(30);
  const [now, setNow] = useState(5);

  const vc = vcMethod({ exitRevenue: exitRev, multiple, years, irr, invest, futureDilution: dil });
  const sc = (r: number) => scenarioValue(exits.map((e, i) => ({ prob: prob[i], exit: e * (1 - dil / 100) })), years, r) - invest;
  const d = (r: number) => dcf({ revenue: annual, growth, marginStart: -30, marginEnd: margin, rate: r, terminalGrowth: 5, years: 7 });
  const dv = d(rate);
  const vcAt = (r: number) => vcMethod({ exitRevenue: exitRev, multiple, years, irr: r, invest, futureDilution: dil }).pre;
  const field = [
    { name: t3('Phương pháp quỹ đầu tư', 'Venture capital method', '风投法'), mid: vc.pre, lo: vcAt(irr + 10), hi: vcAt(irr - 10), how: t3('lợi suất đòi ±10 điểm', 'required return ±10 pts', '要求回报率 ±10 点') },
    { name: t3('Ba kịch bản', 'Three scenarios', '三种情景'), mid: sc(40), lo: sc(50), hi: sc(30), how: t3('chiết khấu 30–50%', 'discount 30–50%', '折现率 30–50%') },
    { name: t3('Chiết khấu dòng tiền', 'Discounted cash flow', '现金流折现'), mid: dv.value, lo: d(rate + 5).value, hi: d(rate - 5).value, how: t3('chiết khấu ±5 điểm', 'discount rate ±5 pts', '折现率 ±5 点') },
    { name: t3('Bội số doanh thu', 'Revenue multiple', '收入倍数'), mid: annual * now, lo: annual * now * 0.6, hi: annual * now * 1.6, how: t3('bội số từ 0,6 đến 1,6 lần mức chọn', '0.6 to 1.6 times your multiple', '所选倍数的 0.6 至 1.6 倍') },
  ];
  const mids = field.map((f) => f.mid);
  const top = Math.max(1, ...field.map((f) => f.hi));
  const X = (v: number) => clamp((v / top) * 100, 0, 100);
  const spread = Math.min(...mids) > 0 ? Math.max(...mids) / Math.min(...mids) : null;
  useEffect(() => {
    onSummary(`Startup with annual revenue ${annual} VND. Pre-money today by method: VC method ${Math.round(vc.pre)} (post ${Math.round(vc.post)}, required multiple ${vc.moic.toFixed(1)}x, investor share ${vc.share.toFixed(1)}% for ${invest}); three scenarios ${Math.round(sc(40))}; DCF ${Math.round(dv.value)} at ${rate}% (terminal value ${dv.terminalPct.toFixed(0)}%); revenue multiple ${now}x = ${annual * now}.`);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <Explain title={t3('Định giá là khoảng thương lượng, không phải đáp số', 'A valuation is a bargaining range, not an answer', '估值是谈判区间，而不是标准答案')}>
        <p>
          {t3(
            'Startup mới có ít doanh thu và chưa có lãi, nên mỗi cách tính dựa vào một giả định khác nhau về tương lai. Dùng nhiều cách để biết con số nào chịu được câu hỏi của nhà đầu tư.',
            'A young startup has little revenue and no profit, so each method leans on a different assumption about the future. Use several to see which figure survives an investor’s questions.',
            '年轻的初创公司收入少、尚未盈利，因此每种方法都依赖对未来的不同假设。多用几种方法，才能知道哪个数字经得起投资者追问。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Bốn cách, bốn con số', 'Four methods, four numbers', '四种方法，四个数字')} icon={<Scale className="w-5 h-5 text-[#146EBE]" />}>
        <div className="space-y-3">
          {field.map((f, i) => (
            <div key={f.name} className="grid sm:grid-cols-[13rem_1fr_9rem] gap-x-3 gap-y-1 items-center text-xs">
              <span>
                <span className="font-semibold block">{f.name}</span>
                <span className="text-[11px] text-ink-500">{f.how}</span>
              </span>
              <span className="relative h-5 rounded bg-paper-100 dark:bg-ink-900 block">
                <span className="absolute top-0 bottom-0 rounded" style={{ left: `${X(f.lo)}%`, width: `${Math.max(1, X(f.hi) - X(f.lo))}%`, background: [C.blue, C.teal, C.violet, C.amber][i], opacity: 0.45 }} />
                <span className="absolute top-0 bottom-0 w-1 rounded" style={{ left: `calc(${X(f.mid)}% - 2px)`, background: [C.blue, C.teal, C.violet, C.amber][i] }} />
              </span>
              <span className="font-bold tabular-nums sm:text-right">{money(f.mid)}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-ink-500">{t3('Giá trị trước khi nhận vốn, tính cho hôm nay. Vạch đậm là kết quả, vùng nhạt là khoảng dao động khi đổi giả định ghi dưới tên.', 'Pre-money value as of today. The solid mark is the result; the pale band shows the range when the assumption under the name changes.', '今天的投前估值。实线为结果，浅色区域为名称下方假设变动时的范围。')}</p>
        <Note>{spread === null ? t3('Có cách cho giá trị bằng 0 hoặc âm: giả định hiện tại chưa đủ để thuyết phục nhà đầu tư.', 'At least one method gives zero or less: these assumptions would not persuade an investor.', '至少有一种方法得出零或负值：目前的假设不足以说服投资者。') : t3(`Kết quả cao nhất gấp ${fmtNum(spread, 1)} lần kết quả thấp nhất, dù cùng một công ty.`, `The highest result is ${fmtNum(spread, 1)} times the lowest, for the same company.`, `同一家公司，最高结果是最低结果的 ${fmtNum(spread, 1)} 倍。`)}</Note>
      </SectionCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={t3('1. Phương pháp quỹ đầu tư', '1. Venture capital method', '1. 风投法')}>
          <AmountInput label={t3('Số vốn cần gọi', 'Amount to raise', '融资金额')} value={invest} max={30e9} step={5e8} onChange={setInvest} />
          <AmountInput label={t3('Doanh thu năm bán công ty', 'Revenue in the exit year', '退出年收入')} value={exitRev} max={500e9} step={5e9} onChange={setExitRev} />
          <div className="grid sm:grid-cols-2 gap-2">
            <Slider label={t3('Bội số giá bán trên doanh thu', 'Exit price to revenue', '售价与收入之比')} value={multiple} min={0.5} max={12} step={0.5} onChange={setMultiple} display={`${fmtNum(multiple)}×`} />
            <Slider label={t3('Số năm tới khi bán', 'Years to exit', '距退出年数')} value={years} min={3} max={10} onChange={setYears} display={String(years)} />
            <Slider label={t3('Lợi suất quỹ đòi mỗi năm', 'Required return per year', '基金要求年回报')} value={irr} min={20} max={80} step={5} onChange={setIrr} display={pc(irr, 0)} />
            <Slider label={t3('Pha loãng ở vòng sau', 'Later dilution', '后续稀释')} value={dil} min={0} max={70} step={5} onChange={setDil} display={pc(dil, 0)} />
          </div>
          <Formula>{`${bn(vc.exit)} × (1 − ${dil}%) ÷ ${fmtNum(vc.moic, 1)} = ${bn(vc.post)} ${t3('tỷ sau vốn', 'B post-money', '十亿投后')}\n${bn(invest)} ÷ ${bn(vc.post)} = ${Number.isFinite(vc.share) ? pc(vc.share) : '—'}`}</Formula>
          {vc.share > 35 && <Note tone="warn">{t3('Nhà đầu tư sẽ giữ trên 35% ngay vòng này. Người sáng lập còn quá ít cho các vòng sau: nên gọi ít hơn hoặc làm thêm rồi mới gọi.', 'The investor would own over 35% in this round alone. That leaves founders too little for later rounds: raise less, or build more before raising.', '投资者仅本轮就会占 35% 以上，留给创始人用于后续轮次的股份过少：应减少融资额，或先做出更多成绩。')}</Note>}
        </Panel>
        <Panel title={t3('2. Ba kịch bản có xác suất', '2. Three weighted scenarios', '2. 三种加权情景')}>
          {[t3('Thành công lớn', 'Big success', '大获成功'), t3('Vừa phải', 'Moderate', '中等'), t3('Thất bại', 'Failure', '失败')].map((n, i) => (
            <div key={i} className="grid sm:grid-cols-2 gap-2">
              <AmountInput label={`${n}: ${t3('giá bán', 'exit price', '售价')}`} value={exits[i]} max={[2000e9, 500e9, 50e9][i]} step={[20e9, 5e9, 5e8][i]} onChange={(v) => setExits((e) => e.map((x, k) => (k === i ? v : x)))} />
              <Slider label={`${n}: ${t3('khả năng', 'likelihood', '可能性')}`} value={prob[i]} min={0} max={100} step={5} onChange={(v) => setProb((e) => e.map((x, k) => (k === i ? v : x)))} display={pc((prob[i] / Math.max(1, prob.reduce((s, v) => s + v, 0))) * 100, 0)} />
            </div>
          ))}
          <p className="text-[11px] text-ink-500">{t3('Khả năng tự quy về tổng 100%. Chiết khấu 40% mỗi năm, thấp hơn cách 1 vì thất bại đã được tính riêng.', 'Likelihoods rescale to 100%. The discount rate is 40%, lower than in method 1 because failure is counted separately.', '可能性自动换算为合计 100%。折现率为每年 40%，低于方法 1，因为失败已单独计入。')}</p>
        </Panel>
        <Panel title={t3('3. Chiết khấu dòng tiền 7 năm', '3. Seven-year discounted cash flow', '3. 七年现金流折现')}>
          <div className="grid sm:grid-cols-3 gap-2">
            <Slider label={t3('Tăng trưởng năm đầu', 'First-year growth', '首年增长')} value={growth} min={10} max={300} step={10} onChange={setGrowth} display={pc(growth, 0)} />
            <Slider label={t3('Biên dòng tiền năm 7', 'Year-7 cash margin', '第 7 年现金利润率')} value={margin} min={5} max={40} onChange={setMargin} display={pc(margin, 0)} />
            <Slider label={t3('Tỷ lệ chiết khấu', 'Discount rate', '折现率')} value={rate} min={15} max={60} onChange={setRate} display={pc(rate, 0)} />
          </div>
          <CompareTable
            head={[t3('Năm', 'Year', '年'), t3('Doanh thu', 'Revenue', '收入'), t3('Dòng tiền', 'Cash flow', '现金流'), t3('Quy về hôm nay', 'Value today', '现值')]}
            rows={dv.rows.map((r) => [String(r.year), money(r.revenue), money(r.fcf), money(r.pv)])}
          />
          <p className="text-xs">{Number.isFinite(dv.terminalPct) ? t3(`Phần sau năm 7 chiếm ${fmtNum(dv.terminalPct, 0)}% giá trị. Trên 100% nghĩa là các năm dự báo cộng lại vẫn âm.`, `The years beyond year 7 make up ${fmtNum(dv.terminalPct, 0)}% of the value. Above 100% means the forecast years add up to a loss.`, `第 7 年之后占总价值的 ${fmtNum(dv.terminalPct, 0)}%。超过 100% 表示预测期合计仍为负。`) : t3('Giá trị âm với giả định này.', 'The value is negative on these assumptions.', '按此假设价值为负。')}</p>
        </Panel>
        <Panel title={t3('4. Bội số doanh thu', '4. Revenue multiple', '4. 收入倍数')}>
          <AmountInput unit="M" label={t3('Doanh thu mỗi tháng (chung với bài 1)', 'Monthly revenue (shared with lesson 1)', '每月收入（与第 1 课共用）')} value={project.revenue} max={2e9} step={1e7} onChange={(v) => patch({ revenue: v })} />
          <Slider label={t3('Bội số trên doanh thu năm', 'Multiple of annual revenue', '年收入倍数')} value={now} min={0.5} max={20} step={0.5} onChange={setNow} display={`${fmtNum(now)}×`} />
          <Formula>{`${bn(annual, 2)} × ${fmtNum(now)} = ${bn(annual * now)} ${t3('tỷ', 'B', '十亿')}`}</Formula>
          <p className="text-[11px] text-ink-500">{t3('Lấy bội số từ các công ty cùng ngành, cùng tốc độ tăng trưởng, cùng thị trường. Bội số của công ty Mỹ không dùng thẳng cho công ty Việt Nam được. Mức 5 lần ở đây chỉ là ví dụ.', 'Take the multiple from companies with the same industry, growth and market. A US multiple does not carry over to a Vietnamese company. The 5× here is only an example.', '倍数应取自同行业、同增速、同市场的公司。美国公司的倍数不能直接用于越南公司。此处的 5 倍仅为示例。')}</p>
        </Panel>
      </div>
      <TryIt>{t3('Trong cách 1, hạ lợi suất quỹ đòi từ 50% xuống 40% rồi xem giá trị đổi bao nhiêu. Sau đó thử trả lời: nếu nhà đầu tư nói công ty chỉ đáng 6 tỷ, họ đang không tin giả định nào của bạn?', 'In method 1, lower the required return from 50% to 40% and watch the value. Then ask yourself: if an investor says the company is worth only 6 billion, which of your assumptions do they doubt?', '在方法 1 中把要求回报率从 50% 降到 40%，观察价值变化。再思考：如果投资者说公司只值 60 亿，他们在质疑你的哪个假设？')}</TryIt>
      <TriQuiz items={SU_QUIZZES.valuation} onPass={onPass} done={done} />
    </div>
  );
};
