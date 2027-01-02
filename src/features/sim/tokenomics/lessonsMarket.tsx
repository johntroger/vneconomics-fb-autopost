/** Bài 5–7: áp lực bán · mua lại và đốt · nền kinh tế game. */
import React, { useEffect, useMemo, useState } from 'react';
import { Droplets, Flame, TrendingDown } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { TK_QUIZZES } from './tkContent.ts';
import { ARB_CLIFF, HYPE, KEYROCK, SLP, T, type Tri, UNI_BURN } from './tkData.ts';
import { biggestUnlock, FAUCET_DEFAULT, FAUCET_START_PRICE, FAUCET_WAGE, faucetSink, sellPressure, supplyPath, unlockTable, valueCapture, type FaucetInput, type SellInput } from './tkModels.ts';
import { Assumption, big, btnGhost, C, Explain, FactTable, fmtNum, Formula, type LessonProps, LineChart, month, Note, p100, Panel, pc, price, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt, usd, wholeTick } from './tkUi.tsx';

const int = (v: number): string => wholeTick(v, (n) => fmtNum(n, 0));

/* ─────────────── Bài 5 ─────────────── */

type Way = 'dump' | 'spread' | 'hedge';
const WAYS: Record<Way, { name: Tri; start: number; days: number }> = {
  dump: { name: T('Bán hết trong một ngày', 'Sell all in one day', '一天卖完'), start: 0, days: 1 },
  spread: { name: T('Bán rải 30 ngày', 'Spread over 30 days', '30 天分批卖出'), start: 0, days: 30 },
  hedge: { name: T('Phòng hộ trước 30 ngày', 'Hedge 30 days ahead', '提前 30 天对冲'), start: -30, days: 30 },
};
const WAY_IDS = Object.keys(WAYS) as Way[];
const WAY_COLOR: Record<Way, string> = { dump: C.red, spread: C.blue, hedge: C.violet };

export const PressureLesson: React.FC<LessonProps> = ({ design: d, liveTokens, done, onPass, onSummary }) => {
  const [way, setWay] = useState<Way>('dump');
  const [x, setX] = useState({ value: 20e6, sellPct: 40, volume: 4e6, sigma: 6 });
  const set = (p: Partial<SellInput>) => setX((s) => ({ ...s, ...p }));
  const all = useMemo(() => WAY_IDS.map((id) => ({ id, r: sellPressure({ ...x, start: WAYS[id].start, days: WAYS[id].days }) })), [x]);
  const now = all.find((a) => a.id === way)!.r;
  const own = useMemo(() => biggestUnlock(unlockTable(d, 60)), [d]);
  const ownValue = own.newTokens * d.price;
  useEffect(() => {
    onSummary(`Unlock worth $${x.value}, ${x.sellPct}% sold, average daily volume $${x.volume}, daily volatility ${x.sigma}%. Selling equals ${now.daysOfVolume.toFixed(1)} days of volume. ${all.map((a) => `${a.id}: lowest price −${(a.r.drop * 100).toFixed(1)}% on day ${a.r.low.day}, sellers' slippage ${(a.r.slippage * 100).toFixed(1)}%`).join('; ')}.`);
  }, [x, all, now, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('So với khối lượng giao dịch, không so với tổng cung', 'Measure against trading volume, not total supply', '应与成交量比较，而非总供应量')}>
        <p>{t3('Một đợt mở khóa chỉ gây áp lực khi người nhận đem bán, và nặng hay nhẹ tùy thị trường mỗi ngày mua bán được bao nhiêu. Bán lượng bằng hai ngày giao dịch trong một phiên khác hẳn với bán rải cả tháng.', 'An unlock matters only if recipients sell, and how much depends on what the market trades each day. Selling two days’ worth of volume in one session is very different from spreading it over a month.', '只有接收者卖出，解锁才会带来压力，轻重取决于市场每日成交量。一天内卖出两天的成交量，与分散到一个月截然不同。')}</p>
      </Explain>
      <SectionCard title={t3('Đợt mở khóa và ba cách bán', 'One unlock, three ways to sell', '一次解锁，三种卖法')} icon={<TrendingDown className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={t3('Giá trị mở khóa', 'Unlock value', '解锁价值')} value={x.value / 1e6} min={1} max={200} onChange={(v) => set({ value: v * 1e6 })} display={usd(x.value)} />
          <Slider label={t3('Người nhận đem bán', 'Share sold', '卖出比例')} value={x.sellPct} min={0} max={100} step={5} onChange={(v) => set({ sellPct: v })} display={pc(x.sellPct, 0)} />
          <Slider label={t3('Giao dịch mỗi ngày', 'Daily volume', '日成交量')} value={x.volume / 1e6} min={0.5} max={100} step={0.5} onChange={(v) => set({ volume: v * 1e6 })} display={usd(x.volume)} />
          <Slider label={t3('Biến động mỗi ngày', 'Daily volatility', '日波动率')} value={x.sigma} min={1} max={15} step={0.5} onChange={(v) => set({ sigma: v })} display={pc(x.sigma)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => set({ value: Math.min(200e6, Math.max(1e6, Math.round(ownValue / 1e6) * 1e6)) })}>
            {t3(`Lấy đợt nặng nhất của token bạn thiết kế: ${month(own.t)}, ${usd(ownValue)}`, `Use the heaviest unlock of your own token: ${month(own.t)}, ${usd(ownValue)}`, `使用你设计的代币的最大解锁：${month(own.t)}，${usd(ownValue)}`)}
          </button>
          {liveTokens?.ARB && liveTokens.ARB.volume24h > 0 && (
            <button
              type="button"
              className={btnGhost}
              onClick={() =>
                set({
                  value: Math.min(200e6, Math.max(1e6, Math.round((ARB_CLIFF.monthly * liveTokens.ARB!.price) / 5e5) * 5e5)),
                  volume: Math.min(100e6, Math.max(5e5, Math.round(liveTokens.ARB!.volume24h / 5e5) * 5e5)),
                })
              }
            >
              {t3(`Nạp ARB hôm nay: mở tháng ${usd(ARB_CLIFF.monthly * liveTokens.ARB.price, 1)} / KL 24h ${usd(liveTokens.ARB.volume24h, 1)}`, `Load live ARB: monthly unlock ${usd(ARB_CLIFF.monthly * liveTokens.ARB.price, 1)} / 24h vol ${usd(liveTokens.ARB.volume24h, 1)}`, `载入今日 ARB：月解锁 ${usd(ARB_CLIFF.monthly * liveTokens.ARB.price, 1)} / 24h 成交 ${usd(liveTokens.ARB.volume24h, 1)}`)}
            </button>
          )}
          {liveTokens?.HYPE && liveTokens.HYPE.volume24h > 0 && (
            <button
              type="button"
              className={btnGhost}
              onClick={() =>
                set({
                  value: Math.min(200e6, Math.max(1e6, Math.round((HYPE.monthlyUnlock * liveTokens.HYPE!.price) / 1e6) * 1e6)),
                  volume: Math.min(100e6, Math.max(5e5, Math.round(liveTokens.HYPE!.volume24h / 1e6) * 1e6)),
                })
              }
            >
              {t3(`Nạp HYPE hôm nay: mở tháng ${usd(HYPE.monthlyUnlock * liveTokens.HYPE.price, 1)} (giới hạn thanh kéo 200 tr)`, `Load live HYPE: monthly unlock ${usd(HYPE.monthlyUnlock * liveTokens.HYPE.price, 1)} (capped at $200M slider)`, `载入今日 HYPE：月解锁 ${usd(HYPE.monthlyUnlock * liveTokens.HYPE.price, 1)}（滑块上限 2 亿美元）`)}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Lượng bán ra', 'Amount sold', '卖出金额')} value={usd(now.total)} hint={t3(`bằng ${fmtNum(now.daysOfVolume, 1)} ngày giao dịch`, `${fmtNum(now.daysOfVolume, 1)} days of volume`, `相当于 ${fmtNum(now.daysOfVolume, 1)} 天成交量`)} />
          <Stat label={t3('Giá thấp nhất', 'Lowest price', '最低价')} value={`−${p100(now.drop)}`} hint={t3(`ngày ${now.low.day}`, `day ${now.low.day}`, `第 ${now.low.day} 天`)} tone={now.drop > 0.05 ? 'bad' : 'default'} />
          <Stat label={t3('Còn lại sau 60 ngày', 'Still down after 60 days', '60 天后仍下跌')} value={`−${p100(now.end)}`} />
          <Stat label={t3('Người bán mất vì trượt giá', 'Lost to slippage', '滑点损失')} value={p100(now.slippage)} hint={usd(now.total * now.slippage)} />
        </div>
        <Seg<Way> value={way} onChange={setWay} options={WAY_IDS.map((id) => ({ id, label: tx(WAYS[id].name) }))} />
        <LineChart
          series={all.map((a) => ({ points: a.r.rows.map((r) => [r.day, r.price] as [number, number]), color: WAY_COLOR[a.id], label: tx(WAYS[a.id].name), dashed: a.id !== way, width: a.id === way ? 2.8 : 1.6 }))}
          vMarkers={[{ x: 0, label: t3('ngày mở khóa', 'unlock day', '解锁日') }]}
          xFmt={int}
          yFmt={(v) => fmtNum(v, 1)}
          ariaLabel={t3('Giá quanh ngày mở khóa', 'Price around the unlock day', '解锁日前后价格')}
        />
        <p className="text-[11px] text-ink-500">{t3('Trục ngang: số ngày so với ngày mở khóa. Trục đứng: giá, lúc chưa ai bán là 100.', 'Horizontal: days from the unlock. Vertical: price, with 100 before any selling.', '横轴：距解锁日天数。纵轴：价格，无人卖出时为 100。')}</p>
        <Note tone={now.share > 0.2 ? 'warn' : 'info'}>
          {now.share > 0.2
            ? t3(`Mỗi ngày bán bằng ${p100(now.share, 0)} khối lượng giao dịch thường ngày. Mức này rất khó giấu và dễ kéo người khác bán theo, điều mà mô hình chưa tính.`, `Daily selling equals ${p100(now.share, 0)} of normal volume. That is hard to hide and can trigger others to sell, which the model leaves out.`, `每日卖出相当于正常成交量的 ${p100(now.share, 0)}。这很难隐藏，并可能引发跟风卖出，模型未计入这一点。`)
            : t3(`Mỗi ngày bán bằng ${p100(now.share, 0)} khối lượng giao dịch, thị trường còn hấp thụ được.`, `Daily selling equals ${p100(now.share, 0)} of volume, which the market can absorb.`, `每日卖出相当于成交量的 ${p100(now.share, 0)}，市场尚可吸收。`)}
        </Note>
        <Formula>{t3('Tác động tạm thời = biến động ngày × √(lượng bán ngày ÷ khối lượng ngày)\nTác động lâu dài = 0,1 × biến động ngày × tổng lượng bán ÷ khối lượng ngày', 'Temporary impact = daily volatility × √(daily selling ÷ daily volume)\nPermanent impact = 0.1 × daily volatility × total selling ÷ daily volume', '暂时冲击 = 日波动率 × √（日卖出量 ÷ 日成交量）\n永久冲击 = 0.1 × 日波动率 × 总卖出量 ÷ 日成交量')}</Formula>
        <Assumption>{t3('Quy tắc căn bậc hai là mô hình phổ biến trên thị trường tài chính. Hệ số 0,1 và tốc độ giá hồi 25% mỗi ngày là giả định của bài. Mô hình chỉ tính lượng bán, không tính tâm lý.', 'The square-root rule is widely used in financial markets. The 0.1 coefficient and the 25% daily recovery are assumptions. The model covers order flow only, not sentiment.', '平方根法则在金融市场中被广泛使用。系数 0.1 与每日 25% 的恢复速度为本课假设。模型只计算卖单，不含情绪因素。')}</Assumption>
        <TryIt>{t3('Giữ nguyên đợt mở khóa, hạ khối lượng giao dịch mỗi ngày xuống 1 triệu USD. Cách bán nào vẫn giữ giá không rơi quá 10%?', 'Keep the unlock the same and cut daily volume to $1 million. Which way of selling still keeps the fall under 10%?', '保持解锁规模不变，把日成交量降到 100 万美元。哪种卖法仍能让跌幅不超过 10%？')}</TryIt>
      </SectionCard>
      <SectionCard title={t3('Dữ liệu thật nói gì?', 'What does real data say?', '真实数据怎么说？')}>
        <FactTable
          head={[t3('Keyrock, 12/2024', 'Keyrock, December 2024', 'Keyrock，2024 年 12 月'), t3('Kết quả', 'Finding', '结果')]}
          rows={[
            [t3('Số đợt mở khóa', 'Unlock events', '解锁次数'), t3(`hơn ${fmtNum(KEYROCK.events, 0)}, của ${KEYROCK.tokens} token`, `over ${fmtNum(KEYROCK.events, 0)}, from ${KEYROCK.tokens} tokens`, `超过 ${fmtNum(KEYROCK.events, 0)} 次，来自 ${KEYROCK.tokens} 个代币`)],
            [t3('Đợt gây áp lực giảm giá', 'With negative price pressure', '带来下行压力'), `${KEYROCK.negative}%`],
            [t3('Mở cho đội ngũ', 'Unlocks to the team', '团队解锁'), t3('giảm mạnh nhất, tới 25%', 'the sharpest falls, down to −25%', '跌幅最大，可达 25%')],
            [t3('Mở cho phát triển hệ sinh thái', 'Unlocks for ecosystem development', '生态发展解锁'), t3('tăng nhẹ, trung bình 1,18%', 'slightly positive, +1.18% on average', '小幅上涨，平均 1.18%')],
            [t3('Thời điểm', 'Timing', '时间'), t3('giá thường yếu từ 30 ngày trước, ổn lại sau khoảng 14 ngày', 'weakness often starts 30 days before and settles about 14 days after', '常在前 30 天开始走弱，约 14 天后趋稳')],
          ]}
        />
        <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{t3('Đọc với sự thận trọng: Keyrock là nhà tạo lập thị trường, bán dịch vụ cho chính các dự án này; bài không nêu kiểm định thống kê. Một ví dụ khác về rủi ro tập trung là OM của MANTRA, rơi từ khoảng 6,30 xuống dưới 0,50 USD ngày 13/4/2025. Các bên vẫn tranh cãi nguyên nhân, nên không thể quy riêng cho việc mở khóa.', 'Read with care: Keyrock is a market maker that sells services to such projects, and it reports no statistical test. Another case of concentration risk is MANTRA’s OM, which fell from about $6.30 to under $0.50 on 13 April 2025. The cause is still disputed, so it cannot be put down to unlocks alone.', '请谨慎解读：Keyrock 是向这些项目出售服务的做市商，且未给出统计检验。另一集中度风险案例是 MANTRA 的 OM，2025 年 4 月 13 日从约 6.30 美元跌至 0.50 美元以下。原因仍有争议，不能单独归咎于解锁。')}</p>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.pressure} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

type Use = 'burn' | 'pay' | 'hold';

export const ValueLesson: React.FC<LessonProps> = ({ design: d, done, onPass, onSummary }) => {
  const rows = useMemo(() => unlockTable(d, 60), [d]);
  const [at, setAt] = useState(18);
  const [fees, setFees] = useState(1.5e6);
  const [sharePct, setShare] = useState(50);
  const [sellPct, setSell] = useState(50);
  const [use, setUse] = useState<Use>('burn');
  // Trung bình 6 tháng để một tháng mở dồn không quyết định cả bài
  const avgNew = (rows[Math.min(60, at + 6)].circ - rows[at].circ) / 6;
  const input = { price: d.price, circ: rows[at].circ, fees, sharePct, newTokens: avgNew, sellPct };
  const r = valueCapture(input);
  const path = supplyPath(input, 36);
  const bPct = r.burnTokens / input.circ;
  useEffect(() => {
    onSummary(`Month ${at} of the design: circulating ${(input.circ / 1e6).toFixed(0)}M at $${d.price}, ${(avgNew / 1e6).toFixed(1)}M new tokens a month of which ${sellPct}% sold = $${Math.round(r.sell)}. Fees $${fees}/month, ${sharePct}% to token holders = $${Math.round(r.back)}, used to ${use}. Coverage ${(r.coverage * 100).toFixed(0)}%, annual yield ${r.yieldPct.toFixed(1)}%, payback ${r.payback.toFixed(0)} years, fees needed to offset selling $${Math.round(r.feesNeeded)}/month.`);
  }, [at, fees, sharePct, sellPct, use, d.price]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-4">
      <Explain title={t3('Tiền vào phải lớn hơn token ra', 'Money in must outweigh tokens out', '流入资金须大于流出代币')}>
        <p>{t3('Token có giá trị bền khi có người dùng trả phí và một phần phí đó quay về người giữ token. Nhưng tin “mua lại hàng triệu đô” chỉ có nghĩa khi đặt cạnh lượng token mới đang được bán ra cùng lúc.', 'A token has lasting value when users pay fees and some of those fees reach holders. But a headline about millions in buybacks only means something next to the new tokens being sold at the same time.', '当用户支付手续费且部分回到持有者手中，代币才有持久价值。但“回购数百万美元”的消息，只有与同期卖出的新代币对比才有意义。')}</p>
      </Explain>
      <SectionCard title={t3('Mua lại có bù nổi token mới không?', 'Do buybacks keep up with new supply?', '回购能否抵消新增供应？')} icon={<Flame className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <p className="text-xs text-ink-500">{t3('Lượng token mới lấy từ lịch mở khóa bạn đã thiết kế ở bài 2.', 'New supply comes from the unlock schedule you designed in lesson 2.', '新增供应取自你在第 2 课设计的解锁时间表。')}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <Slider label={t3('Thời điểm', 'Point in time', '时间点')} value={at} min={1} max={54} onChange={setAt} display={month(at)} hint={t3(`${big(avgNew)} token mới mỗi tháng`, `${big(avgNew)} new tokens a month`, `每月新增 ${big(avgNew)} 枚`)} />
          <Slider label={t3('Phí thu mỗi tháng', 'Fees per month', '每月手续费')} value={fees / 1e6} min={0} max={20} step={0.1} onChange={(v) => setFees(v * 1e6)} display={usd(fees)} />
          <Slider label={t3('Phần phí cho người giữ token', 'Fees going to holders', '分给持有者比例')} value={sharePct} min={0} max={100} step={5} onChange={setShare} display={pc(sharePct, 0)} />
          <Slider label={t3('Token mới bị bán', 'New tokens sold', '新代币卖出比例')} value={sellPct} min={0} max={100} step={5} onChange={setSell} display={pc(sellPct, 0)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Mua lại mỗi tháng', 'Bought back per month', '每月回购')} value={usd(r.back)} />
          <Stat label={t3('Token mới bán ra mỗi tháng', 'New tokens sold per month', '每月新币抛售')} value={usd(r.sell)} />
          <Stat label={t3('Mức bù', 'Coverage', '覆盖率')} value={Number.isFinite(r.coverage) ? p100(r.coverage, 0) : '—'} tone={r.coverage >= 1 ? 'good' : 'bad'} />
          <Stat label={t3('Phí cần để bù đủ', 'Fees needed to break even', '持平所需手续费')} value={Number.isFinite(r.feesNeeded) ? usd(r.feesNeeded) : '—'} hint={t3('mỗi tháng', 'per month', '每月')} />
        </div>
        <Note tone={r.coverage >= 1 ? 'good' : 'warn'}>
          {r.coverage >= 1
            ? t3('Lực mua từ phí đủ bù lượng token mới bị bán. Nếu phí giữ được, áp lực ròng nghiêng về phía mua.', 'Buying from fees covers the new tokens being sold. If fees hold up, net pressure leans towards buying.', '手续费带来的买盘足以抵消新币抛售。若手续费能维持，净压力偏向买方。')
            : t3(`Mua lại chỉ bù được ${p100(r.coverage, 0)} lượng bán. Phần còn lại phải có người mua mới gánh.`, `Buybacks cover only ${p100(r.coverage, 0)} of the selling. New buyers must absorb the rest.`, `回购只抵消 ${p100(r.coverage, 0)} 的抛售，其余须由新买家承接。`)}
        </Note>
        <Panel title={t3('Số tiền đó dùng cách nào?', 'How is that money used?', '这笔钱怎么用？')}>
          <Seg<Use> value={use} onChange={setUse} options={[{ id: 'burn', label: t3('Mua lại rồi đốt', 'Buy back and burn', '回购并销毁') }, { id: 'pay', label: t3('Chia cho người stake', 'Pay stakers', '分给质押者') }, { id: 'hold', label: t3('Giữ trong ngân khố', 'Keep in treasury', '留在国库') }]} />
          <div className="mt-3 space-y-3">
            {use === 'burn' && (
              <>
                <LineChart
                  series={[
                    { points: path.map((p) => [p.t, p.none]), color: C.amber, label: t3('Không mua lại', 'No buyback', '无回购'), dashed: true },
                    { points: path.map((p) => [p.t, p.burn]), color: C.green, label: t3('Mua lại rồi đốt', 'Buy back and burn', '回购并销毁') },
                  ]}
                  xFmt={int}
                  yFmt={(v) => big(v)}
                  ariaLabel={t3('Lượng lưu hành 36 tháng', 'Circulating supply over 36 months', '36 个月流通量')}
                />
                <p className="text-[11px] text-ink-500">{t3('Trục ngang: tháng kể từ thời điểm đã chọn. Trục đứng: token lưu hành, giả định giá và tốc độ mở khóa không đổi.', 'Horizontal: months from the chosen point. Vertical: circulating tokens, assuming a constant price and unlock pace.', '横轴：自所选时间点起的月数。纵轴：流通代币，假设价格与解锁速度不变。')}</p>
                <p className="text-sm">{t3(`Mỗi tháng đốt ${big(r.burnTokens)} token, tức ${p100(bPct, 2)} lượng lưu hành. Phần của mỗi người còn lại tăng đúng chừng đó.`, `Each month burns ${big(r.burnTokens)} tokens, or ${p100(bPct, 2)} of circulating supply. Everyone else’s share grows by about as much.`, `每月销毁 ${big(r.burnTokens)} 枚，占流通量 ${p100(bPct, 2)}，其余持有者的份额相应增加。`)}</p>
              </>
            )}
            {use === 'pay' && <p className="text-sm">{t3(`Người giữ nhận ${pc(r.yieldPct)} một năm bằng tiền thật từ phí, không phải token in thêm. Vốn hóa hiện bằng ${Number.isFinite(r.payback) ? fmtNum(r.payback, 0) : '∞'} năm dòng tiền này.`, `Holders receive ${pc(r.yieldPct)} a year in real fee income, not freshly minted tokens. Market cap equals ${Number.isFinite(r.payback) ? fmtNum(r.payback, 0) : '∞'} years of this cash flow.`, `持有者每年获得 ${pc(r.yieldPct)} 的真实手续费收入，而非增发代币。当前市值相当于 ${Number.isFinite(r.payback) ? fmtNum(r.payback, 0) : '∞'} 年的该现金流。`)}</p>}
            {use === 'hold' && <p className="text-sm">{t3(`Sau 12 tháng ngân khố có thêm ${usd(r.back * 12)}. Người giữ token chưa nhận gì ngay; giá trị tùy vào việc cộng đồng quyết chi khoản này thế nào.`, `After 12 months the treasury holds an extra ${usd(r.back * 12)}. Holders get nothing yet; the value depends on how the community decides to spend it.`, `12 个月后国库增加 ${usd(r.back * 12)}。持有者暂无所得，价值取决于社区如何使用这笔资金。`)}</p>}
          </div>
        </Panel>
        <Formula>{t3('Mức bù = phí × phần chia ÷ (token mới × giá × tỷ lệ bán)\nLợi suất = phí chia cho người giữ một năm ÷ vốn hóa', 'Coverage = fees × holders’ share ÷ (new tokens × price × share sold)\nYield = yearly fees to holders ÷ market cap', '覆盖率 = 手续费 × 分配比例 ÷（新币 × 价格 × 卖出比例）\n收益率 = 年度分配手续费 ÷ 市值')}</Formula>
        <TryIt>{t3('Kéo thời điểm từ tháng 6 tới tháng 40 mà giữ nguyên phí. Mức bù thay đổi vì điều gì? Tìm mức phí thấp nhất để không tháng nào dưới 100%.', 'Move the point in time from month 6 to 40 with fees unchanged. What drives the change in coverage? Find the lowest fee level that never drops below 100%.', '在手续费不变时把时间点从第 6 个月移到第 40 个月。覆盖率因何变化？找出使覆盖率始终不低于 100% 的最低手续费。')}</TryIt>
      </SectionCard>
      <SectionCard title={t3('Hai trường hợp thật', 'Two real cases', '两个真实案例')}>
        <div className="grid lg:grid-cols-2 gap-3">
          <Panel title="Hyperliquid (HYPE)">
            <p className="text-sm leading-relaxed">{t3(`Theo hồ sơ Blockworks, tới tháng 8/2026 quỹ hỗ trợ đã mua lại khoảng ${big(HYPE.repurchased, 0)} HYPE với chừng ${usd(HYPE.spent)}, phần lớn từ phí giao dịch. Ngày 24/12/2025 validator biểu quyết coi khoảng 37 triệu HYPE trong quỹ là đã đốt. Để so sánh, lịch mở khóa của đội ngũ là 9,92 triệu HYPE mỗi tháng, nên tổng mua lại tới nay bằng khoảng ${fmtNum(HYPE.repurchased / HYPE.monthlyUnlock, 1)} tháng mở khóa theo lịch.`, `According to Blockworks’ filing, by August 2026 the Assistance Fund had bought back about ${big(HYPE.repurchased, 0)} HYPE for roughly ${usd(HYPE.spent)}, mostly from trading fees. On 24 December 2025 validators voted to treat about 37 million HYPE in the fund as burned. For scale, the contributors’ schedule unlocks 9.92 million HYPE a month, so all buybacks so far equal about ${fmtNum(HYPE.repurchased / HYPE.monthlyUnlock, 1)} months of scheduled unlocks.`, `据 Blockworks 披露文件，截至 2026 年 8 月，援助基金已用约 ${usd(HYPE.spent)} 回购约 ${big(HYPE.repurchased, 0)} 枚 HYPE，资金主要来自交易手续费。2025 年 12 月 24 日，验证者投票将基金中约 3700 万枚 HYPE 视为已销毁。相比之下，贡献者每月按计划解锁 992 万枚，因此迄今回购总量约等于 ${fmtNum(HYPE.repurchased / HYPE.monthlyUnlock, 1)} 个月的计划解锁。`)}</p>
          </Panel>
          <Panel title="Uniswap (UNI)">
            <p className="text-sm leading-relaxed">{t3(`Ngày 28/12/2025 Uniswap đốt ${big(UNI_BURN.tokens, 0)} UNI, trị giá khoảng ${usd(UNI_BURN.usd, 0)}, lấy từ ngân khố, và bật thu phí để đốt tiếp. Phần đốt một lần không rút bớt token đang mua bán vì chúng vốn nằm trong ngân khố. Phần đốt bằng phí mới là lực mua thật, và nó lớn hay nhỏ tùy vào lượng giao dịch.`, `On 28 December 2025 Uniswap burned ${big(UNI_BURN.tokens, 0)} UNI worth about ${usd(UNI_BURN.usd, 0)} from its treasury and switched on fees to fund further burns. The one-off burn removed no tokens from trading, since they were in the treasury. The fee-funded burn is the real buying force, and its size depends on trading activity.`, `2025 年 12 月 28 日，Uniswap 从国库销毁 ${big(UNI_BURN.tokens, 0)} 枚 UNI，价值约 ${usd(UNI_BURN.usd, 0)}，并开启手续费用于持续销毁。一次性销毁并未减少正在交易的代币，因为它们原本在国库中。由手续费支持的销毁才是真正的买盘，其规模取决于交易活跃度。`)}</p>
          </Panel>
        </div>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.value} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7 ─────────────── */

type FPreset = 'boom' | 'late' | 'early' | 'fun';
const FP: Record<FPreset, { name: Tri; x: FaucetInput }> = {
  boom: { name: T('Để mặc', 'Do nothing', '放任不管'), x: FAUCET_DEFAULT },
  late: { name: T('Cắt thưởng muộn', 'Cut rewards late', '太晚减产'), x: { ...FAUCET_DEFAULT, cutMonth: 14 } },
  early: { name: T('Cắt thưởng sớm', 'Cut rewards early', '尽早减产'), x: { ...FAUCET_DEFAULT, cutMonth: 6 } },
  fun: { name: T('Chơi vì vui', 'Play for fun', '为乐趣而玩'), x: { ...FAUCET_DEFAULT, mint: 60, sink: 40, fun: 60 } },
};
const FP_IDS = Object.keys(FP) as FPreset[];

export const FaucetLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [x, setX] = useState<FaucetInput>(FAUCET_DEFAULT);
  const set = (p: Partial<FaucetInput>) => setX((s) => ({ ...s, ...p }));
  const rows = useMemo(() => faucetSink(x), [x]);
  const last = rows[rows.length - 1];
  const top = rows.reduce((m, r) => (r.price > m.price ? r : m), rows[0]);
  const crowd = rows.reduce((m, r) => (r.users > m.users ? r : m), rows[0]);
  const dead = rows.find((r) => r.t > crowd.t && r.users < crowd.users * 0.2);
  const active = FP_IDS.find((k) => JSON.stringify(FP[k].x) === JSON.stringify(x));
  useEffect(() => {
    onSummary(`Game economy: ${x.mint} tokens minted per player per day, ${x.sink} spent by existing players, entry costs ${x.entry} tokens, ${x.fun}% play for fun, emission cut ${x.cutMonth ? `${x.cutPct}% in month ${x.cutMonth}` : 'none'}. Price from $${FAUCET_START_PRICE}, peak $${top.price.toFixed(3)} in month ${top.t}, $${last.price.toFixed(4)} at month ${last.t}. Players peak ${Math.round(crowd.users)} in month ${crowd.t}, end ${Math.round(last.users)}.`);
  }, [x, top, last, crowd, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={t3('Vòi chảy ra, cống xả vào', 'Faucets pour in, sinks drain out', '水龙头注入，排水口消耗')}>
        <p>{t3('Trong game kiếm tiền, vòi là token thưởng cho người chơi, cống là chỗ họ phải tiêu token. Khi đang tăng nhanh, người mới mua token để vào cuộc nên giá đứng vững. Khi hết người mới, vòi vẫn chảy mà không còn ai mua.', 'In a play-to-earn game the faucet is the reward paid to players and the sink is where they must spend tokens. While growth is fast, newcomers buy tokens to enter and the price holds. When arrivals stop, the faucet keeps running and nobody buys.', '在“边玩边赚”游戏中，水龙头是发给玩家的奖励，排水口是他们必须花费代币之处。增长迅速时，新玩家买入代币入场，价格得以支撑。新人枯竭后，水龙头仍在流，却没人再买。')}</p>
      </Explain>
      <SectionCard title={t3('Hai năm của một game kiếm tiền', 'Two years of a play-to-earn game', '一款“边玩边赚”游戏的两年')} icon={<Droplets className="w-5 h-5 text-[#854D0E] dark:text-amber-400" />}>
        <Seg value={active ?? 'own'} onChange={(id) => id !== 'own' && setX(FP[id as FPreset].x)} options={[...FP_IDS.map((id) => ({ id: id as string, label: tx(FP[id].name) })), ...(active ? [] : [{ id: 'own', label: t3('Của bạn', 'Yours', '你的设置') }])]} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <Slider label={t3('Thưởng mỗi người mỗi ngày', 'Reward per player per day', '每人每日奖励')} value={x.mint} min={0} max={200} step={5} onChange={(v) => set({ mint: v })} display={fmtNum(x.mint, 0)} hint={t3('token từ vòi', 'tokens from the faucet', '水龙头代币')} />
          <Slider label={t3('Người chơi cũ tiêu mỗi ngày', 'Existing players spend per day', '老玩家每日消费')} value={x.sink} min={0} max={150} step={5} onChange={(v) => set({ sink: v })} display={fmtNum(x.sink, 0)} hint={t3('token vào cống', 'tokens into the sink', '进入排水口')} />
          <Slider label={t3('Người mới phải mua', 'Newcomers must buy', '新玩家须购买')} value={x.entry} min={0} max={12000} step={250} onChange={(v) => set({ entry: v })} display={fmtNum(x.entry, 0)} hint={t3('token để vào cuộc', 'tokens to enter', '入场代币')} />
          <Slider label={t3('Chơi vì vui', 'Playing for fun', '为乐趣而玩')} value={x.fun} min={0} max={100} step={5} onChange={(v) => set({ fun: v })} display={pc(x.fun, 0)} hint={t3('lúc bắt đầu, tiêu gấp đôi người khác', 'at the start; they spend twice as much', '初始比例，消费为他人两倍')} />
          <Slider label={t3('Cắt thưởng từ tháng', 'Cut rewards from month', '减产起始月')} value={x.cutMonth} min={0} max={24} onChange={(v) => set({ cutMonth: v })} display={x.cutMonth ? String(x.cutMonth) : t3('không cắt', 'never', '不减产')} />
          <Slider label={t3('Cắt bao nhiêu', 'Size of the cut', '减产幅度')} value={x.cutPct} min={0} max={95} onChange={(v) => set({ cutPct: v })} display={pc(x.cutPct, 0)} />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={t3('Giá cao nhất', 'Peak price', '最高价')} value={price(top.price)} hint={month(top.t)} />
          <Stat label={t3('Giá sau 24 tháng', 'Price after 24 months', '24 个月后价格')} value={price(last.price)} hint={t3(`${fmtNum((last.price / top.price - 1) * 100, 0)}% so với đỉnh`, `${fmtNum((last.price / top.price - 1) * 100, 0)}% from peak`, `较峰值 ${fmtNum((last.price / top.price - 1) * 100, 0)}%`)} tone={last.price < top.price * 0.3 ? 'bad' : 'good'} />
          <Stat label={t3('Đông người chơi nhất', 'Most players', '玩家峰值')} value={big(crowd.users)} hint={month(crowd.t)} />
          <Stat label={t3('Người chơi sau 24 tháng', 'Players after 24 months', '24 个月后玩家')} value={big(last.users)} tone={last.users < crowd.users * 0.3 ? 'bad' : 'good'} />
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Panel title={t3('Giá token (USD)', 'Token price (USD)', '代币价格（美元）')}>
            <LineChart series={[{ points: rows.map((r) => [r.t, r.price]), color: C.blue, label: t3('Giá', 'Price', '价格') }]} vMarkers={x.cutMonth ? [{ x: x.cutMonth, label: t3('cắt thưởng', 'cut', '减产') }] : []} xFmt={int} yFmt={(v) => fmtNum(v, 3)} ariaLabel={t3('Giá token theo tháng', 'Token price by month', '各月代币价格')} />
          </Panel>
          <Panel title={t3('Người chơi', 'Players', '玩家数')}>
            <LineChart series={[{ points: rows.map((r) => [r.t, r.users]), color: C.violet, label: t3('Tất cả', 'All', '全部') }, { points: rows.map((r) => [r.t, r.users - r.earners]), color: C.green, label: t3('Chơi vì vui', 'For fun', '为乐趣'), dashed: true }]} xFmt={int} yFmt={(v) => big(v)} ariaLabel={t3('Người chơi theo tháng', 'Players by month', '各月玩家数')} />
          </Panel>
        </div>
        <Panel title={t3('Vòi và cống mỗi tháng', 'Faucet and sink per month', '每月注入与消耗')}>
          <LineChart series={[{ points: rows.slice(1).map((r) => [r.t, r.minted]), color: C.red, label: t3('Token phát ra', 'Minted', '发行') }, { points: rows.slice(1).map((r) => [r.t, r.burned]), color: C.teal, label: t3('Token bị tiêu', 'Spent', '消耗') }]} xFmt={int} yFmt={(v) => big(v)} ariaLabel={t3('Token phát ra và bị tiêu theo tháng', 'Tokens minted and spent by month', '各月发行与消耗代币')} />
        </Panel>
        <Note tone={dead ? 'warn' : 'info'}>
          {dead
            ? t3(`Người chơi đông nhất ở tháng ${crowd.t}, tới tháng ${dead.t} đã mất hơn 80%. Giá đạt đỉnh trước đó, ở tháng ${top.t}.`, `Players peaked in month ${crowd.t} and by month ${dead.t} more than 80% had gone. The price peaked earlier, in month ${top.t}.`, `玩家在第 ${crowd.t} 个月达到峰值，到第 ${dead.t} 个月已流失逾 80%。价格更早在第 ${top.t} 个月见顶。`)
            : t3('Nền kinh tế này còn sống sau 2 năm. Nhìn biểu đồ vòi và cống: hai đường gần nhau thì giá mới đứng.', 'This economy survives two years. Look at the faucet and sink chart: the price holds only when the two lines stay close.', '该经济体两年后仍存活。看注入与消耗图：两条线接近时价格才稳。')}
        </Note>
        <Assumption>{t3(`Mô hình tự dựng, không phải số của game nào: bắt đầu 100.000 người, tối đa 3 triệu, người chơi vì tiền thấy đáng công khi kiếm khoảng ${FAUCET_WAGE} USD một tháng.`, `This is our own model, not data from any game: it starts with 100,000 players, caps at 3 million, and earners find it worthwhile at about $${FAUCET_WAGE} a month.`, `此为自建模型，并非任何游戏的数据：起始 10 万玩家，上限 300 万，为钱而来的玩家月收入约 ${FAUCET_WAGE} 美元才觉得值得。`)}</Assumption>
        <TryIt>{t3('Từ mẫu “Để mặc”, chỉ được đổi một thanh kéo. Thanh nào giúp giá sau 24 tháng cao nhất?', 'From “Do nothing”, change a single slider. Which one leaves the highest price after 24 months?', '从“放任不管”开始，只改一个滑块。哪一个能让 24 个月后的价格最高？')}</TryIt>
      </SectionCard>
      <SectionCard title={t3('Bài học thật: SLP của Axie Infinity', 'The real case: Axie Infinity’s SLP', '真实案例：Axie Infinity 的 SLP')}>
        <FactTable
          head={[t3('Mốc', 'When', '时间'), t3('Chuyện gì', 'What happened', '事件')]}
          rows={[
            [t3('Tháng 7/2021', 'July 2021', '2021 年 7 月'), t3('SLP đạt đỉnh 0,39 USD', 'SLP peaks at $0.39', 'SLP 达到峰值 0.39 美元')],
            [t3('Tháng 11/2021', 'November 2021', '2021 年 11 月'), t3(`phát ra ${SLP.mint[0]} đến ${SLP.mint[1]} triệu, tiêu ${SLP.burn[0]} đến ${SLP.burn[1]} triệu SLP mỗi ngày; 2,5 triệu người chơi`, `${SLP.mint[0]}–${SLP.mint[1]} million minted and ${SLP.burn[0]}–${SLP.burn[1]} million burned a day; 2.5 million players`, `每日发行 1 至 2 亿枚，消耗 5000 万至 1 亿枚；250 万玩家`)],
            [t3('Đầu tháng 2/2022', 'Early February 2022', '2022 年 2 月初'), t3(`giá còn khoảng 0,01 USD; nhà phát hành cắt ${SLP.cut}% lượng phát ra`, `price at about $0.01; the developer cuts issuance by ${SLP.cut}%`, `价格约 0.01 美元；开发商减产 ${SLP.cut}%`)],
            [t3('Tháng 4/2022', 'April 2022', '2022 年 4 月'), t3('còn 1,2 triệu người chơi mỗi ngày', '1.2 million daily players remain', '日活玩家剩 120 万')],
          ]}
        />
        <p className="text-xs text-ink-500">{t3('Giá: CoinDesk. Lượng phát và tiêu: Naavik. Người chơi: The Block dẫn Sky Mavis. Các nguồn lệch nhau chút ít về đỉnh giá.', 'Price: CoinDesk. Minting and burning: Naavik. Players: The Block citing Sky Mavis. Sources differ slightly on the peak price.', '价格：CoinDesk。发行与消耗：Naavik。玩家：The Block 引述 Sky Mavis。各来源对峰值价格略有出入。')} {t3(`Từ đỉnh tới đầu tháng 2/2022, giá chỉ còn khoảng 1/${fmtNum(SLP.peak / SLP.later, 0)}.`, `From the peak to early February 2022 the price shrank by a factor of about ${fmtNum(SLP.peak / SLP.later, 0)}.`, `从峰值到 2022 年 2 月初，价格缩水约 ${fmtNum(SLP.peak / SLP.later, 0)} 倍。`)}</p>
      </SectionCard>
      <TriQuiz items={TK_QUIZZES.faucet} onPass={onPass} done={done} />
    </div>
  );
};
