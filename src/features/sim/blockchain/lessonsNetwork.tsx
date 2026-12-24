/**
 * Phần 3. Mạng lưới và đồng thuận: Mempool & phí, Fork & tấn công 51%,
 * Halving & điều chỉnh độ khó, Proof of Stake.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Ban, CheckCircle2, Clock, Gavel, Pause, Pickaxe, Play, RotateCcw, Send, ShieldAlert, SkipForward, Zap } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  BTC_MAX_SUPPLY_SATS,
  HALVING_INTERVAL,
  RETARGET_INTERVAL,
  SATS_PER_BTC,
  attackerSuccessProbability,
  blockSubsidySats,
  monteCarloAttack,
  nextHalvingHeight,
  pickValidator,
  raceStep,
  seededRandom,
  selectBlockTemplate,
  simulateRetarget,
  simulateStakeRounds,
  slashValidator,
  totalSupplySats,
  txFeeSats,
  type MempoolTx,
  type RaceState,
  type Validator,
} from './blockchainSimService.ts';
import { Bar, Explain, Panel, Quiz, Stat, TryIt, btnGhost, btnPrimary, fmtDuration, fmtNum } from './blockchainUi.tsx';
import type { LessonProps } from './lessonsFoundation.tsx';
import { currentHeight } from './useBitcoinLive.ts';

/* ------------------------------ Bài 9: Mempool và phí ------------------------------ */

const BLOCK_CAP = 4_000;
const MY_VSIZE = 141;

function randomTxs(rng: () => number, n: number, prefix: string): MempoolTx[] {
  return Array.from({ length: n }, (_, i) => {
    const r = rng();
    const feeRate = Math.max(1, Math.round(1 + r ** 1.6 * 59));
    return { id: `${prefix}${i + 1}`, vsize: 110 + Math.round(rng() * 200), feeRate };
  });
}

interface MinedBlock {
  n: number;
  count: number;
  fees: number;
  minRate: number;
  hasMine: boolean;
}

export const MempoolLesson: React.FC<LessonProps> = ({ live, done, onPass }) => {
  const rngRef = useRef(seededRandom(2026));
  const [pool, setPool] = useState<MempoolTx[]>(() => randomTxs(rngRef.current, 40, 'T'));
  const [myRate, setMyRate] = useState(5);
  const [sent, setSent] = useState<{ at: number } | null>(null);
  const [mined, setMined] = useState<MinedBlock[]>([]);
  const [confirmedAt, setConfirmedAt] = useState<number | null>(null);
  const template = useMemo(() => selectBlockTemplate(pool, BLOCK_CAP), [pool]);
  const inTemplate = new Set(template.included);
  const sorted = useMemo(() => [...pool].sort((a, b) => b.feeRate - a.feeRate), [pool]);
  const poolVsize = pool.reduce((s, t) => s + t.vsize, 0);
  const btc = live?.btc;

  const send = () => {
    if (sent) return;
    setPool((p) => [...p, { id: 'ME', vsize: MY_VSIZE, feeRate: myRate, mine: true }]);
    setSent({ at: mined.length });
    setConfirmedAt(null);
  };
  const mineBlock = () => {
    const t = selectBlockTemplate(pool, BLOCK_CAP);
    const inc = new Set(t.included);
    const n = mined.length + 1;
    const hasMine = inc.has('ME');
    setMined((m) => [{ n, count: t.included.length, fees: t.totalFees, minRate: t.minFeeRate, hasMine }, ...m].slice(0, 8));
    const arrivals = randomTxs(rngRef.current, 22, `N${n}-`);
    setPool((p) => [...p.filter((x) => !inc.has(x.id)), ...arrivals]);
    if (hasMine) setConfirmedAt(n);
  };
  const reset = () => {
    rngRef.current = seededRandom(2026);
    setPool(randomTxs(rngRef.current, 40, 'T'));
    setSent(null);
    setMined([]);
    setConfirmedAt(null);
  };

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 9. Mempool và phí giao dịch', en: 'Lesson 9. The mempool and transaction fees', zh: '第 9 课：交易池与手续费' })}>
        <p>{tx({ vi: 'Giao dịch mới gửi chưa nằm ngay trong khối. Nó vào "mempool", phòng chờ chung của mạng. Mỗi khối chỉ chứa được một lượng giới hạn (Bitcoin: khoảng 1 triệu vbyte mỗi 10 phút), nên thợ đào chọn giao dịch trả phí cao nhất trên mỗi vbyte trước.', en: 'A new transaction is not in a block right away. It waits in the mempool, the network’s shared waiting room. Each block has limited space (Bitcoin: about 1 million vbytes every 10 minutes), so miners take the transactions that pay the most per vbyte first.', zh: '新交易不会立刻进入区块，而是先进入交易池（mempool），即全网共享的等候区。每个区块空间有限（比特币：每 10 分钟约 100 万 vbyte），所以矿工优先打包每 vbyte 手续费最高的交易。' })}</p>
        <p>{tx({ vi: 'Phí = kích thước (vbyte) × mức phí (sat/vB). Một giao dịch SegWit thông thường khoảng 141 vbyte. Mạng đông thì phải trả cao hơn mới được xác nhận nhanh; trả thấp thì chờ lâu. Bitcoin cho phép tăng phí sau khi gửi (RBF).', en: 'Fee = size (vbytes) × fee rate (sat/vB). A standard SegWit payment is about 141 vbytes. When the network is busy you must pay more to confirm quickly; pay too little and you wait. Bitcoin lets you bump the fee after sending (RBF).', zh: '手续费 = 大小（vbyte）× 费率（sat/vB）。一笔普通 SegWit 转账约 141 vbyte。网络拥堵时要付更高费用才能快速确认；费用太低就要久等。比特币允许发送后提高手续费（RBF）。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Đặt mức phí 2 sat/vB, bấm "Gửi" rồi đào vài khối: giao dịch của bạn bị bỏ lại. Bấm Làm lại và thử 12 rồi 40 sat/vB: phí càng cao càng được xác nhận sớm.', en: 'Set the fee to 2 sat/vB, press Send, then mine a few blocks: your payment gets left behind. Press Reset and try 12, then 40 sat/vB: the higher the fee, the sooner it confirms.', zh: '把费率设为 2 sat/vB，点击发送后挖几个区块：你的交易被落下。点击重置，再试 12 和 40 sat/vB：费率越高，确认越快。' })}</TryIt>

      {btc && (btc.fastest || btc.mempoolTx) && (
        <Panel title={<><Zap className="w-4 h-4 text-amber-500" /> {tx({ vi: 'Mức phí Bitcoin thật lúc này (mempool.space)', en: 'Real Bitcoin fee rates right now (mempool.space)', zh: '当前真实比特币费率（mempool.space）' })}</>}>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <Stat label={tx({ vi: 'Nhanh nhất', en: 'Fastest', zh: '最快' })} value={btc.fastest ? `${fmtNum(btc.fastest, 1)} sat/vB` : '—'} />
            <Stat label={tx({ vi: 'Trong 30 phút', en: 'Within 30 min', zh: '30 分钟内' })} value={btc.halfHour ? `${fmtNum(btc.halfHour, 1)} sat/vB` : '—'} />
            <Stat label={tx({ vi: 'Trong 1 giờ', en: 'Within 1 hour', zh: '1 小时内' })} value={btc.hour ? `${fmtNum(btc.hour, 1)} sat/vB` : '—'} />
            <Stat label={tx({ vi: 'Tiết kiệm', en: 'Economy', zh: '经济' })} value={btc.economy ? `${fmtNum(btc.economy, 1)} sat/vB` : '—'} />
            <Stat label={tx({ vi: 'Giao dịch đang chờ', en: 'Waiting transactions', zh: '待确认交易' })} value={btc.mempoolTx ? fmtNum(btc.mempoolTx) : '—'} hint={btc.mempoolVsize ? `${fmtNum(btc.mempoolVsize / 1e6, 1)} MvB` : undefined} />
          </div>
          {btc.fastest ? (
            <p className="text-[11px] text-ink-500">
              {tx({ vi: `Một giao dịch 141 vB trả mức "nhanh nhất" mất khoảng ${fmtNum(txFeeSats(MY_VSIZE, btc.fastest))} satoshi.`, en: `A 141 vB payment at the fastest rate costs about ${fmtNum(txFeeSats(MY_VSIZE, btc.fastest))} satoshi.`, zh: `一笔 141 vB 的交易按"最快"费率约需 ${fmtNum(txFeeSats(MY_VSIZE, btc.fastest))} 聪。` })}
            </p>
          ) : null}
        </Panel>
      )}

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-4">
        <Panel title={<><Send className="w-4 h-4" /> {tx({ vi: 'Giao dịch của bạn', en: 'Your transaction', zh: '你的交易' })}</>}>
          <label className="block text-xs font-semibold">
            {tx({ vi: 'Mức phí', en: 'Fee rate', zh: '费率' })}: <span className="tabular-nums">{myRate} sat/vB</span>
            <input type="range" min={1} max={80} value={myRate} disabled={Boolean(sent)} onChange={(e) => setMyRate(Number(e.target.value))} className="w-full mt-1 accent-[#146EBE]" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={tx({ vi: 'Kích thước', en: 'Size', zh: '大小' })} value={`${MY_VSIZE} vB`} />
            <Stat label={tx({ vi: 'Phí phải trả', en: 'Fee paid', zh: '支付手续费' })} value={`${fmtNum(txFeeSats(MY_VSIZE, myRate))} sat`} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={send} disabled={Boolean(sent)} className={btnPrimary}>
              <Send className="w-4 h-4" /> {tx({ vi: 'Gửi vào mempool', en: 'Send to the mempool', zh: '发送到交易池' })}
            </button>
            <button type="button" onClick={mineBlock} className={btnGhost}>
              <Pickaxe className="w-4 h-4" /> {tx({ vi: 'Đào khối tiếp theo', en: 'Mine the next block', zh: '挖下一个区块' })}
            </button>
            <button type="button" onClick={reset} className={btnGhost}>
              <RotateCcw className="w-4 h-4" /> {tx({ vi: 'Làm lại', en: 'Reset', zh: '重置' })}
            </button>
          </div>
          {sent && (
            <p className={`text-xs font-semibold inline-flex items-center gap-1 ${confirmedAt ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
              {confirmedAt ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              {confirmedAt
                ? tx({ vi: `Đã xác nhận sau ${confirmedAt - sent.at} khối (khoảng ${(confirmedAt - sent.at) * 10} phút trên Bitcoin).`, en: `Confirmed after ${confirmedAt - sent.at} block(s) (about ${(confirmedAt - sent.at) * 10} minutes on Bitcoin).`, zh: `经过 ${confirmedAt - sent.at} 个区块后确认（比特币上约 ${(confirmedAt - sent.at) * 10} 分钟）。` })
                : inTemplate.has('ME')
                  ? tx({ vi: 'Đang chờ. Mức phí đủ cao để lọt vào khối tiếp theo.', en: 'Waiting. Your fee is high enough for the next block.', zh: '等待中。你的费率足以进入下一个区块。' })
                  : tx({ vi: 'Đang chờ. Phí thấp hơn các giao dịch khác nên chưa được chọn.', en: 'Waiting. Your fee is lower than others, so it is not picked yet.', zh: '等待中。你的费率低于其他交易，暂未被选中。' })}
            </p>
          )}
          {mined.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-semibold">{tx({ vi: 'Khối đã đào', en: 'Mined blocks', zh: '已挖出的区块' })}</div>
              {mined.map((b) => (
                <div key={b.n} className={`text-[11px] rounded px-2 py-1 border ${b.hasMine ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30' : 'border-paper-200 dark:border-ink-800'}`}>
                  #{b.n}: {b.count} {tx({ vi: 'giao dịch', en: 'txs', zh: '笔交易' })} · {tx({ vi: 'phí', en: 'fees', zh: '手续费' })} {fmtNum(b.fees)} sat · {tx({ vi: 'phí thấp nhất', en: 'lowest rate', zh: '最低费率' })} {b.minRate} sat/vB
                  {b.hasMine && ` · ${tx({ vi: 'có giao dịch của bạn', en: 'includes yours', zh: '包含你的交易' })}`}
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title={tx({ vi: `Mempool: ${pool.length} giao dịch, ${fmtNum(poolVsize)} vB (khối chứa tối đa ${fmtNum(BLOCK_CAP)} vB)`, en: `Mempool: ${pool.length} transactions, ${fmtNum(poolVsize)} vB (a block holds up to ${fmtNum(BLOCK_CAP)} vB)`, zh: `交易池：${pool.length} 笔交易，${fmtNum(poolVsize)} vB（区块最多容纳 ${fmtNum(BLOCK_CAP)} vB）` })}>
          <div className="h-3 rounded bg-paper-200 dark:bg-ink-800 overflow-hidden">
            <div className="h-full bg-[#146EBE]" style={{ width: `${(template.usedVsize / BLOCK_CAP) * 100}%` }} />
          </div>
          <p className="text-[11px] text-ink-500">
            {tx({ vi: `Khối tiếp theo: ${template.included.length} giao dịch, dùng ${fmtNum(template.usedVsize)} vB, thợ đào thu ${fmtNum(template.totalFees)} sat phí. Ngưỡng phí để lọt: ${template.minFeeRate} sat/vB.`, en: `Next block: ${template.included.length} transactions, ${fmtNum(template.usedVsize)} vB used, ${fmtNum(template.totalFees)} sat in fees for the miner. Cut-off rate: ${template.minFeeRate} sat/vB.`, zh: `下一个区块：${template.included.length} 笔交易，占用 ${fmtNum(template.usedVsize)} vB，矿工获得 ${fmtNum(template.totalFees)} 聪手续费。入块门槛费率：${template.minFeeRate} sat/vB。` })}
          </p>
          <div className="max-h-72 overflow-y-auto space-y-0.5">
            {sorted.map((t) => (
              <div
                key={t.id}
                className={`grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-2 text-[11px] rounded px-1.5 py-0.5 ${t.mine ? 'ring-2 ring-amber-400' : ''} ${inTemplate.has(t.id) ? 'bg-emerald-50 dark:bg-emerald-950/30' : ''}`}
              >
                <span className="font-mono truncate">{t.mine ? tx({ vi: 'CỦA BẠN', en: 'YOURS', zh: '你的' }) : t.id}</span>
                <Bar value={t.feeRate} max={80} color={inTemplate.has(t.id) ? '#059669' : '#94A3B8'} />
                <span className="text-right tabular-nums">{t.feeRate} sat/vB</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-ink-500">{tx({ vi: 'Nền xanh: sẽ vào khối tiếp theo. Mỗi khối có thêm 22 giao dịch mới đến, nhiều hơn sức chứa nên mempool dần tắc.', en: 'Green: goes into the next block. Twenty-two new transactions arrive with every block, more than fits, so the mempool slowly backs up.', zh: '绿色：将进入下一个区块。每个区块会有 22 笔新交易到来，超过区块容量，交易池会逐渐拥堵。' })}</p>
        </Panel>
      </div>

      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Thợ đào chọn giao dịch nào trước?', en: 'Which transactions do miners pick first?', zh: '矿工优先选择哪些交易？' }),
            options: [
              tx({ vi: 'Giao dịch gửi sớm nhất', en: 'The ones sent earliest', zh: '最早发送的' }),
              tx({ vi: 'Giao dịch có mức phí trên mỗi vbyte cao nhất', en: 'The ones paying the highest fee per vbyte', zh: '每 vbyte 手续费最高的' }),
              tx({ vi: 'Giao dịch số tiền lớn nhất', en: 'The ones moving the largest amounts', zh: '金额最大的' }),
            ],
            correct: 1,
            why: tx({ vi: 'Chỗ trong khối có hạn, nên thợ đào tối đa hóa phí thu được trên mỗi vbyte. Số tiền chuyển không ảnh hưởng.', en: 'Block space is scarce, so miners maximise fees per vbyte. The amount being sent does not matter.', zh: '区块空间稀缺，矿工会最大化每 vbyte 的手续费收入。转账金额并不影响。' }),
          },
          {
            q: tx({ vi: 'Chuyển 1 BTC hay 0,001 BTC, phí có khác không (cùng kích thước giao dịch)?', en: 'Sending 1 BTC or 0.001 BTC with the same transaction size: is the fee different?', zh: '转 1 BTC 和 0.001 BTC（交易大小相同），手续费有区别吗？' }),
            options: [
              tx({ vi: 'Giống nhau, phí tính theo kích thước dữ liệu', en: 'The same: fees depend on data size', zh: '相同：手续费取决于数据大小' }),
              tx({ vi: 'Chuyển nhiều thì phí cao hơn theo phần trăm', en: 'Larger amounts pay a higher percentage', zh: '金额越大，按比例收费越高' }),
            ],
            correct: 0,
            why: tx({ vi: 'Khác với ngân hàng tính phí theo giá trị, Bitcoin tính theo số vbyte mà giao dịch chiếm trong khối.', en: 'Unlike banks that charge by value, Bitcoin charges by the vbytes a transaction takes up in the block.', zh: '与按金额收费的银行不同，比特币按交易在区块中占用的 vbyte 收费。' }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------- Bài 10: Fork và tấn công 51% ------------------------- */

const START_RACE: RaceState = { honest: 0, attacker: 0, status: 'running' };

const ChainRow: React.FC<{ label: string; count: number; color: string }> = ({ label, count, color }) => (
  <div className="flex items-center gap-2">
    <span className="w-28 shrink-0 text-[11px] font-semibold">{label}</span>
    <div className="flex flex-wrap gap-1">
      {Array.from({ length: Math.min(count, 40) }, (_, i) => (
        <span key={i} className="w-5 h-5 rounded text-[9px] font-bold text-white flex items-center justify-center" style={{ background: color }}>
          {i + 1}
        </span>
      ))}
      {count === 0 && <span className="text-[11px] text-ink-400">—</span>}
    </div>
  </div>
);

export const ConsensusLesson: React.FC<LessonProps> = ({ done, onPass }) => {
  const [qPct, setQPct] = useState(30);
  const [z, setZ] = useState(3);
  const [race, setRace] = useState<RaceState>(START_RACE);
  const [auto, setAuto] = useState(false);
  const [mc, setMc] = useState<number | null>(null);
  const q = qPct / 100;
  const exact = attackerSuccessProbability(q, z);
  const table = useMemo(() => Array.from({ length: 11 }, (_, k) => attackerSuccessProbability(q, k)), [q]);

  useEffect(() => {
    if (!auto) return;
    if (race.status !== 'running') {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => setRace((s) => raceStep(s, q, z, Math.random())), 350);
    return () => window.clearTimeout(t);
  }, [auto, race, q, z]);

  const reset = () => {
    setAuto(false);
    setRace(START_RACE);
  };
  const delivered = race.honest >= z;

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 10. Fork, chuỗi dài nhất và tấn công 51%', en: 'Lesson 10. Forks, the longest chain and 51% attacks', zh: '第 10 课：分叉、最长链与 51% 攻击' })}>
        <p>{tx({ vi: 'Đôi khi hai thợ đào tìm ra khối gần như cùng lúc, chuỗi tạm tách đôi (fork). Quy tắc của Bitcoin: mọi nút theo chuỗi có nhiều công đào nhất (thường gọi là chuỗi dài nhất). Khối bên nhánh thua bị bỏ, giao dịch trong đó quay về mempool.', en: 'Sometimes two miners find a block at almost the same moment and the chain briefly splits (a fork). Bitcoin’s rule: every node follows the chain with the most work (usually called the longest chain). Blocks on the losing branch are dropped and their transactions return to the mempool.', zh: '有时两个矿工几乎同时挖出区块，链会暂时分叉（fork）。比特币的规则：所有节点都跟随累计工作量最多的链（通常称为最长链）。落败分支上的区块被丢弃，其中的交易回到交易池。' })}</p>
        <p>{tx({ vi: 'Kẻ gian lợi dụng quy tắc này: trả tiền cho người bán, đồng thời bí mật đào một chuỗi khác không có giao dịch đó. Khi người bán giao hàng sau z xác nhận, nếu chuỗi bí mật đuổi kịp, kẻ gian công bố nó và lấy lại tiền (chi tiêu kép). Sách trắng Bitcoin (mục 11) cho công thức xác suất thành công.', en: 'An attacker can abuse this rule: pay a merchant while secretly mining another chain without that payment. After the merchant ships following z confirmations, if the secret chain catches up, the attacker publishes it and gets the money back (a double spend). Section 11 of the Bitcoin whitepaper gives the odds of success.', zh: '攻击者可以利用这一规则：向商家付款，同时秘密挖一条不含该笔付款的链。商家在 z 个确认后发货，如果秘密链追上，攻击者就公布它并拿回钱（双花）。比特币白皮书第 11 节给出了成功概率公式。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Đặt sức đào kẻ gian 30%, chờ 1 xác nhận và bấm "Tự chạy" vài lần. Sau đó tăng lên 6 xác nhận. Cuối cùng thử 51%: kẻ gian luôn thắng nếu đủ kiên nhẫn.', en: 'Set the attacker to 30%, wait for 1 confirmation and press Auto run a few times. Then raise it to 6 confirmations. Finally try 51%: the attacker always wins given enough time.', zh: '把攻击者算力设为 30%，等待 1 个确认并多次点击"自动运行"。然后提高到 6 个确认。最后试试 51%：只要时间足够，攻击者总会获胜。' })}</TryIt>

      <div className="grid lg:grid-cols-[1fr_1fr] gap-4">
        <Panel title={tx({ vi: 'Cuộc đua đào', en: 'The mining race', zh: '挖矿竞赛' })}>
          <label className="block text-xs font-semibold">
            {tx({ vi: 'Sức đào của kẻ gian', en: 'Attacker share of hash power', zh: '攻击者算力占比' })}: <span className="tabular-nums">{qPct}%</span>
            <input type="range" data-rp-nosweep min={1} max={60} value={qPct} onChange={(e) => { setQPct(Number(e.target.value)); reset(); setMc(null); }} className="w-full mt-1 accent-red-600" />
          </label>
          <label className="block text-xs font-semibold">
            {tx({ vi: 'Người bán chờ số xác nhận (z)', en: 'Confirmations the merchant waits for (z)', zh: '商家等待的确认数（z）' })}: <span className="tabular-nums">{z}</span>
            <input type="range" data-rp-nosweep min={0} max={10} value={z} onChange={(e) => { setZ(Number(e.target.value)); reset(); setMc(null); }} className="w-full mt-1 accent-[#146EBE]" />
          </label>
          <div className="space-y-2 rounded-lg bg-paper-50 dark:bg-ink-900 p-3">
            <ChainRow label={tx({ vi: 'Chuỗi trung thực', en: 'Honest chain', zh: '诚实链' })} count={race.honest} color="#059669" />
            <ChainRow label={tx({ vi: 'Chuỗi bí mật', en: 'Secret chain', zh: '秘密链' })} count={race.attacker} color="#DC2626" />
          </div>
          <p className="text-xs">
            {delivered
              ? tx({ vi: `Người bán đã thấy ${z} xác nhận và giao hàng.`, en: `The merchant saw ${z} confirmations and shipped the goods.`, zh: `商家已看到 ${z} 个确认并发货。` })
              : tx({ vi: `Người bán đang chờ: ${race.honest}/${z} xác nhận.`, en: `The merchant is waiting: ${race.honest}/${z} confirmations.`, zh: `商家等待中：${race.honest}/${z} 个确认。` })}
          </p>
          {race.status !== 'running' && (
            <p className={`text-sm font-bold inline-flex items-center gap-1 ${race.status === 'attacker' ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
              {race.status === 'attacker' ? <ShieldAlert className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              {race.status === 'attacker'
                ? tx({ vi: 'Chuỗi bí mật đuổi kịp: kẻ gian công bố và chi tiêu kép thành công!', en: 'The secret chain caught up: the attacker publishes it and the double spend succeeds!', zh: '秘密链已追上：攻击者公布它，双花成功！' })
                : tx({ vi: 'Kẻ gian bị bỏ xa 12 khối và bỏ cuộc. Giao dịch an toàn.', en: 'The attacker fell 12 blocks behind and gave up. The payment is safe.', zh: '攻击者落后 12 个区块后放弃。交易安全。' })}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} disabled={race.status !== 'running'} onClick={() => setRace((s) => raceStep(s, q, z, Math.random()))}>
              <SkipForward className="w-4 h-4" /> {tx({ vi: 'Khối tiếp theo', en: 'Next block', zh: '下一个区块' })}
            </button>
            <button type="button" className={btnPrimary} disabled={race.status !== 'running'} onClick={() => setAuto((a) => !a)}>
              {auto ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {auto ? tx({ vi: 'Dừng', en: 'Pause', zh: '暂停' }) : tx({ vi: 'Tự chạy', en: 'Auto run', zh: '自动运行' })}
            </button>
            <button type="button" className={btnGhost} onClick={reset}>
              <RotateCcw className="w-4 h-4" /> {tx({ vi: 'Làm lại', en: 'Reset', zh: '重置' })}
            </button>
          </div>
        </Panel>

        <Panel title={tx({ vi: 'Xác suất kẻ gian thắng (công thức Nakamoto)', en: 'Attacker’s odds of winning (Nakamoto formula)', zh: '攻击者获胜概率（中本聪公式）' })}>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={tx({ vi: `Với ${qPct}% và ${z} xác nhận`, en: `At ${qPct}% and ${z} confirmations`, zh: `${qPct}% 算力、${z} 个确认` })} value={`${fmtNum(exact * 100, exact < 0.01 ? 4 : 2)}%`} tone={exact > 0.1 ? 'bad' : 'good'} />
            <Stat
              label={tx({ vi: 'Mô phỏng 3.000 cuộc đua', en: '3,000 simulated races', zh: '模拟 3,000 次竞赛' })}
              value={mc === null ? '—' : `${fmtNum(mc * 100, 2)}%`}
              hint={
                <button type="button" className="text-[#146EBE] font-semibold" onClick={() => setMc(monteCarloAttack(q, z, 3000, seededRandom(Date.now() % 1e9)))}>
                  {tx({ vi: 'Chạy mô phỏng', en: 'Run simulation', zh: '运行模拟' })}
                </button>
              }
            />
          </div>
          <div className="space-y-1">
            {table.map((p, k) => (
              <div key={k} className={`grid grid-cols-[3.5rem_1fr] items-center gap-2 ${k === z ? 'font-bold' : ''}`}>
                <span className="text-[11px]">z = {k}</span>
                <Bar value={p} max={1} color={k === z ? '#DC2626' : '#F87171'} label={`${fmtNum(p * 100, p < 0.001 ? 5 : p < 0.01 ? 3 : 1)}%`} />
              </div>
            ))}
          </div>
          <p className="text-[10px] text-ink-500">
            {tx({ vi: 'Mô phỏng tính từng khối nên lệch nhẹ so với công thức (công thức dùng xấp xỉ Poisson). Khi kẻ gian có từ 50% trở lên, xác suất là 100%.', en: 'The simulation counts block by block, so it differs slightly from the formula (which uses a Poisson approximation). With 50% or more, the probability is 100%.', zh: '模拟按区块逐个计算，与公式（采用泊松近似）略有差异。攻击者算力达到 50% 或以上时，概率为 100%。' })}
          </p>
        </Panel>
      </div>

      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Khi có fork, các nút Bitcoin chọn nhánh nào?', en: 'When there is a fork, which branch do Bitcoin nodes follow?', zh: '出现分叉时，比特币节点跟随哪条分支？' }),
            options: [
              tx({ vi: 'Nhánh có nhiều công đào nhất (chuỗi dài nhất)', en: 'The branch with the most work (the longest chain)', zh: '累计工作量最多的分支（最长链）' }),
              tx({ vi: 'Nhánh do quỹ Bitcoin chọn', en: 'The one chosen by a Bitcoin foundation', zh: '由比特币基金会选择的分支' }),
              tx({ vi: 'Nhánh xuất hiện trước', en: 'Whichever appeared first', zh: '先出现的分支' }),
            ],
            correct: 0,
            why: tx({ vi: 'Không cần ai điều phối: mỗi nút tự áp dụng cùng một quy tắc và tự hội tụ về cùng một chuỗi.', en: 'No coordinator is needed: every node applies the same rule and they converge on the same chain.', zh: '无需协调者：每个节点都应用同一规则，并自然收敛到同一条链。' }),
          },
          {
            q: tx({ vi: 'Kẻ gian có 10% sức đào. Người bán nên làm gì để an toàn hơn?', en: 'An attacker has 10% of the hash power. What should a merchant do to be safer?', zh: '攻击者拥有 10% 算力，商家怎样做更安全？' }),
            options: [
              tx({ vi: 'Chờ thêm xác nhận trước khi giao hàng', en: 'Wait for more confirmations before shipping', zh: '发货前等待更多确认' }),
              tx({ vi: 'Giao hàng ngay khi thấy giao dịch trong mempool', en: 'Ship as soon as the payment appears in the mempool', zh: '一看到交易进入交易池就发货' }),
            ],
            correct: 0,
            why: tx({ vi: 'Với 10% sức đào, 6 xác nhận giảm xác suất thành công xuống khoảng 0,02%.', en: 'Against 10% of the hash power, 6 confirmations cut the success rate to about 0.02%.', zh: '面对 10% 的算力，6 个确认可将成功率降至约 0.02%。' }),
          },
        ]}
      />
    </div>
  );
};

/* ------------------------- Bài 11: Halving và độ khó ------------------------- */

const HALVING_YEARS = ['2009', '2012', '2016', '2020', '2024', '2028', '2032', '2036'];
const MULTS = [0.5, 1, 1.5, 2, 4];

const SupplyChart: React.FC<{ height: number }> = ({ height }) => {
  const W = 640;
  const H = 220;
  const pad = { l: 44, r: 12, t: 12, b: 28 };
  const maxH = 8 * HALVING_INTERVAL;
  const x = (h: number) => pad.l + (Math.min(h, maxH) / maxH) * (W - pad.l - pad.r);
  const y = (frac: number) => H - pad.b - frac * (H - pad.t - pad.b);
  const pts: string[] = [];
  for (let h = 0; h <= maxH; h += 20_000) pts.push(`${x(h).toFixed(1)},${y(totalSupplySats(h) / BTC_MAX_SUPPLY_SATS).toFixed(1)}`);
  const steps: string[] = [];
  for (let e = 0; e < 8; e++) {
    const s = blockSubsidySats(e * HALVING_INTERVAL) / (50 * SATS_PER_BTC);
    steps.push(`${x(e * HALVING_INTERVAL).toFixed(1)},${y(s).toFixed(1)} ${x((e + 1) * HALVING_INTERVAL).toFixed(1)},${y(s).toFixed(1)}`);
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-3xl mx-auto h-auto" role="img" aria-label={tx({ vi: 'Biểu đồ cung Bitcoin và phần thưởng khối', en: 'Chart of Bitcoin supply and block reward', zh: '比特币供应量与区块奖励图' })}>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={W - pad.r} y1={y(f)} y2={y(f)} stroke="currentColor" strokeOpacity={0.1} />
          <text x={pad.l - 6} y={y(f) + 3} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>
            {fmtNum(f * 21, 1)}M
          </text>
        </g>
      ))}
      {HALVING_YEARS.map((yr, e) => (
        <text key={yr} x={x(e * HALVING_INTERVAL)} y={H - 10} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.6}>
          {yr}
        </text>
      ))}
      <polyline points={steps.join(' ')} fill="none" stroke="#F59E0B" strokeWidth={2} />
      <polyline points={pts.join(' ')} fill="none" stroke="#146EBE" strokeWidth={2.5} />
      <line x1={x(height)} x2={x(height)} y1={pad.t} y2={H - pad.b} stroke="#DC2626" strokeDasharray="4 3" />
      <text x={x(height) + 4} y={pad.t + 10} fontSize={10} fill="#DC2626">
        {tx({ vi: 'Hiện tại', en: 'Now', zh: '当前' })}
      </text>
    </svg>
  );
};

export const HalvingLesson: React.FC<LessonProps> = ({ live, done, onPass }) => {
  const { height, estimated } = currentHeight(live);
  const subsidy = blockSubsidySats(height) / SATS_PER_BTC;
  const supply = totalSupplySats(height) / SATS_PER_BTC;
  const nextH = nextHalvingHeight(height);
  const avgSec = live?.btc?.avgBlockSec || 600;
  const nextDate = new Date(Date.now() + (nextH - height) * avgSec * 1000);
  const [mults, setMults] = useState<number[]>([1, 2, 2, 0.5, 1]);
  const epochs = useMemo(() => {
    let h = 1;
    const rates = mults.map((m) => (h *= m));
    return simulateRetarget(rates);
  }, [mults]);
  const btc = live?.btc;
  const locale = tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 11. Halving và điều chỉnh độ khó', en: 'Lesson 11. Halving and difficulty adjustment', zh: '第 11 课：减半与难度调整' })}>
        <p>{tx({ vi: 'Halving: cứ 210.000 khối (khoảng 4 năm), phần thưởng coinbase giảm một nửa: 50, 25, 12,5, 6,25, rồi 3,125 BTC từ tháng 4/2024. Cộng dồn dãy này được gần 21 triệu BTC, nên Bitcoin có nguồn cung cố định và lịch phát hành biết trước.', en: 'Halving: every 210,000 blocks (about four years) the coinbase reward is cut in half: 50, 25, 12.5, 6.25, then 3.125 BTC since April 2024. The series adds up to just under 21 million BTC, so Bitcoin has a fixed supply and a known issuance schedule.', zh: '减半：每 210,000 个区块（约四年），coinbase 奖励减半：50、25、12.5、6.25，自 2024 年 4 月起为 3.125 BTC。这个数列累加略低于 2100 万 BTC，因此比特币供应固定、发行计划可预知。' })}</p>
        <p>{tx({ vi: 'Điều chỉnh độ khó: cứ 2.016 khối (khoảng 2 tuần), mạng so thời gian thực tế với mục tiêu 10 phút mỗi khối. Đào nhanh quá thì tăng độ khó, chậm quá thì giảm (tối đa 4 lần mỗi kỳ). Nhờ vậy dù thêm bao nhiêu máy đào, khối vẫn ra khoảng 10 phút.', en: 'Difficulty adjustment: every 2,016 blocks (about two weeks) the network compares the real time with the 10-minute target. If blocks came too fast, difficulty goes up; too slow, it goes down (by at most 4x per period). So however many miners join, blocks still arrive about every 10 minutes.', zh: '难度调整：每 2,016 个区块（约两周），网络将实际时间与每块 10 分钟的目标比较。出块太快就提高难度，太慢就降低（每期最多 4 倍）。因此无论加入多少矿机，出块时间始终约 10 分钟。' })}</p>
      </Explain>

      <Panel title={tx({ vi: 'Lịch phát hành Bitcoin', en: 'Bitcoin issuance schedule', zh: '比特币发行计划' })}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Khối hiện tại', en: 'Current block', zh: '当前区块' })} value={`#${fmtNum(height)}`} hint={estimated ? tx({ vi: 'Ước tính (chưa tải được dữ liệu)', en: 'Estimated (data not loaded)', zh: '估算（数据未加载）' }) : 'mempool.space'} />
          <Stat label={tx({ vi: 'Phần thưởng mỗi khối', en: 'Reward per block', zh: '每块奖励' })} value={`${fmtNum(subsidy, 3)} BTC`} />
          <Stat label={tx({ vi: 'Đã phát hành', en: 'Issued so far', zh: '已发行' })} value={`${fmtNum(supply / 1e6, 3)}M BTC`} hint={`${fmtNum((supply / 21e6) * 100, 2)}% / 21M`} />
          <Stat
            label={tx({ vi: 'Halving tiếp theo', en: 'Next halving', zh: '下次减半' })}
            value={`#${fmtNum(nextH)}`}
            hint={`${fmtNum(nextH - height)} ${tx({ vi: 'khối', en: 'blocks', zh: '个区块' })} · ~${nextDate.toLocaleDateString(locale, { month: 'short', year: 'numeric' })}`}
          />
        </div>
        <SupplyChart height={height} />
        <p className="text-[10px] text-ink-500 flex flex-wrap gap-3">
          <span><span className="inline-block w-3 h-0.5 align-middle bg-[#146EBE] mr-1" />{tx({ vi: 'Tổng cung đã phát hành', en: 'Total supply issued', zh: '累计发行量' })}</span>
          <span><span className="inline-block w-3 h-0.5 align-middle bg-amber-500 mr-1" />{tx({ vi: 'Phần thưởng khối (tỷ lệ so với 50 BTC)', en: 'Block reward (as a share of 50 BTC)', zh: '区块奖励（相对 50 BTC 的比例）' })}</span>
        </p>
      </Panel>

      <TryIt>{tx({ vi: 'Chọn sức đào cho từng kỳ 2.016 khối bên dưới (ví dụ kỳ 2 gấp đôi). Xem khối ra nhanh hơn trong kỳ đó, rồi độ khó tăng ở kỳ sau và thời gian quay về 10 phút.', en: 'Pick the hash power for each 2,016-block period below (for example, double it in period 2). Blocks come faster during that period, then difficulty rises in the next one and block time returns to 10 minutes.', zh: '为下面每个 2,016 区块周期选择算力（例如第 2 期翻倍）。该周期出块变快，下一期难度上升，出块时间回到 10 分钟。' })}</TryIt>
      <Panel title={tx({ vi: 'Mô phỏng điều chỉnh độ khó', en: 'Difficulty adjustment simulator', zh: '难度调整模拟器' })}>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-left text-ink-500">
                <th className="py-1 pr-2">{tx({ vi: 'Kỳ', en: 'Period', zh: '周期' })}</th>
                <th className="py-1 pr-2">{tx({ vi: 'Sức đào thay đổi', en: 'Hash power change', zh: '算力变化' })}</th>
                <th className="py-1 pr-2">{tx({ vi: 'Sức đào', en: 'Hash power', zh: '算力' })}</th>
                <th className="py-1 pr-2">{tx({ vi: 'Độ khó', en: 'Difficulty', zh: '难度' })}</th>
                <th className="py-1 pr-2">{tx({ vi: 'Thời gian khối', en: 'Block time', zh: '出块时间' })}</th>
              </tr>
            </thead>
            <tbody>
              {epochs.map((e, i) => {
                const off = Math.abs(e.avgBlockSeconds - 600) > 30;
                return (
                  <tr key={e.epoch} className="border-t border-paper-200 dark:border-ink-800">
                    <td className="py-1.5 pr-2 font-bold">{e.epoch}</td>
                    <td className="py-1.5 pr-2">
                      <div className="flex flex-wrap gap-1">
                        {MULTS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setMults((s) => s.map((x, j) => (j === i ? m : x)))}
                            className={`px-1.5 py-0.5 rounded border ${mults[i] === m ? 'border-[#146EBE] bg-[#146EBE] text-white' : 'border-paper-300 dark:border-ink-700'}`}
                          >
                            ×{fmtNum(m, 1)}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-1.5 pr-2 tabular-nums">{fmtNum(e.hashrate, 2)}</td>
                    <td className="py-1.5 pr-2 tabular-nums">{fmtNum(e.difficulty, 2)}</td>
                    <td className={`py-1.5 pr-2 tabular-nums font-semibold ${off ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                      {fmtDuration(e.avgBlockSeconds)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-ink-500">{tx({ vi: 'Đơn vị quy ước: sức đào 1 với độ khó 1 cho đúng 10 phút mỗi khối.', en: 'Units: hash power 1 at difficulty 1 gives exactly 10 minutes per block.', zh: '约定单位：算力 1、难度 1 时正好每块 10 分钟。' })}</p>
        {btc && btc.retargetProgress !== null && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-paper-200 dark:border-ink-800">
            <Stat label={tx({ vi: 'Kỳ thật hiện tại', en: 'Current real period', zh: '当前真实周期' })} value={`${fmtNum(btc.retargetProgress ?? 0, 1)}%`} hint={`${fmtNum(btc.retargetBlocks ?? 0)} / ${fmtNum(RETARGET_INTERVAL)} ${tx({ vi: 'khối còn lại', en: 'blocks left', zh: '个区块剩余' })}`} />
            <Stat label={tx({ vi: 'Dự báo thay đổi độ khó', en: 'Expected difficulty change', zh: '预计难度变化' })} value={`${(btc.retargetPct ?? 0) > 0 ? '+' : ''}${fmtNum(btc.retargetPct ?? 0, 2)}%`} />
            <Stat label={tx({ vi: 'Thời gian khối trung bình', en: 'Average block time', zh: '平均出块时间' })} value={btc.avgBlockSec ? fmtDuration(btc.avgBlockSec) : '—'} />
            <Stat label={tx({ vi: 'Độ khó hiện tại', en: 'Current difficulty', zh: '当前难度' })} value={btc.difficulty ? `${fmtNum(btc.difficulty / 1e12, 2)} T` : '—'} />
          </div>
        )}
      </Panel>

      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Nếu sức đào toàn mạng tăng gấp đôi, điều gì xảy ra sau kỳ điều chỉnh?', en: 'If the network’s hash power doubles, what happens after the next adjustment?', zh: '如果全网算力翻倍，下一次调整后会怎样？' }),
            options: [
              tx({ vi: 'Độ khó tăng gấp đôi, khối lại ra khoảng 10 phút', en: 'Difficulty doubles and blocks return to about 10 minutes', zh: '难度翻倍，出块回到约 10 分钟' }),
              tx({ vi: 'Khối ra 5 phút mãi mãi', en: 'Blocks come every 5 minutes forever', zh: '永远每 5 分钟出一块' }),
              tx({ vi: 'Phần thưởng tăng gấp đôi', en: 'The reward doubles', zh: '奖励翻倍' }),
            ],
            correct: 0,
            why: tx({ vi: 'Thêm máy đào không in thêm Bitcoin nhanh hơn, chỉ làm mạng an toàn hơn.', en: 'More miners do not print Bitcoin faster; they only make the network more secure.', zh: '更多矿机不会让比特币发行更快，只会让网络更安全。' }),
          },
          {
            q: tx({ vi: 'Halving làm thay đổi điều gì?', en: 'What does a halving change?', zh: '减半改变的是什么？' }),
            options: [
              tx({ vi: 'Số BTC mới phát hành mỗi khối giảm một nửa', en: 'The number of new BTC issued per block is cut in half', zh: '每个区块新发行的 BTC 数量减半' }),
              tx({ vi: 'Giá Bitcoin tăng gấp đôi', en: 'The Bitcoin price doubles', zh: '比特币价格翻倍' }),
              tx({ vi: 'Số dư trong ví giảm một nửa', en: 'Wallet balances are cut in half', zh: '钱包余额减半' }),
            ],
            correct: 0,
            why: tx({ vi: 'Halving chỉ giảm tốc độ phát hành mới; giá do cung cầu thị trường quyết định, không có gì đảm bảo.', en: 'A halving only slows new issuance; the price is set by supply and demand, with no guarantee.', zh: '减半只降低新币发行速度；价格由市场供需决定，没有任何保证。' }),
          },
        ]}
      />
    </div>
  );
};

/* ---------------------------------- Bài 12: Proof of Stake ---------------------------------- */

const START_VALIDATORS: Validator[] = [
  { name: 'An', stake: 40 },
  { name: 'Binh', stake: 25 },
  { name: 'Chi', stake: 20 },
  { name: 'Dung', stake: 15 },
];
const V_COLORS = ['#146EBE', '#059669', '#D97706', '#7C3AED'];

export const PosLesson: React.FC<LessonProps> = ({ done, onPass }) => {
  const [vals, setVals] = useState<Validator[]>(START_VALIDATORS);
  const [recent, setRecent] = useState<number[]>([]);
  const [counts, setCounts] = useState<number[] | null>(null);
  const total = vals.reduce((s, v) => s + (v.slashed ? 0 : v.stake), 0);

  const propose = () => {
    const k = pickValidator(vals, Math.random());
    if (k >= 0) setRecent((r) => [k, ...r].slice(0, 16));
  };
  const run = () => setCounts(simulateStakeRounds(vals, 1000, seededRandom(Date.now() % 1e9)));

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Bài 12. Proof of Stake: đặt cọc thay cho đào', en: 'Lesson 12. Proof of Stake: staking instead of mining', zh: '第 12 课：权益证明——用质押代替挖矿' })}>
        <p>{tx({ vi: 'Proof of Stake (PoS) không bắt máy tính giải đố. Người muốn tạo khối (validator) đặt cọc coin; mạng chọn ngẫu nhiên người đề xuất khối theo tỷ lệ tiền cọc. Ai gian lận, ví dụ ký hai khối khác nhau cùng một lượt, bị cắt một phần tiền cọc (slashing).', en: 'Proof of Stake (PoS) does not make computers solve puzzles. Would-be block producers (validators) lock up coins as a stake; the network randomly picks the next proposer in proportion to stake. Anyone who cheats, for example by signing two different blocks for the same slot, loses part of their stake (slashing).', zh: '权益证明（PoS）不需要计算机解谜。想出块的人（验证者）质押代币；网络按质押比例随机选出下一个区块提议者。作恶者（例如在同一时段签署两个不同区块）会被罚没部分质押（slashing）。' })}</p>
        <p>{tx({ vi: 'Ethereum chuyển từ PoW sang PoS ngày 15/9/2022 (The Merge), cần 32 ETH để chạy một validator và giảm điện năng khoảng 99,95%. Cardano dùng PoS Ouroboros, người giữ ADA ủy quyền cho các pool mà không bị khóa coin.', en: 'Ethereum switched from PoW to PoS on 15 September 2022 (The Merge); running a validator takes 32 ETH, and energy use fell by about 99.95%. Cardano uses Ouroboros PoS, where ADA holders delegate to pools without locking their coins.', zh: '以太坊于 2022 年 9 月 15 日（The Merge）从 PoW 转向 PoS，运行一个验证者需要 32 ETH，能耗下降约 99.95%。Cardano 采用 Ouroboros PoS，ADA 持有者可委托给质押池而无需锁定代币。' })}</p>
      </Explain>
      <TryIt>{tx({ vi: 'Bấm "Chạy 1.000 lượt" và so số khối mỗi người với tỷ lệ cọc. Sau đó cho Binh "Gian lận": Binh mất một nửa cọc và bị loại, không còn được chọn.', en: 'Press "Run 1,000 rounds" and compare each validator’s blocks with their stake share. Then make Binh cheat: Binh loses half the stake and is ejected, never picked again.', zh: '点击"运行 1,000 轮"，比较每位验证者的出块数与质押占比。然后让 Binh 作恶：Binh 失去一半质押并被剔除，不再被选中。' })}</TryIt>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={tx({ vi: 'Validator và tiền cọc', en: 'Validators and stake', zh: '验证者与质押' })}>
          {vals.map((v, i) => (
            <div key={v.name} className={`grid grid-cols-[4rem_1fr_4.5rem_auto] items-center gap-2 text-xs ${v.slashed ? 'opacity-60' : ''}`}>
              <span className="font-bold" style={{ color: V_COLORS[i] }}>{v.name}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(v.stake)}
                disabled={v.slashed}
                aria-label={tx({ vi: `Tiền cọc của ${v.name}`, en: `${v.name} stake`, zh: `${v.name} 的质押` })}
                onChange={(e) => setVals((s) => s.map((x, j) => (j === i ? { ...x, stake: Number(e.target.value) } : x)))}
                className="w-full accent-[#146EBE]"
              />
              <span className="tabular-nums text-right">
                {fmtNum(v.stake, 1)} · {total > 0 && !v.slashed ? fmtNum((v.stake / total) * 100, 0) : 0}%
              </span>
              {v.slashed ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 dark:text-red-400">
                  <Ban className="w-3.5 h-3.5" /> {tx({ vi: 'Bị phạt', en: 'Slashed', zh: '已罚没' })}
                </span>
              ) : (
                <button type="button" onClick={() => setVals((s) => s.map((x, j) => (j === i ? slashValidator(x, 50) : x)))} className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-700 dark:text-red-400">
                  <Gavel className="w-3.5 h-3.5" /> {tx({ vi: 'Gian lận', en: 'Cheat', zh: '作恶' })}
                </button>
              )}
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={propose} className={btnPrimary}>
              <SkipForward className="w-4 h-4" /> {tx({ vi: 'Chọn người đề xuất khối', en: 'Pick the next proposer', zh: '选出下一个提议者' })}
            </button>
            <button type="button" onClick={run} className={btnGhost}>
              <Play className="w-4 h-4" /> {tx({ vi: 'Chạy 1.000 lượt', en: 'Run 1,000 rounds', zh: '运行 1,000 轮' })}
            </button>
            <button type="button" onClick={() => { setVals(START_VALIDATORS); setRecent([]); setCounts(null); }} className={btnGhost}>
              <RotateCcw className="w-4 h-4" /> {tx({ vi: 'Làm lại', en: 'Reset', zh: '重置' })}
            </button>
          </div>
          {recent.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {recent.map((k, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white" style={{ background: V_COLORS[k] }}>
                  {vals[k].name}
                </span>
              ))}
            </div>
          )}
          <p className="text-[10px] text-ink-500">{tx({ vi: 'Trong mô phỏng, gian lận bị cắt 50% cọc cho dễ thấy. Trên Ethereum mức phạt ban đầu nhỏ hơn nhưng tăng mạnh nếu nhiều validator cùng vi phạm.', en: 'In this simulator cheating costs 50% of the stake so it is easy to see. On Ethereum the initial penalty is smaller but grows sharply when many validators misbehave together.', zh: '本模拟中作恶会被罚没 50% 质押以便观察。以太坊的初始罚金较小，但若许多验证者同时违规，罚金会大幅增加。' })}</p>
        </Panel>

        <Panel title={tx({ vi: 'Kết quả 1.000 lượt so với tỷ lệ cọc', en: '1,000 rounds compared with stake share', zh: '1,000 轮结果与质押占比对比' })}>
          {counts ? (
            vals.map((v, i) => (
              <div key={v.name} className="space-y-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold" style={{ color: V_COLORS[i] }}>{v.name}</span>
                  <span className="tabular-nums">
                    {fmtNum(counts[i])} {tx({ vi: 'khối', en: 'blocks', zh: '个区块' })} · {tx({ vi: 'kỳ vọng', en: 'expected', zh: '期望' })} {total > 0 && !v.slashed ? fmtNum((v.stake / total) * 1000) : 0}
                  </span>
                </div>
                <Bar value={counts[i]} max={1000} color={V_COLORS[i]} />
              </div>
            ))
          ) : (
            <p className="text-xs text-ink-500">{tx({ vi: 'Bấm "Chạy 1.000 lượt" để xem.', en: 'Press "Run 1,000 rounds" to see.', zh: '点击"运行 1,000 轮"查看。' })}</p>
          )}
          <table className="w-full text-[11px] mt-2">
            <thead>
              <tr className="text-left text-ink-500">
                <th className="py-1" />
                <th className="py-1">Proof of Work</th>
                <th className="py-1">Proof of Stake</th>
              </tr>
            </thead>
            <tbody>
              {[
                [tx({ vi: 'Chọn người tạo khối theo', en: 'Proposer chosen by', zh: '出块者选择依据' }), tx({ vi: 'Sức tính toán', en: 'Computing power', zh: '算力' }), tx({ vi: 'Tiền đặt cọc', en: 'Staked coins', zh: '质押币量' })],
                [tx({ vi: 'Chi phí của kẻ tấn công', en: 'Cost for an attacker', zh: '攻击者成本' }), tx({ vi: 'Máy đào và điện', en: 'Hardware and electricity', zh: '矿机与电力' }), tx({ vi: 'Mua và khóa phần lớn coin', en: 'Buying and locking most coins', zh: '购买并锁定大部分代币' })],
                [tx({ vi: 'Hình phạt gian lận', en: 'Penalty for cheating', zh: '作恶惩罚' }), tx({ vi: 'Mất tiền điện, khối bị bỏ', en: 'Wasted electricity, block rejected', zh: '浪费电力，区块被拒' }), tx({ vi: 'Bị cắt cọc (slashing)', en: 'Stake slashed', zh: '质押被罚没' })],
                [tx({ vi: 'Ví dụ', en: 'Examples', zh: '示例' }), 'Bitcoin, Litecoin, Dogecoin', 'Ethereum, Cardano, Solana'],
              ].map((r, i) => (
                <tr key={i} className="border-t border-paper-200 dark:border-ink-800">
                  {r.map((c, j) => (
                    <td key={j} className={`py-1 pr-2 ${j === 0 ? 'font-semibold' : ''}`}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <Quiz
        done={done}
        onPass={onPass}
        items={[
          {
            q: tx({ vi: 'Trong PoS, validator đặt cọc 40% tổng số coin sẽ được chọn khoảng bao nhiêu phần trăm số khối?', en: 'In PoS, a validator with 40% of all stake is picked for roughly what share of blocks?', zh: '在 PoS 中，质押占全部 40% 的验证者大约被选中出多少比例的区块？' }),
            options: ['10%', '40%', '100%'],
            correct: 1,
            why: tx({ vi: 'Xác suất được chọn tỷ lệ thuận với tiền cọc, giống như trong PoW tỷ lệ thuận với sức đào.', en: 'The chance of being picked is proportional to stake, just as in PoW it is proportional to hash power.', zh: '被选中的概率与质押成正比，就像 PoW 中与算力成正比一样。' }),
          },
          {
            q: tx({ vi: 'Điều gì ngăn validator PoS ký hai khối mâu thuẫn?', en: 'What stops a PoS validator from signing two conflicting blocks?', zh: '是什么阻止 PoS 验证者签署两个相互冲突的区块？' }),
            options: [
              tx({ vi: 'Bị cắt tiền cọc và loại khỏi mạng (slashing)', en: 'Losing part of the stake and being ejected (slashing)', zh: '被罚没部分质押并被剔除（slashing）' }),
              tx({ vi: 'Không có gì ngăn cản', en: 'Nothing stops it', zh: '没有任何阻止' }),
              tx({ vi: 'Phải trả phí điện cao hơn', en: 'Paying a higher electricity bill', zh: '支付更高的电费' }),
            ],
            correct: 0,
            why: tx({ vi: 'Hai chữ ký mâu thuẫn là bằng chứng gian lận mà ai cũng kiểm tra được, nên hình phạt được thực thi tự động.', en: 'Two conflicting signatures are proof of cheating that anyone can check, so the penalty is enforced automatically.', zh: '两个冲突签名是任何人都能验证的作恶证据，因此惩罚可以自动执行。' }),
          },
        ]}
      />
    </div>
  );
};
