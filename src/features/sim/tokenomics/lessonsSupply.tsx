/** Bài 1–4: phân bổ · lịch mở khóa · vốn hóa và FDV · lạm phát và lãi stake thực. */
import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Flame, PieChart, RotateCcw, Scale } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { TK_QUIZZES } from './tkContent.ts';
import { ARB_CLIFF, LAUNCH_2025, REAL_TOKENS, T, type Tri } from './tkData.ts';
import { ARB_DESIGN, biggestUnlock, DEFAULT_DESIGN, emissionPath, floatPath, GROUP_IDS, holdGrowth, hypeApr, insiderPct, realYield, rounds, setShare, unlockTable, VESTING_PRESETS, type EmissionInput, type EmissionKind, type GroupId, type PresetId, type Vesting } from './tkModels.ts';
import { Assumption, Bars, big, btnGhost, C, CompareTable, CsvButton, Explain, fmtNum, Formula, GROUP, GroupLegend, groupName, type LessonProps, Legend, LineChart, month, mTick, Note, p100, Panel, pc, price, SectionCard, Seg, Slider, StackArea, StackRow, Stat, t3, times, TriQuiz, TryIt, usd, wholeTick } from './tkUi.tsx';

const ROUND_NAMES: Record<'seed' | 'priv' | 'public', Tri> = { seed: GROUP.seed.name, priv: GROUP.priv.name, public: GROUP.public.name };

/* ─────────────── Bài 1 ─────────────── */

export const AllocationLesson: React.FC<LessonProps> = ({ design: d, setDesign, done, onPass, onSummary }) => {
  const [fall, setFall] = useState(60);
  const rows = rounds(d);
  const inside = insiderPct(d);
  const now = d.price * (1 - fall / 100);
  const raised = rows.reduce((s, r) => s + r.raised, 0);
  useEffect(() => {
    onSummary(`Token design: supply 1bn, listing price $${d.price}. Allocation %: ${GROUP_IDS.map((g) => `${g} ${d.pct[g].toFixed(1)}`).join(', ')}. Insiders ${inside.toFixed(1)}%. Rounds: ${rounds(d).map((r) => `${r.id} at $${r.price} raises $${Math.round(r.raised)}`).join('; ')}. After a ${fall}% price fall: ${rounds(d).map((r) => `${r.id} ${(now / r.price).toFixed(2)}x`).join(', ')}.`);
  }, [d, fall, inside, now, onSummary]);
  const real = [
    { name: t3('Token của bạn', 'Your token', '你的代币'), team: d.pct.team, investors: d.pct.seed + d.pct.priv, community: d.pct.community + d.pct.public, treasury: d.pct.treasury },
    ...REAL_TOKENS,
  ];
  const cats = [
    { k: 'team' as const, label: groupName('team'), color: GROUP.team.color },
    { k: 'investors' as const, label: t3('Nhà đầu tư', 'Investors', '投资者'), color: GROUP.seed.color },
    { k: 'community' as const, label: t3('Cộng đồng và bán đại chúng', 'Community and public sale', '社区与公开发售'), color: GROUP.community.color },
    { k: 'treasury' as const, label: t3('Ngân khố, quỹ', 'Treasury and foundation', '国库与基金会'), color: GROUP.treasury.color },
  ];
  return (
    <div className="space-y-4">
      <Explain title={t3('Hai câu hỏi trước khi nhìn giá', 'Two questions before you look at the price', '看价格之前先问两个问题')}>
        <p>{t3('Ai đang cầm token, và họ đã trả bao nhiêu? Cùng một mức giá trên sàn, người mua vòng sớm có thể đang lời 10 lần trong khi người mua lúc lên sàn đang lỗ. Người lời nhiều thì dễ bán hơn.', 'Who holds the tokens, and what did they pay? At the same market price an early buyer may be up tenfold while someone who bought at listing is under water. The bigger the gain, the easier it is to sell.', '谁持有代币，他们付了多少钱？在同一市场价格下，早期买家可能已赚十倍，而上市时买入的人却在亏损。赚得越多，越容易卖出。')}</p>
      </Explain>
      <SectionCard
        title={t3('Chia 1 tỷ token', 'Split 1 billion tokens', '分配 10 亿枚代币')}
        icon={<PieChart className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}
        right={
          <button type="button" className={btnGhost} onClick={() => setDesign({ ...DEFAULT_DESIGN, vesting: d.vesting })}>
            <RotateCcw className="w-3.5 h-3.5" /> {t3('Về mặc định', 'Reset', '恢复默认')}
          </button>
        }
      >
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="grid sm:grid-cols-2 gap-2 content-start">
            {GROUP_IDS.map((g) => (
              <Slider key={g} label={groupName(g)} value={Math.round(d.pct[g] * 1e6) / 1e6} min={0} max={80} onChange={(v) => setDesign({ ...d, pct: setShare(d.pct, g, v) })} display={pc(d.pct[g])} />
            ))}
            <p className="sm:col-span-2 text-[11px] text-ink-500">{t3('Tổng luôn bằng 100%: kéo một nhóm thì các nhóm khác tự co lại theo tỷ lệ.', 'The total stays at 100%: moving one group rescales the others.', '总和恒为 100%：拖动一组时，其他组按比例调整。')}</p>
          </div>
          <div className="space-y-3">
            {real.map((r) => (
              <StackRow key={r.name} title={r.name} right={t3(`người trong cuộc ${pc(r.team + r.investors)}`, `insiders ${pc(r.team + r.investors)}`, `内部人 ${pc(r.team + r.investors)}`)} slices={cats.map((c) => ({ label: c.label, value: r[c.k], color: c.color }))} />
            ))}
            <Legend items={cats} />
            <Note tone={inside > 50 ? 'warn' : 'info'}>
              {inside > 50
                ? t3('Đội ngũ và nhà đầu tư cầm quá nửa tổng cung. Khi mở khóa hết, họ có thể tự quyết mọi biểu quyết bằng token.', 'Team and investors hold more than half of supply. Once unlocked, they can decide any token vote alone.', '团队与投资者持有超过一半供应量。全部解锁后，他们可单独决定任何代币投票。')
                : t3(`Người trong cuộc cầm ${pc(inside)} tổng cung. Con số này ở ARB là 44,5%, APT 32,5%, HYPE 23,8%.`, `Insiders hold ${pc(inside)} of supply. The figure is 44.5% for ARB, 32.5% for APT and 23.8% for HYPE.`, `内部人持有供应量的 ${pc(inside)}。ARB 为 44.5%，APT 为 32.5%，HYPE 为 23.8%。`)}
            </Note>
          </div>
        </div>
      </SectionCard>
      <SectionCard title={t3('Ai còn lời khi giá rơi?', 'Who still profits when the price falls?', '价格下跌时谁仍在盈利？')} icon={<Scale className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={t3('Giá vòng hạt giống', 'Seed price', '种子轮价格')} value={d.seedPrice} min={0.002} max={d.price} step={0.002} onChange={(v) => setDesign({ ...d, seedPrice: v })} display={price(d.seedPrice)} />
          <Slider label={t3('Giá vòng riêng', 'Private price', '私募价格')} value={d.privPrice} min={0.002} max={d.price} step={0.002} onChange={(v) => setDesign({ ...d, privPrice: v })} display={price(d.privPrice)} />
          <Slider label={t3('Giá lên sàn', 'Listing price', '上市价格')} value={d.price} min={0.02} max={1} step={0.01} onChange={(v) => setDesign({ ...d, price: v, seedPrice: Math.min(d.seedPrice, v), privPrice: Math.min(d.privPrice, v) })} display={price(d.price)} />
          <Slider label={t3('Giá rơi sau khi lên sàn', 'Fall after listing', '上市后跌幅')} value={fall} min={0} max={99} onChange={setFall} display={`−${fall}%`} hint={t3(`còn ${price(now)}`, `now ${price(now)}`, `现价 ${price(now)}`)} />
        </div>
        <CompareTable
          head={[t3('Vòng', 'Round', '轮次'), t3('Giá mua', 'Price paid', '买入价'), t3('Gọi được', 'Raised', '募资额'), t3('FDV lúc mua', 'FDV at purchase', '买入时 FDV'), t3('Lúc lên sàn', 'At listing', '上市时'), t3(`Sau khi rơi ${fall}%`, `After −${fall}%`, `下跌 ${fall}% 后`), t3('Hòa vốn khi giá rơi', 'Breaks even at', '保本跌幅')]}
          rows={rows.map((r) => [tx(ROUND_NAMES[r.id]), price(r.price), usd(r.raised), usd(r.fdv), times(r.multiple), <span key={r.id} className={now >= r.price ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-red-700 dark:text-red-400 font-bold'}>{times(now / r.price, 2)}</span>, r.breakEvenDrop > 0 ? `−${fmtNum(r.breakEvenDrop * 100, 0)}%` : '0%'])}
        />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Tổng vốn gọi được', 'Total raised', '总募资额')} value={usd(raised)} />
          <Stat label={t3('FDV lúc lên sàn', 'FDV at listing', '上市时 FDV')} value={usd(d.supply * d.price)} hint={t3('giá × tổng cung', 'price × total supply', '价格 × 总供应量')} />
          <Stat label={t3('Phần của người mua đại chúng', 'Public buyers’ share', '公开买家份额')} value={pc(d.pct.public)} />
          <Stat label={t3('Họ góp trong tổng vốn', 'Their part of the money', '其出资占比')} value={p100(raised > 0 ? rows[2].raised / raised : 0)} />
        </div>
        <TryIt>{t3('Hạ giá vòng hạt giống xuống còn 5% giá lên sàn. Giá phải rơi bao nhiêu thì nhóm này mới hết lời? Sau đó tăng phần bán đại chúng lên 20% và xem ai góp nhiều tiền nhất.', 'Cut the seed price to 5% of listing. How far must the price fall before this group stops profiting? Then raise the public sale to 20% and see who contributes most of the money.', '把种子轮价格降到上市价的 5%。价格要跌多少这批人才不再盈利？再把公开发售提高到 20%，看谁出资最多。')}</TryIt>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.allocation} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const PRESET_NAMES: Record<PresetId, Tri> = {
  balanced: T('Cân bằng', 'Balanced', '均衡'),
  loose: T('Mở sớm', 'Early release', '提前释放'),
  cliff: T('Mở một lần', 'All at once', '一次性解锁'),
  strict: T('Khóa chặt', 'Tight lock', '严格锁定'),
};
const HORIZON = 60;

export const VestingLesson: React.FC<LessonProps> = ({ design: d, setDesign, liveTokens, done, onPass, onSummary }) => {
  const [g, setG] = useState<GroupId>('team');
  const [arb, setArb] = useState(false);
  const rows = useMemo(() => unlockTable(arb ? ARB_DESIGN : d, arb ? 48 : HORIZON), [arb, d]);
  const big1 = biggestUnlock(rows);
  const x = d.vesting[g];
  const set = (p: Partial<Vesting>) => setDesign({ ...d, vesting: { ...d.vesting, [g]: { ...x, ...p } } });
  const active = (Object.keys(VESTING_PRESETS) as PresetId[]).find((k) => JSON.stringify(VESTING_PRESETS[k]) === JSON.stringify(d.vesting));
  const at = (t: number) => rows[Math.min(t, rows.length - 1)];
  const cross = rows.find((r) => r.insiderShare > 0.5);
  useEffect(() => {
    onSummary(`${arb ? 'Real ARB schedule' : 'Own design'}: circulating at launch ${(rows[0].circ / 1e6).toFixed(0)}M, month 12 ${(at(12).circ / 1e6).toFixed(0)}M, month 36 ${(at(36).circ / 1e6).toFixed(0)}M. Largest single unlock: month ${big1.t}, ${(big1.newTokens / 1e6).toFixed(0)}M tokens = ${(big1.newPct * 100).toFixed(1)}% of circulating supply. Insiders hold ${(at(12).insiderShare * 100).toFixed(0)}% of circulating supply in month 12.${arb ? '' : ` Schedule (launch%/cliff/vest): ${GROUP_IDS.map((k) => `${k} ${d.vesting[k].tge}/${d.vesting[k].cliff}/${d.vesting[k].vest}`).join(', ')}.`}`);
  }, [rows, arb]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      <Explain title={t3('Ba nút vặn của một lịch mở khóa', 'Three dials of an unlock schedule', '解锁时间表的三个旋钮')}>
        <p>{t3('Phần mở ngay khi phát hành (TGE), thời gian khóa hoàn toàn (cliff), rồi thời gian mở dần (vesting). Lịch này công khai, nên bạn có thể biết trước nhiều năm tháng nào thị trường phải nuốt thêm bao nhiêu token.', 'The part released at launch (TGE), the full lock-up (cliff), then the gradual release (vesting). Schedules are public, so you can know years ahead how many tokens the market must absorb, and when.', '上线即释放的部分（TGE）、完全锁定期（cliff），以及线性释放期（vesting）。时间表是公开的，因此你可以提前数年知道市场在哪个月要消化多少代币。')}</p>
      </Explain>
      <SectionCard title={t3('Token ra thị trường theo tháng', 'Tokens reaching the market', '各月进入市场的代币')} icon={<CalendarClock className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <div className="flex flex-wrap gap-2 items-center">
          <Seg
            value={arb ? 'arb' : (active ?? 'own')}
            onChange={(id) => {
              setArb(id === 'arb');
              if (id !== 'arb' && id !== 'own') setDesign({ ...d, vesting: VESTING_PRESETS[id as PresetId] });
            }}
            options={[...(Object.keys(VESTING_PRESETS) as PresetId[]).map((id) => ({ id: id as string, label: tx(PRESET_NAMES[id]) })), ...(active ? [] : [{ id: 'own', label: t3('Của bạn', 'Yours', '你的设计') }]), { id: 'arb', label: t3('ARB thật', 'Real ARB', '真实 ARB') }]}
          />
        </div>
        {!arb && (
          <div className="space-y-2">
            <Seg<GroupId> size="xs" value={g} onChange={setG} options={GROUP_IDS.map((id) => ({ id, label: groupName(id) }))} />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <Slider label={t3('Mở lúc phát hành', 'Released at launch', '上线释放')} value={x.tge} min={0} max={100} step={5} onChange={(v) => set({ tge: v })} display={pc(x.tge, 0)} />
              <Slider label={t3('Khóa hoàn toàn', 'Cliff', '锁定期')} value={x.cliff} min={0} max={36} onChange={(v) => set({ cliff: v })} display={t3(`${x.cliff} tháng`, `${x.cliff} months`, `${x.cliff} 个月`)} />
              <Slider label={t3('Mở dần sau đó', 'Vesting after that', '之后线性释放')} value={x.vest} min={0} max={60} onChange={(v) => set({ vest: v })} display={t3(`${x.vest} tháng`, `${x.vest} months`, `${x.vest} 个月`)} />
              <div className="flex items-center">
                <Seg value={x.accrue ? 'a' : 'b'} onChange={(k) => set({ accrue: k === 'a' })} size="xs" options={[{ id: 'a', label: t3('Dồn khi hết khóa', 'Catch up at cliff', '到期补发') }, { id: 'b', label: t3('Bắt đầu từ 0', 'Start from zero', '从零开始') }]} />
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Lưu hành lúc đầu', 'Circulating at launch', '初始流通量')} value={big(rows[0].circ)} hint={t3(`${p100(rows[0].circ / (arb ? ARB_DESIGN.supply : d.supply))} tổng cung`, `${p100(rows[0].circ / (arb ? ARB_DESIGN.supply : d.supply))} of supply`, `占总量 ${p100(rows[0].circ / (arb ? ARB_DESIGN.supply : d.supply))}`)} />
          <Stat label={t3('Đợt mở nặng nhất', 'Heaviest unlock', '最大一次解锁')} value={month(big1.t)} hint={t3(`${big(big1.newTokens, 2)} token`, `${big(big1.newTokens, 2)} tokens`, `${big(big1.newTokens, 2)} 枚`)} />
          <Stat label={t3('So với lượng đang lưu hành', 'Versus circulating supply', '相对流通量')} value={`+${p100(big1.newPct)}`} tone={big1.newPct > 0.1 ? 'bad' : 'good'} />
          <Stat label={t3('Lưu hành sau 3 năm', 'Circulating after 3 years', '3 年后流通量')} value={big(at(36).circ)} hint={times(at(36).circ / rows[0].circ)} />
        </div>
        <Panel title={t3('Lượng lưu hành cộng dồn theo nhóm', 'Cumulative circulating supply by group', '各群体累计流通量')}>
          <StackArea
            rows={rows}
            ariaLabel={t3('Vùng chồng: token lưu hành của từng nhóm theo tháng', 'Stacked area: circulating tokens by group and month', '堆叠面积图：各群体每月流通代币')}
            tip={(i) => `${t3(`Tháng ${i}`, `Month ${i}`, `第 ${i} 个月`)}: ${big(rows[i].circ, 2)} · ${GROUP_IDS.filter((k) => rows[i].by[k] > 0).map((k) => `${groupName(k)} ${big(rows[i].by[k])}`).join(' · ')}`}
          />
          <GroupLegend only={(k) => rows[rows.length - 1].by[k] > 0} />
        </Panel>
        <Panel title={t3('Token mới mỗi tháng, so với lượng đang lưu hành', 'New tokens each month, as a share of circulating supply', '每月新增代币占流通量比例')}>
          <Bars
            values={rows.map((r) => r.newPct * 100)}
            hot={(i) => rows[i].newPct > 0.1}
            yFmt={(v) => `${fmtNum(v, v < 10 ? 1 : 0)}%`}
            tip={(i) => t3(`Tháng ${i}: thêm ${big(rows[i].newTokens, 2)} token, bằng ${p100(rows[i].newPct)} lượng lưu hành`, `Month ${i}: ${big(rows[i].newTokens, 2)} new tokens, ${p100(rows[i].newPct)} of circulating supply`, `第 ${i} 个月：新增 ${big(rows[i].newTokens, 2)} 枚，占流通量 ${p100(rows[i].newPct)}`)}
            ariaLabel={t3('Cột: phần trăm token mới mỗi tháng', 'Bars: monthly new tokens in percent', '柱状图：每月新增代币百分比')}
          />
          <p className="text-[11px] text-ink-500">{t3('Trục ngang là số tháng từ lúc phát hành. Cột đỏ: tháng có hơn 10% token mới.', 'Horizontal: months since launch. Red bars: months with more than 10% new tokens.', '横轴为发行后的月数。红柱：新增超过 10% 的月份。')}</p>
        </Panel>
        {arb ? (
          <Note>
            {t3(`Lịch thật của ARB: ngày 16/3/2024, 1,11 tỷ token mở cùng lúc, bằng ${ARB_CLIFF.pct}% lượng lưu hành khi đó theo CoinDesk. Mô hình tính ra ${big(big1.newTokens, 2)} và ${p100(big1.newPct, 0)}. Sau đó mỗi tháng thêm khoảng 92,65 triệu, tới tháng 3/2027 mới hết. Ngân khố và quỹ Arbitrum không tính vào lượng lưu hành ở đây.`, `The real ARB schedule: on 16 March 2024, 1.11 billion tokens unlocked at once, ${ARB_CLIFF.pct}% of what was circulating according to CoinDesk. The model gives ${big(big1.newTokens, 2)} and ${p100(big1.newPct, 0)}. About 92.65 million more follow each month until March 2027. The Arbitrum treasury and foundation are not counted as circulating here.`, `ARB 真实时间表：2024 年 3 月 16 日一次解锁 11.1 亿枚，据 CoinDesk 相当于当时流通量的 ${ARB_CLIFF.pct}%。模型算出 ${big(big1.newTokens, 2)} 枚与 ${p100(big1.newPct, 0)}。此后每月约 9265 万枚，直到 2027 年 3 月。此处未将 Arbitrum 国库与基金会计入流通量。`)}
            {liveTokens?.ARB ? ` ${t3(`Theo giá thị trường trực tiếp hôm nay (${price(liveTokens.ARB.price)}), mỗi đợt mở hàng tháng 92,65 triệu ARB trị giá khoảng ${usd(ARB_CLIFF.monthly * liveTokens.ARB.price, 1)}, so với khối lượng giao dịch 24h là ${usd(liveTokens.ARB.volume24h, 1)}.`, `At today live price (${price(liveTokens.ARB.price)}), each 92.65M monthly ARB unlock is worth ${usd(ARB_CLIFF.monthly * liveTokens.ARB.price, 1)}, against 24h volume of ${usd(liveTokens.ARB.volume24h, 1)}.`, `按今日实时价格（${price(liveTokens.ARB.price)}），每月解锁的 9265 万枚 ARB 价值约 ${usd(ARB_CLIFF.monthly * liveTokens.ARB.price, 1)}，对比 24 小时成交量 ${usd(liveTokens.ARB.volume24h, 1)}。`)}` : ''}
          </Note>
        ) : (
          <Note tone={big1.newPct > 0.2 ? 'warn' : 'info'}>
            {big1.newPct > 0.2
              ? t3(`Ở tháng ${big1.t}, thị trường phải nhận thêm ${p100(big1.newPct, 0)} token trong một lần. Rút ngắn phần dồn lại hoặc mở dần đều hơn.`, `In month ${big1.t} the market must absorb ${p100(big1.newPct, 0)} more tokens at once. Reduce the catch-up or spread the release.`, `第 ${big1.t} 个月市场须一次吸收多出 ${p100(big1.newPct, 0)} 的代币。请减少补发或更平均地释放。`)
              : t3(`Đợt nặng nhất chỉ thêm ${p100(big1.newPct)}. Lịch này khá êm.`, `The heaviest unlock adds only ${p100(big1.newPct)}. This is a fairly smooth schedule.`, `最大一次解锁仅增加 ${p100(big1.newPct)}，时间表较为平稳。`)}{' '}
            {cross
              ? t3(`Từ tháng ${cross.t}, người trong cuộc nắm hơn nửa lượng token đang lưu hành.`, `From month ${cross.t}, insiders hold more than half of circulating tokens.`, `从第 ${cross.t} 个月起，内部人持有超过一半的流通代币。`)
              : t3('Người trong cuộc không lúc nào nắm quá nửa lượng lưu hành.', 'Insiders never hold more than half of circulating tokens.', '内部人始终未持有超过一半的流通代币。')}
          </Note>
        )}
        <CsvButton name="tokenomics-unlock" rows={() => [['month', ...GROUP_IDS, 'circulating', 'new', 'new_pct'], ...rows.map((r) => [r.t, ...GROUP_IDS.map((k) => r.by[k]), r.circ, r.newTokens, r.newPct * 100])]} />
        <Formula>{t3('Có dồn: đã mở = TGE + (1 − TGE) × tháng ÷ (khóa + mở dần)\nTừ 0:    đã mở = TGE + (1 − TGE) × (tháng − khóa) ÷ mở dần', 'Catch-up:  unlocked = TGE + (1 − TGE) × month ÷ (cliff + vesting)\nFrom zero: unlocked = TGE + (1 − TGE) × (month − cliff) ÷ vesting', '补发：  已解锁 = TGE +（1 − TGE）× 月数 ÷（锁定 + 释放）\n从零开始：已解锁 = TGE +（1 − TGE）×（月数 − 锁定）÷ 释放')}</Formula>
        <TryIt>{t3('Chọn “Mở một lần” rồi đọc cột tháng 12. Giữ nguyên thời gian khóa, chỉ thêm 24 tháng mở dần cho ba nhóm trong cuộc: đợt nặng nhất còn bao nhiêu?', 'Choose “All at once” and read the month-12 bar. Keep the cliff but add 24 months of vesting for the three insider groups: how heavy is the worst unlock now?', '选择“一次性解锁”并查看第 12 个月的柱子。保留锁定期，仅为三个内部群体增加 24 个月线性释放：最大一次解锁还剩多少？')}</TryIt>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.vesting} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

export const FdvLesson: React.FC<LessonProps> = ({ design: d, liveTokens, done, onPass, onSummary }) => {
  const [growth, setGrowth] = useState(3);
  const [months, setMonths] = useState(24);
  const [a, setA] = useState(8);
  const [b, setB] = useState(60);
  const rows = useMemo(() => unlockTable(d, 60), [d]);
  const path = useMemo(() => floatPath(rows, d.price, growth), [rows, d.price, growth]);
  const view = path.slice(0, months + 1);
  const end = path[months];
  const cap0 = rows[0].circ * d.price;
  const fdv = d.supply * d.price;
  const need = holdGrowth(rows, months);
  useEffect(() => {
    onSummary(`Listing price $${d.price}, market cap $${Math.round(cap0)}, FDV $${fdv}, ratio ${(fdv / cap0).toFixed(1)}. After ${months} months circulating supply is ${(end.circ / rows[0].circ).toFixed(1)}x. With market cap growing ${growth}%/month the price becomes $${end.grow.toFixed(4)}; with flat market cap $${end.flat.toFixed(4)}. Holding the price needs market cap growth of ${need.toFixed(1)}%/month, i.e. $${Math.round(end.capNeeded - cap0)} of extra value.`);
  }, [d.price, cap0, fdv, months, growth, end, need, rows, onSummary]);
  const two = [
    { name: t3('Token A', 'Token A', '代币 A'), float: a },
    { name: t3('Token B', 'Token B', '代币 B'), float: b },
  ];
  return (
    <div className="space-y-4">
      <Explain title={t3('Vốn hóa nhỏ chưa chắc là rẻ', 'A small market cap is not always cheap', '市值小不等于便宜')}>
        <p>{t3('Vốn hóa chỉ tính token đang lưu hành. FDV tính cả phần chưa mở khóa. Khoảng cách giữa hai số là lượng token sẽ còn ra thị trường, và người mua hôm nay sẽ phải chờ có người khác mua hết chỗ đó.', 'Market cap counts only circulating tokens; FDV also counts those still locked. The gap is supply yet to arrive, and today’s buyer depends on someone else absorbing it.', '市值只计算流通代币，FDV 还包括未解锁部分。两者差距就是尚未进入市场的供应，今天的买家要指望别人把它接下来。')}</p>
      </Explain>
      <SectionCard title={t3('Giữ giá cần bao nhiêu tiền mới?', 'How much new money holds the price?', '稳住价格需要多少新资金？')} icon={<Scale className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <p className="text-xs text-ink-500">{t3('Dùng bản thiết kế token của bạn từ bài 1 và 2.', 'Uses your token design from lessons 1 and 2.', '使用你在第 1、2 课中的代币设计。')}</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={t3('Vốn hóa tăng mỗi tháng', 'Market cap growth per month', '市值月增长')} value={growth} min={-10} max={15} step={0.5} onChange={setGrowth} display={pc(growth)} />
          <Slider label={t3('Nhìn trước', 'Look ahead', '观察期')} value={months} min={6} max={60} step={6} onChange={setMonths} display={t3(`${months} tháng`, `${months} months`, `${months} 个月`)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Vốn hóa lúc lên sàn', 'Market cap at listing', '上市市值')} value={usd(cap0)} />
          <Stat label="FDV" value={usd(fdv)} hint={t3(`gấp ${fmtNum(fdv / cap0, 1)} lần vốn hóa`, `${fmtNum(fdv / cap0, 1)}× market cap`, `为市值的 ${fmtNum(fdv / cap0, 1)} 倍`)} tone={fdv / cap0 > 5 ? 'bad' : 'default'} />
          <Stat label={t3('Vốn hóa cần để giữ giá', 'Market cap needed to hold', '稳价所需市值')} value={usd(end.capNeeded)} hint={t3(`tăng đều ${pc(need)} mỗi tháng`, `growing ${pc(need)} every month`, `每月须增长 ${pc(need)}`)} />
          <Stat label={t3(`Giá sau ${months} tháng`, `Price after ${months} months`, `${months} 个月后价格`)} value={price(end.grow)} hint={`${end.grow >= d.price ? '+' : '−'}${fmtNum(Math.abs(end.grow / d.price - 1) * 100, 0)}%`} tone={end.grow >= d.price ? 'good' : 'bad'} />
        </div>
        <LineChart
          series={[
            { points: view.map((r) => [r.t, r.grow]), color: C.blue, label: t3(`Vốn hóa đổi ${pc(growth)} mỗi tháng`, `Market cap changes ${pc(growth)} a month`, `市值每月变化 ${pc(growth)}`) },
            { points: view.map((r) => [r.t, r.flat]), color: C.amber, label: t3('Vốn hóa đứng yên', 'Flat market cap', '市值不变'), dashed: true },
          ]}
          hLines={[{ y: d.price, label: t3('giá lên sàn', 'listing price', '上市价'), color: C.slate }]}
          xFmt={(v) => wholeTick(v, mTick)}
          yFmt={(v) => fmtNum(v, 3)}
          ariaLabel={t3('Giá token theo tháng', 'Token price by month', '代币各月价格')}
        />
        <p className="text-[11px] text-ink-500">{t3('Trục ngang: tháng sau khi lên sàn. Trục đứng: giá (USD).', 'Horizontal: months after listing. Vertical: price (USD).', '横轴：上市后月数。纵轴：价格（美元）。')}</p>
        <Note tone={growth < need ? 'warn' : 'good'}>
          {growth < need
            ? t3(`Vốn hóa phải tăng ${pc(need)} mỗi tháng chỉ để giá đứng yên. Với ${pc(growth)}, vốn hóa có thể tăng mà người giữ token vẫn lỗ.`, `Market cap must grow ${pc(need)} a month just to keep the price flat. At ${pc(growth)}, market cap can rise while holders still lose.`, `市值每月须增长 ${pc(need)} 才能让价格持平。若为 ${pc(growth)}，市值可能上升而持有者仍亏损。`)
            : t3(`Vốn hóa tăng nhanh hơn mức hòa ${pc(need)} mỗi tháng, nên giá đi lên dù token mới vẫn ra.`, `Market cap is growing faster than the ${pc(need)} break-even rate, so the price rises despite new supply.`, `市值增速快于每月 ${pc(need)} 的平衡点，因此尽管有新供应，价格仍上涨。`)}
        </Note>
        <Formula>{t3('Vốn hóa = giá × token lưu hành        FDV = giá × tổng cung\nGiá = vốn hóa ÷ token lưu hành', 'Market cap = price × circulating supply        FDV = price × total supply\nPrice = market cap ÷ circulating supply', '市值 = 价格 × 流通量        FDV = 价格 × 总供应量\n价格 = 市值 ÷ 流通量')}</Formula>
      </SectionCard>
      <SectionCard title={t3('Hai token cùng FDV 1 tỷ USD', 'Two tokens, both at $1 billion FDV', '两个 FDV 同为 10 亿美元的代币')}>
        {(liveTokens?.HYPE || liveTokens?.ARB || liveTokens?.UNI) && (
          <div className="flex flex-wrap gap-2 items-center">
            {liveTokens?.HYPE && liveTokens.HYPE.fdv > 0 && (
              <button type="button" className={btnGhost} onClick={() => setA(Math.max(3, Math.min(100, Math.round((liveTokens.HYPE!.marketCap / liveTokens.HYPE!.fdv) * 100))))}>
                {t3(`Nạp tỷ lệ HYPE hôm nay vào A (${fmtNum((liveTokens.HYPE.marketCap / liveTokens.HYPE.fdv) * 100, 0)}%)`, `Load live HYPE float into A (${fmtNum((liveTokens.HYPE.marketCap / liveTokens.HYPE.fdv) * 100, 0)}%)`, `将今日 HYPE 流通率载入 A（${fmtNum((liveTokens.HYPE.marketCap / liveTokens.HYPE.fdv) * 100, 0)}%）`)}
              </button>
            )}
            {liveTokens?.ARB && liveTokens.ARB.fdv > 0 && (
              <button type="button" className={btnGhost} onClick={() => setB(Math.max(3, Math.min(100, Math.round((liveTokens.ARB!.marketCap / liveTokens.ARB!.fdv) * 100))))}>
                {t3(`Nạp tỷ lệ ARB hôm nay vào B (${fmtNum((liveTokens.ARB.marketCap / liveTokens.ARB.fdv) * 100, 0)}%)`, `Load live ARB float into B (${fmtNum((liveTokens.ARB.marketCap / liveTokens.ARB.fdv) * 100, 0)}%)`, `将今日 ARB 流通率载入 B（${fmtNum((liveTokens.ARB.marketCap / liveTokens.ARB.fdv) * 100, 0)}%）`)}
              </button>
            )}
          </div>
        )}
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={t3('Token A đang lưu hành', 'Token A circulating', '代币 A 流通比例')} value={a} min={3} max={100} onChange={setA} display={pc(a, 0)} />
          <Slider label={t3('Token B đang lưu hành', 'Token B circulating', '代币 B 流通比例')} value={b} min={3} max={100} onChange={setB} display={pc(b, 0)} />
        </div>
        <CompareTable
          head={['', t3('Vốn hóa', 'Market cap', '市值'), t3('Còn khóa', 'Still locked', '仍锁定'), t3('Tiền mới cần để giữ giá khi mở hết', 'New value needed once all unlocks', '全部解锁后稳价所需新增市值'), t3('Giá nếu không có tiền mới', 'Price with no new money', '无新资金时价格')]}
          rows={two.map((x) => [x.name, usd(x.float * 1e7), usd(1e9 - x.float * 1e7), times((100 - x.float) / x.float), `−${fmtNum(100 - x.float, 0)}%`])}
        />
        <p className="text-xs text-ink-500">{t3('Cột thứ tư tính theo số lần vốn hóa hiện tại.', 'The fourth column is in multiples of today’s market cap.', '第四列以当前市值的倍数表示。')}</p>
        <Note>
          {t3(`Số thật năm 2025: Memento Research theo dõi ${LAUNCH_2025.tokens} token ra mắt, hơn ${LAUNCH_2025.below}% nằm dưới định giá ban đầu vào cuối tháng 12/2025, trung vị lỗ hơn ${LAUNCH_2025.medianLoss}%. Nhóm FDV 25 đến 200 triệu USD còn ${LAUNCH_2025.lowFdvGreen}% có lời; ${LAUNCH_2025.bigCount} token trên 1 tỷ USD không cái nào có lời. Năm đó cả thị trường cũng yếu, nên đây là tương quan, chưa phải bằng chứng FDV cao gây giảm giá.`, `Real figures for 2025: of ${LAUNCH_2025.tokens} launches tracked by Memento Research, more than ${LAUNCH_2025.below}% were below their launch valuation in late December 2025, with a median loss above ${LAUNCH_2025.medianLoss}%. Among those starting at $25–200 million FDV, ${LAUNCH_2025.lowFdvGreen}% were in profit; none of the ${LAUNCH_2025.bigCount} above $1 billion were. The market was weak too, so this is correlation, not proof that high FDV causes losses.`, `2025 年真实数据：Memento Research 追踪的 ${LAUNCH_2025.tokens} 个新币中，截至 12 月底超过 ${LAUNCH_2025.below}% 低于发行估值，中位亏损超过 ${LAUNCH_2025.medianLoss}%。起始 FDV 为 2500 万至 2 亿美元的有 ${LAUNCH_2025.lowFdvGreen}% 仍盈利；超过 10 亿美元的 ${LAUNCH_2025.bigCount} 个无一盈利。当年整体市场也疲弱，因此这只是相关性，不能证明高 FDV 导致下跌。`)}
        </Note>
        <TryIt>{t3('Đặt token A lưu hành 5%. Nếu không ai bơm thêm tiền, người mua hôm nay còn giữ được bao nhiêu phần giá trị khi mọi token đã mở khóa?', 'Set token A to 5% circulating. If nobody adds money, how much of today’s value is left once everything unlocks?', '把代币 A 的流通比例设为 5%。若无人投入新资金，全部解锁后今天的买家还剩多少价值？')}</TryIt>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.fdv} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 4 ─────────────── */

type EmPreset = 'gem' | 'halving' | 'aptosOld' | 'aptosNew';
const EM: Record<EmPreset, { name: Tri; x: Omit<EmissionInput, 'years'> }> = {
  gem: { name: T('Lãi cao để hút khách', 'High yield bait', '高收益吸引'), x: { kind: 'percent', rate: 20, decay: 0, burn: 0, staked: 60 } },
  halving: { name: T('Giảm nửa mỗi 4 năm', 'Halving every 4 years', '每 4 年减半'), x: { kind: 'halving', rate: 10, decay: 0, burn: 0, staked: 40 } },
  aptosOld: { name: T('Aptos 5,19%', 'Aptos 5.19%', 'Aptos 5.19%'), x: { kind: 'apr', rate: 5.19, decay: 0, burn: 0, staked: 70 } },
  aptosNew: { name: T('Aptos đề xuất 2,6%', 'Aptos proposal 2.6%', 'Aptos 提案 2.6%'), x: { kind: 'apr', rate: 2.6, decay: 0, burn: 0, staked: 70 } },
};

export const EmissionLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [x, setX] = useState<EmissionInput>({ ...EM.gem.x, years: 10 });
  const [hype, setHype] = useState(400);
  const set = (p: Partial<EmissionInput>) => setX((s) => ({ ...s, ...p }));
  const rows = useMemo(() => emissionPath(x), [x]);
  const first = rows[0];
  const last = rows[rows.length - 1];
  const real = realYield(first.apr, first.netPct);
  const active = (Object.keys(EM) as EmPreset[]).find((k) => (Object.keys(EM[k].x) as (keyof typeof EM.gem.x)[]).every((f) => EM[k].x[f] === x[f]));
  useEffect(() => {
    onSummary(`Emission model ${x.kind}, rate ${x.rate}%, yearly decay ${x.decay}%, burn ${x.burn}% of supply a year, ${x.staked}% staked. Year 1: nominal staking APR ${first.apr.toFixed(1)}%, net inflation ${first.netPct.toFixed(1)}%, real yield ${real.toFixed(1)}%. After ${x.years} years supply is ${last.supply.toFixed(2)}x; network share of a staker ${last.stakerShare.toFixed(2)}x and of a non-staker ${last.holderShare.toFixed(2)}x the starting share.`);
  }, [x, first, last, real, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('Ai trả tiền lãi cho bạn?', 'Who pays your yield?', '你的收益由谁支付？')}>
        <p>{t3('Phần lớn lãi stake đến từ token in thêm. Bạn có nhiều token hơn, nhưng tổng số token cũng tăng. Lãi thực là phần của bạn trong toàn mạng tăng bao nhiêu, và phần tăng đó lấy từ người không stake.', 'Most staking rewards come from newly minted tokens. You own more tokens, but so does everyone. Real yield is how much your share of the network grows, and that growth comes from those who do not stake.', '质押奖励大多来自新铸代币。你的代币变多，但总量也在增加。真实收益是你在全网占比的增长，而这部分来自未质押者。')}</p>
      </Explain>
      <SectionCard title={t3('Mười năm phát hành thêm', 'Ten years of issuance', '十年增发')} icon={<Flame className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <Seg value={active ?? 'own'} onChange={(id) => id !== 'own' && setX({ ...EM[id as EmPreset].x, years: 10 })} options={[...(Object.keys(EM) as EmPreset[]).map((id) => ({ id: id as string, label: tx(EM[id].name) })), ...(active ? [] : [{ id: 'own', label: t3('Của bạn', 'Yours', '你的设置') }])]} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={x.kind === 'apr' ? t3('Lãi trả người stake', 'Rate paid to stakers', '质押者利率') : t3('Phát hành năm đầu', 'First-year issuance', '首年增发')} value={x.rate} min={0} max={40} step={0.1} onChange={(v) => set({ rate: v })} display={pc(x.rate, 2)} hint={x.kind === 'apr' ? t3('% trên số token stake', '% of staked tokens', '占质押代币百分比') : t3('% tổng cung', '% of supply', '占总供应量百分比')} />
          <Slider label={t3('Đang stake', 'Staked', '质押率')} value={x.staked} min={5} max={100} onChange={(v) => set({ staked: v })} display={pc(x.staked, 0)} />
          <Slider label={t3('Đốt mỗi năm', 'Burned per year', '每年销毁')} value={x.burn} min={0} max={15} step={0.5} onChange={(v) => set({ burn: v })} display={pc(x.burn)} hint={t3('% tổng cung', '% of supply', '占总供应量百分比')} />
          {x.kind !== 'halving' && <Slider label={t3('Phát hành giảm mỗi năm', 'Yearly cut in issuance', '每年减少增发')} value={x.decay} min={0} max={50} onChange={(v) => set({ decay: v })} display={pc(x.decay, 0)} />}
        </div>
        <Seg<EmissionKind> size="xs" value={x.kind} onChange={(kind) => set({ kind })} options={[{ id: 'percent', label: t3('% tổng cung', '% of supply', '按供应量百分比') }, { id: 'halving', label: t3('Giảm nửa', 'Halving', '减半') }, { id: 'apr', label: t3('Lãi cố định cho người stake', 'Fixed rate for stakers', '固定质押利率') }]} />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Lãi stake quảng cáo', 'Advertised APR', '宣传收益率')} value={pc(first.apr)} />
          <Stat label={t3('Lạm phát ròng năm đầu', 'Net inflation, year 1', '首年净通胀')} value={pc(first.netPct)} />
          <Stat label={t3('Lãi thực', 'Real yield', '真实收益')} value={pc(real)} tone={real > 0 ? 'good' : 'bad'} />
          <Stat label={t3('Người không stake sau 10 năm', 'Non-staker after 10 years', '未质押者 10 年后')} value={t3(`còn ${p100(last.holderShare, 0)}`, `${p100(last.holderShare, 0)} left`, `剩 ${p100(last.holderShare, 0)}`)} hint={t3('phần sở hữu so với lúc đầu', 'of their starting share', '相对初始份额')} tone={last.holderShare < 0.7 ? 'bad' : 'default'} />
        </div>
        <LineChart
          series={[
            { points: rows.map((r) => [r.year, r.stakerShare * 100]), color: C.green, label: t3('Phần sở hữu của người stake', 'Staker’s share', '质押者份额') },
            { points: rows.map((r) => [r.year, r.holderShare * 100]), color: C.red, label: t3('Phần sở hữu của người không stake', 'Non-staker’s share', '未质押者份额') },
          ]}
          hLines={[{ y: 100, label: t3('lúc đầu', 'start', '初始'), color: C.slate }]}
          xFmt={(v) => wholeTick(v, (n) => fmtNum(n, 0))}
          yFmt={(v) => `${fmtNum(v, 0)}%`}
          ariaLabel={t3('Phần sở hữu mạng theo năm', 'Network share by year', '各年网络份额')}
        />
        <p className="text-[11px] text-ink-500">{t3('Trục ngang: năm. Trục đứng: phần sở hữu trong tổng cung, lúc đầu là 100%.', 'Horizontal: years. Vertical: share of total supply, starting at 100%.', '横轴：年。纵轴：占总供应量的份额，起始为 100%。')}</p>
        <CompareTable
          head={[t3('Năm', 'Year', '年'), t3('Tổng cung', 'Supply', '供应量'), t3('Lạm phát ròng', 'Net inflation', '净通胀'), t3('Lãi danh nghĩa', 'Nominal APR', '名义收益'), t3('Lãi thực', 'Real yield', '真实收益')]}
          rows={rows.filter((r) => [0, 1, 2, 4, 8, 10].includes(r.year)).map((r) => [String(r.year), times(r.supply, 2), pc(r.netPct), pc(r.apr), pc(realYield(r.apr, r.netPct))])}
        />
        <Formula>{t3('Lãi stake = phát hành thêm ÷ tỷ lệ stake\nLãi thực = (1 + lãi stake) ÷ (1 + lạm phát ròng) − 1', 'Staking APR = issuance ÷ staking ratio\nReal yield = (1 + APR) ÷ (1 + net inflation) − 1', '质押收益率 = 增发率 ÷ 质押率\n真实收益 =（1 + 收益率）÷（1 + 净通胀）− 1')}</Formula>
        <TryIt>{t3('Ở mẫu “Lãi cao để hút khách”, kéo tỷ lệ stake từ 60% lên 100%. Lãi quảng cáo vẫn 20%, vậy lãi thực còn bao nhiêu và vì sao?', 'In “High yield bait”, move staking from 60% to 100%. The advertised APR is still 20%, so what is the real yield, and why?', '在“高收益吸引”中把质押率从 60% 拉到 100%。宣传收益仍有 20%，真实收益还剩多少？为什么？')}</TryIt>
      </SectionCard>
      <SectionCard title={t3('Số thật: lãi giảm khi nhiều người stake', 'In practice: rates fall as more people stake', '真实案例：质押越多，利率越低')}>
        <div className="grid sm:grid-cols-[1fr_auto] gap-3 items-center">
          <Slider label={t3('HYPE đang stake (triệu)', 'HYPE staked (millions)', 'HYPE 质押量（百万）')} value={hype} min={50} max={900} step={10} onChange={setHype} display={fmtNum(hype, 0)} />
          <Stat label={t3('Lãi stake mỗi năm', 'Staking rate per year', '年质押收益')} value={pc(hypeApr(hype), 2)} />
        </div>
        <Note>{t3('Hyperliquid trả lãi tỷ lệ nghịch với căn bậc hai lượng stake, khoảng 2,37% khi có 400 triệu HYPE, lấy từ quỹ phát hành đã dành sẵn trong 1 tỷ token. Aptos đề xuất giảm lãi stake từ 5,19% xuống 2,6% vào tháng 2/2026 để bớt lạm phát; chúng tôi chưa xác nhận được mức đang áp dụng.', 'Hyperliquid pays a rate inversely proportional to the square root of the amount staked, about 2.37% at 400 million HYPE, from a reserve set aside within the 1 billion supply. Aptos proposed cutting its staking rate from 5.19% to 2.6% in February 2026 to lower inflation; we could not confirm the rate now in force.', 'Hyperliquid 的收益率与质押量的平方根成反比，质押 4 亿枚 HYPE 时约为 2.37%，由 10 亿总量中预留的储备支付。Aptos 于 2026 年 2 月提议将质押收益率从 5.19% 降至 2.6% 以降低通胀；我们未能确认当前执行的利率。')}</Note>
        <Assumption>{t3('Người stake luôn stake tiếp phần thưởng, không ai đổi phe, nên tỷ lệ stake lớn dần và lãi danh nghĩa giảm dần. Tỷ lệ stake 70% trong hai mẫu Aptos là giả định của bài. Phí gas bị đốt chưa tính vào.', 'Stakers always restake their rewards and nobody switches sides, so the staking ratio creeps up and the nominal rate drifts down. The 70% staking ratio in the two Aptos presets is an assumption, and burned gas fees are not included.', '假设质押者始终将奖励再质押，且无人改变选择，因此质押率逐渐上升，名义收益逐渐下降。两个 Aptos 预设中的 70% 质押率为本课假设，且未计入销毁的 Gas 费。')}</Assumption>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.emission} onPass={onPass} done={done} />
    </div>
  );
};
