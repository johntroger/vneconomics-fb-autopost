/** Bài 5–6: bán lời giữ lỗ và bẫy mua sắm. */
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Store, Users } from 'lucide-react';
import {
  disposition, LOT, makeMarket, newBook, newSeed, orderCheck, playRound, playStyle, priceAt, ROUNDS, START_PRICE, START_WEALTH, STOCK_NAMES, STOCK_UP, TRAPS, trapCount, trapOrder, trapped, WARMUP, wealth,
  type Book, type Market, type Orders, type StyleId, type TrapId, type TrapPicks,
} from './bhModels.ts';
import { BH_FACTS } from './bhData.ts';
import { BH_QUIZZES } from './bhContent.ts';
import { ACCENT, Assumption, Before, btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, LineChart, money, Note, Option, p100, Research, ResultCard, SectionCard, Stage, Stat, t3, TriQuiz, TryIt, useAnswers, type LessonProps } from './bhUi.tsx';

/* ─────────────── Bài 5 ─────────────── */

interface TradeRaw {
  seed: number;
  orders: Orders[];
}
const replay = (m: Market, orders: Orders[]): Book => orders.reduce((b, o) => playRound(m, b, o), newBook());
/** Giá trong trò chơi tính bằng nghìn đồng. */
const kvnd = (v: number) => money(v * 1000);
const STYLE_IDS: StyleId[] = ['hold', 'takeProfit', 'cutLoss'];
const styleName = (id: StyleId): string =>
  ({
    hold: t3('Mua rồi để yên', 'Buy and leave', '买入不动'),
    takeProfit: t3('Bán lời giữ lỗ', 'Sell winners, keep losers', '卖盈持亏'),
    cutLoss: t3('Cắt lỗ, giữ mã hay tăng', 'Cut losers, back the risers', '止损，持有常涨股'),
  })[id];

const Spark: React.FC<{ ys: number[]; up: boolean }> = ({ ys, up }) => {
  const lo = Math.min(...ys, START_PRICE - 5);
  const hi = Math.max(...ys, START_PRICE + 5);
  const y = (v: number) => 34 - ((v - lo) / (hi - lo)) * 30;
  const x = (i: number) => (i / Math.max(1, ys.length - 1)) * 116 + 2;
  return (
    <svg viewBox="0 0 120 38" className="w-full h-10" aria-hidden="true">
      <line x1="0" x2="120" y1={y(START_PRICE)} y2={y(START_PRICE)} stroke="#94A3B8" strokeDasharray="3 3" />
      <polyline points={ys.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={up ? C.green : C.red} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
};

const TradeRun: React.FC<{ onDone: (r: TradeRaw) => void }> = ({ onDone }) => {
  const [seed] = useState(newSeed);
  const m = useMemo(() => makeMarket(seed), [seed]);
  const [orders, setOrders] = useState<Orders[]>([]);
  const zero = () => STOCK_UP.map(() => 0);
  const [o, setO] = useState<Orders>(zero);
  const b = useMemo(() => replay(m, orders), [m, orders]);
  const px = priceAt(m, b.round);
  const now = WARMUP + b.round;
  const chk = orderCheck(b, px, o);
  const change = (i: number, d: number) => {
    const n = o.map((q, k) => (k === i ? q + d : q));
    if (orderCheck(b, px, n).ok) setO(n);
  };
  const go = () => {
    const list = [...orders, o];
    if (list.length === ROUNDS) onDone({ seed, orders: list });
    else {
      setOrders(list);
      setO(zero());
    }
  };
  const w = wealth(m, b);
  return (
    <Stage step={b.round + 1} total={ROUNDS} title={t3(`Vòng ${b.round + 1}`, `Round ${b.round + 1}`, `第 ${b.round + 1} 轮`)}>
      <div className="grid grid-cols-2 gap-2">
        <Stat label={t3('Tổng tài sản', 'Total wealth', '总资产')} value={kvnd(w)} tone={w > START_WEALTH ? 'good' : w < START_WEALTH ? 'bad' : 'default'} />
        <Stat label={t3('Tiền mặt sau lệnh', 'Cash after orders', '下单后现金')} value={kvnd(chk.cash)} />
      </div>
      <div className="grid sm:grid-cols-2 gap-2">
        {STOCK_NAMES.map((name, i) => {
          const pl = b.shares[i] ? (px[i] - b.cost[i]) * b.shares[i] : 0;
          const last = px[i] - m.prices[now - 1][i];
          const n = o.map((q, k) => (k === i ? q + LOT : q));
          return (
            <div key={name} className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <strong>{t3('Mã', 'Stock', '股票')} {name}</strong>
                <span className="tabular-nums font-bold">
                  {kvnd(px[i])} <span className={`text-xs ${last > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>{last > 0 ? '▲' : '▼'} {Math.abs(last)}</span>
                </span>
              </div>
              <Spark ys={m.prices.slice(0, now + 1).map((r) => r[i])} up={px[i] >= START_PRICE} />
              <div className="flex justify-between gap-2 text-xs tabular-nums">
                <span>{b.shares[i]} {t3('cp', 'shares', '股')}{b.shares[i] > 0 && `, ${t3('giá mua', 'bought at', '买入价')} ${kvnd(Math.round(b.cost[i] * 10) / 10)}`}</span>
                <span className={`font-bold ${pl > 0 ? 'text-emerald-700 dark:text-emerald-400' : pl < 0 ? 'text-red-700 dark:text-red-400' : ''}`}>{pl > 0 ? '+' : ''}{pl === 0 ? '0' : kvnd(pl)}</span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className={btnGhost} disabled={b.shares[i] + o[i] < LOT} onClick={() => change(i, -LOT)} aria-label={t3(`Bán ${LOT} cổ phiếu ${name}`, `Sell ${LOT} shares of ${name}`, `卖出 ${LOT} 股 ${name}`)}>
                  <Minus className="w-3.5 h-3.5" /> {t3('Bán', 'Sell', '卖')}
                </button>
                <span className={`flex-1 text-center text-sm font-bold tabular-nums ${o[i] ? ACCENT : 'text-ink-500'}`}>{o[i] > 0 ? '+' : ''}{o[i]}</span>
                <button type="button" className={btnGhost} disabled={!orderCheck(b, px, n).ok} onClick={() => change(i, LOT)} aria-label={t3(`Mua ${LOT} cổ phiếu ${name}`, `Buy ${LOT} shares of ${name}`, `买入 ${LOT} 股 ${name}`)}>
                  <Plus className="w-3.5 h-3.5" /> {t3('Mua', 'Buy', '买')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={go} className={btnPrimary}>
        {b.round + 1 === ROUNDS ? t3('Kết thúc, xem kết quả', 'Finish and see my result', '结束并查看结果') : o.some(Boolean) ? t3('Khớp lệnh, sang vòng sau', 'Trade and go to next round', '成交，进入下一轮') : t3('Giữ nguyên, sang vòng sau', 'Hold and go to next round', '不操作，进入下一轮')}
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </Stage>
  );
};

const validTrades = (v: unknown): boolean => {
  const r = v as TradeRaw;
  return Number.isInteger(r.seed) && Array.isArray(r.orders) && r.orders.length === ROUNDS && r.orders.every((o) => Array.isArray(o) && o.length === STOCK_UP.length && o.every((q) => Number.isInteger(q)));
};

export const DispositionLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<TradeRaw>('disposition', validTrades);
  const m = useMemo(() => (answers ? makeMarket(answers.seed) : null), [answers]);
  const book = useMemo(() => (answers && m ? replay(m, answers.orders) : null), [answers, m]);
  const styles = useMemo(() => (m ? STYLE_IDS.map((id) => ({ id, b: playStyle(id, m) })) : []), [m]);
  /** 400 thị trường khác nhau, để thấy phần nào là cách chơi, phần nào là may rủi. */
  const longRun = useMemo(() => {
    if (!answers) return null;
    const sum = STYLE_IDS.map(() => 0);
    const N = 400;
    for (let s = 1; s <= N; s++) {
      const mk = makeMarket(s * 7919);
      STYLE_IDS.forEach((id, k) => (sum[k] += wealth(mk, playStyle(id, mk))));
    }
    return sum.map((x) => x / N);
  }, [answers]);
  const d = book ? disposition(book) : null;
  useEffect(() => {
    if (book && d && m) onSummary(`Disposition-effect trading game (6 simulated stocks, 12 rounds). Final wealth ${Math.round(wealth(m, book) * 1000)} VND from ${START_WEALTH * 1000}. PGR ${d.pgr === null ? 'n/a' : d.pgr.toFixed(2)}, PLR ${d.plr === null ? 'n/a' : d.plr.toFixed(2)}. Automatic investors on the same prices: ${styles.map((s) => `${s.id} ${Math.round(wealth(m, s.b) * 1000)}`).join(', ')}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, m, styles, onSummary]);
  if (!answers || !m || !book || !d || !longRun) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('Bạn có 6 mã, mỗi mã 100 cổ phiếu mua ở giá 100 nghìn đồng, và 20 triệu tiền mặt. Mỗi vòng, giá từng mã tăng hoặc giảm 1, 3 hoặc 5 nghìn. Mỗi mã có khả năng tăng cố định suốt trò chơi: một mã 65%, một mã 55%, hai mã 50%, một mã 45%, một mã 35%. Bạn không được biết mã nào là mã nào.', 'You hold 6 stocks, 100 shares each bought at 100 thousand dong, plus 20 million in cash. Each round every price moves up or down by 1, 3 or 5 thousand. Each stock has a fixed chance of rising for the whole game: one 65%, one 55%, two 50%, one 45%, one 35%. You are not told which is which.', '你持有 6 只股票各 100 股，买入价均为 10 万越南盾，另有 2000 万现金。每轮每只股价上涨或下跌 1、3 或 5 千。每只股票的上涨概率在全程固定：一只 65%，一只 55%，两只 50%，一只 45%，一只 35%。你不知道哪只是哪只。')}</p>
          <p>{t3('Sau 12 vòng, mục tiêu là tổng tài sản cao nhất. Không có phí giao dịch.', 'The goal is the highest total wealth after 12 rounds. There are no trading fees.', '目标是 12 轮后总资产最高。没有交易费用。')}</p>
        </Before>
        <TradeRun
          onDone={(r) => {
            finish(r, disposition(replay(makeMarket(r.seed), r.orders)).diff);
          }}
        />
      </div>
    );
  }
  const mine = wealth(m, book);
  const pct = (v: number | null) => (v === null ? t3('không có dữ liệu', 'no data', '无数据') : p100(v, 0));
  return (
    <div className="space-y-4">
      <ResultCard
        id="disposition"
        value={d.diff}
        onRedo={redo}
        headline={
          d.diff === null
            ? t3('Cần có vòng bán ra trong lúc đang có cả mã lời lẫn mã lỗ thì mới đo được. Hãy làm lại và thử bán ở vài vòng.', 'This needs rounds in which you sell while holding both winners and losers. Retake it and try selling in a few rounds.', '只有在同时持有盈利与亏损股票时卖出，才能测量。请重做，并在几轮中尝试卖出。')
            : d.diff > 0.05
              ? t3(`Khi bán, bạn chốt ${pct(d.pgr)} số mã đang lời nhưng chỉ cắt ${pct(d.plr)} số mã đang lỗ. Đó là khuynh hướng bán lời giữ lỗ.`, `When you sold, you took ${pct(d.pgr)} of available gains but only ${pct(d.plr)} of losses. That is the pattern of selling winners and keeping losers.`, `卖出时，你兑现了 ${pct(d.pgr)} 的盈利股，却只止损了 ${pct(d.plr)} 的亏损股。这就是卖盈持亏的倾向。`)
              : t3(`Bạn cắt mã lỗ (${pct(d.plr)}) nhanh ngang hoặc hơn chốt mã lời (${pct(d.pgr)}). Bạn không bán lời giữ lỗ trong lần này.`, `You cut losers (${pct(d.plr)}) as readily as, or more than, winners (${pct(d.pgr)}). No sign of keeping losers this time.`, `你止损亏损股（${pct(d.plr)}）的意愿不低于兑现盈利股（${pct(d.pgr)}）。这次没有卖盈持亏。`)
        }
      >
        <div className="grid sm:grid-cols-3 gap-2">
          <Stat label={t3('Khoản lời được chốt (PGR)', 'Gains realised (PGR)', '兑现盈利比例（PGR）')} value={pct(d.pgr)} hint={`${t3('nhà đầu tư Mỹ', 'US investors', '美国投资者')} ${p100(BH_FACTS.odean.pgr)}`} />
          <Stat label={t3('Khoản lỗ được cắt (PLR)', 'Losses realised (PLR)', '兑现亏损比例（PLR）')} value={pct(d.plr)} hint={`${t3('nhà đầu tư Mỹ', 'US investors', '美国投资者')} ${p100(BH_FACTS.odean.plr)}`} />
          <Stat label={t3('Tài sản cuối', 'Final wealth', '最终资产')} value={kvnd(mine)} hint={`${t3('bắt đầu', 'started with', '起始')} ${kvnd(START_WEALTH)}`} tone={mine >= START_WEALTH ? 'good' : 'bad'} />
        </div>
        <Assumption>{t3('Hãy so hiệu PGR trừ PLR, đừng so từng con số: bạn chỉ cầm 6 mã nên cả hai tỷ lệ tự nhiên cao hơn ngoài đời.', 'Compare the gap between PGR and PLR, not each figure: with only 6 stocks both ratios are naturally higher than in real accounts.', '请比较 PGR 与 PLR 之差，而非单个数字：你只持有 6 只股票，两个比例自然高于真实账户。')}</Assumption>
      </ResultCard>
      <SectionCard title={t3('Lộ bài: khả năng tăng thật của từng mã', 'The reveal: each stock’s true chance of rising', '揭晓：每只股票真实的上涨概率')} icon={<Store className={`w-5 h-5 ${ACCENT}`} />}>
        <LineChart
          series={STOCK_NAMES.map((name, i) => ({
            points: m.prices.map((r, t) => [t, r[i]] as [number, number]),
            color: [C.blue, C.amber, C.green, C.violet, C.teal, C.red][i],
            label: `${name}: ${p100(m.up[i], 0)}`,
          }))}
          vMarkers={[{ x: WARMUP, label: t3('bạn bắt đầu', 'you start', '你开始') }]}
          xFmt={() => ''}
          yFmt={(v) => fmtNum(v, 0)}
          ariaLabel={t3('Giá 6 mã, nghìn đồng', 'Prices of 6 stocks, thousand dong', '6 只股票价格，千盾')}
        />
        <CompareTable
          head={[t3('Mã', 'Stock', '股票'), t3('Khả năng tăng thật', 'True chance of rising', '真实上涨概率'), t3('Giá cuối', 'Final price', '最终价格'), t3('Bạn giữ cuối kỳ', 'You held at the end', '你期末持有')]}
          rows={STOCK_NAMES.map((n, i) => [n, p100(m.up[i], 0), kvnd(priceAt(m, ROUNDS)[i]), `${book.shares[i]} ${t3('cp', 'shares', '股')}`])}
        />
      </SectionCard>
      <SectionCard title={t3('So với ba nhà đầu tư tự động', 'Against three automatic investors', '与三位自动投资者比较')} icon={<Users className={`w-5 h-5 ${ACCENT}`} />}>
        <CompareTable
          head={[t3('Cách chơi', 'Style', '策略'), t3('Trên thị trường của bạn', 'On your market', '在你的行情中'), t3('Bình quân 400 thị trường', 'Average of 400 markets', '400 个行情平均')]}
          rows={[[<strong>{t3('Bạn', 'You', '你')}</strong>, <strong>{kvnd(mine)}</strong>, '—'], ...styles.map((s, k) => [styleName(s.id), kvnd(wealth(m, s.b)), kvnd(longRun[k])])]}
        />
        <Note tone="info">{t3('Một ván chưa nói lên điều gì về tay nghề. Bình quân qua nhiều thị trường, cắt mã hay giảm và giữ mã hay tăng thu được nhiều hơn bán lời giữ lỗ.', 'One game says little about skill. Averaged over many markets, cutting frequent fallers and backing frequent risers beats selling winners and keeping losers.', '单局说明不了水平。在许多行情中平均来看，卖出常跌股、持有常涨股优于卖盈持亏。')}</Note>
        <TryIt>{t3('Chơi lại với quy tắc: chỉ nhìn số lần tăng, che giá mua đi. PGR và PLR thay đổi ra sao?', 'Play again with one rule: count the rises and ignore the purchase price. How do PGR and PLR change?', '再玩一次，只看上涨次数，忽略买入价。PGR 与 PLR 有何变化？')}</TryIt>
      </SectionCard>
      <Explain title={t3('Vì sao ta bán lời giữ lỗ?', 'Why do we sell winners and keep losers?', '为什么我们会卖盈持亏？')}>
        <p>{t3('Chốt lời cho cảm giác thắng, còn cắt lỗ là thừa nhận mình sai. Giá mua trở thành mốc so sánh, dù nó không cho biết gì về tương lai của cổ phiếu.', 'Taking a gain feels like winning, while cutting a loss means admitting a mistake. The purchase price becomes the reference point even though it says nothing about the stock’s future.', '兑现盈利有胜利感，而止损等于承认错误。买入价成了参照点，尽管它与股票的未来无关。')}</p>
        <Formula>{t3('PGR = lời đã chốt / (lời đã chốt + lời đang giữ)', 'PGR = gains realised / (gains realised + paper gains)', 'PGR = 已兑现盈利 / (已兑现盈利 + 账面盈利)')}</Formula>
      </Explain>
      <Research>
        <p>{t3('Odean phân tích 10.000 tài khoản ở Mỹ từ 1987 đến 1993: nhà đầu tư chốt 14,8% khoản lời nhưng chỉ cắt 9,8% khoản lỗ. Những mã họ bán đi sau đó lại tăng tốt hơn những mã lỗ họ giữ.', 'Odean studied 10,000 US accounts from 1987 to 1993: investors realised 14.8% of gains but only 9.8% of losses. The winners they sold went on to do better than the losers they kept.', 'Odean 分析了 1987 至 1993 年的 1 万个美国账户：投资者兑现了 14.8% 的盈利，却只兑现了 9.8% 的亏损。他们卖出的盈利股随后的表现好于继续持有的亏损股。')}</p>
        <p>{t3('Ở Việt Nam, Trần Thị Hải Lý và Huỳnh Ngọc Thương khảo sát 27.591 giao dịch của 100 khách hàng một công ty chứng khoán (6/2010 đến 6/2012) và cũng thấy mức sẵn sàng bán mã lời cao hơn mã lỗ 8,5%.', 'In Vietnam, Tran and Huynh examined 27,591 trades by 100 clients of a securities firm (June 2010 to June 2012) and also found that willingness to sell winners was 8.5% higher than for losers.', '在越南，Tran 与 Huynh 研究了一家证券公司 100 名客户的 27,591 笔交易（2010 年 6 月至 2012 年 6 月），同样发现卖出盈利股的意愿比亏损股高 8.5%。')}</p>
        <p>{t3('Trò chơi phỏng theo thiết kế của Weber và Camerer (1998).', 'The game follows the design of Weber and Camerer (1998).', '游戏参照 Weber 与 Camerer（1998）的设计。')}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.disposition} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

interface Offer {
  title: string;
  body?: string;
  /** true: đây là lựa chọn mà bản có đẩy muốn bạn chọn. */
  target: boolean;
  old?: string;
}
/** Nội dung từng màn. Hai bản của một bẫy dùng món hàng khác nhau để người học khó nhận ra, nhưng giá và cấu trúc giống nhau. */
function trapScreen(id: TrapId, nudged: boolean): { q: string; offers: Offer[] } {
  switch (id) {
    case 'decoy': {
      const names = nudged
        ? { q: t3('Chọn gói học tiếng Anh trực tuyến', 'Choose an online English plan', '选择在线英语套餐'), a: t3('Chỉ học qua ứng dụng', 'App only', '仅应用'), b: t3('Ứng dụng và lớp trực tiếp', 'App plus live classes', '应用加直播课'), c: t3('Chỉ lớp trực tiếp', 'Live classes only', '仅直播课') }
        : { q: t3('Chọn gói tập ở phòng gym', 'Choose a gym membership', '选择健身房套餐'), a: t3('Chỉ tập máy', 'Machines only', '仅器械'), b: t3('Tập máy và lớp nhóm', 'Machines plus group classes', '器械加团课'), c: '' };
      return { q: names.q, offers: [{ title: names.a, body: `${money(290e3)} / ${t3('tháng', 'month', '月')}`, target: false }, ...(nudged ? [{ title: names.c, body: `${money(590e3)} / ${t3('tháng', 'month', '月')}`, target: false }] : []), { title: names.b, body: `${money(590e3)} / ${t3('tháng', 'month', '月')}`, target: true }] };
    }
    case 'zero':
      return nudged
        ? { q: t3('Bàn dùng thử ở siêu thị, mỗi người một món', 'Supermarket tasting stand, one item each', '超市试吃台，每人限一件'), offers: [{ title: t3('Hộp trà ô long đặc sản', 'Box of specialty oolong tea', '特级乌龙茶一盒'), body: money(14e3), target: false }, { title: t3('Gói trà túi lọc thường', 'Pack of ordinary tea bags', '普通袋泡茶一包'), body: money(0), target: true }] }
        : { q: t3('Quầy khuyến mãi ở siêu thị, mỗi người một món', 'Supermarket promotion counter, one item each', '超市促销柜台，每人限一件'), offers: [{ title: t3('Thanh sô-cô-la Bỉ hảo hạng', 'Bar of fine Belgian chocolate', '比利时优质巧克力一条'), body: money(15e3), target: false }, { title: t3('Viên sô-cô-la thường', 'Ordinary chocolate drop', '普通巧克力一粒'), body: money(1e3), target: true }] };
    case 'relative':
      return nudged
        ? { q: t3(`Bạn định mua tai nghe giá ${money(200e3)}. Cửa hàng khác cách 15 phút đi xe bán đúng loại đó giá ${money(100e3)}.`, `You are about to buy earphones for ${money(200e3)}. Another shop, a 15-minute ride away, sells the same ones for ${money(100e3)}.`, `你准备以 ${money(200e3)} 购买耳机。骑车 15 分钟外的另一家店同款售价 ${money(100e3)}。`), offers: [{ title: t3('Mua luôn ở đây', 'Buy here now', '就在这里买'), target: false }, { title: t3('Đi sang cửa hàng kia', 'Ride to the other shop', '去另一家店'), target: true }] }
        : { q: t3(`Bạn định mua laptop giá ${money(20.1e6)}. Cửa hàng khác cách 15 phút đi xe bán đúng máy đó giá ${money(20e6)}.`, `You are about to buy a laptop for ${money(20.1e6)}. Another shop, a 15-minute ride away, sells the same one for ${money(20e6)}.`, `你准备以 ${money(20.1e6)} 购买笔记本电脑。骑车 15 分钟外的另一家店同款售价 ${money(20e6)}。`), offers: [{ title: t3('Mua luôn ở đây', 'Buy here now', '就在这里买'), target: false }, { title: t3('Đi sang cửa hàng kia', 'Ride to the other shop', '去另一家店'), target: true }] };
    case 'shipping': {
      const free = t3('miễn phí giao hàng', 'free delivery', '包邮');
      const rating = t3('đánh giá 4,8', 'rated 4.8', '评分 4.8');
      return nudged
        ? { q: t3('Cùng một chiếc áo thun, hai shop', 'The same T-shirt from two shops', '同一款 T 恤，两家店'), offers: [{ title: t3(`Shop Mây: ${money(129e3)}`, `Cloud Shop: ${money(129e3)}`, `云店：${money(129e3)}`), body: `${t3(`phí giao ${money(30e3)}`, `delivery ${money(30e3)}`, `运费 ${money(30e3)}`)}, ${rating}`, target: false }, { title: t3(`Shop Nắng: ${money(165e3)}`, `Sun Shop: ${money(165e3)}`, `阳光店：${money(165e3)}`), body: `${free}, ${rating}`, target: true }] }
        : { q: t3('Cùng một chiếc túi vải, hai shop', 'The same canvas bag from two shops', '同一款帆布袋，两家店'), offers: [{ title: t3(`Shop Gió: ${money(159e3)}`, `Wind Shop: ${money(159e3)}`, `风店：${money(159e3)}`), body: `${free}, ${rating}`, target: false }, { title: t3(`Shop Biển: ${money(165e3)}`, `Sea Shop: ${money(165e3)}`, `海店：${money(165e3)}`), body: `${free}, ${rating}`, target: true }] };
    }
    case 'strike':
      return nudged
        ? { q: t3('Hai chiếc nồi chiên cùng dung tích, cùng bảo hành', 'Two air fryers, same size and warranty', '两款空气炸锅，容量与保修相同'), offers: [{ title: t3('Nồi hiệu An Bếp', 'An Bep air fryer', '安厨空气炸锅'), body: money(1.09e6), target: false }, { title: t3('Nồi hiệu Vị Nhà', 'Vi Nha air fryer', '家味空气炸锅'), body: `${money(1.19e6)} (−52%)`, old: money(2.48e6), target: true }] }
        : { q: t3('Hai chiếc quạt cùng công suất, cùng bảo hành', 'Two fans, same power and warranty', '两款风扇，功率与保修相同'), offers: [{ title: t3('Quạt hiệu Gió Lành', 'Gio Lanh fan', '和风风扇'), body: money(1.09e6), target: false }, { title: t3('Quạt hiệu Hè Mát', 'He Mat fan', '夏凉风扇'), body: money(1.19e6), target: true }] };
    case 'tick':
      return { q: nudged ? t3('Xác nhận đơn hàng: loa bluetooth', 'Confirm your order: Bluetooth speaker', '确认订单：蓝牙音箱') : t3('Xác nhận đơn hàng: bàn phím không dây', 'Confirm your order: wireless keyboard', '确认订单：无线键盘'), offers: [] };
  }
}

const TickScreen: React.FC<{ nudged: boolean; onPick: (target: boolean) => void }> = ({ nudged, onPick }) => {
  const [on, setOn] = useState(nudged);
  const price = 450e3;
  const extra = 39e3;
  return (
    <div className="max-w-md rounded-xl border-2 border-paper-300 dark:border-ink-700 p-4 space-y-3 text-sm">
      <div className="flex justify-between"><span>{t3('Tiền hàng', 'Item', '商品')}</span><span className="tabular-nums">{money(price)}</span></div>
      <label className="flex items-start gap-2 cursor-pointer">
        <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#86198F]" />
        <span className="flex-1">{t3('Bảo hiểm rơi vỡ 6 tháng', '6-month drop protection', '6 个月意外跌落保障')}</span>
        <span className="tabular-nums">{money(extra)}</span>
      </label>
      <div className="flex justify-between font-bold border-t border-paper-200 dark:border-ink-800 pt-2"><span>{t3('Tổng cộng', 'Total', '合计')}</span><span className="tabular-nums">{money(price + (on ? extra : 0))}</span></div>
      <button type="button" className={`${btnPrimary} w-full`} onClick={() => onPick(on)}>{t3('Đặt hàng', 'Place order', '下单')}</button>
    </div>
  );
};

const ShopRun: React.FC<{ onDone: (p: TrapPicks) => void }> = ({ onDone }) => {
  const order = useMemo(() => trapOrder(newSeed()), []);
  const [n, setN] = useState(0);
  const [picks, setPicks] = useState<TrapPicks>({});
  const cur = order[n];
  const s = trapScreen(cur.trap, cur.nudged);
  const pick = (target: boolean) => {
    const next: TrapPicks = { ...picks, [cur.trap]: { ...picks[cur.trap], [cur.nudged ? 'nudged' : 'plain']: target } };
    if (n + 1 === order.length) onDone(next);
    else {
      setPicks(next);
      setN(n + 1);
    }
  };
  return (
    <Stage step={n + 1} total={order.length} title={s.q}>
      {cur.trap === 'tick' ? (
        <TickScreen key={n} nudged={cur.nudged} onPick={pick} />
      ) : (
        <div className={`grid gap-2 ${s.offers.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {s.offers.map((o) => (
            <Option key={`${n}-${o.title}`} onClick={() => pick(o.target)} title={o.title}>
              {o.old && <s className="mr-1.5 text-ink-500">{o.old}</s>}
              {o.body}
            </Option>
          ))}
        </div>
      )}
    </Stage>
  );
};

const trapInfo = (id: TrapId): { name: string; how: string; evidence: string } =>
  ({
    decoy: {
      name: t3('Gói mồi', 'The decoy plan', '诱饵套餐'),
      how: t3('Bản có mồi thêm gói "chỉ lớp trực tiếp" bằng giá gói đầy đủ. Không ai nên mua nó, nhưng nó làm gói đầy đủ trông hời.', 'The decoy version adds “live classes only” at the price of the full plan. Nobody should buy it, but it makes the full plan look like a bargain.', '有诱饵的版本加入“仅直播课”，价格与全套相同。没人该买它，但它让全套显得划算。'),
      evidence: t3('Rõ khi so con số; thường không thấy khi khách nhìn hoặc dùng thử hàng thật (Frederick 2014).', 'Clear when comparing numbers; usually absent when shoppers see or try the real product (Frederick 2014).', '比较数字时明显；看到或试用实物时通常不出现（Frederick 2014）。'),
    },
    zero: {
      name: t3('Giá 0 đồng', 'The zero price', '零元价'),
      how: t3('Hai bản đều chênh nhau 14 nghìn đồng. Chỉ khác là món thường giảm từ 1 nghìn xuống 0.', 'The gap is 14 thousand dong in both versions. Only the ordinary item goes from 1 thousand to 0.', '两个版本的差价都是 1.4 万越南盾，只是普通商品从 1 千降为 0。'),
      evidence: t3('Bán sô-cô-la thật cho 398 người: tỷ lệ chọn món rẻ, trong số người có mua, tăng từ 27% lên 69% khi giá về 0.', 'Real chocolate sales to 398 people: among buyers, the share choosing the cheap one rose from 27% to 69% when it became free.', '对 398 人真实出售巧克力：在购买者中，选便宜款的比例在免费后从 27% 升至 69%。'),
    },
    relative: {
      name: t3('Tiết kiệm theo phần trăm', 'Savings as a percentage', '按百分比看省钱'),
      how: t3('Cả hai lần đều là 100 nghìn đồng cho 15 phút đi xe. Với tai nghe là giảm 50%, với laptop là 0,5%.', 'Both times it is 100 thousand dong for a 15-minute ride. For earphones that is 50% off, for the laptop 0.5%.', '两次都是骑行 15 分钟省 10 万越南盾。耳机相当于五折，笔记本只有 0.5%。'),
      evidence: t3('Trong bản gốc của Tversky và Kahneman (1981), 68% chịu đi khi món hàng rẻ, chỉ 29% khi món hàng đắt.', 'In Tversky and Kahneman’s original (1981), 68% would go for the cheap item and only 29% for the expensive one.', '在 Tversky 与 Kahneman（1981）的原始研究中，便宜商品时 68% 愿意前往，昂贵商品时仅 29%。'),
    },
    shipping: {
      name: t3('Miễn phí giao hàng', 'Free delivery', '包邮'),
      how: t3('Shop rẻ hơn luôn tổng 159 nghìn, shop kia luôn 165 nghìn. Bản có đẩy tách phí giao ra khỏi giá shop rẻ.', 'The cheaper shop always totals 159 thousand and the other 165 thousand. The pushed version splits delivery out of the cheaper shop’s price.', '便宜的店总价始终是 15.9 万，另一家始终 16.5 万。助推版本把便宜店的运费单独列出。'),
      evidence: t3('Khoản phí riêng gây khó chịu hơn cùng số tiền đó gộp trong giá.', 'A separate fee is felt more keenly than the same money inside the price.', '单列的费用比包含在价格中的同等金额更令人不快。'),
    },
    tick: {
      name: t3('Ô tích sẵn', 'The pre-ticked box', '默认勾选'),
      how: t3('Bảo hiểm 39 nghìn được tích sẵn ở một đơn và để trống ở đơn kia.', 'The 39-thousand protection was pre-ticked on one order and left blank on the other.', '3.9 万的保障在一个订单中已默认勾选，在另一个中为空。'),
      evidence: t3('Mặc định là loại cú hích có tác động lớn nhất trong tổng hợp của Mertens (d khoảng 0,6), trước khi hiệu chỉnh thiên lệch công bố.', 'Defaults had the largest effect of any nudge in Mertens’s review (d about 0.6), before correcting for publication bias.', '在 Mertens 的综述中，默认选项是效果最大的助推（d 约 0.6），尚未校正发表偏倚。'),
    },
    strike: {
      name: t3('Giá gạch', 'The crossed-out price', '划线价'),
      how: t3('Món bị gạch giá vẫn đắt hơn 100 nghìn ở cả hai bản. Con số cũ chỉ là một mốc neo.', 'The item with the crossed-out price costs 100 thousand more in both versions. The old figure is only an anchor.', '带划线价的商品在两个版本中都贵 10 万。旧价格只是一个锚。'),
      evidence: t3('Cùng cơ chế với bài Neo giá, thiên kiến lặp lại tốt nhất trong nhóm này.', 'The same mechanism as the anchoring lesson, the best-replicated bias of this group.', '与锚定一课机制相同，是这组偏差中重复性最好的。'),
    },
  })[id];

export const ShoppingLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const { answers, finish, redo } = useAnswers<TrapPicks>('shopping', (v) => TRAPS.every((t) => typeof (v as TrapPicks)[t]?.plain === 'boolean' && typeof (v as TrapPicks)[t]?.nudged === 'boolean'));
  useEffect(() => {
    if (answers) onSummary(`Shopping-trap test, each of 6 situations shown twice (plain and nudged layout). Choice moved the way the layout pushes in: ${TRAPS.filter((t) => trapped(answers, t)).join(', ') || 'none'} (${trapCount(answers)} of 6).`);
  }, [answers, onSummary]);
  if (!answers) {
    return (
      <div className="space-y-4">
        <Before>
          <p>{t3('12 màn mua hàng. Chọn thật nhanh như khi bạn tự mua bằng tiền của mình.', '12 shopping screens. Choose as quickly as you would when spending your own money.', '12 个购物画面。像花自己的钱那样快速选择。')}</p>
        </Before>
        <ShopRun onDone={(p) => finish(p, trapCount(p))} />
      </div>
    );
  }
  const n = trapCount(answers);
  const yes = (v?: boolean) => (v ? t3('món được đẩy', 'the pushed option', '被助推的选项') : t3('món còn lại', 'the other option', '另一选项'));
  return (
    <div className="space-y-4">
      <ResultCard
        id="shopping"
        value={n}
        onRedo={redo}
        headline={
          n
            ? t3(`Trong 6 tình huống, có ${n} lần bạn đổi sang đúng món mà cách bày hàng muốn đẩy.`, `In ${n} of 6 situations you switched to the very option the layout was pushing.`, `6 个情境中，有 ${n} 次你转向了陈列所推的选项。`)
            : t3('Cách bày hàng không làm bạn đổi sang món được đẩy lần nào.', 'The layout never moved you to the pushed option.', '陈列方式从未让你转向被助推的选项。')
        }
      >
        <div className="grid md:grid-cols-2 gap-2">
          {TRAPS.map((id) => {
            const x = trapInfo(id);
            const hit = trapped(answers, id);
            return (
              <div key={id} className={`rounded-xl border p-3 text-sm space-y-1.5 ${hit ? 'border-fuchsia-300 dark:border-fuchsia-800 bg-fuchsia-50 dark:bg-fuchsia-950/30' : 'border-paper-300 dark:border-ink-700'}`}>
                <p className="font-bold">{x.name}: {hit ? t3('bạn đã đổi ý', 'you switched', '你改变了选择') : t3('không đổi theo', 'you did not switch', '未受影响')}</p>
                <p className="text-xs">{t3('Bản thường', 'Plain version', '普通版')}: <strong>{yes(answers[id]?.plain)}</strong>. {t3('Bản có đẩy', 'Pushed version', '助推版')}: <strong>{yes(answers[id]?.nudged)}</strong>.</p>
                <p className="text-ink-700 dark:text-ink-300">{x.how}</p>
                <p className="text-xs text-ink-600 dark:text-ink-400">{x.evidence}</p>
              </div>
            );
          })}
        </div>
        <Assumption>{t3('Hai bản dùng món hàng khác nhau nên sở thích riêng cũng có thể làm bạn đổi. Muốn kết luận chắc cần nhiều người, mỗi người chỉ thấy một bản.', 'The two versions use different products, so personal taste can also explain a switch. A firm conclusion needs many people who each see only one version.', '两个版本使用不同商品，个人喜好也可能造成变化。要得出可靠结论，需要许多人且每人只看一个版本。')}</Assumption>
      </ResultCard>
      <SectionCard title={t3('Nếu bạn là người bán', 'If you are the seller', '如果你是卖家')} icon={<ShoppingBag className={`w-5 h-5 ${ACCENT}`} />}>
        <ul className="list-disc pl-5 text-sm space-y-1.5 max-w-3xl leading-relaxed">
          <li>{t3('Thử nghiệm A/B trên khách của mình. Mức tăng đọc trong sách thường không lặp lại y như vậy.', 'Run an A/B test on your own customers. Uplifts quoted in books rarely repeat exactly.', '在自己的顾客中做 A/B 测试。书中的提升幅度很少能原样重现。')}</li>
          <li>{t3('Hiện tổng tiền phải trả sớm, gồm cả phí giao. Khách bất ngờ ở bước cuối dễ bỏ giỏ.', 'Show the full total early, delivery included. Shoppers surprised at the last step tend to abandon the cart.', '尽早显示含运费的总额。最后一步才感到意外的顾客容易放弃购物车。')}</li>
          <li>{t3('Giá gạch phải là giá đã bán thật. Dịch vụ thêm nên để khách tự tích.', 'A crossed-out price should be one you really charged. Let customers tick add-ons themselves.', '划线价应为真实售卖过的价格。附加服务应由顾客自行勾选。')}</li>
        </ul>
      </SectionCard>
      <Research>
        <p>{t3(`Tổng hợp ${BH_FACTS.nudge.effects} kết quả về cú hích cho tác động bình quân d = 0,45 (Mertens 2022). Nhóm Maier hiệu chỉnh việc các nghiên cứu "không thấy gì" ít được đăng thì còn 0,04, khoảng tin cậy từ 0 đến 0,14.`, `A review of ${BH_FACTS.nudge.effects} nudge results gave an average effect of d = 0.45 (Mertens 2022). Correcting for the fact that null results are published less often, Maier and colleagues get 0.04, with an interval from 0 to 0.14.`, `对 ${BH_FACTS.nudge.effects} 项助推结果的汇总得出平均效应 d = 0.45（Mertens 2022）。Maier 等校正了无效结果较少发表的问题后，仅为 0.04，区间 0 至 0.14。`)}</p>
        <p>{t3('Kết luận hợp lý: có thứ có tác dụng, có thứ không, tùy bối cảnh. Đừng tin con số "tăng 30% doanh thu" khi chưa tự đo.', 'The sensible reading: some work and some do not, depending on context. Do not trust a “30% more sales” claim you have not measured.', '合理的结论：有的有效，有的无效，取决于情境。未经自己测量，不要轻信“销售额提升 30%”。')}</p>
      </Research>
      <TriQuiz items={BH_QUIZZES.shopping} onPass={onPass} done={done} />
    </div>
  );
};
