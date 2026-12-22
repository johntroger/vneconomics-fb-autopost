/** Bài 5–6: Cú sốc cầu và cung, ba cách phản ứng · Kỳ vọng, độ tin cậy và tỷ lệ hy sinh. */
import React, { useEffect, useMemo, useState } from 'react';
import { Megaphone, Scale, Zap } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { MP_QUIZZES } from './mpContent.ts';
import { DEFAULT_PARAMS } from './mpData.ts';
import { disinflation, IMF_RULE, impulse, mean, type MpShock, type RuleCoef } from './mpModels.ts';
import { AMBER, BLUE, Explain, fmtNum, GRAY, GREEN, LineChart, ModelNote, Note, num, pc, pp, qAxis, RED, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, type LessonProps } from './mpUi.tsx';

type ShockId = 'demand' | 'supply' | 'capital' | 'foreign';
const SHOCKS: Record<ShockId, { label: { vi: string; en: string; zh: string }; make: (s: number) => MpShock[]; tip: { vi: string; en: string; zh: string } }> = {
  demand: {
    label: { vi: 'Cầu nóng', en: 'Hot demand', zh: '需求过热' },
    make: (s) => Array.from({ length: 4 }, () => ({ demand: 0.5 * s })),
    tip: { vi: 'Lạm phát và GDP cùng lên. Tăng lãi suất sửa được cả hai.', en: 'Inflation and GDP rise together. A hike fixes both.', zh: '通胀与 GDP 同时上升。加息可同时修正两者。' },
  },
  supply: {
    label: { vi: 'Giá dầu, thực phẩm', en: 'Oil and food', zh: '油价与食品' },
    make: (s) => [{ supply: 5 * s, demand: -0.2 * s }, { supply: 5 * s, demand: -0.3 * s }, { supply: 2 * s, demand: -0.3 * s }],
    tip: { vi: 'Lạm phát lên, GDP xuống. Mạnh tay giảm lạm phát thêm chút ít nhưng GDP mất nhiều hơn.', en: 'Inflation up, GDP down. Acting hard trims inflation a little but costs more GDP.', zh: '通胀上升、GDP 下降。强力出手能略微压低通胀，但 GDP 损失更大。' },
  },
  capital: {
    label: { vi: 'Vốn tháo chạy', en: 'Capital flight', zh: '资本外逃' },
    make: (s) => Array.from({ length: 4 }, () => ({ capital: 1.2 * s })),
    tip: { vi: 'Tiền mất giá làm hàng nhập đắt lên nhưng giúp xuất khẩu, nên GDP có thể tăng nhẹ còn lạm phát tăng sau đó.', en: 'A weaker currency makes imports dearer but helps exports, so GDP may edge up while inflation follows.', zh: '货币贬值使进口更贵但有利出口，GDP 可能略升，通胀随后上行。' },
  },
  foreign: {
    label: { vi: 'Xuất khẩu rơi', en: 'Export slump', zh: '出口下滑' },
    make: (s) => Array.from({ length: 5 }, () => ({ foreign: -4 * s })),
    tip: { vi: 'GDP và lạm phát cùng xuống. Hạ lãi suất giúp cả hai, miễn là tỷ giá chịu được.', en: 'GDP and inflation both fall. A cut helps both, as long as the currency can take it.', zh: 'GDP 与通胀同时下降。只要汇率承受得住，降息对两者都有利。' },
  },
};
const HARD: RuleCoef = { smooth: 0.3, infl: 4, gap: 0, fx: 0 };

export const ShockLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [id, setId] = useState<ShockId>('supply');
  const [size, setSize] = useState(1);
  const [weight, setWeight] = useState(0.5);
  const paths = useMemo(() => {
    const shocks = SHOCKS[id].make(size);
    return [
      { key: 'hold', name: { vi: 'Đứng yên', en: 'Hold', zh: '按兵不动' }, color: GRAY, rows: impulse(DEFAULT_PARAMS, { shocks, horizon: 16 }) },
      { key: 'rule', name: { vi: 'Theo quy tắc IMF', en: 'IMF rule', zh: 'IMF 规则' }, color: BLUE, rows: impulse(DEFAULT_PARAMS, { shocks, react: IMF_RULE, horizon: 16 }) },
      { key: 'hard', name: { vi: 'Mạnh tay với lạm phát', en: 'Hard on inflation', zh: '强力抗通胀' }, color: RED, rows: impulse(DEFAULT_PARAMS, { shocks, react: HARD, horizon: 16 }) },
    ].map((p) => {
      const q = p.rows.slice(1);
      const infl = mean(q.map((r) => r.cpi ** 2));
      const gap = mean(q.map((r) => r.gap ** 2));
      return { ...p, loss: weight * infl + (1 - weight) * gap, maxCpi: Math.max(...q.map((r) => Math.abs(r.cpi))), lost: q.reduce((a, r) => a + r.gap / 4, 0), maxRate: q.reduce((a, r) => (Math.abs(r.rate) > Math.abs(a) ? r.rate : a), 0) };
    });
  }, [id, size, weight]);
  const best = paths.reduce((a, b) => (b.loss < a.loss ? b : a));

  useEffect(() => {
    onSummary(`Shock: ${id}, size ${size}. Inflation weight ${weight}. ${paths.map((p) => `${p.key}: loss ${p.loss.toFixed(3)}, peak inflation deviation ${p.maxCpi.toFixed(2)} pp, cumulative output ${p.lost.toFixed(2)}% of GDP, max rate move ${p.maxRate.toFixed(2)} pp`).join('; ')}. Lowest loss: ${best.key}.`);
  }, [id, size, weight, paths, best.key, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Trước khi kê đơn, phải biết bệnh gì', en: 'Diagnose before you prescribe', zh: '先诊断，再开方' })}>
        <p>
          {tx({
            vi: 'Lạm phát 7% vì người dân mua sắm quá nhiều khác với lạm phát 7% vì giá dầu. Trường hợp đầu, hãm cầu là đúng thuốc. Trường hợp sau, hãm cầu không làm dầu rẻ đi mà còn khiến doanh nghiệp khó thêm. Hãy chọn cú sốc rồi so ba kiểu Thống đốc.',
            en: 'Inflation of 7% from excessive spending is different from 7% caused by oil. In the first case, cooling demand is the right medicine. In the second, it will not make oil cheaper and hurts firms further. Pick a shock and compare three kinds of governor.',
            zh: '因消费过旺导致的 7% 通胀，与因油价导致的 7% 通胀不同。前者抑制需求是对症下药；后者抑制需求并不能让油变便宜，反而让企业更难。选择一种冲击，比较三种行长。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Cú sốc và ba cách phản ứng', en: 'The shock and three responses', zh: '冲击与三种反应' })} icon={<Zap className="w-5 h-5 text-[#1D4ED8]" />}>
        <Seg value={id} onChange={setId} options={(Object.keys(SHOCKS) as ShockId[]).map((k) => ({ id: k, label: tx(SHOCKS[k].label) }))} />
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Độ mạnh cú sốc', en: 'Shock size', zh: '冲击强度' })} value={size} min={0.5} max={2} step={0.25} onChange={setSize} display={`${num(size, 2)}×`} />
          <Slider label={tx({ vi: 'Bạn coi trọng lạm phát bao nhiêu', en: 'How much you care about inflation', zh: '你有多看重通胀' })} value={weight} min={0} max={1} step={0.1} onChange={setWeight} display={`${pc(weight * 100, 0)}`} hint={tx({ vi: 'Phần còn lại dành cho GDP', en: 'The rest goes to GDP', zh: '其余权重给 GDP' })} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <div>
            <h3 className="text-sm font-bold mb-1">{tx({ vi: 'Lạm phát', en: 'Inflation', zh: '通胀' })}</h3>
            <LineChart ariaLabel={tx({ vi: 'Lạm phát theo ba cách phản ứng', en: 'Inflation under three responses', zh: '三种反应下的通胀' })} xFmt={qAxis} yFmt={(v) => fmtNum(v, 1)} series={paths.map((p) => ({ label: tx(p.name), color: p.color, points: p.rows.map((r) => [r.t, r.cpi] as [number, number]) }))} />
          </div>
          <div>
            <h3 className="text-sm font-bold mb-1">{tx({ vi: 'Khoảng trống GDP', en: 'Output gap', zh: '产出缺口' })}</h3>
            <LineChart ariaLabel={tx({ vi: 'GDP theo ba cách phản ứng', en: 'GDP under three responses', zh: '三种反应下的 GDP' })} xFmt={qAxis} yFmt={(v) => fmtNum(v, 1)} series={paths.map((p) => ({ label: tx(p.name), color: p.color, points: p.rows.map((r) => [r.t, r.gap] as [number, number]) }))} />
          </div>
        </div>
        <ModelNote />
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="text-left text-xs text-ink-500">
              <tr>
                <th className="py-1.5 pr-3">{tx({ vi: 'Cách làm', en: 'Response', zh: '做法' })}</th>
                <th className="pr-3">{tx({ vi: 'Lãi suất đổi tối đa', en: 'Largest rate move', zh: '利率最大变动' })}</th>
                <th className="pr-3">{tx({ vi: 'Lạm phát lệch tối đa', en: 'Largest inflation miss', zh: '通胀最大偏离' })}</th>
                <th className="pr-3">{tx({ vi: 'GDP cộng dồn', en: 'Cumulative GDP', zh: '累计 GDP' })}</th>
                <th>{tx({ vi: 'Điểm tổn thất', en: 'Loss score', zh: '损失分' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {paths.map((p) => (
                <tr key={p.key} className={p.key === best.key ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''}>
                  <th className="py-2 pr-3 text-left">
                    <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style={{ background: p.color }} />
                    {tx(p.name)}
                  </th>
                  <td className="pr-3">{pp(p.maxRate)}</td>
                  <td className="pr-3">{pp(p.maxCpi).replace('+', '')}</td>
                  <td className="pr-3">{pc(p.lost, 2, true)}</td>
                  <td className="font-bold">{num(p.loss, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Note tone="info">
          {tx(SHOCKS[id].tip)}{' '}
          {tx({ vi: `Với trọng số bạn chọn, "${best.name.vi}" có tổn thất thấp nhất.`, en: `With your weights, "${best.name.en}" has the lowest loss.`, zh: `按你设定的权重，“${best.name.zh}”损失最低。` })}
        </Note>
      </SectionCard>
      <TryIt>{tx({ vi: 'Giữ cú sốc giá dầu và kéo trọng số lạm phát từ 0% lên 100%. Người thắng đổi ở mức nào? Đó chính là chỗ hai Thống đốc giỏi có thể bất đồng.', en: 'Keep the oil shock and move the inflation weight from 0% to 100%. Where does the winner change? That is where two good governors can disagree.', zh: '保持油价冲击，把通胀权重从 0% 拉到 100%。胜者在哪个水平改变？那正是两位优秀行长可能产生分歧之处。' })}</TryIt>
      <TriQuiz items={MP_QUIZZES.shocks} onPass={onPass} done={done} />
    </div>
  );
};

export const ExpectationsLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [cred, setCred] = useState(0.5);
  const [from, setFrom] = useState(5);
  const mine = useMemo(() => disinflation(DEFAULT_PARAMS, cred, from), [cred, from]);
  const high = useMemo(() => disinflation(DEFAULT_PARAMS, 0.9, from), [from]);
  const low = useMemo(() => disinflation(DEFAULT_PARAMS, 0.15, from), [from]);
  const curve = useMemo(() => Array.from({ length: 17 }, (_, i) => 0.1 + i * 0.05).map((c) => [c * 100, disinflation(DEFAULT_PARAMS, c, from).lost] as [number, number]), [from]);
  const qText = (q: number | null) => (q === null ? tx({ vi: 'trên 24 quý', en: 'over 24 quarters', zh: '超过 24 季' }) : `${q} ${tx({ vi: 'quý', en: 'quarters', zh: '个季度' })}`);

  useEffect(() => {
    onSummary(`Disinflation from ${from} pp above target with starting credibility ${cred}. Output lost ${mine.lost.toFixed(2)}% of annual GDP, sacrifice ratio ${mine.sacrifice.toFixed(2)}, quarters to within 0.5 pp of target: ${mine.quarters ?? '>24'}. Credibility 0.9: lost ${high.lost.toFixed(2)}. Credibility 0.15: lost ${low.lost.toFixed(2)}.`);
  }, [from, cred, mine, high.lost, low.lost, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Nếu ai cũng tin, việc khó thành dễ', en: 'If everyone believes, the hard becomes easy', zh: '如果人人相信，难事变易' })}>
        <p>
          {tx({
            vi: 'Người bán đặt giá hôm nay theo mức họ nghĩ giá sẽ tăng ngày mai. Khi tin rằng lạm phát sẽ về mục tiêu, họ tăng giá ít hơn và lạm phát thật sự về mục tiêu. Khi không tin, ngân hàng trung ương phải làm kinh tế chậm lại để chứng minh. Lượng GDP mất đi cho mỗi điểm lạm phát giảm được gọi là tỷ lệ hy sinh.',
            en: 'Sellers set prices today by what they think prices will do tomorrow. If they believe inflation will return to target, they raise prices less, and it does. If not, the central bank must slow the economy to prove it. The GDP lost for each point of inflation removed is the sacrifice ratio.',
            zh: '卖家今天的定价取决于他们认为明天物价会如何。若相信通胀会回到目标，涨价就较少，通胀也真的回到目标。若不相信，央行就必须让经济放缓来证明。每降低一个百分点通胀所损失的 GDP，称为牺牲率。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Hạ lạm phát từ mức cao', en: 'Bring inflation down', zh: '降低通胀' })} icon={<Megaphone className="w-5 h-5 text-[#1D4ED8]" />}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Mức tin vào mục tiêu lúc đầu', en: 'Starting trust in the target', zh: '初始对目标的信任度' })} value={cred} min={0.1} max={0.95} step={0.05} onChange={setCred} display={pc(cred * 100, 0)} hint={tx({ vi: 'Tăng dần khi lạm phát gần mục tiêu, giảm khi lệch xa', en: 'Rises when inflation is near target, falls when far', zh: '通胀接近目标时上升，偏离较远时下降' })} />
          <Slider label={tx({ vi: 'Lạm phát đang vượt mục tiêu', en: 'Inflation above target by', zh: '通胀超出目标' })} value={from} min={2} max={12} onChange={setFrom} display={pp(from, 0)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'GDP mất cộng dồn', en: 'Cumulative GDP lost', zh: '累计 GDP 损失' })} value={pc(mine.lost)} hint={tx({ vi: 'của một năm GDP', en: 'of one year’s GDP', zh: '占一年 GDP' })} tone="bad" />
          <Stat label={tx({ vi: 'Tỷ lệ hy sinh', en: 'Sacrifice ratio', zh: '牺牲率' })} value={num(mine.sacrifice, 2)} hint={tx({ vi: '% GDP cho 1 điểm lạm phát', en: '% of GDP per point of inflation', zh: '每 1 个百分点通胀的 GDP %' })} />
          <Stat label={tx({ vi: 'Về sát mục tiêu sau', en: 'Near target after', zh: '接近目标所需' })} value={qText(mine.quarters)} />
        </div>
        <LineChart
          ariaLabel={tx({ vi: 'Lạm phát theo mức tin cậy', en: 'Inflation by credibility', zh: '不同公信力下的通胀' })}
          xFmt={qAxis}
          yFmt={(v) => pc(v, 1)}
          hLines={[{ y: DEFAULT_PARAMS.target, label: `${tx({ vi: 'Mục tiêu', en: 'Target', zh: '目标' })} ${pc(DEFAULT_PARAMS.target, 1)}`, color: GREEN }]}
          series={[
            { label: tx({ vi: `Bạn chọn (${Math.round(cred * 100)}%)`, en: `Your choice (${Math.round(cred * 100)}%)`, zh: `你的选择（${Math.round(cred * 100)}%）` }), color: BLUE, width: 3, points: mine.path.map((s) => [s.t, s.cpi]) },
            { label: tx({ vi: 'Tin cậy cao (90%)', en: 'High trust (90%)', zh: '高信任（90%）' }), color: GREEN, dashed: true, points: high.path.map((s) => [s.t, s.cpi]) },
            { label: tx({ vi: 'Gần như không tin (15%)', en: 'Hardly any (15%)', zh: '几乎不信（15%）' }), color: RED, dashed: true, points: low.path.map((s) => [s.t, s.cpi]) },
          ]}
        />
      </SectionCard>
      <SectionCard title={tx({ vi: 'Giá của niềm tin', en: 'The price of trust', zh: '信任的价格' })} icon={<Scale className="w-5 h-5 text-[#1D4ED8]" />}>
        <LineChart
          ariaLabel={tx({ vi: 'GDP mất theo mức tin cậy ban đầu', en: 'GDP lost by starting credibility', zh: '不同初始公信力下的 GDP 损失' })}
          xFmt={(v) => pc(v, 0)}
          yFmt={(v) => pc(v, 1)}
          series={[{ label: tx({ vi: 'GDP mất cộng dồn', en: 'Cumulative GDP lost', zh: '累计 GDP 损失' }), color: AMBER, points: curve }]}
          dots={[{ x: cred * 100, y: mine.lost, color: BLUE, label: tx({ vi: 'Bạn', en: 'You', zh: '你' }) }]}
        />
        <Note tone="info">
          {tx({
            vi: `Trong mô hình này, đi từ 15% lên 90% niềm tin tiết kiệm được khoảng ${num(Math.max(0, low.lost - high.lost), 1)}% GDP một năm cho cùng một đợt chống lạm phát. Đó là lý do ngân hàng trung ương công bố mục tiêu, giải thích quyết định và giữ lời.`,
            en: `In this model, going from 15% to 90% trust saves about ${num(Math.max(0, low.lost - high.lost), 1)}% of a year’s GDP in the same fight against inflation. That is why central banks publish targets, explain decisions and keep their word.`,
            zh: `在本模型中，信任度从 15% 升至 90%，同样的抗通胀可节省约一年 GDP 的 ${num(Math.max(0, low.lost - high.lost), 1)}%。这就是央行公布目标、解释决定并信守承诺的原因。`,
          })}
        </Note>
      </SectionCard>
      <TryIt>{tx({ vi: 'Đặt lạm phát vượt mục tiêu 12 điểm, gần với Việt Nam năm 2011, rồi so niềm tin 15% với 90%.', en: 'Set inflation 12 pp above target, close to Vietnam in 2011, and compare 15% trust with 90%.', zh: '把通胀设为高于目标 12 个百分点，接近 2011 年的越南，然后比较 15% 与 90% 的信任度。' })}</TryIt>
      <TriQuiz items={MP_QUIZZES.expectations} onPass={onPass} done={done} />
    </div>
  );
};
