/** Bài 6–8: đấu giá kín, đấu giá đồng hồ, lời nguyền người thắng cuộc và chuyện bỏ cọc. */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Gavel, Landmark, Play, RotateCcw, Timer, Users } from 'lucide-react';
import { GT_QUIZZES } from './gtContent.ts';
import { SPECTRUM, THANH_OAI } from './gtData.ts';
import {
  ascendingOutcome, classLot, classValue, curseSize, descendingOutcome, drawCommon, expectedBidProfit, firstPriceBid, maxSpeculativeBid, normaliseCode, parseEntries, rng, sealedOutcome, simulateCurse, simulateRevenue, theoryRevenue, VALUE_MAX, walkProbability, type SealedFormat,
} from './gtModels.ts';
import { btnGhost, btnPrimary, C, CompareTable, Explain, fmtNum, Formula, inputCls, type LessonProps, LineChart, ModeSeg, newSeed, Note, p1, p2, Panel, type PlayMode, Secret, SectionCard, Seg, Slider, Stat, t3, textareaCls, TriQuiz, TryIt, you } from './gtUi.tsx';

const signed = (v: number, d = 0): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmtNum(Math.abs(v), d)}`;
const bidder = (i: number): string => (i === 0 ? you() : t3(`Người máy ${i}`, `Bot ${i}`, `机器人 ${i}`));

/* ─────────────── Phiên đấu giá của lớp ─────────────── */

const LOT_ERROR = 100;

const ClassAuction: React.FC<{ kind: 'private' | 'common' }> = ({ kind }) => {
  const [params] = useSearchParams();
  const [code, setCode] = useState(() => normaliseCode(params.get('ma') ?? '').slice(0, 20));
  const [round, setRound] = useState(1);
  const [seat, setSeat] = useState('');
  const [bids, setBids] = useState('');
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const no = Number(seat);
  const seatOk = Number.isInteger(no) && no >= 1 && no <= 500;
  const codeOk = normaliseCode(code).length >= 3;
  const max = kind === 'private' ? 1000 : 5000;
  const parsed = useMemo(() => parseEntries(bids, 0, max, true), [bids, max]);
  const lot = classLot(code, round, LOT_ERROR);
  const seatOf = (name: string): number | null => {
    const k = Number(name.replace(/^#/, ''));
    return Number.isInteger(k) && k >= 1 && k <= 500 ? k : null;
  };
  const worth = (name: string): number | null => {
    const k = seatOf(name);
    return k === null ? null : kind === 'private' ? classValue(code, k, round) : lot.signal(k);
  };
  const list = parsed.entries.map((e) => e.value);
  const results = (['first', 'second'] as SealedFormat[]).map((f) => ({ f, o: sealedOutcome(list, f) }));
  const topWorth = Math.max(...parsed.entries.map((e) => worth(e.name) ?? -1));
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?ma=${encodeURIComponent(normaliseCode(code))}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // trình duyệt chặn bộ nhớ tạm thì người dùng tự chép địa chỉ
    }
  };
  return (
    <SectionCard title={t3('Phiên đấu giá cho cả lớp', 'An auction for the whole class', '全班拍卖')} icon={<Users className="w-5 h-5 text-[#BE123C]" />}>
      <ol className="text-sm list-decimal pl-5 space-y-1">
        <li>{t3('Giảng viên đặt một mã, ví dụ KTS01, và cho mỗi sinh viên một số thứ tự.', 'The lecturer sets a code, such as KTS01, and gives each student a number.', '教师设定一个代码，例如 KTS01，并给每位学生一个编号。')}</li>
        <li>{kind === 'private' ? t3('Mỗi người nhập mã và số của mình để xem món hàng đáng bao nhiêu với riêng mình.', 'Each student enters the code and their number to see what the item is worth to them.', '每人输入代码与编号，查看物品对自己的价值。') : t3('Mỗi người nhập mã và số của mình để xem ước tính riêng về cùng một lô đất, sai lệch tối đa 100 triệu.', 'Each student enters the code and their number to see a private estimate of the same plot, off by up to 100 million.', '每人输入代码与编号，查看自己对同一地块的估计，误差最多 1 亿。')}</li>
        <li>{t3('Ghi giá bí mật rồi nộp. Giảng viên dán các phiếu vào ô bên phải.', 'Write a secret bid and hand it in. The lecturer pastes the bids on the right.', '秘密写下出价并提交。教师把出价粘贴到右侧。')}</li>
      </ol>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Panel title={t3('Sinh viên', 'Students', '学生')}>
          <div className="flex flex-wrap gap-2 items-end">
            <label className="text-xs font-semibold space-y-1">
              <span className="block">{t3('Mã lớp', 'Class code', '班级代码')}</span>
              <input className={`${inputCls} w-32 uppercase`} value={code} maxLength={20} onChange={(e) => { setCode(e.target.value); setOpen(false); }} />
            </label>
            <label className="text-xs font-semibold space-y-1">
              <span className="block">{t3('Số thứ tự', 'Your number', '编号')}</span>
              <input className={`${inputCls} w-24`} inputMode="numeric" value={seat} onChange={(e) => setSeat(e.target.value.replace(/\D/g, '').slice(0, 3))} />
            </label>
            <label className="text-xs font-semibold space-y-1">
              <span className="block">{t3('Phiên', 'Auction no.', '场次')}</span>
              <select className={inputCls} value={round} onChange={(e) => { setRound(Number(e.target.value)); setOpen(false); }}>
                {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <button type="button" className={btnGhost} onClick={copyLink} disabled={!codeOk}>
              <Copy className="w-3.5 h-3.5" /> {copied ? t3('Đã chép', 'Copied', '已复制') : t3('Chép đường dẫn', 'Copy link', '复制链接')}
            </button>
          </div>
          {codeOk && seatOk ? (
            <Secret
              key={`${code}|${round}|${no}`}
              label={kind === 'private' ? t3(`Giá trị của số ${no}`, `Value for number ${no}`, `${no} 号的价值`) : t3(`Ước tính của số ${no} (triệu đồng)`, `Estimate for number ${no} (million VND)`, `${no} 号的估计（百万越南盾）`)}
              value={fmtNum(kind === 'private' ? classValue(code, no, round) : lot.signal(no), 0)}
            />
          ) : (
            <p className="text-xs text-ink-500">{t3('Nhập mã từ 3 ký tự và số từ 1 đến 500.', 'Enter a code of 3 or more characters and a number from 1 to 500.', '输入至少 3 个字符的代码和 1 到 500 的编号。')}</p>
          )}
        </Panel>
        <Panel title={t3('Giảng viên', 'Lecturer', '教师')}>
          <textarea className={textareaCls} value={bids} onChange={(e) => { setBids(e.target.value); setOpen(false); }} aria-label={t3('Danh sách phiếu', 'List of bids', '出价列表')} placeholder={kind === 'private' ? '1, 45\n2, 60\n3, 52' : '1, 520\n2, 610\n3, 480'} />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btnPrimary} disabled={!codeOk || parsed.entries.length < 2} onClick={() => setOpen(true)}>
              <Gavel className="w-4 h-4" /> {t3('Mở phiếu', 'Open the bids', '开标')}
            </button>
            <span className="text-xs text-ink-500">{t3(`${parsed.entries.length} phiếu. Mỗi dòng: số thứ tự, giá.`, `${parsed.entries.length} bids. One per line: number, bid.`, `${parsed.entries.length} 份出价。每行：编号, 出价。`)}</span>
          </div>
          {parsed.bad.length > 0 && <p className="text-xs text-red-700 dark:text-red-400">{t3(`Không đọc được: ${parsed.bad.slice(0, 3).join(' | ')}`, `Could not read: ${parsed.bad.slice(0, 3).join(' | ')}`, `无法读取：${parsed.bad.slice(0, 3).join(' | ')}`)}</p>}
        </Panel>
      </div>
      {open && codeOk && parsed.entries.length >= 2 && (
        <div className="space-y-3">
          <CompareTable
            head={[t3('Luật', 'Rule', '规则'), t3('Người thắng', 'Winner', '获胜者'), t3('Giá phải trả', 'Price paid', '支付价格'), t3('Lời hay lỗ', 'Gain or loss', '盈亏')]}
            rows={(kind === 'private' ? results : results.slice(0, 1)).map(({ f, o }) => {
              const name = o.winner >= 0 ? parsed.entries[o.winner].name : '—';
              const w = kind === 'common' ? lot.value : o.winner >= 0 ? worth(name) : null;
              return [f === 'first' ? t3('Trả đúng giá mình ghi', 'Pay your own bid', '付自己的出价') : t3('Trả giá cao thứ nhì', 'Pay the second price', '付第二高价'), name, fmtNum(o.price, 1), w === null || o.winner < 0 ? '—' : signed(w - o.price, 1)];
            })}
          />
          {kind === 'common' ? (
            <Note tone="info">{t3(`Giá trị thật của lô đất: ${fmtNum(lot.value, 0)} triệu. Ước tính cao nhất trong lớp: ${topWorth >= 0 ? fmtNum(topWorth, 0) : '—'} triệu.`, `The plot is really worth ${fmtNum(lot.value, 0)} million. The highest estimate in class was ${topWorth >= 0 ? fmtNum(topWorth, 0) : '—'} million.`, `地块真实价值：${fmtNum(lot.value, 0)} 百万。班级最高估计：${topWorth >= 0 ? fmtNum(topWorth, 0) : '—'} 百万。`)}</Note>
          ) : (
            topWorth >= 0 && results[0].o.winner >= 0 && (
              <Note tone={worth(parsed.entries[results[0].o.winner].name) === topWorth ? 'good' : 'warn'}>
                {worth(parsed.entries[results[0].o.winner].name) === topWorth
                  ? t3('Món hàng về đúng tay người quý nó nhất. Phiên đấu giá hiệu quả.', 'The item went to the person who values it most. The auction was efficient.', '物品归最珍视它的人所有，拍卖是有效率的。')
                  : t3(`Có người quý món hàng hơn (${fmtNum(topWorth, 0)}) nhưng ghi thấp quá nên mất. Phiên này chưa hiệu quả.`, `Someone valued it more (${fmtNum(topWorth, 0)}) but bid too low and lost. This auction was not efficient.`, `有人更看重该物品（${fmtNum(topWorth, 0)}），却因出价过低而落选。此次拍卖缺乏效率。`)}
              </Note>
            )
          )}
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold">{t3('Xem từng phiếu', 'See every bid', '查看每份出价')}</summary>
            <CompareTable
              head={[t3('Số', 'Number', '编号'), kind === 'private' ? t3('Giá trị', 'Value', '价值') : t3('Ước tính', 'Estimate', '估计'), t3('Giá ghi', 'Bid', '出价'), t3('Ghi so với đó', 'Bid minus that', '出价差额')]}
              rows={[...parsed.entries].sort((x, y) => y.value - x.value).map((e) => { const w = worth(e.name); return [e.name, w === null ? '—' : fmtNum(w, 0), fmtNum(e.value, 1), w === null ? '—' : signed(e.value - w, 1)]; })}
            />
          </details>
        </div>
      )}
    </SectionCard>
  );
};

/* ─────────────── Bài 6 ─────────────── */

const AUCTIONS = 5;
interface SealedRound { value: number; bids: number[]; winner: number; price: number }

export const SealedLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [format, setFormat] = useState<SealedFormat>('first');
  const [n, setN] = useState(4);
  const [seed, setSeed] = useState(newSeed);
  const [bid, setBid] = useState(50);
  const [log, setLog] = useState<SealedRound[]>([]);
  const [reserve, setReserve] = useState(0);
  const [probe, setProbe] = useState(80);
  const restart = () => {
    setLog([]);
    setSeed(newSeed());
  };
  const over = log.length >= AUCTIONS;
  const values = useMemo(() => {
    const r = rng(seed + log.length * 101);
    return Array.from({ length: n }, (_, i) => Math.round((i === 0 ? 0.3 + 0.7 * r() : r()) * VALUE_MAX));
  }, [seed, log.length, n]);
  const submit = () => {
    const bids = values.map((v, i) => (i === 0 ? bid : format === 'second' ? v : Math.round(firstPriceBid(v, n))));
    const o = sealedOutcome(bids, format);
    setLog([...log, { value: values[0], bids, winner: o.winner, price: o.price }]);
  };
  const last = log[log.length - 1];
  const profit = log.reduce((s, r) => s + (r.winner === 0 ? r.value - r.price : 0), 0);
  const optimal = (v: number) => (format === 'second' ? v : firstPriceBid(v, n));
  const sim = useMemo(() => simulateRevenue(n, reserve, 4000, 7), [n, reserve]);
  const curve = (f: SealedFormat) => Array.from({ length: 51 }, (_, i) => [i * 2, expectedBidProfit(probe, i * 2, n, f)] as [number, number]);
  const bestFirst = firstPriceBid(probe, n);

  useEffect(() => {
    onSummary(
      `Sealed-bid auction, ${format}-price rule, ${n} bidders with values uniform on 0-100. My auctions: ${log.map((r) => `value ${r.value}, bid ${r.bids[0]}, ${r.winner === 0 ? `won at ${r.price}` : `lost (winning bid ${Math.max(...r.bids)})`}`).join('; ') || 'none yet'}. Total profit ${profit}. Equilibrium bid = ${format === 'first' ? `value x ${((n - 1) / n).toFixed(2)}` : 'true value'}. Simulated revenue with reserve ${reserve}: first ${sim.first.revenue.toFixed(1)}, second ${sim.second.revenue.toFixed(1)}.`,
    );
  }, [log, format, n, profit, reserve, sim, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Ghi thấp thì mất hàng, ghi cao thì hết lời', 'Bid low and lose it, bid high and gain nothing', '写低会落空，写高没利润')}>
        <p>{t3('Mỗi người biết món hàng đáng bao nhiêu với mình, không biết của người khác. Ghi giá vào phiếu kín, người ghi cao nhất thắng. Câu hỏi là thắng rồi trả bao nhiêu: đúng giá mình ghi, hay giá của người xếp thứ nhì?', 'Each person knows what the item is worth to them but not to others. Bids go in sealed envelopes and the highest wins. The question is what the winner pays: their own bid, or the runner-up’s?', '每人知道物品对自己的价值，但不知道别人的。密封出价，最高者胜。问题是赢家付多少：自己的出价，还是第二名的出价？')}</p>
      </Explain>
      <SectionCard
        title={t3(`Phiên ${Math.min(log.length + 1, AUCTIONS)}/${AUCTIONS}`, `Auction ${Math.min(log.length + 1, AUCTIONS)}/${AUCTIONS}`, `第 ${Math.min(log.length + 1, AUCTIONS)}/${AUCTIONS} 场`)}
        icon={<Gavel className="w-5 h-5 text-[#BE123C]" />}
        right={<button type="button" className={btnGhost} onClick={restart}><RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}</button>}
      >
        <div className="flex flex-wrap gap-3 items-center">
          <Seg options={[{ id: 'first' as SealedFormat, label: t3('Trả đúng giá mình ghi', 'Pay your own bid', '付自己的出价') }, { id: 'second' as SealedFormat, label: t3('Trả giá cao thứ nhì', 'Pay the second price', '付第二高价') }]} value={format} onChange={(f) => { setFormat(f); restart(); }} />
          <div className="w-56"><Slider label={t3('Số người dự', 'Bidders', '竞拍人数')} value={n} min={2} max={8} onChange={(v) => { setN(v); restart(); }} resets display={String(n)} /></div>
        </div>
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-3">
            {!over ? (
              <>
                <Stat label={t3('Món hàng đáng với bạn', 'Worth to you', '对你的价值')} value={values[0]} hint={t3('giá trị của người khác rải đều từ 0 đến 100', 'others’ values are spread evenly from 0 to 100', '他人的价值在 0 到 100 间均匀分布')} />
                <Slider label={t3('Giá bạn ghi', 'Your bid', '你的出价')} value={bid} min={0} max={100} onChange={setBid} display={String(bid)} />
                <button type="button" className={btnPrimary} onClick={submit}>{t3('Nộp phiếu', 'Submit bid', '提交出价')}</button>
              </>
            ) : (
              <Note tone={profit > 0 ? 'good' : 'warn'}>
                {t3(`Tổng lời sau ${AUCTIONS} phiên: ${signed(profit)}. `, `Total gain after ${AUCTIONS} auctions: ${signed(profit)}. `, `${AUCTIONS} 场后总收益：${signed(profit)}。`)}
                {format === 'first' ? t3(`Mức ghi tốt nhất trước các đối thủ này là ${fmtNum(((n - 1) / n) * 100, 0)}% giá trị của bạn.`, `The best bid against these opponents is ${fmtNum(((n - 1) / n) * 100, 0)}% of your value.`, `面对这些对手，最佳出价为你价值的 ${fmtNum(((n - 1) / n) * 100, 0)}%。`) : t3('Ở luật này, ghi đúng giá trị thật luôn là tốt nhất.', 'Under this rule, bidding your true value is always best.', '在此规则下，按真实价值出价总是最优。')}
              </Note>
            )}
            {last && (
              <Note tone={last.winner !== 0 ? 'info' : last.value >= last.price ? 'good' : 'warn'}>
                {last.winner === 0
                  ? t3(`Bạn thắng, trả ${last.price}, lời ${signed(last.value - last.price)}.`, `You won, paid ${last.price}, gain ${signed(last.value - last.price)}.`, `你赢了，支付 ${last.price}，收益 ${signed(last.value - last.price)}。`)
                  : t3(`${bidder(last.winner)} thắng với phiếu ${Math.max(...last.bids)}, trả ${last.price}.`, `${bidder(last.winner)} won with a bid of ${Math.max(...last.bids)}, paying ${last.price}.`, `${bidder(last.winner)}以 ${Math.max(...last.bids)} 获胜，支付 ${last.price}。`)}
              </Note>
            )}
          </div>
          {log.length > 0 ? (
            <CompareTable
              head={[t3('Phiên', 'No.', '场'), t3('Giá trị', 'Value', '价值'), t3('Bạn ghi', 'Your bid', '你的出价'), t3('Nên ghi', 'Best bid', '最优出价'), t3('Cao nhất còn lại', 'Top rival', '对手最高'), t3('Lời', 'Gain', '收益')]}
              rows={log.map((r, i) => [i + 1, r.value, r.bids[0], fmtNum(optimal(r.value), 0), Math.max(...r.bids.slice(1)), r.winner === 0 ? signed(r.value - r.price) : '0'])}
            />
          ) : (
            <p className="text-sm text-ink-500 rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-6 text-center">{t3('Kết quả từng phiên sẽ hiện ở đây.', 'Results appear here.', '每场结果会显示在这里。')}</p>
          )}
        </div>
      </SectionCard>

      <ClassAuction kind="private" />

      <SectionCard title={t3('Tìm mức ghi tốt nhất', 'Find the best bid', '寻找最佳出价')} icon={<Landmark className="w-5 h-5 text-[#BE123C]" />}>
        <div className="grid lg:grid-cols-2 gap-4 [&>*]:min-w-0">
          <div className="space-y-3">
            <Slider label={t3('Món hàng đáng với bạn', 'Worth to you', '对你的价值')} value={probe} min={20} max={100} onChange={setProbe} display={String(probe)} hint={t3(`với ${n} người dự; đổi số người ở phần trên`, `with ${n} bidders; change this above`, `${n} 人参与；可在上方修改`)} />
            <LineChart
              series={[
                { points: curve('first'), color: '#BE123C', label: t3('Trả giá mình ghi', 'Pay your own bid', '付自己的出价') },
                { points: curve('second'), color: C.blue, label: t3('Trả giá thứ nhì', 'Pay the second price', '付第二高价') },
              ]}
              vMarkers={[{ x: bestFirst, label: fmtNum(bestFirst, 0), color: '#BE123C' }, { x: probe, label: fmtNum(probe, 0), color: C.blue }]}
              xFmt={(v) => fmtNum(v, 0)}
              yFmt={(v) => fmtNum(v, 1)}
              ariaLabel={t3('Tiền lời kỳ vọng theo giá ghi', 'Expected gain by bid', '不同出价的期望收益')}
            />
            <p className="text-xs text-ink-500">{t3('Trục ngang là giá bạn ghi, trục đứng là tiền lời bình quân nếu gặp lại tình huống này nhiều lần. Đỉnh của hai đường cao bằng nhau.', 'Horizontal: your bid. Vertical: average gain if this happened many times. The two peaks are equally high.', '横轴为你的出价，纵轴为多次重复时的平均收益。两条曲线的峰值一样高。')}</p>
          </div>
          <div className="space-y-3">
            <Slider label={t3('Giá sàn của người bán', 'Seller’s reserve price', '卖方底价')} value={reserve} min={0} max={90} step={5} onChange={setReserve} display={String(reserve)} />
            <CompareTable
              head={[t3('4.000 phiên mô phỏng', '4,000 simulated auctions', '4,000 场模拟'), t3('Người bán thu', 'Seller revenue', '卖方收入'), t3('Tỷ lệ bán được', 'Sold', '成交率')]}
              rows={[
                [t3('Trả giá mình ghi', 'Pay your own bid', '付自己的出价'), `${fmtNum(sim.first.revenue, 1)} ±${fmtNum(1.96 * sim.first.se, 1)}`, `${fmtNum(sim.first.sold * 100, 0)}%`],
                [t3('Trả giá thứ nhì', 'Pay the second price', '付第二高价'), `${fmtNum(sim.second.revenue, 1)} ±${fmtNum(1.96 * sim.second.se, 1)}`, `${fmtNum(sim.second.sold * 100, 0)}%`],
                [t3('Lý thuyết', 'Theory', '理论'), fmtNum(theoryRevenue(n, reserve), 1), `${fmtNum((1 - (reserve / VALUE_MAX) ** n) * 100, 0)}%`],
              ]}
            />
            <p className="text-sm">{t3('Hai luật cho người bán số tiền như nhau, vì ở luật thứ nhất người mua đã tự hạ giá. Thứ làm thay đổi doanh thu là số người dự và giá sàn.', 'Both rules earn the seller the same, because under the first one buyers shade their own bids. What moves revenue is the number of bidders and the reserve price.', '两种规则给卖方的收入相同，因为第一种规则下买家会自行压价。真正影响收入的是参与人数和底价。')}</p>
            <Formula>{'b(v) = v × (n − 1) / n'}</Formula>
          </div>
        </div>
        <TryIt>{t3('Với 2 người dự, kéo giá sàn đến khi doanh thu cao nhất. Tăng lên 6 người rồi làm lại. Mức giá sàn tốt nhất có đổi không, và thêm một người dự có lợi hơn đặt giá sàn khéo không?', 'With 2 bidders, move the reserve until revenue peaks. Repeat with 6. Does the best reserve change, and is one more bidder worth more than a clever reserve?', '2 人参与时，调整底价使收入最高。改为 6 人再试。最佳底价变了吗？多一位竞拍者是否比精心设定底价更有价值？')}</TryIt>
      </SectionCard>
      <TriQuiz items={GT_QUIZZES.sealed} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 7 ─────────────── */

type ClockKind = 'up' | 'down';
type Phase = 'ready' | 'run' | 'done';
const TOP = 120;
interface ClockResult { winner: number; price: number }

export const ClockLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [kind, setKind] = useState<ClockKind>('up');
  const [mode, setMode] = useState<PlayMode>('bot');
  const [bots, setBots] = useState(3);
  const [speed, setSpeed] = useState(1);
  const [seed, setSeed] = useState(newSeed);
  const [phase, setPhase] = useState<Phase>('ready');
  const [price, setPrice] = useState(0);
  const [stops, setStops] = useState<(number | null)[]>([null, null]);
  const [result, setResult] = useState<ClockResult | null>(null);
  const [log, setLog] = useState<{ kind: ClockKind; values: number[]; r: ClockResult }[]>([]);
  const humans = mode === 'pair' ? 2 : 1;
  const count = mode === 'pair' ? 2 : bots + 1;
  const values = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => Math.round((i < humans ? 0.35 + 0.6 * r() : r()) * VALUE_MAX));
  }, [seed, count, humans]);
  // Mức dừng của người máy: rút ở đúng giá trị khi giá lên, bấm ở mức cân bằng khi giá xuống
  const botStop = useCallback((i: number) => (kind === 'up' ? values[i] : Math.round(firstPriceBid(values[i], count))), [kind, values, count]);
  const nameOf = (i: number) => (mode === 'pair' ? [p1(), p2()][i] : bidder(i));

  const finish = useCallback(
    (r: ClockResult) => {
      setPhase('done');
      setResult(r);
      setPrice(r.price);
      setLog((l) => [...l, { kind, values, r }]);
    },
    [kind, values],
  );
  const reset = useCallback(() => {
    setSeed(newSeed());
    setPhase('ready');
    setStops([null, null]);
    setResult(null);
  }, []);
  const start = () => {
    setPrice(kind === 'up' ? 0 : VALUE_MAX);
    setStops([null, null]);
    setResult(null);
    setPhase('run');
  };

  const live = useRef({ price, stops });
  live.current = { price, stops };
  useEffect(() => {
    if (phase !== 'run') return;
    const id = window.setInterval(() => setPrice((p) => (kind === 'up' ? Math.min(TOP, p + 1) : Math.max(0, p - 1))), 220 / speed);
    return () => window.clearInterval(id);
  }, [phase, kind, speed]);
  useEffect(() => {
    if (phase !== 'run') return;
    if (kind === 'up') {
      const at = values.map((_, i) => (i < humans ? stops[i] : botStop(i) <= price ? botStop(i) : null));
      const stillIn = at.filter((x) => x === null).length;
      // Người còn ở lại được coi như rút ở mức hiện tại, nên giá phải trả là mức rút cao nhất trước đó
      if (stillIn <= 1 || price >= TOP) {
        const o = ascendingOutcome(at.map((x) => x ?? price + 0.5));
        finish({ winner: o.winner, price: Math.min(TOP, Math.floor(o.price)) });
      }
    } else {
      const quick = values.map((_, i) => (i < humans ? 0 : botStop(i)));
      const o = descendingOutcome(quick);
      if (o.winner >= 0 && o.price >= price) finish(o);
      else if (price <= 0) finish({ winner: -1, price: 0 });
    }
  }, [phase, price, stops, kind, values, humans, botStop, finish]);

  const press = useCallback(
    (i: number) => {
      if (phase !== 'run') return;
      if (kind === 'down') finish({ winner: i, price: live.current.price });
      else if (live.current.stops[i] === null) setStops((s) => s.map((x, j) => (j === i && x === null ? live.current.price : x)));
    },
    [phase, kind, finish],
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || phase !== 'run') return;
      const k = e.key.toLowerCase();
      if (k === 'a') press(0);
      if (k === 'l' && mode === 'pair') press(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, mode, press]);

  useEffect(() => {
    onSummary(`Live clock auctions (${mode}, now ${kind === 'up' ? 'English/ascending' : 'Dutch/descending'}, ${count} bidders, values 0-100): ${log.slice(-8).map((x) => `${x.kind} values ${x.values.join('/')} -> ${x.r.winner < 0 ? 'unsold' : `bidder ${x.r.winner + 1} at ${x.r.price}, gain ${x.values[x.r.winner] - x.r.price}`}`).join('; ') || 'none yet'}. Bidder 1 is the student.`);
  }, [log, mode, kind, count, onSummary]);

  const change = (f: () => void) => {
    f();
    setLog([]);
    reset();
  };
  const word = kind === 'up' ? t3('Rút lui', 'Drop out', '退出') : t3('Mua ngay', 'Buy now', '立即购买');
  const worths = values.map((v, i) => `${nameOf(i)} ${v}`).join(', ');
  const gains = [0, 1].map((i) => log.reduce((s, x) => s + (x.r.winner === i ? x.values[i] - x.r.price : 0), 0));
  const BIG = ['bg-rose-700 hover:bg-rose-800', 'bg-sky-700 hover:bg-sky-800'];

  return (
    <div className="space-y-4">
      <Explain title={t3('Khi thời gian cũng là một phần của luật', 'When time is part of the rules', '当时间也是规则的一部分')}>
        <p>{t3('Kiểu Anh: giá chạy lên, ai thấy đắt thì rút, người còn lại cuối cùng mua ở mức người kế cuối vừa rút. Kiểu Hà Lan: giá chạy xuống, ai bấm trước thì mua ngay ở mức đó. Chợ hoa Hà Lan nổi tiếng với kiểu thứ hai.', 'English: the price climbs, people drop out when it gets too dear, and the last one buys at the level where the previous one left. Dutch: the price falls and the first to press buys at that level. Dutch flower markets made the second famous.', '英式：价格上升，觉得贵就退出，最后留下的人以前一位退出时的价格购买。荷式：价格下降，先按者以当时价格购买。荷兰花市以第二种闻名。')}</p>
      </Explain>
      <SectionCard title={t3('Đồng hồ giá', 'The price clock', '价格时钟')} icon={<Timer className="w-5 h-5 text-[#BE123C]" />} right={<ModeSeg value={mode} onChange={(x) => change(() => setMode(x))} />}>
        <div className="flex flex-wrap gap-3 items-center">
          <Seg options={[{ id: 'up' as ClockKind, label: t3('Giá lên (kiểu Anh)', 'Rising (English)', '升价（英式）') }, { id: 'down' as ClockKind, label: t3('Giá xuống (kiểu Hà Lan)', 'Falling (Dutch)', '降价（荷式）') }]} value={kind} onChange={(k) => change(() => setKind(k))} />
          <Seg options={[{ id: 0.6, label: t3('Chậm', 'Slow', '慢') }, { id: 1, label: t3('Vừa', 'Medium', '中') }, { id: 2, label: t3('Nhanh', 'Fast', '快') }]} value={speed} onChange={setSpeed} />
          {mode === 'bot' && <div className="w-52"><Slider label={t3('Số đối thủ máy', 'Bot opponents', '机器人对手')} value={bots} min={1} max={5} onChange={(v) => change(() => setBots(v))} display={String(bots)} /></div>}
        </div>

        <div className={`grid gap-3 ${mode === 'pair' ? 'grid-cols-2' : 'max-w-md'}`}>
          {Array.from({ length: humans }, (_, i) => (
            <Secret key={`${seed}-${i}`} label={mode === 'pair' ? t3(`${nameOf(i)}: món hàng đáng`, `${nameOf(i)}: worth`, `${nameOf(i)}：价值`) : t3('Món hàng đáng với bạn', 'Worth to you', '对你的价值')} value={String(values[i])} />
          ))}
        </div>

        <div className="rounded-2xl bg-ink-950 text-white p-5 text-center space-y-3">
          <p className="text-xs text-paper-300">{phase === 'ready' ? t3('Xem số bí mật rồi bấm bắt đầu', 'Check the secret number, then start', '查看秘密数字后开始') : kind === 'up' ? t3('Giá đang lên', 'Price rising', '价格上升') : t3('Giá đang xuống', 'Price falling', '价格下降')}</p>
          <p className="text-6xl sm:text-7xl font-bold tabular-nums">{phase === 'ready' ? (kind === 'up' ? 0 : VALUE_MAX) : price}</p>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden max-w-xl mx-auto">
            <div className="h-full bg-amber-400" style={{ width: `${Math.min(100, ((phase === 'ready' ? (kind === 'up' ? 0 : 100) : price) / (kind === 'up' ? TOP : VALUE_MAX)) * 100)}%` }} />
          </div>
          {phase === 'run' ? (
            <div className={`grid gap-3 ${mode === 'pair' ? 'grid-cols-2' : ''} max-w-xl mx-auto`}>
              {Array.from({ length: humans }, (_, i) => (
                <button key={i} type="button" disabled={stops[i] !== null} onPointerDown={() => press(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && press(i)} className={`touch-none select-none rounded-2xl ${BIG[i]} disabled:opacity-40 text-white font-bold py-7 text-lg`}>
                  {mode === 'pair' && <span className="block text-sm font-semibold opacity-90">{nameOf(i)}</span>}
                  {stops[i] !== null ? t3(`Đã rút ở ${stops[i]}`, `Out at ${stops[i]}`, `已在 ${stops[i]} 退出`) : word}
                  <span className="hidden sm:block text-xs font-normal opacity-80">{t3('phím', 'key', '按键')} {i === 0 ? 'A' : 'L'}</span>
                </button>
              ))}
            </div>
          ) : (
            <button type="button" className={`${btnPrimary} mx-auto`} onClick={phase === 'done' ? reset : start}>
              {phase === 'done' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />} {phase === 'done' ? t3('Món tiếp theo', 'Next item', '下一件') : t3('Bắt đầu', 'Start', '开始')}
            </button>
          )}
          {phase === 'run' && kind === 'up' && mode === 'bot' && <p className="text-xs text-paper-300">{t3(`Đối thủ còn lại: ${values.slice(1).filter((_, j) => botStop(j + 1) > price).length}`, `Opponents still in: ${values.slice(1).filter((_, j) => botStop(j + 1) > price).length}`, `仍在场对手：${values.slice(1).filter((_, j) => botStop(j + 1) > price).length}`)}</p>}
        </div>

        {phase === 'done' && result && (
          <Note tone={result.winner < 0 ? 'info' : values[result.winner] >= result.price ? 'good' : 'warn'}>
            {result.winner < 0
              ? t3('Không ai mua.', 'Nobody bought.', '无人购买。')
              : t3(`${nameOf(result.winner)} mua ở giá ${result.price}, món hàng đáng ${values[result.winner]}, lời ${signed(values[result.winner] - result.price)}. `, `${nameOf(result.winner)} bought at ${result.price}; worth ${values[result.winner]}, gain ${signed(values[result.winner] - result.price)}. `, `${nameOf(result.winner)}以 ${result.price} 购得，价值 ${values[result.winner]}，收益 ${signed(values[result.winner] - result.price)}。`)}
            {t3(`Giá trị của mọi người: ${worths}.`, `Everyone’s values: ${worths}.`, `各人价值：${worths}。`)}
          </Note>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat label={t3('Số món đã đấu', 'Items sold', '已拍件数')} value={log.length} />
          <Stat label={t3('Giá bình quân', 'Average price', '平均价格')} value={log.length ? fmtNum(log.reduce((s, x) => s + x.r.price, 0) / log.length, 1) : '—'} />
          <Stat label={t3(`${nameOf(0)}, tổng lời`, `${nameOf(0)}, total gain`, `${nameOf(0)}总收益`)} value={signed(gains[0])} />
          {mode === 'pair' && <Stat label={t3(`${nameOf(1)}, tổng lời`, `${nameOf(1)}, total gain`, `${nameOf(1)}总收益`)} value={signed(gains[1])} />}
        </div>
        <TryIt>{t3('Đấu 5 món theo mỗi kiểu rồi so giá bình quân. Bạn có hay bấm sớm ở kiểu giá xuống không? Người sợ mất hàng thường bấm sớm hơn mức có lợi nhất, và người bán hưởng lợi.', 'Run 5 items in each format and compare average prices. Do you press early when the price falls? People afraid of losing the item press sooner than is best for them, and the seller gains.', '每种形式各拍 5 件并比较平均价格。降价时你是否按得太早？害怕错过的人往往比最优时机更早按下，卖方因此获利。')}</TryIt>
      </SectionCard>
      <Panel title={t3('Bốn kiểu, hai cách nghĩ', 'Four formats, two ways of thinking', '四种形式，两种思路')}>
        <CompareTable
          head={[t3('Kiểu đấu giá', 'Format', '形式'), t3('Nên làm gì', 'What to do', '该怎么做'), t3('Tương đương với', 'Equivalent to', '等价于')]}
          rows={[
            [t3('Giá lên', 'Rising price', '升价'), t3('Ở lại đến đúng giá trị của mình', 'Stay until your true value', '留到自己的真实价值'), t3('Phiếu kín, giá thứ nhì', 'Sealed second price', '密封第二价格')],
            [t3('Giá xuống', 'Falling price', '降价'), t3('Chờ giá thấp hơn giá trị rồi bấm', 'Wait below your value, then press', '等到低于价值再按'), t3('Phiếu kín, trả giá mình ghi', 'Sealed first price', '密封第一价格')],
          ]}
        />
        <p className="text-sm">{t3(`Ví dụ thật: năm 2024, khối băng tần 5G ${SPECTRUM.block} có giá khởi điểm khoảng ${fmtNum(SPECTRUM.start, 0)} tỷ đồng và Viettel trúng ở ${fmtNum(SPECTRUM.win, 0)} tỷ, gấp ${fmtNum(SPECTRUM.win / SPECTRUM.start, 1)} lần.`, `A real case: in 2024 the 5G spectrum block ${SPECTRUM.block} started at about ${fmtNum(SPECTRUM.start, 0)} billion VND and Viettel won it at ${fmtNum(SPECTRUM.win, 0)} billion, ${fmtNum(SPECTRUM.win / SPECTRUM.start, 1)} times as much.`, `真实案例：2024 年 5G 频段 ${SPECTRUM.block} 起拍价约 ${fmtNum(SPECTRUM.start, 0)} 十亿越南盾，Viettel 以 ${fmtNum(SPECTRUM.win, 0)} 十亿拍得，为起拍价的 ${fmtNum(SPECTRUM.win / SPECTRUM.start, 1)} 倍。`)}</p>
      </Panel>
      <TriQuiz items={GT_QUIZZES.clock} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 8 ─────────────── */

const LOTS = 6;
interface LotRound { value: number; signals: number[]; bids: number[]; winner: number }

export const CurseLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [n, setN] = useState(6);
  const [cut, setCut] = useState(0);
  const [seed, setSeed] = useState(newSeed);
  const [log, setLog] = useState<LotRound[]>([]);
  const [startPrice, setStartPrice] = useState(10);
  const [depPct, setDepPct] = useState(20);
  const [sdPct, setSdPct] = useState(25);
  const MARKET = 60;
  const err = LOT_ERROR;
  const auction = useMemo(() => drawCommon(n, err, rng(seed + log.length * 211)), [n, err, seed, log.length]);
  const mySignal = Math.round(auction.signals[0]);
  const over = log.length >= LOTS;
  const restart = () => {
    setLog([]);
    setSeed(newSeed());
  };
  const submit = () => {
    const r = rng(seed + log.length * 211 + 7);
    // Đối thủ chỉ trừ bớt một phần mức cần trừ, như người mới đấu giá
    const bids = auction.signals.map((s, i) => Math.round(i === 0 ? mySignal - cut : s - r() * 0.7 * curseSize(n, err)));
    setLog([...log, { value: Math.round(auction.value), signals: auction.signals.map(Math.round), bids, winner: sealedOutcome(bids, 'first').winner }]);
  };
  const last = log[log.length - 1];
  const gain = (r: LotRound) => r.value - r.bids[r.winner];
  const mine = log.reduce((s, r) => s + (r.winner === 0 ? gain(r) : 0), 0);
  const all = log.reduce((s, r) => s + gain(r), 0);
  const ns = [2, 3, 4, 6, 8, 10, 12];
  const curves = useMemo(() => [0, 50, 100].map((c) => ns.map((k) => [k, simulateCurse(k, LOT_ERROR, c, 3000, 11 + k).profit] as [number, number])), []); // eslint-disable-line react-hooks/exhaustive-deps

  const sd = (MARKET * sdPct) / 100;
  const deposit = (startPrice * depPct) / 100;
  const top = maxSpeculativeBid(deposit, MARKET, sd);
  const walk = walkProbability(top, deposit, MARKET, sd);
  const depCurve = Array.from({ length: 19 }, (_, i) => 5 + i * 2.5).map((p) => [p, maxSpeculativeBid((startPrice * p) / 100, MARKET, sd)] as [number, number]);

  useEffect(() => {
    onSummary(
      `Common-value land auction, ${n} bidders, each estimate off by up to ±${err}M VND. I shave ${cut}M off my estimate (needed to break even on average: ${curseSize(n, err).toFixed(0)}M). Lots: ${log.map((r) => `true ${r.value}, my estimate ${r.signals[0]}, winning bid ${r.bids[r.winner]}${r.winner === 0 ? ' (mine)' : ''}`).join('; ') || 'none yet'}. My total ${mine}. Deposit model: start price ${startPrice}M/m2, deposit ${depPct}% = ${deposit.toFixed(1)}M/m2, market ${MARKET}M/m2, volatility ${sdPct}% -> a flipper can bid up to ${top.toFixed(1)}M/m2 and walks away with probability ${(walk * 100).toFixed(0)}%.`,
    );
  }, [n, err, cut, log, mine, startPrice, depPct, sdPct, deposit, top, walk, onSummary]);

  const m = (v: number, d = 0) => `${fmtNum(v, d)}${t3(' triệu', 'M', ' 百万')}`;
  return (
    <div className="space-y-4">
      <Explain title={t3('Người trúng là người lạc quan nhất', 'The winner is the biggest optimist', '赢家是最乐观的人')}>
        <p>{t3('Lô đất có một giá trị thật như nhau với mọi người, nhưng chưa ai biết. Mỗi người khảo sát và có một ước tính, người cao người thấp. Ai trả gần sát ước tính của mình thì người thắng chính là người ước tính quá tay nhất.', 'The plot has one true value, the same for everyone, but nobody knows it. Each bidder has an estimate, some high and some low. If people bid close to their estimates, the winner is whoever overestimated most.', '地块有一个对所有人相同的真实价值，但没人知道。每人有自己的估计，有高有低。若大家出价接近自己的估计，赢家就是高估最多的人。')}</p>
      </Explain>
      <SectionCard
        title={t3(`Lô đất ${Math.min(log.length + 1, LOTS)}/${LOTS}`, `Plot ${Math.min(log.length + 1, LOTS)}/${LOTS}`, `第 ${Math.min(log.length + 1, LOTS)}/${LOTS} 块地`)}
        icon={<Landmark className="w-5 h-5 text-[#BE123C]" />}
        right={<button type="button" className={btnGhost} onClick={restart}><RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重新开始')}</button>}
      >
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-3">
            <Slider label={t3('Số người dự', 'Bidders', '竞拍人数')} value={n} min={2} max={12} onChange={(v) => { setN(v); restart(); }} resets display={String(n)} />
            {!over && (
              <>
                <Stat label={t3('Ước tính của bạn', 'Your estimate', '你的估计')} value={m(mySignal)} hint={t3(`giá trị thật nằm trong ±${err} triệu quanh số này`, `the true value is within ±${err}M of this`, `真实价值在此数 ±${err} 百万以内`)} />
                <Slider label={t3('Trừ bớt khỏi ước tính', 'Shave off your estimate', '从估计中扣减')} value={cut} min={0} max={150} step={5} onChange={setCut} display={m(cut)} hint={t3(`Bạn sẽ trả ${m(mySignal - cut)}`, `You will bid ${m(mySignal - cut)}`, `你将出价 ${m(mySignal - cut)}`)} />
                <button type="button" className={btnPrimary} onClick={submit}><Gavel className="w-4 h-4" /> {t3('Nộp phiếu', 'Submit bid', '提交出价')}</button>
              </>
            )}
            {last && (
              <Note tone={gain(last) >= 0 ? 'good' : 'warn'}>
                {t3(`Giá trị thật ${m(last.value)}. ${bidder(last.winner)} trúng ở ${m(last.bids[last.winner])}, `, `True value ${m(last.value)}. ${bidder(last.winner)} won at ${m(last.bids[last.winner])}, `, `真实价值 ${m(last.value)}。${bidder(last.winner)}以 ${m(last.bids[last.winner])} 拍得，`)}
                {gain(last) >= 0 ? t3(`lời ${m(gain(last))}.`, `a gain of ${m(gain(last))}.`, `盈利 ${m(gain(last))}。`) : t3(`lỗ ${m(-gain(last))}.`, `a loss of ${m(-gain(last))}.`, `亏损 ${m(-gain(last))}。`)}
              </Note>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Lời lỗ của bạn', 'Your gain or loss', '你的盈亏')} value={signed(mine)} tone={mine > 0 ? 'good' : mine < 0 ? 'bad' : 'default'} hint={t3('triệu đồng', 'million VND', '百万越南盾')} />
              <Stat label={t3('Lời lỗ bình quân của người trúng', 'Average winner’s gain or loss', '赢家平均盈亏')} value={log.length ? signed(all / log.length) : '—'} tone={all < 0 ? 'bad' : 'default'} hint={t3('triệu đồng', 'million VND', '百万越南盾')} />
            </div>
          </div>
          <div className="space-y-2">
            {last && (
              <CompareTable
                head={[t3('Lô vừa rồi', 'Last plot', '上一块地'), t3('Ước tính', 'Estimate', '估计'), t3('Lệch', 'Error', '误差'), t3('Giá trả', 'Bid', '出价')]}
                rows={last.signals.map((s, i) => ({ s, i })).sort((x, y) => last.bids[y.i] - last.bids[x.i]).map(({ s, i }) => [i === last.winner ? <b key="w">{bidder(i)} ✓</b> : bidder(i), fmtNum(s, 0), signed(s - last.value), fmtNum(last.bids[i], 0)])}
              />
            )}
            {over && <Note tone="info">{t3(`Với ${n} người và sai số ±${err} triệu, ước tính cao nhất vượt giá trị thật bình quân ${m(curseSize(n, err))}. Trừ ít hơn mức đó là lỗ về lâu dài.`, `With ${n} bidders and errors of ±${err}M, the highest estimate exceeds the true value by ${m(curseSize(n, err))} on average. Shave less and you lose in the long run.`, `${n} 人参与、误差 ±${err} 百万时，最高估计平均超出真实价值 ${m(curseSize(n, err))}。扣减少于此数，长期必亏。`)}</Note>}
            {!last && <p className="text-sm text-ink-500 rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-6 text-center">{t3('Trả giá lô đầu để xem ước tính của mọi người.', 'Bid on the first plot to see everyone’s estimates.', '为第一块地出价后可查看所有人的估计。')}</p>}
          </div>
        </div>
        <Panel title={t3('Càng đông người càng dễ hớ', 'More bidders, bigger mistakes', '人越多越容易出高价')}>
          <LineChart
            series={curves.map((p, i) => ({ points: p, color: [C.red, C.amber, C.green][i], label: [t3('Trả đúng ước tính', 'Bid your estimate', '按估计出价'), t3('Trừ 50 triệu', 'Shave 50M', '扣减 50 百万'), t3('Trừ 100 triệu', 'Shave 100M', '扣减 100 百万')][i] }))}
            hLines={[{ y: 0, color: C.slate, label: t3('Hòa vốn', 'Break even', '盈亏平衡') }]}
            xFmt={(v) => fmtNum(v, 1)}
            yFmt={(v) => fmtNum(v, 0)}
            ariaLabel={t3('Lãi bình quân của người trúng theo số người dự', 'Average winner’s profit by number of bidders', '不同竞拍人数下赢家平均利润')}
          />
          <p className="text-xs text-ink-500">{t3('Trục ngang: số người dự. Trục đứng: lời lỗ bình quân của người trúng, triệu đồng, khi ai cũng trừ cùng một mức.', 'Horizontal: number of bidders. Vertical: the winner’s average gain or loss in million VND when everyone shaves the same amount.', '横轴：竞拍人数。纵轴：所有人扣减相同数额时赢家的平均盈亏（百万越南盾）。')}</p>
          <Formula>{'E[max] − V = ε × (n − 1) / (n + 1)'}</Formula>
        </Panel>
      </SectionCard>

      <ClassAuction kind="common" />

      <SectionCard title={t3('Vì sao có người trả giá trên trời rồi bỏ cọc?', 'Why bid sky-high and then walk away?', '为什么有人天价竞得后弃保证金？')} icon={<Gavel className="w-5 h-5 text-[#BE123C]" />}>
        <p className="text-sm">
          {t3(
            `Tháng 8/2024 tại Thanh Oai (Hà Nội), ${THANH_OAI.lots} lô đất có giá khởi điểm ${fmtNum(THANH_OAI.startLow, 1)} đến ${fmtNum(THANH_OAI.startHigh, 1)} triệu đồng/m². Lô cao nhất trúng ${fmtNum(THANH_OAI.topWin, 1)} triệu/m², rồi ${THANH_OAI.abandoned} lô bị bỏ cọc. Không phải ai cũng tính nhầm: với người lướt sóng, tiền cọc giống tiền mua một quyền chọn.`,
            `In August 2024 in Thanh Oai, Hanoi, ${THANH_OAI.lots} plots started at ${fmtNum(THANH_OAI.startLow, 1)} to ${fmtNum(THANH_OAI.startHigh, 1)} million VND/m². The top plot went for ${fmtNum(THANH_OAI.topWin, 1)} million/m²; then ${THANH_OAI.abandoned} winners abandoned their deposits. Not all of them miscalculated: to a flipper the deposit works like the price of an option.`,
            `2024 年 8 月，河内青威县 ${THANH_OAI.lots} 块地起拍价为每平方米 ${fmtNum(THANH_OAI.startLow, 1)} 至 ${fmtNum(THANH_OAI.startHigh, 1)} 百万越南盾。最高成交价 ${fmtNum(THANH_OAI.topWin, 1)} 百万/平方米，随后 ${THANH_OAI.abandoned} 块地被弃保证金。并非人人算错：对炒作者而言，保证金就像期权费。`,
          )}
        </p>
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <div className="space-y-2">
            <Slider label={t3('Giá khởi điểm mỗi m²', 'Starting price per m²', '每平方米起拍价')} value={startPrice} min={5} max={60} onChange={setStartPrice} display={m(startPrice)} hint={t3(`giá thị trường trong ví dụ này là ${MARKET} triệu/m²`, `market price in this example is ${MARKET}M/m²`, `本例市场价为 ${MARKET} 百万/平方米`)} />
            <Slider label={t3('Tiền đặt trước, % giá khởi điểm', 'Deposit, % of starting price', '保证金占起拍价比例')} value={depPct} min={5} max={50} onChange={setDepPct} display={`${depPct}% = ${m(deposit, 1)}/m²`} />
            <Slider label={t3('Giá đất có thể lên xuống sau phiên', 'How much prices may move afterwards', '拍卖后地价波动')} value={sdPct} min={5} max={50} step={5} onChange={setSdPct} display={`±${sdPct}%`} />
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t3('Người lướt sóng trả được tới', 'A flipper can bid up to', '炒作者最高可出')} value={`${m(top, 1)}/m²`} hint={t3(`cao hơn thị trường ${fmtNum((top / MARKET - 1) * 100, 0)}%`, `${fmtNum((top / MARKET - 1) * 100, 0)}% above market`, `高于市场价 ${fmtNum((top / MARKET - 1) * 100, 0)}%`)} tone={top > MARKET * 1.1 ? 'bad' : 'default'} />
              <Stat label={t3('Khả năng bỏ cọc', 'Chance of walking away', '弃保证金概率')} value={`${fmtNum(walk * 100, 0)}%`} tone={walk > 0.3 ? 'bad' : 'good'} />
            </div>
          </div>
          <div className="space-y-2">
            <LineChart
              series={[{ points: depCurve, color: '#BE123C', label: t3('Giá cao nhất người lướt sóng trả được', 'Highest bid a flipper can afford', '炒作者可承受的最高价') }]}
              hLines={[{ y: MARKET, color: C.slate, label: t3('Giá thị trường', 'Market price', '市场价') }]}
              vMarkers={[{ x: depPct, label: `${depPct}%`, color: C.blue }]}
              xFmt={(v) => `${fmtNum(v, 0)}%`}
              yFmt={(v) => fmtNum(v, 0)}
              ariaLabel={t3('Giá trả tối đa theo mức đặt cọc', 'Maximum bid by deposit rate', '不同保证金比例下的最高出价')}
            />
            <p className="text-xs text-ink-500">{t3('Mô hình giả định giá sau phiên phân phối chuẩn quanh giá thị trường, người lướt sóng trung lập với rủi ro và bỏ cọc khi lỗ nhiều hơn tiền cọc. Chưa tính lệnh cấm đấu giá.', 'The model assumes prices afterwards are normally distributed around the market price and that a risk-neutral flipper walks away when the loss exceeds the deposit. Auction bans are not included.', '模型假设拍后价格围绕市场价呈正态分布，风险中性的炒作者在亏损超过保证金时弃标。未计入禁止参拍的处罚。')}</p>
          </div>
        </div>
        <Note tone="info">{t3('Luật Đấu giá tài sản (sửa đổi) được thông qua ngày 20/11/2026, hiệu lực chung từ 1/7/2027: khi giao đất ở cho cá nhân, tiền đặt trước từ 20% đến 50% giá khởi điểm, và người bỏ cọc bị cấm đấu giá loại tài sản đó 6 tháng đến 5 năm.', 'The amended Law on Property Auction passed on 20 November 2026 and generally takes effect on 1 July 2027: deposits for residential land granted to individuals will be 20% to 50% of the starting price, and those who walk away are banned from auctions of that asset type for 6 months to 5 years.', '《财产拍卖法（修订）》于 2026 年 11 月 20 日通过，总体自 2027 年 7 月 1 日起生效：向个人出让住宅用地的保证金为起拍价的 20% 至 50%，弃标者 6 个月至 5 年内不得参与该类资产拍卖。')}</Note>
        <TryIt>{t3('Để giá khởi điểm 10 triệu và tăng đặt cọc lên 50%. Rồi trả cọc về 20% và nâng giá khởi điểm lên 50 triệu. Cách nào chặn bỏ cọc tốt hơn, và vì sao giá khởi điểm quá thấp làm hỏng cả hai?', 'Keep the starting price at 10M and raise the deposit to 50%. Then go back to 20% and raise the starting price to 50M. Which curbs walkaways better, and why does a very low starting price defeat both?', '保持起拍价 10 百万，将保证金提高到 50%。然后恢复 20%，把起拍价提高到 50 百万。哪种更能遏制弃标？为什么起拍价过低会让两者都失效？')}</TryIt>
      </SectionCard>
      <TriQuiz items={GT_QUIZZES.curse} onPass={onPass} done={done} />
    </div>
  );
};
