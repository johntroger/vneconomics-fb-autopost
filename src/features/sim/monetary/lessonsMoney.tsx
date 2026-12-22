/** Bài 3–4: Bộ ba bất khả thi và biên độ tỷ giá · Tạo tiền, dự trữ bắt buộc, OMO, chỉ tiêu tín dụng. */
import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, Gauge, Layers, Lock, Triangle, Waves } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { MP_QUIZZES } from './mpContent.ts';
import { DEFAULT_PARAMS, START_2026 } from './mpData.ts';
import { depositRounds, impulse, moneyMultiplier, pegRun } from './mpModels.ts';
import { AMBER, BLUE, Explain, fmtNum, Formula, GREEN, HBars, LineChart, ModelNote, Note, num, pc, pp, qAxis, RED, SectionCard, Slider, Stat, Toggle, TriQuiz, TryIt, vnd, type LessonProps } from './mpUi.tsx';

type Corner = 'fixed' | 'open' | 'own';

const CORNERS: { id: Corner; label: { vi: string; en: string; zh: string } }[] = [
  { id: 'fixed', label: { vi: 'Tỷ giá cố định', en: 'Fixed exchange rate', zh: '固定汇率' } },
  { id: 'open', label: { vi: 'Vốn ra vào tự do', en: 'Free capital flows', zh: '资本自由流动' } },
  { id: 'own', label: { vi: 'Tự quyết lãi suất', en: 'Own interest rate policy', zh: '独立货币政策' } },
];

const cornerText = (on: Corner[]): { vi: string; en: string; zh: string } => {
  const has = (c: Corner) => on.includes(c);
  if (on.length < 2) return { vi: 'Chọn hai mục tiêu để xem nước nào đi theo hướng đó.', en: 'Pick two goals to see who follows that path.', zh: '选择两个目标，看看哪些国家走这条路。' };
  if (has('fixed') && has('open')) return { vi: 'Hồng Kông: neo USD và mở cửa vốn, nên lãi suất đi theo Fed dù kinh tế trong nước cần khác.', en: 'Hong Kong: pegged to the dollar with open capital, so its rates follow the Fed whatever the local economy needs.', zh: '香港：盯住美元且资本开放，因此无论本地经济需要什么，利率都跟随美联储。' };
  if (has('open') && has('own')) return { vi: 'Mỹ, Nhật, Úc: tự quyết lãi suất và mở cửa vốn, nên để tỷ giá thả nổi.', en: 'The US, Japan and Australia: own policy and open capital, so the exchange rate floats.', zh: '美国、日本、澳大利亚：自主利率加资本开放，因此汇率浮动。' };
  return { vi: 'Trung Quốc trước 2005: neo tỷ giá và tự quyết lãi suất, nên phải kiểm soát dòng vốn.', en: 'China before 2005: a pegged currency and its own rates, which required capital controls.', zh: '2005 年前的中国：汇率盯住且自主利率，因此必须管制资本。' };
};

export const TrilemmaLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [on, setOn] = useState<Corner[]>([]);
  const [domestic, setDomestic] = useState(3);
  const [openness, setOpenness] = useState(1.5);
  const [reserves, setReserves] = useState(START_2026.reserves);
  const [central, setCentral] = useState(START_2026.central);
  const [band, setBand] = useState(DEFAULT_PARAMS.band);
  const floor = 1.5 * DEFAULT_PARAMS.importsMonth;
  const premium = 1;
  const run = useMemo(() => pegRun({ domestic, foreign: START_2026.us, premium, openness, reserves, floor, months: 24 }), [domestic, openness, reserves, floor]);
  const ceil = central * (1 + band / 100);
  const low = central * (1 - band / 100);
  const pos = ((START_2026.fx - low) / (ceil - low)) * 100;
  // Bấm mục thứ ba thì mục chọn đầu tiên bị bỏ
  const toggle = (c: Corner) => setOn((o) => (o.includes(c) ? o.filter((x) => x !== c) : [...o, c].slice(-2)));

  useEffect(() => {
    onSummary(`Peg experiment: domestic rate ${domestic}%, US rate ${START_2026.us}% + ${premium}% risk premium, capital openness ${openness} bn USD per pp per month, reserves ${reserves} bn (assumed). Peg ${run.broke ? `breaks in month ${run.broke}` : 'survives 24 months'}. Managed float: central rate ${central}, band ±${band}%, ceiling ${ceil.toFixed(0)}, market rate ${START_2026.fx}.`);
  }, [domestic, openness, reserves, run.broke, central, band, ceil, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Muốn ba, chỉ được hai', en: 'You want three, you get two', zh: '想要三个，只能得两个' })}>
        <p>
          {tx({
            vi: 'Mundell và Fleming chỉ ra rằng một nước không thể cùng lúc cố định tỷ giá, để vốn ra vào tự do và tự quyết lãi suất. Phần lớn các nước không đứng ở một góc mà chọn điểm giữa. Việt Nam cho tỷ giá trượt trong biên độ, quản lý một phần dòng vốn và giữ một phần quyền tự quyết lãi suất.',
            en: 'Mundell and Fleming showed that a country cannot at once fix its exchange rate, allow free capital flows and set its own interest rate. Most countries sit between the corners. Vietnam lets the rate slide within a band, manages part of its capital flows and keeps part of its freedom over interest rates.',
            zh: 'Mundell 与 Fleming 指出，一国不能同时固定汇率、允许资本自由流动并自主决定利率。多数国家处于中间地带。越南让汇率在波幅内浮动，管理部分资本流动，并保留部分利率自主权。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Chọn hai góc', en: 'Pick two corners', zh: '选择两个角' })} icon={<Triangle className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-3 gap-2">
          {CORNERS.map((c) => (
            <Toggle key={c.id} checked={on.includes(c.id)} onChange={() => toggle(c.id)} label={tx(c.label)} />
          ))}
        </div>
        <Note tone="info">{tx(cornerText(on))}</Note>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Giữ cứng tỷ giá được mấy tháng?', en: 'How many months can a hard peg last?', zh: '死守汇率能撑几个月？' })} icon={<Lock className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-3 gap-2">
          <Slider label={tx({ vi: 'Lãi suất trong nước', en: 'Domestic rate', zh: '国内利率' })} value={domestic} min={1} max={9} step={0.25} onChange={setDomestic} display={pc(domestic)} hint={tx({ vi: `Fed ${num(START_2026.us, 2)}% cộng phần bù rủi ro ${premium}%`, en: `Fed ${num(START_2026.us, 2)}% plus a ${premium}% risk premium`, zh: `美联储 ${num(START_2026.us, 2)}% 加 ${premium}% 风险溢价` })} />
          <Slider label={tx({ vi: 'Độ mở dòng vốn', en: 'Capital openness', zh: '资本开放度' })} value={openness} min={0} max={5} step={0.25} onChange={setOpenness} display={`${num(openness, 2)} ${tx({ vi: 'tỷ USD/điểm %/tháng', en: 'bn USD/pp/month', zh: '十亿美元/百分点/月' })}`} />
          <Slider label={tx({ vi: 'Dự trữ ban đầu (giả định)', en: 'Starting reserves (assumed)', zh: '初始储备（假设）' })} value={reserves} min={70} max={200} step={5} onChange={setReserves} display={`${reserves} ${tx({ vi: 'tỷ USD', en: 'bn USD', zh: '十亿美元' })}`} />
        </div>
        <LineChart
          ariaLabel={tx({ vi: 'Dự trữ ngoại hối theo tháng', en: 'Foreign reserves by month', zh: '每月外汇储备' })}
          xFmt={(v) => `${tx({ vi: 'T', en: 'M', zh: '月' })}${Math.round(v)}`}
          yFmt={(v) => fmtNum(v, 0)}
          yMin={0}
          hLines={[{ y: floor, label: tx({ vi: 'Mức nguy hiểm: 1,5 tháng nhập khẩu', en: 'Danger line: 1.5 months of imports', zh: '危险线：1.5 个月进口' }) }]}
          vMarkers={run.broke ? [{ x: run.broke, label: tx({ vi: 'Buộc phá giá', en: 'Forced devaluation', zh: '被迫贬值' }), color: RED }] : []}
          series={[{ label: tx({ vi: 'Dự trữ (tỷ USD)', en: 'Reserves (bn USD)', zh: '储备（十亿美元）' }), color: BLUE, points: run.path.map((p) => [p.m, p.reserves]) }]}
        />
        <Note tone={run.broke ? 'bad' : 'good'}>
          {run.broke
            ? tx({ vi: `Lãi suất thấp hơn mức ngang bằng ${num(run.gap, 2)} điểm nên vốn chảy ra. Dự trữ chạm mức nguy hiểm ở tháng ${run.broke}. Càng gần đáy, người ta chạy càng nhanh.`, en: `Rates are ${num(run.gap, 2)} pp below parity, so capital leaves. Reserves hit the danger line in month ${run.broke}. The closer to the bottom, the faster people run.`, zh: `利率比平价水平低 ${num(run.gap, 2)} 个百分点，资本外流。储备在第 ${run.broke} 个月触及危险线。越接近底部，人们跑得越快。` })
            : run.gap > 0
              ? tx({ vi: `Vốn vẫn rò rỉ nhưng dự trữ trụ được 24 tháng. Bạn đang mua thời gian bằng ${openness < 1 ? 'kiểm soát vốn' : 'kho dự trữ'}.`, en: `Capital still leaks, but reserves last 24 months. You are buying time with ${openness < 1 ? 'capital controls' : 'your reserves'}.`, zh: `资本仍在流失，但储备可撑 24 个月。你在用${openness < 1 ? '资本管制' : '储备'}换取时间。` })
              : tx({ vi: 'Lãi suất đủ cao để giữ vốn ở lại, tỷ giá đứng yên. Cái giá là lãi suất phải theo Fed chứ không theo nhu cầu trong nước.', en: 'Rates are high enough to keep capital in and the peg holds. The price is that rates follow the Fed, not domestic needs.', zh: '利率足以留住资本，汇率稳定。代价是利率跟随美联储，而不是国内需要。' })}
        </Note>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Lối đi giữa của Việt Nam: tỷ giá trung tâm và biên độ', en: 'Vietnam’s middle road: central rate and band', zh: '越南的中间道路：中心汇率与波幅' })} icon={<Gauge className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Tỷ giá trung tâm', en: 'Central rate', zh: '中心汇率' })} value={central} min={24800} max={27200} step={1} onChange={setCentral} display={vnd(central)} hint={tx({ vi: 'NHNN công bố 25.722 sáng 22/12/2026', en: 'The State Bank set 25,722 on 22 Dec 2026', zh: '央行 2026 年 12 月 22 日公布 25,722' })} />
          <Slider label={tx({ vi: 'Biên độ', en: 'Band', zh: '波幅' })} value={band} min={1} max={7} step={0.5} onChange={setBand} display={`±${pc(band, 1)}`} hint={tx({ vi: 'Nới từ ±3% lên ±5% vào tháng 10/2022', en: 'Widened from ±3% to ±5% in October 2022', zh: '2022 年 10 月由 ±3% 扩大至 ±5%' })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Sàn', en: 'Floor', zh: '下限' })} value={vnd(low)} />
          <Stat label={tx({ vi: 'Liên ngân hàng 21/12/2026', en: 'Interbank, 21 Dec 2026', zh: '银行间 2026-12-21' })} value={vnd(START_2026.fx)} tone={START_2026.fx > ceil || START_2026.fx < low ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Trần', en: 'Ceiling', zh: '上限' })} value={vnd(ceil)} />
        </div>
        <div className="relative h-3 rounded-full bg-gradient-to-r from-emerald-300 via-sky-200 to-red-400" role="img" aria-label={tx({ vi: 'Vị trí tỷ giá trong biên độ', en: 'Position within the band', zh: '在波幅中的位置' })}>
          <span className="absolute -top-1 w-1.5 h-5 rounded bg-ink-900 dark:bg-white" style={{ left: `calc(${Math.min(100, Math.max(0, pos))}% - 3px)` }} />
        </div>
        <Note tone={pos > 100 ? 'bad' : pos > 85 ? 'warn' : 'info'}>
          {pos > 100
            ? tx({ vi: 'Giá thị trường đã vượt trần. NHNN phải bán ngoại tệ, nâng tỷ giá trung tâm, nới biên độ hoặc tăng lãi suất.', en: 'The market price is above the ceiling. The State Bank must sell dollars, raise the central rate, widen the band or raise interest rates.', zh: '市场价已突破上限。央行必须出售外汇、上调中心汇率、扩大波幅或加息。' })
            : tx({ vi: `Tỷ giá đang ở ${num(pos, 0)}% của biên độ, còn cách trần ${pc((ceil / START_2026.fx - 1) * 100)}.`, en: `The rate sits ${num(pos, 0)}% of the way up the band, ${pc((ceil / START_2026.fx - 1) * 100)} below the ceiling.`, zh: `汇率处于波幅的 ${num(pos, 0)}% 位置，距上限 ${pc((ceil / START_2026.fx - 1) * 100)}。` })}
        </Note>
      </SectionCard>
      <TryIt>{tx({ vi: 'Để lãi suất 3%, tăng dần độ mở dòng vốn từ 0 lên 5. Rồi giữ độ mở 5 và tìm mức lãi suất thấp nhất mà tỷ giá vẫn trụ được.', en: 'Keep the rate at 3% and raise capital openness from 0 to 5. Then keep openness at 5 and find the lowest rate at which the peg survives.', zh: '保持利率 3%，把资本开放度从 0 逐步提高到 5。然后保持开放度 5，找出汇率仍能守住的最低利率。' })}</TryIt>
      <TriQuiz items={MP_QUIZZES.trilemma} onPass={onPass} done={done} />
    </div>
  );
};

export const CreditLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [inject, setInject] = useState(10);
  const [required, setRequired] = useState(3);
  const [excess, setExcess] = useState(2);
  const [cash, setCash] = useState(10);
  const [creditUp, setCreditUp] = useState(4);
  const [holdQ, setHoldQ] = useState(8);
  const m = moneyMultiplier(cash / 100, required / 100, excess / 100);
  const rounds = useMemo(() => depositRounds(inject, cash / 100, required / 100, excess / 100, 8), [inject, cash, required, excess]);
  const irf = useMemo(() => impulse(DEFAULT_PARAMS, { creditChange: creditUp, hold: holdQ, horizon: 20 }), [creditUp, holdQ]);
  const maxGap = irf.reduce((a, b) => (Math.abs(b.gap) > Math.abs(a.gap) ? b : a));
  const maxCpi = irf.reduce((a, b) => (Math.abs(b.cpi) > Math.abs(a.cpi) ? b : a));
  const k = tx({ vi: 'nghìn tỷ', en: 'trn VND', zh: '万亿盾' });

  useEffect(() => {
    onSummary(`Injection ${inject} trillion VND, reserve requirement ${required}%, excess reserves ${excess}%, cash/deposit ${cash}%: multiplier ${m.toFixed(2)}, money up to ${(inject * m).toFixed(0)} trillion. Credit target +${creditUp} pp for ${holdQ} quarters: output gap peak ${maxGap.gap.toFixed(2)} pp (Q${maxGap.t}), inflation peak ${maxCpi.cpi.toFixed(2)} pp (Q${maxCpi.t}).`);
  }, [inject, required, excess, cash, m, creditUp, holdQ, maxGap.gap, maxGap.t, maxCpi.cpi, maxCpi.t, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ba cái van của dòng tiền', en: 'Three valves on the flow of money', zh: '货币流动的三个阀门' })}>
        <p>
          {tx({
            vi: 'NHNN bơm hoặc hút tiền qua thị trường mở (OMO), quy định phần tiền gửi ngân hàng phải giữ lại (dự trữ bắt buộc), và giao chỉ tiêu tăng trưởng tín dụng cho từng ngân hàng, thường gọi là room. Van thứ ba khá đặc thù của Việt Nam và có tác động trực tiếp nhất.',
            en: 'The State Bank injects or drains money through open market operations (OMO), sets the share of deposits banks must hold back (reserve requirement), and gives each bank a credit growth target, known as "room". The third valve is fairly specific to Vietnam and the most direct.',
            zh: '央行通过公开市场操作（OMO）投放或回笼资金，规定银行须留存的存款比例（法定准备金），并给每家银行下达信贷增长目标，俗称“room”。第三个阀门颇具越南特色，作用也最直接。',
          })}
        </p>
        <Formula>{tx({ vi: 'số nhân tiền m = (1 + c) / (c + rr + e)\nc: tiền mặt/tiền gửi · rr: dự trữ bắt buộc · e: dự trữ dư', en: 'money multiplier m = (1 + c) / (c + rr + e)\nc: cash/deposits · rr: required reserves · e: excess reserves', zh: '货币乘数 m = (1 + c) / (c + rr + e)\nc：现金/存款 · rr：法定准备金 · e：超额准备金' })}</Formula>
      </Explain>
      <SectionCard title={tx({ vi: 'Bơm tiền rồi xem nó nhân lên', en: 'Inject money and watch it multiply', zh: '投放资金，看它倍增' })} icon={<Layers className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Bơm qua OMO', en: 'OMO injection', zh: 'OMO 投放' })} value={inject} min={1} max={50} onChange={setInject} display={`${inject} ${k}`} />
          <Slider label={tx({ vi: 'Dự trữ bắt buộc', en: 'Reserve requirement', zh: '法定准备金率' })} value={required} min={0} max={20} step={0.5} onChange={setRequired} display={pc(required, 1)} />
          <Slider label={tx({ vi: 'Dự trữ dư ngân hàng tự giữ', en: 'Excess reserves', zh: '超额准备金' })} value={excess} min={0} max={20} step={0.5} onChange={setExcess} display={pc(excess, 1)} />
          <Slider label={tx({ vi: 'Tiền mặt so với tiền gửi', en: 'Cash to deposits', zh: '现金/存款比率' })} value={cash} min={2} max={40} onChange={setCash} display={pc(cash, 0)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Stat label={tx({ vi: 'Số nhân tiền', en: 'Money multiplier', zh: '货币乘数' })} value={`${num(m, 2)}×`} />
          <Stat label={tx({ vi: 'Tiền tối đa được tạo ra', en: 'Maximum money created', zh: '最多创造的货币' })} value={`${num(inject * m, 0)} ${k}`} />
        </div>
        <HBars ariaLabel={tx({ vi: 'Tiền gửi mới theo từng vòng', en: 'New deposits by round', zh: '各轮新增存款' })} rows={rounds.map((r, i) => ({ label: `${tx({ vi: 'Vòng', en: 'Round', zh: '第' })} ${i + 1}${tx({ vi: '', en: '', zh: ' 轮' })}`, value: r.deposit, color: i ? '#60A5FA' : BLUE }))} fmt={(v) => num(v, 1)} />
        <Note tone="info">
          {tx({
            vi: 'Đây là giới hạn trên của sách giáo khoa. Thực tế ngân hàng cho vay khi có khách tốt, đủ vốn và còn room, rồi mới đi tìm nguồn vốn.',
            en: 'This is the textbook upper bound. In practice banks lend when they have good borrowers, enough capital and room left, and find the funding afterwards.',
            zh: '这是教科书中的上限。现实中，银行在有优质客户、资本充足且额度未满时先放贷，然后再寻找资金。',
          })}
        </Note>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Nới room tín dụng: được gì, mất gì?', en: 'Loosening the credit ceiling: gains and costs', zh: '放宽信贷额度：得与失' })} icon={<Banknote className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Đổi chỉ tiêu tín dụng', en: 'Change in credit target', zh: '信贷目标变动' })} value={creditUp} min={-8} max={10} onChange={setCreditUp} display={pp(creditUp, 0)} hint={tx({ vi: `So với mức trung lập ${DEFAULT_PARAMS.creditNeutral}%/năm (giả định)`, en: `Relative to a neutral ${DEFAULT_PARAMS.creditNeutral}% a year (assumed)`, zh: `相对中性水平每年 ${DEFAULT_PARAMS.creditNeutral}%（假设）` })} />
          <Slider label={tx({ vi: 'Kéo dài', en: 'Lasting', zh: '持续' })} value={holdQ} min={1} max={16} onChange={setHoldQ} display={`${holdQ} ${tx({ vi: 'quý', en: 'quarters', zh: '个季度' })}`} />
        </div>
        <LineChart
          ariaLabel={tx({ vi: 'Tác động của chỉ tiêu tín dụng', en: 'Effect of the credit target', zh: '信贷目标的影响' })}
          xFmt={qAxis}
          yFmt={(v) => fmtNum(v, 2)}
          series={[
            { label: tx({ vi: 'Khoảng trống GDP', en: 'Output gap', zh: '产出缺口' }), color: GREEN, points: irf.map((r) => [r.t, r.gap]) },
            { label: tx({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' }), color: RED, points: irf.map((r) => [r.t, r.cpi]) },
            { label: tx({ vi: 'Tín dụng (chia 10)', en: 'Credit (divided by 10)', zh: '信贷（除以 10）' }), color: AMBER, dashed: true, points: irf.map((r) => [r.t, r.credit / 10]) },
          ]}
        />
        <Note tone={creditUp > 5 ? 'warn' : 'info'}>
          <Waves className="w-4 h-4 inline mr-1 -mt-0.5" />
          {tx({
            vi: `GDP lệch tối đa ${pp(maxGap.gap)} ở quý ${maxGap.t}, lạm phát ${pp(maxCpi.cpi)} ở quý ${maxCpi.t}. GDP quay về mức tiềm năng khi hết nới, còn nợ thì ở lại.`,
            en: `GDP deviates by at most ${pp(maxGap.gap)} in Q${maxGap.t} and inflation by ${pp(maxCpi.cpi)} in Q${maxCpi.t}. GDP returns to potential once the loosening ends, but the debt stays.`,
            zh: `GDP 在第 ${maxGap.t} 季最多偏离 ${pp(maxGap.gap)}，通胀在第 ${maxCpi.t} 季偏离 ${pp(maxCpi.cpi)}。宽松结束后 GDP 回到潜在水平，而债务仍在。`,
          })}
        </Note>
        <ModelNote />
      </SectionCard>
      <TryIt>{tx({ vi: 'Đến hết tháng 11/2026 tín dụng đã tăng 14,4% so với cuối 2025, dư nợ khoảng 155% GDP. Thử nới thêm 6 điểm trong 8 quý: GDP được thêm bao nhiêu và lạm phát chạy tới đâu?', en: 'By end-November 2026 credit was up 14.4% from end-2025, at about 155% of GDP. Loosen by 6 pp for 8 quarters: how much GDP do you gain and where does inflation go?', zh: '截至 2026 年 11 月底，信贷较 2025 年末增长 14.4%，余额约为 GDP 的 155%。试着放宽 6 个百分点并持续 8 季：GDP 增加多少，通胀会到哪里？' })}</TryIt>
      <TriQuiz items={MP_QUIZZES.credit} onPass={onPass} done={done} />
    </div>
  );
};
