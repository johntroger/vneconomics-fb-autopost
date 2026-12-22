/** Bài 1–3: khối lượng tới hạn · định giá hai phía · khởi động từ số 0. */
import React, { useEffect, useMemo, useState } from 'react';
import { Coins, MapPin, Network, Scale } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { PF_QUIZZES } from './pfContent.ts';
import { TWO_SIDED_PRESETS, type PlatformKind } from './pfData.ts';
import { adoptionDemand, adoptionPath, LAUNCH, naivePrices, networkEquilibria, profitMaxPrices, simulateLaunch, twoSidedAt, welfareMaxPrices, type LaunchPlan } from './pfModels.ts';
import { BLUE, btnGhost, CompareTable, Explain, fmtNum, Formula, GREEN, GREY, k, type LessonProps, LineChart, ORANGE, p100, Panel, RED, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, ty, Verdict } from './pfUi.tsx';

/* ─────────────── Bài 1 ─────────────── */

export const NetworkLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [standalone, setStandalone] = useState(10);
  const [network, setNetwork] = useState(200);
  const [price, setPrice] = useState(45);
  const [seed, setSeed] = useState(15);
  const p = useMemo(() => ({ standalone, network, price }), [standalone, network, price]);
  const eq = useMemo(() => networkEquilibria(p), [p]);
  const path = useMemo(() => adoptionPath(p, seed / 100, 36), [p, seed]);
  const other = useMemo(() => (eq.critical ? adoptionPath(p, Math.min(1, seed / 100 < eq.critical ? eq.critical + 0.03 : Math.max(0, eq.critical - 0.03)), 36) : []), [p, eq, seed]);
  const end = path[path.length - 1];
  const demand = useMemo(() => Array.from({ length: 101 }, (_, i) => [i, adoptionDemand(i / 100, p) * 100] as [number, number]), [p]);

  useEffect(() => {
    onSummary(`Network adoption model: standalone value ${standalone}k VND, network value ${network}k, price ${price}k, seed users ${seed}%. Critical mass ${eq.critical === null ? 'none (price too high)' : `${(eq.critical * 100).toFixed(1)}%`}, high equilibrium ${eq.high === null ? 'none' : `${(eq.high * 100).toFixed(1)}%`}, max sustainable price ${eq.maxPrice}k. Adoption after 36 months ${(end * 100).toFixed(1)}%.`);
  }, [standalone, network, price, seed, eq, end, onSummary]);

  const verdict =
    eq.critical === null ? (
      <Verdict tone="bad">{tx({ vi: `Giá cao hơn mức mạng lưới chịu được (${k(eq.maxPrice)}). Dù khởi đầu đông tới đâu, người dùng cũng rời đi hết.`, en: `The price is above what the network can bear (${k(eq.maxPrice)}). However large the start, users leave.`, zh: `价格高于网络可承受的上限（${k(eq.maxPrice)}）。无论初始多大，用户都会流失。` })}</Verdict>
    ) : eq.critical === 0 ? (
      <Verdict tone="good">{tx({ vi: 'Giá không cao hơn giá trị dùng một mình: không còn ngưỡng nào phải vượt, ai cũng tham gia.', en: 'The price is no higher than the standalone value: there is no threshold to pass and everyone joins.', zh: '价格不高于单独使用价值：不存在门槛，人人都会加入。' })}</Verdict>
    ) : seed / 100 > eq.critical ? (
      <Verdict tone="good">{tx({ vi: `Khởi đầu ${seed}% đã vượt ngưỡng ${p100(eq.critical, 1)}: mạng lưới tự lớn tới khoảng ${p100(eq.high as number)}.`, en: `Starting at ${seed}% passes the ${p100(eq.critical, 1)} threshold: the network grows by itself to about ${p100(eq.high as number)}.`, zh: `初始 ${seed}% 已越过 ${p100(eq.critical, 1)} 的门槛：网络会自行增长到约 ${p100(eq.high as number)}。` })}</Verdict>
    ) : (
      <Verdict tone="warn">{tx({ vi: `Khởi đầu ${seed}% chưa tới ngưỡng ${p100(eq.critical, 1)}: người dùng rời đi dần. Cần thêm người ban đầu hoặc giảm giá.`, en: `Starting at ${seed}% is below the ${p100(eq.critical, 1)} threshold: users drift away. Seed more users or cut the price.`, zh: `初始 ${seed}% 未达到 ${p100(eq.critical, 1)} 的门槛：用户逐渐流失。需要更多种子用户或降价。` })}</Verdict>
    );

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Càng đông càng đáng dùng', en: 'The more people, the more useful', zh: '用的人越多越有用' })}>
        <p>
          {tx({
            vi: 'Một ứng dụng nhắn tin không có bạn bè nào dùng thì gần như vô giá trị. Vì thế mỗi người quyết định dựa trên việc họ tin bao nhiêu người khác sẽ dùng. Niềm tin đó tự đúng: tin là đông thì đông thật, tin là vắng thì vắng thật.',
            en: 'A messaging app none of your friends use is almost worthless. So each person decides based on how many others they expect to join. The expectation fulfils itself: a network believed to be busy becomes busy, and one believed to be empty stays empty.',
            zh: '没有朋友使用的聊天应用几乎毫无价值。因此每个人都根据预期有多少人会用来做决定。这种预期会自我实现：大家相信会热闹就真的热闹，相信冷清就真的冷清。',
          })}
        </p>
        <Formula>{tx({ vi: 'Lợi ích = giá trị dùng một mình + mức coi trọng × giá trị mạng lưới × tỷ lệ người dùng − giá', en: 'Benefit = standalone value + taste × network value × adoption − price', zh: '收益 = 单独使用价值 + 偏好 × 网络价值 × 普及率 − 价格' })}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Ứng dụng của bạn có sống được không?', en: 'Will your app survive?', zh: '你的应用能活下来吗？' })} icon={<Network className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Người dùng ban đầu', en: 'Starting users', zh: '初始用户' })} value={seed} min={0} max={100} onChange={setSeed} display={`${seed}%`} />
          <Slider label={tx({ vi: 'Giá mỗi tháng', en: 'Monthly price', zh: '月费' })} value={price} min={0} max={120} onChange={setPrice} display={k(price)} />
          <Slider label={tx({ vi: 'Giá trị mạng lưới', en: 'Network value', zh: '网络价值' })} value={network} min={20} max={400} step={10} onChange={setNetwork} display={k(network)} />
          <Slider label={tx({ vi: 'Giá trị dùng một mình', en: 'Standalone value', zh: '单独使用价值' })} value={standalone} min={0} max={80} onChange={setStandalone} display={k(standalone)} />
        </div>
        {verdict}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Khối lượng tới hạn', en: 'Critical mass', zh: '临界规模' })} value={eq.critical === null ? '—' : p100(eq.critical, 1)} />
          <Stat label={tx({ vi: 'Quy mô khi ổn định', en: 'Stable size', zh: '稳定规模' })} value={eq.high === null ? '0%' : p100(eq.high, 1)} />
          <Stat label={tx({ vi: 'Giá cao nhất', en: 'Highest price', zh: '最高价格' })} value={k(eq.maxPrice)} />
          <Stat label={tx({ vi: 'Sau 36 tháng', en: 'After 36 months', zh: '36 个月后' })} value={p100(end, 1)} tone={end > 0.3 ? 'good' : 'bad'} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={tx({ vi: 'Diễn biến 36 tháng', en: '36-month path', zh: '36 个月走势' })}>
            <LineChart
              series={[
                { points: path.map((v, i) => [i, v * 100]), color: BLUE, label: tx({ vi: 'Ứng dụng của bạn', en: 'Your app', zh: '你的应用' }) },
                ...(other.length ? [{ points: other.map((v, i) => [i, v * 100] as [number, number]), color: ORANGE, dashed: true, label: tx({ vi: 'Nếu khởi đầu ở phía bên kia ngưỡng', en: 'If it had started across the threshold', zh: '若从门槛另一侧起步' }) }] : []),
              ]}
              hLines={eq.critical ? [{ y: eq.critical * 100, label: tx({ vi: 'ngưỡng tới hạn', en: 'critical mass', zh: '临界规模' }), color: RED }] : []}
              yMin={0}
              yMax={100}
              width={460}
              xFmt={(v) => `T${Math.round(v)}`}
              yFmt={(v) => `${Math.round(v)}%`}
              ariaLabel={tx({ vi: 'Tỷ lệ người dùng theo tháng', en: 'Adoption by month', zh: '每月普及率' })}
            />
          </Panel>
          <Panel title={tx({ vi: 'Kỳ vọng và thực tế', en: 'Expected versus actual', zh: '预期与实际' })}>
            <LineChart
              series={[
                { points: demand, color: BLUE, label: tx({ vi: 'Số người thực sự muốn dùng', en: 'People who actually want to join', zh: '实际愿意使用的人' }) },
                { points: [[0, 0], [100, 100]], color: GREY, dashed: true, label: tx({ vi: 'Kỳ vọng đúng bằng thực tế', en: 'Expectation equals reality', zh: '预期等于实际' }) },
              ]}
              dots={[
                ...(eq.critical ? [{ x: eq.critical * 100, y: eq.critical * 100, color: RED, label: tx({ vi: 'ngưỡng', en: 'threshold', zh: '门槛' }) }] : []),
                ...(eq.high !== null ? [{ x: eq.high * 100, y: eq.high * 100, color: GREEN }] : []),
              ]}
              yMin={0}
              yMax={100}
              width={460}
              xFmt={(v) => `${Math.round(v)}%`}
              yFmt={(v) => `${Math.round(v)}%`}
              ariaLabel={tx({ vi: 'Đường kỳ vọng tự hoàn thành', en: 'Fulfilled-expectations curve', zh: '自我实现预期曲线' })}
            />
            <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx({ vi: 'Đường xanh nằm trên đường chéo thì mạng lưới lớn lên, nằm dưới thì co lại. Điểm đỏ không bền, điểm xanh lá bền.', en: 'Where the blue curve is above the diagonal the network grows; below it, it shrinks. The red point is unstable, the green one stable.', zh: '蓝线高于对角线时网络增长，低于时收缩。红点不稳定，绿点稳定。' })}</p>
          </Panel>
        </div>
        <TryIt>{tx({ vi: 'Giữ nguyên mọi thứ, kéo giá dần từ 45 lên 60 và 61. Quy mô ổn định không giảm từ từ về 0 mà sụp đột ngột. Đó là lý do ứng dụng tăng giá quá tay có thể mất cả mạng lưới.', en: 'Keep everything else and move the price from 45 to 60 and then 61. Stable size does not fall gently to zero: it collapses. That is why an app that overprices can lose its whole network.', zh: '保持其他不变，把价格从 45 调到 60，再到 61。稳定规模不是慢慢降到零，而是突然崩塌。这就是过度涨价会失去整个网络的原因。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.network} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

export const PricingLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [kind, setKind] = useState<PlatformKind>('market');
  const preset = TWO_SIDED_PRESETS.find((x) => x.id === kind) ?? TWO_SIDED_PRESETS[0];
  const [a1, setA1] = useState(preset.A.a);
  const [a2, setA2] = useState(preset.B.a);
  const [p1, setP1] = useState(25);
  const [p2, setP2] = useState(45);
  const [reveal, setReveal] = useState(false);
  const pick = (id: PlatformKind) => {
    const n = TWO_SIDED_PRESETS.find((x) => x.id === id) ?? TWO_SIDED_PRESETS[0];
    const nv = naivePrices(n.A, n.B);
    setKind(id);
    setA1(n.A.a);
    setA2(n.B.a);
    setP1(Math.round(nv.p1));
    setP2(Math.round(nv.p2));
    setReveal(false);
  };
  const A = useMemo(() => ({ ...preset.A, a: a1 }), [preset, a1]);
  const B = useMemo(() => ({ ...preset.B, a: a2 }), [preset, a2]);
  const mine = useMemo(() => twoSidedAt(A, B, p1, p2), [A, B, p1, p2]);
  const best = useMemo(() => profitMaxPrices(A, B), [A, B]);
  const naive = useMemo(() => naivePrices(A, B), [A, B]);
  const social = useMemo(() => welfareMaxPrices(A, B), [A, B]);
  const curve = useMemo(() => Array.from({ length: 81 }, (_, i) => { const x = -40 + i * 2; return [x, twoSidedAt(A, B, x, p2).profit] as [number, number]; }), [A, B, p2]);
  const s1 = tx(preset.side1);
  const s2 = tx(preset.side2);
  const reached = best.profit > 0 ? Math.max(0, mine.profit / best.profit) : 0;

  useEffect(() => {
    onSummary(`Two-sided monopoly pricing (${preset.id}); ${preset.side1.en} price ${p1}k (cost ${A.f}k), ${preset.side2.en} price ${p2}k (cost ${B.f}k); cross benefits ${a1} and ${a2}. Participation ${(mine.n1 * 100).toFixed(0)}% / ${(mine.n2 * 100).toFixed(0)}%, profit index ${mine.profit.toFixed(1)}. Optimum: prices ${best.p1.toFixed(1)}k / ${best.p2.toFixed(1)}k, profit ${best.profit.toFixed(1)}. Side-by-side (naive) pricing profit ${naive.profit.toFixed(1)}.`);
  }, [preset, p1, p2, a1, a2, A, B, mine, best, naive, onSummary]);

  const cols = [mine, naive, ...(reveal ? [best, social] : [])];
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Một khách hàng, hai khoản giá trị', en: 'One customer, two kinds of value', zh: '一位客户，两份价值' })}>
        <p>
          {tx({
            vi: 'Mỗi người mua vào sàn vừa trả tiền cho sàn, vừa làm sàn hấp dẫn hơn với người bán. Nếu chỉ nhìn khoản tiền, bạn sẽ đặt giá quá cao cho người mua và mất luôn cả người bán. Giá đúng phải trừ đi phần lợi ích họ tạo cho phía bên kia, nên có khi thấp hơn cả chi phí phục vụ.',
            en: 'Each buyer who joins both pays the platform and makes it more attractive to sellers. If you look only at the payment, you overcharge buyers and lose sellers too. The right price subtracts the benefit they create for the other side, so it can fall below the cost of serving them.',
            zh: '每位加入的买家既向平台付费，也让平台对卖家更有吸引力。只看付费就会对买家定价过高，连卖家也一起失去。正确的价格要减去他们为另一方创造的好处，因此可能低于服务成本。',
          })}
        </p>
        <Formula>{tx({ vi: 'Giá phía 1 = chi phí − lợi ích tạo cho phía 2 + phần cộng thêm do sức mạnh thị trường   (Armstrong 2006)', en: 'Price of side 1 = cost − benefit created for side 2 + market-power mark-up   (Armstrong 2006)', zh: '第一方价格 = 成本 − 为第二方创造的好处 + 市场势力加价   （Armstrong 2006）' })}</Formula>
      </Explain>
      <SectionCard title={tx({ vi: 'Bạn đặt giá', en: 'You set the prices', zh: '由你定价' })} icon={<Scale className="w-5 h-5 text-[#146EBE]" />}>
        <Seg options={TWO_SIDED_PRESETS.map((x) => ({ id: x.id, label: tx(x.name) }))} value={kind} onChange={pick} />
        <p className="text-xs text-ink-600 dark:text-ink-400">{tx(preset.note)}</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={`${tx({ vi: 'Giá thu', en: 'Price for', zh: '收费：' })} ${s1}`} value={p1} min={-60} max={120} onChange={setP1} display={k(p1)} hint={`${tx({ vi: 'Chi phí phục vụ', en: 'Cost to serve', zh: '服务成本' })} ${k(A.f)}. ${tx({ vi: 'Giá âm nghĩa là trợ giá, hoàn tiền.', en: 'A negative price is a subsidy or cashback.', zh: '负价格表示补贴或返现。' })}`} />
          <Slider label={`${tx({ vi: 'Giá thu', en: 'Price for', zh: '收费：' })} ${s2}`} value={p2} min={-60} max={120} onChange={setP2} display={k(p2)} hint={`${tx({ vi: 'Chi phí phục vụ', en: 'Cost to serve', zh: '服务成本' })} ${k(B.f)}`} />
          <Slider label={tx({ vi: `${s1} được lợi bao nhiêu từ ${s2.toLowerCase()}`, en: `Benefit ${s1.toLowerCase()} get from ${s2.toLowerCase()}`, zh: `${s1}从${s2}获得的好处` })} value={a1} min={-30} max={80} step={5} onChange={setA1} display={k(a1)} />
          <Slider label={tx({ vi: `${s2} được lợi bao nhiêu từ ${s1.toLowerCase()}`, en: `Benefit ${s2.toLowerCase()} get from ${s1.toLowerCase()}`, zh: `${s2}从${s1}获得的好处` })} value={a2} min={0} max={preset.B.a} step={5} onChange={setA2} display={k(a2)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={`${s1}: ${tx({ vi: 'tham gia', en: 'joined', zh: '加入' })}`} value={p100(mine.n1)} />
          <Stat label={`${s2}: ${tx({ vi: 'tham gia', en: 'joined', zh: '加入' })}`} value={p100(mine.n2)} />
          <Stat label={tx({ vi: 'Lợi nhuận (tỷ ₫/triệu người)', en: 'Profit (bn VND per 1M people)', zh: '利润（十亿盾/百万人）' })} value={fmtNum(mine.profit, 1)} tone={mine.profit >= 0 ? 'good' : 'bad'} />
          <Stat label={tx({ vi: 'So với mức tối ưu', en: 'Versus the optimum', zh: '与最优相比' })} value={p100(reached)} tone={reached > 0.95 ? 'good' : 'default'} />
        </div>
        {reached > 0.95 ? (
          <Verdict tone="good">{tx({ vi: 'Rất tốt: bạn đã đạt trên 95% lợi nhuận tối đa. Để ý xem phía nào đang được dùng rẻ hơn chi phí.', en: 'Excellent: you are above 95% of the maximum profit. Notice which side pays less than it costs.', zh: '非常好：你已达到最大利润的 95% 以上。注意哪一方支付低于成本。' })}</Verdict>
        ) : (
          <Verdict tone="warn">{tx({ vi: `Bạn mới đạt ${p100(reached)} lợi nhuận tối đa. Thử giảm giá cho phía nhạy giá hơn rồi tăng giá phía kia.`, en: `You are at ${p100(reached)} of the maximum profit. Try cutting the price for the more price-sensitive side, then raise the other.`, zh: `你目前达到最大利润的 ${p100(reached)}。试着给更敏感的一方降价，再提高另一方价格。` })}</Verdict>
        )}
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={tx({ vi: `Lợi nhuận theo giá thu ${s1.toLowerCase()}`, en: `Profit by price for ${s1.toLowerCase()}`, zh: `利润随${s1}价格变化` })}>
            <LineChart series={[{ points: curve, color: BLUE, label: tx({ vi: `Giữ giá ${s2.toLowerCase()} ở ${k(p2)}`, en: `${s2} price held at ${k(p2)}`, zh: `${s2}价格固定为 ${k(p2)}` }) }]} vMarkers={[{ x: A.f, label: tx({ vi: 'chi phí', en: 'cost', zh: '成本' }), color: RED }]} dots={[{ x: p1, y: mine.profit, color: ORANGE }]} width={460} xFmt={(v) => fmtNum(v, 0)} yFmt={(v) => fmtNum(v, 0)} ariaLabel={tx({ vi: 'Lợi nhuận theo giá', en: 'Profit by price', zh: '利润随价格变化' })} />
          </Panel>
          <Panel title={tx({ vi: 'So các cách định giá', en: 'Compare pricing approaches', zh: '比较定价方式' })}>
            <CompareTable
              strongCol={1}
              head={['', tx({ vi: 'Của bạn', en: 'Yours', zh: '你的' }), tx({ vi: 'Tách rời từng phía', en: 'Each side alone', zh: '各方分开' }), ...(reveal ? [tx({ vi: 'Lãi cao nhất', en: 'Max profit', zh: '利润最大' }), tx({ vi: 'Xã hội lợi nhất', en: 'Best for society', zh: '社会最优' })] : [])]}
              rows={[
                [`${tx({ vi: 'Giá', en: 'Price', zh: '价格' })} ${s1}`, ...cols.map((c) => k(c.p1))],
                [`${tx({ vi: 'Giá', en: 'Price', zh: '价格' })} ${s2}`, ...cols.map((c) => k(c.p2))],
                [`${s1}`, ...cols.map((c) => p100(c.n1))],
                [`${s2}`, ...cols.map((c) => p100(c.n2))],
                [tx({ vi: 'Lợi nhuận', en: 'Profit', zh: '利润' }), ...cols.map((c) => fmtNum(c.profit, 1))],
                [tx({ vi: 'Tổng lợi ích xã hội', en: 'Total welfare', zh: '社会总福利' }), ...cols.map((c) => fmtNum(c.welfare, 1))],
              ]}
            />
            <button type="button" className={btnGhost} onClick={() => setReveal(!reveal)}>
              {reveal ? tx({ vi: 'Ẩn đáp án', en: 'Hide the answer', zh: '隐藏答案' }) : tx({ vi: 'Xem giá tối ưu', en: 'Show the optimal prices', zh: '查看最优价格' })}
            </button>
          </Panel>
        </div>
        <TryIt>{tx({ vi: 'Chọn "Mạng xã hội có quảng cáo": người dùng khó chịu với quảng cáo mà nền tảng vẫn muốn trả tiền để họ ở lại. Sau đó kéo lợi ích của nhà quảng cáo về 0 và xem giá tối ưu cho người dùng thay đổi ra sao.', en: 'Pick "Ad-funded social network": users dislike ads, yet the platform would pay to keep them. Then drag the advertisers’ benefit to zero and watch the optimal user price change.', zh: '选择"广告型社交网络"：用户讨厌广告，但平台仍愿意花钱留住他们。再把广告主的好处拖到 0，看用户的最优价格如何变化。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.pricing} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

const PLANS: { id: string; name: { vi: string; en: string; zh: string }; p: Omit<LaunchPlan, 'budget'> }[] = [
  { id: 'spread', name: { vi: 'Rải cả thành phố', en: 'Whole city', zh: '全城铺开' }, p: { zones: 12, months: 12, buyerShare: 0.5, toolShare: 0 } },
  { id: 'focus', name: { vi: 'Dồn 3 quận', en: 'Focus on 3 districts', zh: '集中 3 个区' }, p: { zones: 3, months: 9, buyerShare: 0.5, toolShare: 0 } },
  { id: 'tool', name: { vi: 'Dồn 3 quận + công cụ cho người bán', en: '3 districts + seller tool', zh: '3 个区 + 卖家工具' }, p: { zones: 3, months: 9, buyerShare: 0.2, toolShare: 0.2 } },
];

export const LaunchLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [budget, setBudget] = useState(10);
  const [zones, setZones] = useState(12);
  const [months, setMonths] = useState(12);
  const [buyer, setBuyer] = useState(50);
  const [tool, setTool] = useState(0);
  const mine = useMemo(() => simulateLaunch({ budget, zones, months, buyerShare: buyer / 100, toolShare: tool / 100 }), [budget, zones, months, buyer, tool]);
  const refs = useMemo(() => PLANS.map((x) => ({ x, r: simulateLaunch({ budget, ...x.p }) })), [budget]);
  const last = LAUNCH.horizon;
  useEffect(() => {
    onSummary(`Cold start with ${budget}bn VND over ${zones}/12 districts in ${months} months, ${buyer}% of subsidy to buyers, ${tool}% to a free seller tool. Self-sustaining districts at month 48: ${mine.tipped}/12; active buyers ${Math.round(mine.buyers[last])}, sellers ${Math.round(mine.sellers[last])}. Same budget, sample plans: ${refs.map((x) => `${x.x.name.en} ${x.r.tipped}/12`).join('; ')}.`);
  }, [budget, zones, months, buyer, tool, mine, refs, last, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Người mua chờ người bán, người bán chờ người mua', en: 'Buyers wait for sellers, sellers wait for buyers', zh: '买家等卖家，卖家等买家' })}>
        <p>
          {tx({
            vi: 'Ứng dụng giao đồ ăn chỉ có ích khi có quán gần nhà bạn. Vì vậy điều quyết định là mật độ trong từng quận chứ không phải tổng số người dùng. Trong bài này, một quận tự chạy được khi đủ dày; quận đó sinh lãi để mở quận tiếp theo.',
            en: 'A food-delivery app helps only if there are restaurants near you. What matters is density within each district, not the total user count. Here a district sustains itself once dense enough, and its margin pays to open the next one.',
            zh: '外卖应用只有在你家附近有餐馆时才有用。决定成败的是每个城区的密度，而不是用户总数。本课中，城区足够密集后就能自我维持，并用利润开拓下一个区。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Kế hoạch ra mắt của bạn', en: 'Your launch plan', zh: '你的启动计划' })} icon={<MapPin className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap gap-2">
          {PLANS.map((x) => (
            <button key={x.id} type="button" className={btnGhost} onClick={() => { setZones(x.p.zones); setMonths(x.p.months); setBuyer(x.p.buyerShare * 100); setTool(x.p.toolShare * 100); }}>
              {tx(x.name)}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-2">
          <Slider label={tx({ vi: 'Vốn khởi động', en: 'Launch budget', zh: '启动资金' })} value={budget} min={2} max={40} onChange={setBudget} display={ty(budget)} />
          <Slider label={tx({ vi: 'Số quận mở ngay', en: 'Districts opened at once', zh: '同时开放城区' })} value={zones} min={1} max={12} onChange={setZones} display={`${zones}/12`} />
          <Slider label={tx({ vi: 'Rải vốn trong', en: 'Spend over', zh: '投入时长' })} value={months} min={2} max={24} onChange={setMonths} display={`${months} ${tx({ vi: 'tháng', en: 'months', zh: '个月' })}`} />
          <Slider label={tx({ vi: 'Trợ giá cho người mua', en: 'Subsidy to buyers', zh: '补贴给买家' })} value={buyer} min={0} max={100} step={5} onChange={setBuyer} display={`${buyer}%`} hint={`${tx({ vi: 'Người bán', en: 'Sellers', zh: '卖家' })} ${100 - buyer}%`} />
          <Slider label={tx({ vi: 'Công cụ miễn phí', en: 'Free seller tool', zh: '免费工具' })} value={tool} min={0} max={60} step={5} onChange={setTool} display={`${tool}%`} hint={tx({ vi: 'trích từ vốn trước', en: 'taken from the budget first', zh: '先从资金中扣除' })} />
        </div>
        {mine.tipped === 0 ? (
          <Verdict tone="bad">{tx({ vi: 'Hết vốn mà chưa quận nào tự chạy được. Người dùng rời đi khi trợ giá dừng.', en: 'The money is gone and no district is self-sustaining. Users left when the subsidy stopped.', zh: '资金用完，却没有一个城区能自我维持。补贴停止后用户流失。' })}</Verdict>
        ) : (
          <Verdict tone={mine.tipped >= 10 ? 'good' : 'warn'}>{tx({ vi: `Sau 48 tháng có ${mine.tipped}/12 quận tự chạy, ${fmtNum(mine.buyers[last], 0)} người mua đang hoạt động.`, en: `After 48 months ${mine.tipped}/12 districts sustain themselves, with ${fmtNum(mine.buyers[last], 0)} active buyers.`, zh: `48 个月后有 ${mine.tipped}/12 个城区自我维持，活跃买家 ${fmtNum(mine.buyers[last], 0)} 人。` })}</Verdict>
        )}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5" role="img" aria-label={tx({ vi: 'Số quận tự chạy được', en: 'Self-sustaining districts', zh: '自我维持的城区数' })}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={`h-8 rounded-md text-[10px] font-bold flex items-center justify-center ${i < mine.tipped ? 'bg-emerald-600 text-white' : 'bg-paper-200 dark:bg-ink-800 text-ink-500'}`}>
              {i + 1}
            </span>
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={tx({ vi: 'Người mua toàn thành phố', en: 'Buyers across the city', zh: '全城买家' })}>
            <LineChart
              series={[
                { points: mine.buyers.map((v, i) => [i, v]), color: BLUE, label: tx({ vi: 'Kế hoạch của bạn', en: 'Your plan', zh: '你的计划' }) },
                { points: refs[1].r.buyers.map((v, i) => [i, v]), color: GREEN, dashed: true, label: tx(PLANS[1].name) },
                { points: refs[0].r.buyers.map((v, i) => [i, v]), color: RED, dashed: true, label: tx(PLANS[0].name) },
              ]}
              yMin={0}
              width={460}
              xFmt={(v) => `T${Math.round(v)}`}
              yFmt={(v) => `${fmtNum(v / 1000, 0)}k`}
              ariaLabel={tx({ vi: 'Người mua theo tháng', en: 'Buyers by month', zh: '每月买家数' })}
            />
          </Panel>
          <Panel title={<><Coins className="w-4 h-4 text-[#146EBE]" /> {tx({ vi: `Cùng ${ty(budget)}, ba cách tiêu`, en: `Same ${ty(budget)}, three ways to spend it`, zh: `同样 ${ty(budget)}，三种花法` })}</>}>
            <CompareTable
              head={[tx({ vi: 'Kế hoạch', en: 'Plan', zh: '计划' }), tx({ vi: 'Quận tự chạy', en: 'Districts', zh: '自维持城区' }), tx({ vi: 'Người mua T12', en: 'Buyers M12', zh: '第 12 月买家' }), tx({ vi: 'Người mua T48', en: 'Buyers M48', zh: '第 48 月买家' })]}
              rows={[...refs.map(({ x, r }) => [tx(x.name), `${r.tipped}/12`, fmtNum(r.buyers[12], 0), fmtNum(r.buyers[last], 0)]), [tx({ vi: 'Của bạn', en: 'Yours', zh: '你的' }), `${mine.tipped}/12`, fmtNum(mine.buyers[12], 0), fmtNum(mine.buyers[last], 0)]]}
            />
          </Panel>
        </div>
        <TryIt>{tx({ vi: 'Với 10 tỷ, tìm số quận nhiều nhất có thể mở cùng lúc mà vẫn thành công. Rồi tăng vốn lên 40 tỷ: lúc này rải cả thành phố lại nhanh hơn. Dồn hay rải phụ thuộc vào túi tiền.', en: 'With 10bn VND, find the largest number of districts you can open at once and still succeed. Then raise the budget to 40bn: now the whole-city launch is faster. Focus or spread depends on how much money you have.', zh: '用 100 亿越南盾，找出能同时开放且仍成功的最多城区数。再把资金提高到 400 亿：此时全城铺开反而更快。集中还是铺开取决于资金多少。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={PF_QUIZZES.launch} onPass={onPass} done={done} />
    </div>
  );
};
