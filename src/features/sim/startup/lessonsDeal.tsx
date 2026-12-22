/** Bài 4–6: SAFE và vay chuyển đổi · pha loãng qua các vòng · chia tiền khi bán công ty. */
import React, { useEffect, useMemo, useState } from 'react';
import { FileSignature, HandCoins, Layers, TrendingDown } from 'lucide-react';
import { CARTA } from './suData.ts';
import { SU_QUIZZES } from './suContent.ts';
import { capTable, convertRound, exitWaterfall, type AntiDilution, type Convertible, type NoteKind, type Preferred, type PrefType, type Round } from './suModels.ts';
import { AmountInput, bn, BN, btnGhost, C, CompareTable, CsvButton, Explain, fmtNum, Formula, HOLDER, Legend, type LessonProps, LineChart, money, Note, Panel, pc, SectionCard, Seg, Slider, StackRow, Stat, t3, TriQuiz, TryIt } from './suUi.tsx';

const names = () => ({ founders: t3('Sáng lập', 'Founders', '创始人'), pool: t3('Quỹ nhân viên', 'Employee pool', '员工期权池') });

/* ─────────────── Bài 4 ─────────────── */

export const SafeLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [n, setN] = useState<Convertible>({ kind: 'safePost', amount: 2e9, cap: 20e9, discount: 20, interest: 8, months: 18 });
  const [pre, setPre] = useState(50e9);
  const [invest, setInvest] = useState(12e9);
  const [pool, setPool] = useState(10);
  const set = (p: Partial<Convertible>) => setN((s) => ({ ...s, ...p }));
  const solve = (note: Convertible, preMoney = pre) => convertRound(9e6, 1e6, [note], { pre: preMoney, invest, poolPost: pool });
  const r = solve(n);
  const kinds: { id: NoteKind; label: string }[] = [
    { id: 'safePost', label: t3('SAFE sau vốn', 'Post-money SAFE', '投后 SAFE') },
    { id: 'safePre', label: t3('SAFE trước vốn', 'Pre-money SAFE', '投前 SAFE') },
    { id: 'note', label: t3('Vay chuyển đổi', 'Convertible note', '可转换借款') },
  ];
  const curve = useMemo(() => {
    const xs = Array.from({ length: 40 }, (_, i) => 6e9 + i * 3e9);
    return kinds.map((k) => ({ id: k.id, label: k.label, points: xs.flatMap((x) => { const s = convertRound(9e6, 1e6, [{ ...n, kind: k.id }], { pre: x, invest, poolPost: pool }); return s ? [[x, s.pct.converts[0]] as [number, number]] : []; }) }));
  }, [n, invest, pool]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (r) onSummary(`Early money ${n.amount} VND as ${n.kind}, cap ${n.cap || 'none'}, discount ${n.discount}%${n.kind === 'note' ? `, interest ${n.interest}% for ${n.months} months` : ''}. Next round pre-money ${pre}, new investment ${invest}, employee pool ${pool}% after the round. Result: founders ${r.pct.founders.toFixed(1)}%, pool ${r.pct.pool.toFixed(1)}%, early investor ${r.pct.converts[0].toFixed(1)}%, new investor ${r.pct.investor.toFixed(1)}%. Conversion set by ${r.by[0]}.`);
  }, [r, n, pre, invest, pool, onSummary]);
  const nm = names();
  const early = t3('Nhà đầu tư sớm', 'Early investor', '早期投资者');
  const fresh = t3('Nhà đầu tư mới', 'New investor', '新投资者');
  const slices = (x: NonNullable<typeof r>) => [
    { label: nm.founders, value: x.pct.founders, color: HOLDER.founders },
    { label: nm.pool, value: x.pct.pool, color: HOLDER.pool },
    { label: early, value: x.pct.converts[0], color: HOLDER.inv[1] },
    { label: fresh, value: x.pct.investor, color: HOLDER.inv[0] },
  ];
  const worth = r ? (r.pct.converts[0] / 100) * (pre + invest) : 0;
  return (
    <div className="space-y-4">
      <Explain title={t3('Khi chưa ai biết công ty đáng giá bao nhiêu', 'When nobody knows what the company is worth yet', '当还没人知道公司值多少时')}>
        <p>
          {t3(
            'Nhà đầu tư sớm đưa tiền ngay và nhận cổ phần ở vòng sau với giá tốt hơn người mới. Trần định giá giới hạn mức giá họ phải trả, chiết khấu cho họ mua rẻ hơn. Tại Việt Nam, Nghị định 210/2025/NĐ-CP công nhận công cụ đầu tư có thể chuyển đổi giữa quỹ khởi nghiệp sáng tạo và doanh nghiệp nhỏ và vừa khởi nghiệp sáng tạo từ ngày 15/9/2025.',
            'An early investor pays now and receives shares in the next round at a better price than newcomers. The cap limits the price they pay; the discount lets them buy cheaper. In Vietnam, Decree 210/2025 has recognised convertible investment instruments between startup funds and innovative small and medium startups since 15 September 2025.',
            '早期投资者先付钱，在下一轮以优于新投资者的价格获得股份。上限限制其支付的价格，折扣让其更便宜买入。在越南，第 210/2025 号法令自 2025 年 9 月 15 日起认可创业投资基金与中小型创新初创企业之间的可转换投资工具。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Từ khoản tiền sớm tới bảng cổ phần', 'From early money to the cap table', '从早期资金到股权表')} icon={<FileSignature className="w-5 h-5 text-[#146EBE]" />}>
        <Seg options={kinds} value={n.kind} onChange={(kind) => set({ kind })} />
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            <Panel title={t3('Khoản tiền sớm', 'The early money', '早期资金')}>
              <div className="grid sm:grid-cols-2 gap-2">
                <AmountInput label={t3('Số tiền', 'Amount', '金额')} value={n.amount} max={8e9} step={2.5e8} onChange={(v) => set({ amount: Math.min(12e9, Math.max(1e8, v)) })} />
                <AmountInput label={t3('Trần định giá (0 là không có)', 'Valuation cap (0 for none)', '估值上限（0 为无）')} value={n.cap} max={80e9} step={1e9} onChange={(v) => set({ cap: v })} />
                <Slider label={t3('Chiết khấu', 'Discount', '折扣')} value={n.discount} min={0} max={40} step={5} onChange={(v) => set({ discount: v })} display={pc(n.discount, 0)} />
                {n.kind === 'note' && <Slider label={t3('Lãi mỗi năm', 'Interest per year', '年利率')} value={n.interest} min={0} max={15} onChange={(v) => set({ interest: v })} display={pc(n.interest, 0)} />}
                {n.kind === 'note' && <Slider label={t3('Số tháng tới vòng sau', 'Months to the next round', '距下一轮月数')} value={n.months} min={3} max={36} step={3} onChange={(v) => set({ months: v })} display={String(n.months)} />}
              </div>
            </Panel>
            <Panel title={t3('Vòng gọi vốn kế tiếp', 'The next priced round', '下一轮定价融资')}>
              <div className="grid sm:grid-cols-2 gap-2">
                <AmountInput label={t3('Giá trị trước vốn', 'Pre-money', '投前估值')} value={pre} max={150e9} step={1e9} onChange={(v) => setPre(Math.max(2e9, v))} />
                <AmountInput label={t3('Vốn mới', 'New money', '新资金')} value={invest} max={60e9} step={1e9} onChange={(v) => setInvest(Math.max(1e8, v))} />
                <Slider label={t3('Quỹ nhân viên sau vòng', 'Employee pool after the round', '本轮后期权池')} value={pool} min={0} max={20} onChange={setPool} display={pc(pool, 0)} />
              </div>
            </Panel>
          </div>
          {r ? (
            <div className="space-y-3">
              <StackRow title={t3('Trước vòng mới', 'Before the round', '本轮之前')} slices={[{ label: nm.founders, value: 90, color: HOLDER.founders }, { label: nm.pool, value: 10, color: HOLDER.pool }]} />
              <StackRow title={t3('Sau vòng mới', 'After the round', '本轮之后')} right={money(pre + invest)} slices={slices(r)} />
              <Legend items={slices(r)} />
              <div className="grid grid-cols-2 gap-2">
                <Stat label={t3('Sáng lập còn', 'Founders keep', '创始人剩余')} value={pc(r.pct.founders)} hint={money((r.pct.founders / 100) * (pre + invest))} />
                <Stat label={t3('Nhà đầu tư sớm nhận', 'Early investor gets', '早期投资者获得')} value={pc(r.pct.converts[0])} hint={t3(`trị giá ${money(worth)}, gấp ${fmtNum(worth / n.amount, 1)} lần`, `worth ${money(worth)}, ${fmtNum(worth / n.amount, 1)} times the money`, `价值 ${money(worth)}，为投入的 ${fmtNum(worth / n.amount, 1)} 倍`)} />
              </div>
              <Note>
                {r.by[0] === 'cap'
                  ? t3('Trần định giá quyết định giá chuyển đổi, vì vòng này được định giá cao hơn trần.', 'The cap sets the conversion price, because this round is priced above it.', '由于本轮估值高于上限，转换价格由上限决定。')
                  : r.by[0] === 'discount'
                    ? t3('Chiết khấu quyết định giá chuyển đổi, vì nó cho giá rẻ hơn trần.', 'The discount sets the conversion price, because it beats the cap.', '折扣给出的价格低于上限价格，因此转换价格由折扣决定。')
                    : t3('Không có điều khoản ưu đãi nào có tác dụng: người vào sớm mua cùng giá với người mới.', 'No early-investor term applies: they buy at the same price as newcomers.', '没有任何优惠条款生效：早期投资者与新投资者同价买入。')}{' '}
                {t3(`Giá mỗi cổ phần của họ bằng ${fmtNum((r.convertPrice[0] / r.price) * 100, 0)}% giá vòng mới.`, `They pay ${fmtNum((r.convertPrice[0] / r.price) * 100, 0)}% of the new share price.`, `其每股价格为新一轮价格的 ${fmtNum((r.convertPrice[0] / r.price) * 100, 0)}%。`)}
              </Note>
            </div>
          ) : (
            <Note tone="warn">{t3('Các điều khoản này không khớp nhau: khoản tiền sớm lớn hơn hoặc gần bằng cả công ty. Hãy tăng trần hoặc giảm số tiền.', 'These terms do not work together: the early money is worth as much as the whole company. Raise the cap or lower the amount.', '这些条款无法同时成立：早期资金接近或超过整个公司的价值。请提高上限或减少金额。')}</Note>
          )}
        </div>
        <LineChart
          series={curve.map((c, i) => ({ points: c.points, color: [C.blue, C.amber, C.violet][i], label: c.label, dashed: c.id !== n.kind, width: c.id === n.kind ? 2.6 : 1.6 }))}
          vMarkers={n.cap > 6e9 && n.cap < 123e9 ? [{ x: n.cap, label: t3('trần', 'cap', '上限') }] : []}
          yMin={0}
          xFmt={(v) => bn(v, 0)}
          yFmt={(v) => `${fmtNum(v, 1)}%`}
          height={210}
          ariaLabel={t3('Phần của nhà đầu tư sớm theo giá trị trước vốn của vòng sau', 'Early investor share by next-round pre-money value', '早期投资者占比随下一轮投前估值变化')}
        />
        <p className="text-[11px] text-ink-500">{t3('Trục ngang: giá trị trước vốn của vòng sau (tỷ đồng). Trục đứng: phần nhà đầu tư sớm nhận.', 'Horizontal: next-round pre-money (billion dong). Vertical: share the early investor receives.', '横轴：下一轮投前估值（十亿越南盾）。纵轴：早期投资者获得的占比。')}</p>
        <Formula>{t3('SAFE sau vốn: tỷ lệ trước vốn mới = số tiền ÷ trần\nGiá chuyển đổi = mức thấp hơn giữa giá theo trần và giá vòng mới × (1 − chiết khấu)', 'Post-money SAFE: share before new money = amount ÷ cap\nConversion price = lower of the cap price and round price × (1 − discount)', '投后 SAFE：新资金前占比 = 金额 ÷ 上限\n转换价格 = 上限价格与“本轮价格 ×（1 − 折扣）”中的较低者')}</Formula>
        <TryIt>{t3('Kéo giá trị vòng sau từ 10 lên 100 tỷ. Phần của nhà đầu tư sớm thôi giảm từ điểm nào, và vì sao? Tiếp theo đổi SAFE sau vốn thành trước vốn với cùng trần: người sáng lập được lợi bao nhiêu phần trăm?', 'Move the next round from 10 to 100 billion. Where does the early investor’s share stop falling, and why? Then switch from a post-money to a pre-money SAFE at the same cap: how many points do founders gain?', '把下一轮估值从 100 亿拉到 1000 亿。早期投资者占比从哪一点起不再下降？为什么？再以相同上限从投后 SAFE 改为投前 SAFE：创始人多得几个百分点？')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.safe} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

const ROUNDS: Record<'base' | 'us' | 'down', Round[]> = {
  base: [
    { name: 'Seed', pre: 24e9, invest: 6e9, poolPost: 10 },
    { name: 'Series A', pre: 120e9, invest: 30e9, poolPost: 10 },
    { name: 'Series B', pre: 420e9, invest: 80e9, poolPost: 10 },
  ],
  us: [
    { name: 'Seed', pre: 24e9, invest: (24e9 * CARTA.seed.dilution) / (100 - CARTA.seed.dilution), poolPost: 12 },
    { name: 'Series A', pre: 120e9, invest: (120e9 * CARTA.a.dilution) / (100 - CARTA.a.dilution), poolPost: 12 },
    { name: 'Series B', pre: 420e9, invest: (420e9 * CARTA.b.dilution) / (100 - CARTA.b.dilution), poolPost: 12 },
  ],
  down: [
    { name: 'Seed', pre: 24e9, invest: 6e9, poolPost: 10 },
    { name: 'Series A', pre: 120e9, invest: 30e9, poolPost: 10 },
    { name: 'Series B', pre: 70e9, invest: 30e9, poolPost: 10 },
  ],
};

export const DilutionLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [rounds, setRounds] = useState<Round[]>(ROUNDS.base);
  const [anti, setAnti] = useState<AntiDilution>('average');
  const rows = useMemo(() => capTable(rounds, 10, anti), [rounds, anti]);
  const all = useMemo(() => (['none', 'average', 'ratchet'] as AntiDilution[]).map((a) => ({ a, row: capTable(rounds, 10, a)[rounds.length] })), [rounds]);
  const last = rows[rows.length - 1];
  const down = rows.some((r) => r.down);
  const nm = names();
  const edit = (i: number, p: Partial<Round>) => setRounds((s) => s.map((r, k) => (k === i ? { ...r, ...p } : r)));
  const antiName: Record<AntiDilution, string> = { none: t3('Không có', 'None', '无'), average: t3('Bình quân gia quyền', 'Weighted average', '加权平均'), ratchet: t3('Điều chỉnh toàn phần', 'Full ratchet', '完全棘轮') };
  const bench = [CARTA.seed.dilution, CARTA.a.dilution, CARTA.b.dilution];
  useEffect(() => {
    onSummary(`Cap table over ${rounds.length} rounds, anti-dilution ${anti}: ${rows.slice(1).map((r, i) => `${r.round} pre ${rounds[i].pre} raise ${Math.round(rounds[i].invest)}${r.down ? ' (DOWN ROUND)' : ''} -> founders ${r.founders.toFixed(1)}% worth ${Math.round(r.founderValue)}, pool ${r.pool.toFixed(1)}%`).join('; ')}.`);
  }, [rows, rounds, anti, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('Phần nhỏ hơn của chiếc bánh lớn hơn', 'A smaller slice of a bigger pie', '更大蛋糕中更小的一块')}>
        <p>
          {t3(
            `Mỗi vòng, công ty phát hành cổ phần mới nên tỷ lệ của người cũ giảm. Theo Carta, một vòng ở Mỹ thường bán khoảng ${CARTA.seed.dilution}% ở giai đoạn seed và Series A, ${CARTA.b.dilution}% ở Series B; đội sáng lập còn trung vị ${CARTA.seed.founders}% sau seed và ${CARTA.a.founders}% sau Series A. Việt Nam chưa có thống kê tương tự được công bố.`,
            `Each round issues new shares, so earlier holders own less. In Carta’s US data a round typically sells about ${CARTA.seed.dilution}% at seed and Series A and ${CARTA.b.dilution}% at Series B; founding teams hold a median ${CARTA.seed.founders}% after seed and ${CARTA.a.founders}% after Series A. We found no equivalent published figures for Vietnam.`,
            `每一轮都会发行新股，原有持有人占比因此下降。Carta 的美国数据显示，种子轮和 A 轮通常出售约 ${CARTA.seed.dilution}%，B 轮约 ${CARTA.b.dilution}%；创始团队在种子轮后持股中位数为 ${CARTA.seed.founders}%，A 轮后为 ${CARTA.a.founders}%。我们未找到越南的同类公开数据。`,
          )}
        </p>
      </Explain>
      <SectionCard
        title={t3('Ba vòng gọi vốn', 'Three funding rounds', '三轮融资')}
        icon={<Layers className="w-5 h-5 text-[#146EBE]" />}
        right={
          <CsvButton
            name="bang-co-phan"
            rows={() => [
              [t3('Vòng', 'Round', '轮次'), t3('Giá trị sau vốn', 'Post-money', '投后估值'), `${nm.founders} %`, `${nm.pool} %`, ...rounds.map((r) => `${r.name} %`), t3('Giá trị phần sáng lập', 'Founder value', '创始人价值')],
              ...rows.map((r) => [r.round || t3('Thành lập', 'Founding', '创立'), r.post, r.founders, r.pool, ...rounds.map((_, k) => r.investors[k] ?? 0), Math.round(r.founderValue)]),
            ]}
          />
        }
      >
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => setRounds(ROUNDS.base)}>{t3('Ví dụ tăng đều', 'Steady example', '稳步增长示例')}</button>
          <button type="button" className={btnGhost} onClick={() => setRounds(ROUNDS.us)}>{t3('Mức bán trung vị ở Mỹ', 'US median dilution', '美国中位稀释')}</button>
          <button type="button" className={btnGhost} onClick={() => setRounds(ROUNDS.down)}><TrendingDown className="w-3.5 h-3.5" /> {t3('Vòng B giảm giá', 'Series B down round', 'B 轮降价')}</button>
        </div>
        <div className="grid lg:grid-cols-3 gap-3">
          {rounds.map((r, i) => (
            <Panel key={i} title={`${r.name}: ${t3('bán', 'sells', '出售')} ${pc((r.invest / (r.pre + r.invest)) * 100)}`}>
              <AmountInput label={t3('Giá trị trước vốn', 'Pre-money', '投前估值')} value={r.pre} max={[100e9, 400e9, 1000e9][i]} step={[1e9, 5e9, 10e9][i]} onChange={(v) => edit(i, { pre: Math.max(2e9, v) })} />
              <AmountInput label={t3('Vốn gọi', 'Amount raised', '融资金额')} value={r.invest} max={[30e9, 120e9, 300e9][i]} step={[5e8, 1e9, 5e9][i]} onChange={(v) => edit(i, { invest: Math.min(r.pre * 2, Math.max(1e8, v)) })} />
              <Slider label={t3('Quỹ nhân viên sau vòng', 'Employee pool after the round', '本轮后期权池')} value={r.poolPost} min={0} max={20} onChange={(v) => edit(i, { poolPost: v })} display={pc(r.poolPost, 0)} />
              <p className="text-[11px] text-ink-500">{t3(`Trung vị ở Mỹ: bán ${bench[i]}%`, `US median: ${bench[i]}% sold`, `美国中位数：出售 ${bench[i]}%`)}</p>
            </Panel>
          ))}
        </div>
        <div className="space-y-3">
          {rows.map((r, i) => (
            <StackRow
              key={i}
              title={r.round || t3('Thành lập', 'Founding', '创立')}
              right={i ? <>{t3('phần sáng lập trị giá', 'founder stake worth', '创始人股份价值')} <strong>{money(r.founderValue)}</strong></> : undefined}
              slices={[
                { label: nm.founders, value: r.founders, color: HOLDER.founders },
                { label: nm.pool, value: r.pool, color: HOLDER.pool },
                ...r.investors.map((v, k) => ({ label: rounds[k].name, value: v, color: HOLDER.inv[k] })),
              ]}
            />
          ))}
          <Legend items={[{ label: nm.founders, color: HOLDER.founders }, { label: nm.pool, color: HOLDER.pool }, ...rounds.map((r, k) => ({ label: r.name, color: HOLDER.inv[k] }))]} />
        </div>
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Sáng lập còn lại', 'Founders end with', '创始人最终持股')} value={pc(last.founders)} hint={t3('từ 90% lúc đầu', 'from 90% at the start', '起初为 90%')} />
          <Stat label={t3('Trị giá trên giấy', 'Paper value', '账面价值')} value={money(last.founderValue)} />
          <Stat label={t3('Quyền biểu quyết trên 50%', 'Voting majority', '表决权过半')} value={last.founders > 50 ? t3('còn giữ', 'kept', '保留') : t3('đã mất', 'lost', '已失去')} tone={last.founders > 50 ? 'good' : 'bad'} />
        </div>
      </SectionCard>
      <SectionCard title={t3('Khi giá đi xuống: điều khoản chống pha loãng', 'When the price falls: anti-dilution clauses', '价格下跌时：反稀释条款')} icon={<TrendingDown className="w-5 h-5 text-[#146EBE]" />}>
        <p className="text-sm">{t3(`Theo Carta, ${fmtNum(CARTA.downRoundPct, 1)}% vòng gọi vốn định giá ở Mỹ trong quý 3/2026 có giá thấp hơn vòng trước. Khi đó nhà đầu tư cũ có thể được bù thêm cổ phần, và phần bù lấy từ người sáng lập và nhân viên.`, `Carta reports that ${fmtNum(CARTA.downRoundPct, 1)}% of priced US rounds in Q3 2026 were below the previous price. Earlier investors may then receive extra shares, taken from founders and staff.`, `据 Carta，2026 年第三季度美国 ${fmtNum(CARTA.downRoundPct, 1)}% 的定价轮次低于上一轮价格。此时早期投资者可获补偿股份，由创始人和员工承担。`)}</p>
        <Seg options={(['none', 'average', 'ratchet'] as AntiDilution[]).map((a) => ({ id: a, label: antiName[a] }))} value={anti} onChange={setAnti} />
        {down ? (
          <>
            <CompareTable head={[t3('Điều khoản', 'Clause', '条款'), nm.founders, ...rounds.map((r) => r.name)]} rows={all.map(({ a, row }) => [antiName[a], pc(row.founders), ...row.investors.map((v) => pc(v))])} />
            <Note tone="warn">{t3(`Từ không có điều khoản sang điều chỉnh toàn phần, người sáng lập mất thêm ${fmtNum(all[0].row.founders - all[2].row.founders, 1)} điểm phần trăm.`, `Moving from no clause to a full ratchet costs founders another ${fmtNum(all[0].row.founders - all[2].row.founders, 1)} percentage points.`, `从无条款到完全棘轮，创始人再失去 ${fmtNum(all[0].row.founders - all[2].row.founders, 1)} 个百分点。`)}</Note>
          </>
        ) : (
          <Note>{t3('Các vòng đang tăng giá nên điều khoản này chưa có tác dụng. Bấm nút “Vòng B giảm giá” ở trên để thử.', 'Prices are rising, so the clause does nothing yet. Press “Series B down round” above to test it.', '价格正在上升，因此该条款尚未生效。点击上方“B 轮降价”进行测试。')}</Note>
        )}
        <TryIt>{t3('Giữ nguyên giá trị trước vốn, tăng quỹ nhân viên ở vòng seed từ 10% lên 20%. Ai trả cho phần tăng thêm? Hãy lập kế hoạch tuyển người 18 tháng để thương lượng con số nhỏ hơn.', 'Keep the pre-money fixed and raise the seed pool from 10% to 20%. Who pays for it? Use an 18-month hiring plan to argue for a smaller number.', '保持投前估值不变，把种子轮期权池从 10% 提高到 20%。谁来承担？制定 18 个月招聘计划，争取更小的比例。')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.dilution} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

export const ExitLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [exit, setExit] = useState(180e9);
  const [multiple, setMultiple] = useState(1);
  const [type, setType] = useState<PrefType>('non');
  const [order, setOrder] = useState<'stacked' | 'equal'>('stacked');
  const [base, setBase] = useState([{ name: 'Seed', invested: 6e9, pct: 12 }, { name: 'Series A', invested: 30e9, pct: 18 }, { name: 'Series B', invested: 80e9, pct: 15 }]);
  const [staff, setStaff] = useState(10);
  const prefs: Preferred[] = useMemo(() => base.map((b) => ({ ...b, multiple, type, capX: 3 })), [base, multiple, type]);
  const common = 100 - base.reduce((s, b) => s + b.pct, 0);
  const team = Math.min(staff, common);
  const founderPct = common - team;
  const fShare = common > 0 ? founderPct / common : 0;
  const r = exitWaterfall(exit, prefs, order);
  const founder = r.common * fShare;
  const totalPref = prefs.reduce((s, p) => s + p.invested * p.multiple, 0);
  const curve = useMemo(() => {
    const xs = Array.from({ length: 101 }, (_, i) => i * 6e9);
    const res = xs.map((x) => exitWaterfall(x, prefs, order));
    return { founders: xs.map((x, i) => [x, (res[i].common * fShare) / BN] as [number, number]), simple: xs.map((x) => [x, (x * founderPct) / 100 / BN] as [number, number]), inv: prefs.map((_, k) => xs.map((x, i) => [x, res[i].preferred[k] / BN] as [number, number])) };
  }, [prefs, order, fShare, founderPct]);
  const effective = exit > 0 ? (founder / exit) * 100 : 0;
  const nm = names();
  useEffect(() => {
    onSummary(`Company sold for ${exit} VND. Preferred terms: ${multiple}x ${type === 'non' ? 'non-participating' : type === 'full' ? 'fully participating' : 'participating capped at 3x'}, ${order === 'stacked' ? 'latest round paid first' : 'all rounds equal'}. Founders own ${founderPct}% but receive ${Math.round(founder)} (${effective.toFixed(1)}%). Investors: ${prefs.map((p, i) => `${p.name} put in ${p.invested} for ${p.pct}%, gets ${Math.round(r.preferred[i])}${r.converted[i] ? ' (converted)' : ''}`).join('; ')}.`);
  }, [exit, multiple, type, order, founderPct, founder, effective, prefs, r, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('Thứ tự nhận tiền quan trọng hơn tỷ lệ', 'The order of payment matters more than the percentage', '分配顺序比持股比例更重要')}>
        <p>
          {t3(
            'Nhà đầu tư thường có quyền lấy lại vốn trước khi cổ đông thường nhận đồng nào. Loại không tham dự buộc họ chọn: lấy lại vốn, hoặc chuyển sang cổ phần thường để chia theo tỷ lệ. Loại tham dự cho họ cả hai.',
            'Investors usually get their money back before ordinary shareholders receive anything. Non-participating terms make them choose: take the money back, or convert to common and share pro rata. Participating terms give them both.',
            '投资者通常有权在普通股东拿到任何钱之前收回本金。非参与条款要求其二选一：收回本金，或转为普通股按比例分享。参与条款则两者兼得。',
          )}
        </p>
      </Explain>
      <SectionCard title={t3('Chia tiền bán công ty', 'Split the sale price', '分配出售款')} icon={<HandCoins className="w-5 h-5 text-[#146EBE]" />}>
        <AmountInput label={t3('Giá bán công ty', 'Sale price', '公司售价')} value={exit} max={600e9} step={5e9} onChange={setExit} />
        <div className="grid lg:grid-cols-3 gap-2 text-xs">
          <div className="space-y-1">
            <span className="font-semibold block">{t3('Hoàn vốn trước', 'Paid back first', '优先返还')}</span>
            <Seg options={[1, 1.5, 2, 3].map((x) => ({ id: x, label: `${fmtNum(x)}×` }))} value={multiple} onChange={setMultiple} />
          </div>
          <div className="space-y-1">
            <span className="font-semibold block">{t3('Sau khi hoàn vốn', 'After being paid back', '返还之后')}</span>
            <Seg<PrefType> options={[{ id: 'non', label: t3('Không chia tiếp', 'No further share', '不再分享') }, { id: 'capped', label: t3('Chia tới trần 3×', 'Share up to 3×', '分享至 3 倍上限') }, { id: 'full', label: t3('Chia tiếp không trần', 'Share without limit', '无上限分享') }]} value={type} onChange={setType} />
          </div>
          <div className="space-y-1">
            <span className="font-semibold block">{t3('Thứ tự giữa các vòng', 'Order between rounds', '各轮顺序')}</span>
            <Seg options={[{ id: 'stacked' as const, label: t3('Vòng sau nhận trước', 'Latest first', '后轮优先') }, { id: 'equal' as const, label: t3('Ngang nhau', 'All equal', '同等') }]} value={order} onChange={setOrder} />
          </div>
        </div>
        <StackRow
          title={t3('Theo tỷ lệ cổ phần', 'By share ownership', '按持股比例')}
          slices={[{ label: nm.founders, value: founderPct, color: HOLDER.founders }, { label: t3('Nhân viên', 'Staff', '员工'), value: team, color: HOLDER.pool }, ...base.map((b, i) => ({ label: b.name, value: b.pct, color: HOLDER.inv[i] }))]}
        />
        <StackRow
          title={t3('Tiền thực nhận', 'Money actually received', '实际所得')}
          right={money(exit)}
          slices={[{ label: nm.founders, value: founder, color: HOLDER.founders }, { label: t3('Nhân viên', 'Staff', '员工'), value: r.common - founder, color: HOLDER.pool }, ...base.map((b, i) => ({ label: b.name, value: r.preferred[i], color: HOLDER.inv[i] }))]}
        />
        <Legend items={[{ label: nm.founders, color: HOLDER.founders }, { label: t3('Nhân viên', 'Staff', '员工'), color: HOLDER.pool }, ...base.map((b, i) => ({ label: b.name, color: HOLDER.inv[i] }))]} />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Sáng lập nhận', 'Founders receive', '创始人所得')} value={money(founder)} tone={effective < founderPct - 1 ? 'bad' : 'good'} />
          <Stat label={t3('Phần thật so với cổ phần', 'Real share versus ownership', '实际占比与持股')} value={`${pc(effective)} / ${pc(founderPct, 0)}`} />
          <Stat label={t3('Tổng tiền ưu tiên', 'Total preferences', '优先总额')} value={money(totalPref)} hint={t3('bán dưới mức này, cổ đông thường gần như trắng tay', 'below this, common holders get almost nothing', '低于此价，普通股东几乎一无所获')} />
          <Stat label={t3('Đã chuyển sang cổ phần thường', 'Converted to common', '已转为普通股')} value={base.filter((_, i) => r.converted[i]).map((b) => b.name).join(', ') || t3('chưa ai', 'nobody', '无')} />
        </div>
        <LineChart
          series={[
            { points: curve.founders, color: HOLDER.founders, label: nm.founders, width: 3 },
            { points: curve.simple, color: '#94A3B8', dashed: true, label: t3('Sáng lập nếu chia đúng tỷ lệ', 'Founders if split pro rata', '若按比例分配的创始人所得') },
            ...base.map((b, i) => ({ points: curve.inv[i], color: HOLDER.inv[i], label: b.name })),
          ]}
          vMarkers={exit <= 600e9 ? [{ x: exit, label: t3('giá bán', 'sale', '售价') }] : []}
          yMin={0}
          xFmt={(v) => bn(v, 0)}
          yFmt={(v) => fmtNum(v, 0)}
          height={240}
          ariaLabel={t3('Tiền mỗi bên nhận theo giá bán, tỷ đồng', 'Proceeds by sale price, billion dong', '各方所得随售价变化，十亿越南盾')}
        />
        <p className="text-[11px] text-ink-500">{t3('Hai trục đều tính bằng tỷ đồng. Đoạn nằm ngang là lúc nhà đầu tư đã nhận đủ vốn ưu tiên nhưng chưa đáng để chuyển đổi.', 'Both axes in billion dong. A flat stretch means the investor has received the full preference but conversion does not pay yet.', '两轴均以十亿越南盾计。水平段表示投资者已获足优先返还，但尚不值得转换。')}</p>
        <details className="rounded-xl border border-paper-300 dark:border-ink-700 p-3">
          <summary className="text-sm font-semibold cursor-pointer">{t3('Sửa bảng cổ phần', 'Edit the cap table', '编辑股权表')}</summary>
          <div className="grid lg:grid-cols-3 gap-3 pt-3">
            {base.map((b, i) => (
              <div key={i} className="space-y-2">
                <AmountInput label={`${b.name}: ${t3('vốn đã góp', 'invested', '已投资金')}`} value={b.invested} max={[30e9, 120e9, 300e9][i]} step={1e9} onChange={(v) => setBase((s) => s.map((x, k) => (k === i ? { ...x, invested: v } : x)))} />
                <Slider label={`${b.name}: ${t3('cổ phần', 'shares', '持股')}`} value={b.pct} min={1} max={30} onChange={(v) => setBase((s) => s.map((x, k) => (k === i ? { ...x, pct: v } : x)))} display={pc(b.pct, 0)} />
              </div>
            ))}
            <Slider label={t3('Cổ phần nhân viên', 'Staff shares', '员工持股')} value={staff} min={0} max={20} onChange={setStaff} display={pc(team, 0)} />
          </div>
        </details>
        <Note>{t3('Thuế: theo Nghị định 20/2026/NĐ-CP, cá nhân chuyển nhượng phần vốn trong doanh nghiệp khởi nghiệp sáng tạo được miễn thuế thu nhập cá nhân, trừ cổ phiếu công ty đại chúng hoặc niêm yết. Số tiền ở đây chưa trừ thuế và phí giao dịch.', 'Tax: under Decree 20/2026, individuals transferring capital in an innovative startup are exempt from personal income tax, except for shares of public or listed companies. Amounts here are before tax and deal fees.', '税务：根据第 20/2026 号法令，个人转让创新初创企业出资可免个人所得税，公众公司或上市公司股票除外。此处金额未扣税费与交易费用。')}</Note>
        <TryIt>{t3('Đặt giá bán 150 tỷ và so 1× không chia tiếp với 2× chia tiếp không trần. Người sáng lập mất bao nhiêu tỷ chỉ vì hai dòng chữ trong hợp đồng? Giá bán phải cao tới đâu thì chênh lệch mới còn không đáng kể?', 'Set the sale at 150 billion and compare 1× with no further share against 2× sharing without limit. How many billions do two lines of contract cost founders? How high must the sale go before the gap stops mattering?', '将售价设为 1500 亿，比较“1 倍且不再分享”与“2 倍且无上限分享”。合同中的两行字让创始人损失多少？售价要多高，差距才不再重要？')}</TryIt>
      </SectionCard>
      <TriQuiz items={SU_QUIZZES.exit} onPass={onPass} done={done} />
    </div>
  );
};
