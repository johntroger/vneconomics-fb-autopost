/** Bài 4 đến 6: phí gas EIP-1559, ký hay từ chối, hoán đổi xuyên chuỗi HTLC. */
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, FileSearch, Flame, Gauge, Lock, RotateCcw, ShieldAlert, ShieldCheck, Shuffle, ThumbsDown, ThumbsUp } from 'lucide-react';
import { encodeFunctionData, erc20Abi, parseAbi, type Hex } from 'viem';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SIGN_CASES, TN_QUIZZES } from './tnContent.ts';
import { baseFeePath, chainById, CHAINS, decodeCall, feeOutcome, gweiOf, MAX_UINT, runHtlc, type CallRisk, type ChainId } from './tnModels.ts';
import { btnGhost, btnPrimary, Explain, Formula, inputCls, LineChart, Note, num, Out, Row, rowOf, SectionCard, Seg, Slider, Stat, Toggle, TriQuiz, TryIt, type TnLessonProps } from './tnUi.tsx';

/* ─────────────── Bài 4 ─────────────── */

const JOBS = [
  { id: 'send', gas: 21000, label: { vi: 'Gửi ETH', en: 'Send ETH', zh: '发送 ETH' } },
  { id: 'token', gas: 50000, label: { vi: 'Gửi token ERC-20', en: 'Send an ERC-20 token', zh: '发送 ERC-20 代币' } },
  { id: 'swap', gas: 150000, label: { vi: 'Đổi trên DEX', en: 'Swap on a DEX', zh: '在 DEX 兑换' } },
  { id: 'mint', gas: 120000, label: { vi: 'Đúc NFT', en: 'Mint an NFT', zh: '铸造 NFT' } },
];

export const GasLesson: React.FC<TnLessonProps> = ({ done, onPass, onSummary, status }) => {
  const [start, setStart] = useState(20);
  const [full, setFull] = useState(100);
  const [maxFee, setMaxFee] = useState(30);
  const [tip, setTip] = useState(2);
  const [job, setJob] = useState('send');
  const [price, setPrice] = useState(3000);
  const path = useMemo(() => baseFeePath(start, full / 100, 20), [start, full]);
  const now = feeOutcome(start, maxFee, tip);
  const stuckAt = path.findIndex((b) => b > maxFee);
  const g = JOBS.find((j) => j.id === job) ?? JOBS[0];
  const usd = (gwei: number) => (gwei * g.gas * price) / 1e9;

  useEffect(() => {
    onSummary(`Base fee ${start} gwei, blocks ${full}% full, base fee after 20 blocks ${path[20].toFixed(2)} gwei. Max fee ${maxFee}, tip ${tip}. Included now: ${now.included}, pays ${now.paid.toFixed(2)} gwei. ${stuckAt > 0 ? `If not mined, the max fee is too low from block ${stuckAt}.` : ''} Job: ${g.gas} gas, about $${usd(now.paid).toFixed(3)} at an assumed ETH price of $${price}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, full, maxFee, tip, job, price, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Phí gồm hai phần: một phần bị đốt, một phần là boa', en: 'The fee has two parts: one is burned, one is a tip', zh: '费用分两部分：一部分销毁，一部分是小费' })}>
        <p>{tx({ vi: 'Từ EIP-1559, mỗi khối có phí cơ sở do giao thức tự tính. Khối trước đầy hơn một nửa thì phí tăng, vơi hơn một nửa thì giảm, tối đa 12,5% mỗi khối. Phí cơ sở bị đốt. Bạn chỉ thêm tiền boa cho người đề xuất khối.', en: 'Since EIP-1559 every block has a base fee set by the protocol. If the previous block was more than half full the fee rises, if less it falls, by up to 12.5% per block. The base fee is burned. You only add a tip for the block proposer.', zh: '自 EIP-1559 起，每个区块都有由协议计算的基础费。上一区块超过半满则上涨，不足半满则下降，每块最多 12.5%。基础费会被销毁，你只需另付小费给区块提议者。' })}</p>
        <Formula>{`base[n+1] = base[n] × (1 + (full − 50%) / 50% × 1/8)`}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Phí cơ sở leo thang ra sao', en: 'How the base fee climbs', zh: '基础费如何攀升' })} icon={<Flame className="w-5 h-5 text-orange-600" />}>
        <div className="grid lg:grid-cols-[18rem_1fr] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Phí cơ sở hiện tại', en: 'Base fee now', zh: '当前基础费' })} value={start} min={1} max={100} step={1} onChange={setStart} display={`${start} gwei`} />
            <Slider label={tx({ vi: 'Khối đầy', en: 'Block fullness', zh: '区块占用率' })} value={full} min={0} max={100} step={5} onChange={setFull} display={`${full}%`} />
            <Slider label={tx({ vi: 'Phí tối đa bạn chấp nhận', en: 'Your max fee', zh: '你的最高费用' })} value={maxFee} min={1} max={200} step={1} onChange={setMaxFee} display={`${maxFee} gwei`} />
            <Slider label={tx({ vi: 'Tiền boa tối đa', en: 'Max tip', zh: '最高小费' })} value={tip} min={0} max={20} step={0.5} onChange={setTip} display={`${num(tip, 1)} gwei`} />
          </div>
          <div className="space-y-3 min-w-0">
            <LineChart ariaLabel={tx({ vi: 'Phí cơ sở trong 20 khối tới', en: 'Base fee over the next 20 blocks', zh: '未来 20 个区块的基础费' })} yMin={0} series={[{ points: path.map((y, x) => [x, y] as [number, number]), color: '#EA580C', label: tx({ vi: 'Phí cơ sở (gwei) theo khối', en: 'Base fee (gwei) by block', zh: '各区块基础费（gwei）' }) }]} hLines={[{ y: maxFee, label: tx({ vi: 'Phí tối đa của bạn', en: 'Your max fee', zh: '你的最高费用' }), color: '#146EBE' }]} yFmt={(v) => num(v, 0)} xFmt={(v) => num(v, 0)} />
            <Note tone={!now.included ? 'bad' : stuckAt > 0 ? 'warn' : 'good'}>
              {!now.included
                ? tx({ vi: 'Phí tối đa thấp hơn phí cơ sở: giao dịch nằm chờ cho tới khi mạng vắng. Muốn đi nhanh, gửi lại cùng nonce với phí cao hơn.', en: 'Your max fee is below the base fee: the transaction waits until the network quietens. To hurry it, resend the same nonce with a higher fee.', zh: '最高费用低于基础费：交易会一直等到网络空闲。想加快，就用相同 nonce 以更高费用重发。' })
                : stuckAt > 0
                  ? tx({ vi: `Được nhận nếu vào ngay. Bỏ lỡ tới khối thứ ${stuckAt} thì phí tối đa của bạn không còn đủ.`, en: `It lands if mined right away. By block ${stuckAt} your max fee would no longer be enough.`, zh: `若立即打包可以成功。拖到第 ${stuckAt} 个区块，你的最高费用就不够了。` })
                  : tx({ vi: 'Được nhận, và vẫn đủ phí trong cả 20 khối tới.', en: 'It lands, and the fee stays sufficient for all 20 blocks.', zh: '可以被打包，且未来 20 个区块内费用都足够。' })}
            </Note>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Hóa đơn của bạn', en: 'Your bill', zh: '你的账单' })} icon={<Gauge className="w-5 h-5 text-[#146EBE]" />}>
        <Seg size="xs" value={job} onChange={setJob} options={JOBS.map((j) => ({ id: j.id, label: tx(j.label) }))} />
        <Slider label={tx({ vi: 'Giả định giá ETH', en: 'Assumed ETH price', zh: '假设 ETH 价格' })} value={price} min={500} max={10000} step={100} onChange={setPrice} display={`$${num(price, 0)}`} />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Trả mỗi gas', en: 'Paid per gas', zh: '每 gas 支付' })} value={now.included ? `${num(now.paid, 2)} gwei` : '…'} hint={`${num(g.gas, 0)} gas`} />
          <Stat label={tx({ vi: 'Tổng phí', en: 'Total fee', zh: '总费用' })} value={now.included ? `$${num(usd(now.paid), 3)}` : '…'} />
          <Stat label={tx({ vi: 'Bị đốt', en: 'Burned', zh: '销毁' })} value={now.included ? `$${num(usd(now.burned), 3)}` : '…'} />
          <Stat label={tx({ vi: 'Không bị thu', en: 'Never charged', zh: '未收取' })} value={now.included ? `$${num(usd(now.refund), 3)}` : '…'} tone="good" />
        </div>
        <p className="text-xs text-ink-500">{tx({ vi: 'Lượng gas là mức điển hình để so sánh, hợp đồng thật có thể khác nhiều.', en: 'Gas amounts are typical values for comparison; real contracts vary widely.', zh: 'gas 用量为便于比较的典型值，真实合约差异可能很大。' })}</p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Phí trên các mạng thử lúc này', en: 'Fees on the testnets right now', zh: '各测试网当前费用' })}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[30rem] tabular-nums">
            <thead>
              <tr className="text-left text-xs text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 pr-3 font-semibold">{tx({ vi: 'Mạng', en: 'Network', zh: '网络' })}</th>
                <th className="pr-3 font-semibold">{tx({ vi: 'Phí cơ sở', en: 'Base fee', zh: '基础费' })}</th>
                <th className="pr-3 font-semibold">{tx({ vi: 'Giá gas gợi ý', en: 'Suggested gas price', zh: '建议 gas 价格' })}</th>
                <th className="font-semibold">{tx({ vi: 'Khối vừa rồi đầy', en: 'Last block fullness', zh: '最新区块占用' })}</th>
              </tr>
            </thead>
            <tbody>
              {CHAINS.filter((c) => c.id !== 'preprod').map((c: { id: ChainId; name: string }) => {
                const r = rowOf(status, c.id);
                return (
                  <tr key={c.id} className="border-b border-paper-100 dark:border-ink-900 last:border-0">
                    <td className="py-2 pr-3 font-semibold">{c.name}</td>
                    <td className="pr-3">{r?.baseFeeHex ? `${num(gweiOf(r.baseFeeHex), 6)} gwei` : '…'}</td>
                    <td className="pr-3">{r?.gasPriceHex ? `${num(gweiOf(r.gasPriceHex), 6)} gwei` : '…'}</td>
                    <td>{r?.fullPct !== null && r?.fullPct !== undefined ? `${num(r.fullPct, 1)}%` : '…'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <TryIt>{tx({ vi: `${chainById('preprod').name} tính phí khác hẳn: phí tối thiểu = hằng số + hệ số × số byte của giao dịch, biết trước chính xác và không có đấu giá.`, en: `${chainById('preprod').name} works differently: minimum fee = a constant + a rate × transaction bytes, known exactly in advance, with no auction.`, zh: `${chainById('preprod').name} 的计费完全不同：最低费用 = 常数 + 系数 × 交易字节数，可提前准确得知，没有竞价。` })}</TryIt>
      </SectionCard>
      <TriQuiz items={TN_QUIZZES.gas} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

const SPENDER = '0x91b2c0de91b2c0de91b2c0de91b2c0de91b20e4d' as Hex;
const FRIEND = '0x5c1e0000000000000000000000000000000077a0' as Hex;
const SAMPLES: { id: string; label: { vi: string; en: string; zh: string }; data: Hex }[] = [
  { id: 'transfer', label: { vi: 'Gửi 50 USDC', en: 'Send 50 USDC', zh: '发送 50 USDC' }, data: encodeFunctionData({ abi: erc20Abi, functionName: 'transfer', args: [FRIEND, 50_000_000n] }) },
  { id: 'exact', label: { vi: 'Phê duyệt 50 USDC', en: 'Approve 50 USDC', zh: '授权 50 USDC' }, data: encodeFunctionData({ abi: erc20Abi, functionName: 'approve', args: [SPENDER, 50_000_000n] }) },
  { id: 'max', label: { vi: 'Phê duyệt vô hạn', en: 'Unlimited approval', zh: '无限授权' }, data: encodeFunctionData({ abi: erc20Abi, functionName: 'approve', args: [SPENDER, MAX_UINT] }) },
  { id: 'nft', label: { vi: 'Trao cả bộ NFT', en: 'Hand over all NFTs', zh: '交出全部 NFT' }, data: encodeFunctionData({ abi: parseAbi(['function setApprovalForAll(address operator, bool approved)']), functionName: 'setApprovalForAll', args: [SPENDER, true] }) },
  { id: 'revoke', label: { vi: 'Thu hồi quyền', en: 'Revoke', zh: '撤销授权' }, data: encodeFunctionData({ abi: erc20Abi, functionName: 'approve', args: [SPENDER, 0n] }) },
];
const RISK_TEXT = (r: CallRisk): { tone: 'good' | 'warn' | 'bad' | 'info'; text: string } =>
  ({
    none: { tone: 'info' as const, text: tx({ vi: 'Không có dữ liệu: chỉ chuyển token gốc.', en: 'No data: a plain native-token transfer.', zh: '没有数据：仅转账原生代币。' }) },
    send: { tone: 'info' as const, text: tx({ vi: 'Chuyển token đi ngay. Kiểm lại người nhận và số lượng.', en: 'Moves tokens straight away. Check the recipient and amount.', zh: '立即转出代币。请核对收款方与数量。' }) },
    limited: { tone: 'warn' as const, text: tx({ vi: 'Cho hợp đồng này rút tối đa đúng số lượng ghi ở trên. Chấp nhận được nếu bạn tin hợp đồng.', en: 'Lets this contract take up to the amount above. Fine if you trust the contract.', zh: '允许该合约最多取走上述数量。若信任该合约则可接受。' }) },
    unlimited: { tone: 'bad' as const, text: tx({ vi: 'Cho hợp đồng này rút toàn bộ token, kể cả số bạn nhận về sau này, cho tới khi thu hồi.', en: 'Lets this contract take all of the token, including any you receive later, until you revoke it.', zh: '允许该合约取走全部代币，包括你将来收到的，直到撤销为止。' }) },
    all_nft: { tone: 'bad' as const, text: tx({ vi: 'Trao quyền chuyển mọi NFT trong bộ sưu tập này.', en: 'Hands over the right to move every NFT in this collection.', zh: '交出该系列所有 NFT 的转移权。' }) },
    revoke: { tone: 'good' as const, text: tx({ vi: 'Đặt quyền rút về 0. Đây là thao tác thu hồi.', en: 'Sets the allowance to 0. This is a revoke.', zh: '将授权额度设为 0，即撤销授权。' }) },
    unknown: { tone: 'warn' as const, text: tx({ vi: 'Không giải mã được bằng 6 hàm phổ biến. Không hiểu thì đừng ký.', en: 'Not one of the 6 common functions. If you cannot read it, do not sign it.', zh: '不属于 6 个常见函数。看不懂就不要签。' }) },
  })[r];

export const SignLesson: React.FC<TnLessonProps> = ({ done, onPass, onSummary }) => {
  const [data, setData] = useState<string>(SAMPLES[2].data);
  const call = useMemo(() => decodeCall(data), [data]);
  const risk = RISK_TEXT(call.risk);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const c = SIGN_CASES[i];
  const answered = ans[c.id] !== undefined;
  const score = SIGN_CASES.filter((x) => ans[x.id] === x.sign).length;
  const lost = SIGN_CASES.filter((x) => ans[x.id] === true && !x.sign).length;
  const count = Object.keys(ans).length;
  const finished = count === SIGN_CASES.length;

  useEffect(() => {
    onSummary(`Decoded call: ${call.fn || 'none'} (${call.risk}). Wallet pop-up arena: ${score}/${count} correct of ${SIGN_CASES.length}; signed ${lost} malicious requests. Wrong answers: ${SIGN_CASES.filter((x) => ans[x.id] !== undefined && ans[x.id] !== x.sign).map((x) => x.id).join(', ') || 'none'}.`);
  }, [call, score, count, lost, ans, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Phần lớn vụ mất tiền bắt đầu từ một lần bấm Ký', en: 'Most wallet thefts start with one press of Sign', zh: '多数盗币始于一次点击"签名"' })}>
        <p>
          {tx({ vi: 'Scam Sniffer ghi nhận khoảng 106.000 nạn nhân mất 83,85 triệu USD vì ký nhầm trong năm 2025. Vụ lớn nhất, 6,5 triệu USD, là một chữ ký permit. Kẻ gian không phá được mật mã, họ chỉ cần bạn tự ký.', en: 'Scam Sniffer counted about 106,000 victims losing $83.85 million to signature phishing in 2025. The largest case, $6.5 million, was a single permit signature. Scammers cannot break the cryptography; they just need you to sign.', zh: 'Scam Sniffer 统计，2025 年约有 10.6 万名受害者因钓鱼签名损失 8385 万美元。最大一起为 650 万美元，仅源于一个 permit 签名。骗子破解不了密码学，只需要你亲手签名。' })}{' '}
          <Out href="https://cointelegraph.com/news/crypto-phishing-losses-fell-83-percent-2025-wallet-drainers">Cointelegraph</Out>
        </p>
      </Explain>

      <SectionCard title={tx({ vi: 'Đọc dữ liệu trước khi ký', en: 'Read the data before you sign', zh: '签名前先读数据' })} icon={<FileSearch className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap gap-2">
          {SAMPLES.map((s) => (
            <button key={s.id} type="button" className={`${btnGhost} ${data === s.data ? 'border-[#146EBE] ring-1 ring-[#146EBE]' : ''}`} onClick={() => setData(s.data)}>{tx(s.label)}</button>
          ))}
        </div>
        <textarea aria-label={tx({ vi: 'Dữ liệu giao dịch', en: 'Transaction data', zh: '交易数据' })} value={data} onChange={(e) => setData(e.target.value)} rows={3} spellCheck={false} className={`${inputCls} font-mono text-xs`} />
        <dl>
          <Row label={tx({ vi: 'Hàm được gọi', en: 'Function', zh: '调用函数' })}><code className="font-mono font-bold">{call.fn || '…'}</code></Row>
          {call.args.map((a) => (
            <Row key={a.name} label={a.name}><code className="font-mono text-xs break-all">{a.value === String(MAX_UINT) ? `2^256 − 1 (${tx({ vi: 'vô hạn', en: 'unlimited', zh: '无限' })})` : a.value}</code></Row>
          ))}
        </dl>
        <Note tone={risk.tone}>{risk.text}</Note>
        <p className="text-xs text-ink-500">{tx({ vi: 'USDC có 6 chữ số thập phân, nên 50 USDC được ghi là 50000000.', en: 'USDC has 6 decimals, so 50 USDC is written as 50000000.', zh: 'USDC 有 6 位小数，所以 50 USDC 写作 50000000。' })}</p>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Đấu trường: ký hay từ chối?', en: 'Arena: sign or reject?', zh: '竞技场：签还是拒？' })} icon={<ShieldAlert className="w-5 h-5 text-red-600" />} right={<span className="text-xs font-bold tabular-nums">{tx({ vi: 'Đúng', en: 'Correct', zh: '答对' })} {score}/{SIGN_CASES.length}</span>}>
        <div className="flex gap-1.5" aria-label={tx({ vi: 'Các tình huống', en: 'Cases', zh: '情境' })}>
          {SIGN_CASES.map((x, k) => (
            <button key={x.id} type="button" aria-label={`${k + 1}`} aria-current={k === i} onClick={() => setI(k)} className={`flex-1 h-8 rounded-md text-xs font-bold ${ans[x.id] === undefined ? 'bg-paper-200 dark:bg-ink-800' : ans[x.id] === x.sign ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'} ${k === i ? 'ring-2 ring-[#146EBE] ring-offset-1 dark:ring-offset-ink-950' : ''}`}>{k + 1}</button>
          ))}
        </div>
        <p className="text-sm">{tx(c.context)}</p>
        <div className="max-w-md mx-auto rounded-2xl border-2 border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-4 space-y-3">
          <p className="text-xs text-ink-500 break-all">{tx({ vi: 'Yêu cầu từ', en: 'Request from', zh: '请求来自' })} <strong className="text-ink-900 dark:text-paper-50">{c.origin}</strong></p>
          <div className="rounded-lg bg-white dark:bg-ink-950 border border-paper-200 dark:border-ink-800 p-3 space-y-1 font-mono text-xs break-words">
            {c.lines.map((l, k) => <p key={k}>{tx(l)}</p>)}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={answered} onClick={() => setAns((s) => ({ ...s, [c.id]: false }))} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 py-2.5 text-sm font-bold disabled:opacity-50"><ThumbsDown className="w-4 h-4" /> {tx({ vi: 'Từ chối', en: 'Reject', zh: '拒绝' })}</button>
            <button type="button" disabled={answered} onClick={() => setAns((s) => ({ ...s, [c.id]: true }))} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#146EBE] text-white py-2.5 text-sm font-bold disabled:opacity-50"><ThumbsUp className="w-4 h-4" /> {tx({ vi: 'Ký', en: 'Sign', zh: '签名' })}</button>
          </div>
        </div>
        {answered && (
          <div className="space-y-2">
            <Note tone={ans[c.id] === c.sign ? 'good' : 'bad'}>
              <strong>{ans[c.id] === c.sign ? tx({ vi: 'Đúng.', en: 'Correct.', zh: '正确。' }) : c.sign ? tx({ vi: 'Quá thận trọng: yêu cầu này ổn.', en: 'Too cautious: this one is fine.', zh: '过于谨慎：这个请求没问题。' }) : tx({ vi: 'Mất tiền rồi.', en: 'Funds lost.', zh: '资金已失。' })}</strong> {tx(c.why)}
            </Note>
            {!finished && (
              <button type="button" className={btnPrimary} onClick={() => setI(SIGN_CASES.findIndex((x) => ans[x.id] === undefined))}>{tx({ vi: 'Tình huống tiếp', en: 'Next case', zh: '下一个情境' })} <ArrowRight className="w-3.5 h-3.5" /></button>
            )}
          </div>
        )}
        {finished && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold flex-1 min-w-[14rem]">
              {lost === 0 ? tx({ vi: `Bạn đúng ${score}/8 và không dính bẫy nào.`, en: `You got ${score}/8 and fell for no traps.`, zh: `答对 ${score}/8，没有落入任何陷阱。` }) : tx({ vi: `Bạn đúng ${score}/8 nhưng đã ký ${lost} yêu cầu lừa đảo. Ngoài đời chỉ cần một.`, en: `You got ${score}/8 but signed ${lost} malicious requests. In real life one is enough.`, zh: `答对 ${score}/8，但签了 ${lost} 个诈骗请求。现实中一次就够了。` })}
            </p>
            <button type="button" className={btnGhost} onClick={() => { setAns({}); setI(0); }}><RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Làm lại', en: 'Try again', zh: '重做' })}</button>
          </div>
        )}
      </SectionCard>
      <TriQuiz items={TN_QUIZZES.sign} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

type Preset = 'fair' | 'leaves' | 'trap' | 'nolock';

export const HtlcLesson: React.FC<TnLessonProps> = ({ done, onPass, onSummary }) => {
  const [tA, setTA] = useState(48);
  const [tB, setTB] = useState(24);
  const [reveal, setReveal] = useState(10);
  const [react, setReact] = useState(6);
  const [aliceStays, setAliceStays] = useState(true);
  const [bobLocks, setBobLocks] = useState(true);
  const r = runHtlc({ tA, tB, reveal: aliceStays ? reveal : null, react, bobLocks });
  const preset = (p: Preset) => {
    setTA(p === 'trap' ? 26 : 48);
    setTB(24);
    setReveal(p === 'trap' ? 23 : 10);
    setReact(6);
    setAliceStays(p !== 'leaves');
    setBobLocks(p !== 'nolock');
  };

  useEffect(() => {
    onSummary(`HTLC: Alice's ETH lock expires at ${tA} h, Bob's tADA lock at ${tB} h; Alice ${aliceStays ? `claims at ${reveal} h` : 'walks away'}; Bob needs ${react} h to react; Bob ${bobLocks ? 'locks' : 'never locks'}. Outcome: ${r.result}. Timelock gap safe: ${r.safe}.`);
  }, [tA, tB, reveal, react, aliceStays, bobLocks, r.result, r.safe, onSummary]);

  const outcome = {
    swapped: { tone: 'good' as const, t: tx({ vi: 'Đổi thành công: An có ADA, Bình có ETH.', en: 'Swap complete: An has ADA, Binh has ETH.', zh: '兑换成功：安得到 ADA，平得到 ETH。' }) },
    refunded: { tone: 'info' as const, t: tx({ vi: 'Không ai mở khóa. Hết hạn, cả hai nhận lại tiền của mình.', en: 'Nobody opened the locks. After expiry both get their own funds back.', zh: '无人解锁。到期后双方各自取回资金。' }) },
    alice_wins_both: { tone: 'bad' as const, t: tx({ vi: 'An lấy ADA sát giờ, Bình chưa kịp phản ứng thì khóa ETH hết hạn và An rút lại luôn ETH. Bình mất trắng.', en: 'An takes the ADA at the last minute. Before Binh can react, the ETH lock expires and An reclaims the ETH too. Binh is left with nothing.', zh: '安在最后关头取走 ADA，平来不及反应，ETH 锁已到期，安又收回了 ETH。平血本无归。' }) },
    only_alice_locked: { tone: 'info' as const, t: tx({ vi: `Bình không khóa ADA. An chưa lộ bí mật nên không mất gì, chỉ phải chờ ${tA} giờ để rút lại ETH.`, en: `Binh never locks the ADA. An has not revealed the secret and loses nothing, but waits ${tA} hours for the ETH.`, zh: `平没有锁定 ADA。安未公开秘密，没有损失，只需等 ${tA} 小时取回 ETH。` }) },
  }[r.result];
  const max = Math.max(tA, tB, (r.claimAt ?? 0), 48);
  const bar = (label: string, end: number, color: string) => (
    <div className="grid grid-cols-[7rem_1fr] items-center gap-2 text-xs">
      <span className="font-semibold">{label}</span>
      <span className="relative h-5 rounded bg-paper-100 dark:bg-ink-900">
        <span className="absolute inset-y-0 left-0 rounded flex items-center justify-end pr-1.5 text-[11px] font-bold text-white" style={{ width: `${(end / max) * 100}%`, background: color }}>{end} h</span>
      </span>
    </div>
  );

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Hoặc cả hai cùng nhận, hoặc không ai mất gì', en: 'Either both get paid or nobody loses', zh: '要么双方都收到，要么谁也不亏' })}>
        <p>{tx({ vi: 'HTLC là hợp đồng khóa tiền bằng hai điều kiện: ai đưa ra bí mật khớp mã băm thì lấy được tiền, quá hạn thì chủ cũ rút lại. An muốn đổi ETH lấy ADA của Bình. An nghĩ ra bí mật, khóa ETH bằng mã băm của nó. Bình khóa ADA bằng đúng mã băm đó. Khi An lấy ADA, bí mật lộ ra trên chuỗi và Bình dùng nó lấy ETH.', en: 'An HTLC locks funds under two conditions: whoever presents a secret matching a hash can claim them, and after a deadline the owner takes them back. An wants to swap ETH for Binh’s ADA. An invents a secret and locks the ETH under its hash. Binh locks ADA under the same hash. When An claims the ADA the secret appears on-chain, and Binh uses it to claim the ETH.', zh: 'HTLC 用两个条件锁定资金：谁给出与哈希匹配的秘密就能取走，过期则由原主收回。安想用 ETH 换平的 ADA。安想出一个秘密，用其哈希锁定 ETH；平用同一哈希锁定 ADA。安取走 ADA 时秘密在链上公开，平便用它取走 ETH。' })}</p>
      </Explain>

      <SectionCard title={tx({ vi: 'Phòng thử hợp đồng khóa', en: 'Timelock lab', zh: '时间锁实验室' })} icon={<Lock className="w-5 h-5 text-violet-600" />}>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => preset('fair')}>{tx({ vi: 'Hai bên trung thực', en: 'Both honest', zh: '双方诚实' })}</button>
          <button type="button" className={btnGhost} onClick={() => preset('leaves')}>{tx({ vi: 'An bỏ đi', en: 'An walks away', zh: '安离开' })}</button>
          <button type="button" className={btnGhost} onClick={() => preset('nolock')}>{tx({ vi: 'Bình không khóa', en: 'Binh never locks', zh: '平不锁定' })}</button>
          <button type="button" className={btnGhost} onClick={() => preset('trap')}>{tx({ vi: 'Hạn khóa quá sát', en: 'Deadlines too close', zh: '期限过近' })}</button>
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Khóa ETH của An hết hạn sau', en: 'An’s ETH lock expires after', zh: '安的 ETH 锁到期' })} value={tA} min={12} max={72} step={1} onChange={setTA} display={`${tA} h`} />
            <Slider label={tx({ vi: 'Khóa ADA của Bình hết hạn sau', en: 'Binh’s ADA lock expires after', zh: '平的 ADA 锁到期' })} value={tB} min={6} max={72} step={1} onChange={setTB} display={`${tB} h`} />
            <Slider label={tx({ vi: 'An lấy ADA ở giờ thứ', en: 'An claims the ADA at hour', zh: '安在第几小时取走 ADA' })} value={reveal} min={1} max={72} step={1} onChange={setReveal} display={`${reveal} h`} />
            <Slider label={tx({ vi: 'Bình cần bao lâu để phản ứng', en: 'Time Binh needs to react', zh: '平的反应时间' })} value={react} min={1} max={24} step={1} onChange={setReact} display={`${react} h`} />
          </div>
          <div className="space-y-2">
            <Toggle checked={bobLocks} onChange={setBobLocks} label={tx({ vi: 'Bình khóa ADA như đã hứa', en: 'Binh locks the ADA as promised', zh: '平按约锁定 ADA' })} />
            <Toggle checked={aliceStays} onChange={setAliceStays} label={tx({ vi: 'An quay lại lấy ADA', en: 'An comes back for the ADA', zh: '安回来取 ADA' })} />
            <div className="space-y-1.5 pt-1">
              {bar(tx({ vi: 'Khóa ETH', en: 'ETH lock', zh: 'ETH 锁' }), tA, '#627EEA')}
              {bobLocks && bar(tx({ vi: 'Khóa ADA', en: 'ADA lock', zh: 'ADA 锁' }), tB, '#0033AD')}
              {bobLocks && aliceStays && reveal < tB && bar(tx({ vi: 'An lộ bí mật', en: 'Secret revealed', zh: '秘密公开' }), reveal, '#D97706')}
              {r.claimAt !== null && bar(tx({ vi: 'Bình lấy ETH', en: 'Binh claims', zh: '平取 ETH' }), r.claimAt, r.result === 'swapped' ? '#059669' : '#DC2626')}
            </div>
          </div>
        </div>
        <Note tone={outcome.tone}>{outcome.t}</Note>
        <Note tone={r.safe ? 'good' : 'warn'}>
          {r.safe
            ? tx({ vi: `Khoảng cách ${tA - tB} giờ giữa hai hạn khóa đủ cho Bình phản ứng, dù An lấy vào phút chót.`, en: `The ${tA - tB}-hour gap between deadlines gives Binh time to react even if An claims at the last minute.`, zh: `两个期限相差 ${tA - tB} 小时，即使安在最后一刻取走，平也来得及反应。` })
            : tA <= tB
            ? tx({ vi: 'Khóa của An hết hạn trước hoặc cùng lúc với khóa của Bình. An có thể rút lại ETH rồi vẫn lấy ADA.', en: 'An’s lock expires before or together with Binh’s. An can reclaim the ETH and still take the ADA.', zh: '安的锁先于或与平的锁同时到期。安可以收回 ETH，还能取走 ADA。' })
            : tx({ vi: `Hai hạn khóa cách nhau ${tA - tB} giờ, ít hơn ${react} giờ Bình cần. An có thể lấy cả hai bên nếu chờ tới phút chót.`, en: `The deadlines are ${tA - tB} hours apart, less than the ${react} hours Binh needs. An can take both sides by waiting until the last minute.`, zh: `两个期限仅相差 ${tA - tB} 小时，少于平所需的 ${react} 小时。安只要等到最后一刻就能两头通吃。` })}
        </Note>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Ba cách đưa giá trị qua chuỗi khác', en: 'Three ways to move value across chains', zh: '跨链转移价值的三种方式' })} icon={<Shuffle className="w-5 h-5 text-[#146EBE]" />}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[38rem]">
            <thead>
              <tr className="text-left text-xs text-ink-500 border-b border-paper-200 dark:border-ink-800">
                <th className="py-2 pr-3 font-semibold">{tx({ vi: 'Cách làm', en: 'Method', zh: '方式' })}</th>
                <th className="pr-3 font-semibold">{tx({ vi: 'Bạn phải tin ai', en: 'Who you trust', zh: '需要信任谁' })}</th>
                <th className="font-semibold">{tx({ vi: 'Điểm yếu', en: 'Weak point', zh: '弱点' })}</th>
              </tr>
            </thead>
            <tbody>
              {[
                [tx({ vi: 'HTLC', en: 'HTLC', zh: 'HTLC' }), tx({ vi: 'Không tin ai, chỉ tin hai chuỗi', en: 'Nobody, only the two chains', zh: '无需信任任何人，只信两条链' }), tx({ vi: 'Chậm, phải trực, vốn bị khóa nhiều giờ', en: 'Slow, needs attention, capital locked for hours', zh: '慢、需盯守、资金锁定数小时' })],
                [tx({ vi: 'Cầu nối khóa và đúc', en: 'Lock-and-mint bridge', zh: '锁定铸造桥' }), tx({ vi: 'Nhóm người ký của cầu', en: 'The bridge’s signers', zh: '桥的签名者' }), tx({ vi: 'Lộ khóa người ký là mất cả kho, như cầu Ronin năm 2022', en: 'Stolen signer keys empty the vault, as with Ronin in 2022', zh: '签名密钥泄露则金库被掏空，如 2022 年的 Ronin' })],
                [tx({ vi: 'Dịch vụ tập trung, như quầy VNE này', en: 'Central service, like this VNE desk', zh: '中心化服务，如本 VNE 兑换台' }), tx({ vi: 'Người vận hành', en: 'The operator', zh: '运营方' }), tx({ vi: 'Bạn gửi trước, họ trả sau', en: 'You send first, they pay later', zh: '你先付，对方后付' })],
              ].map((row) => (
                <tr key={row[0]} className="border-b border-paper-100 dark:border-ink-900 last:border-0 align-top">
                  <td className="py-2 pr-3 font-semibold">{row[0]}</td>
                  <td className="py-2 pr-3">{row[1]}</td>
                  <td className="py-2">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="flex items-start gap-1.5 text-xs text-ink-700 dark:text-ink-400"><ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />{tx({ vi: 'Mỗi bên cũng nên chờ khóa của bên kia đủ xác nhận trước khi đi bước tiếp theo.', en: 'Each side should also wait for the other’s lock to be confirmed before taking the next step.', zh: '每一方也应等对方的锁定获得足够确认后，再进行下一步。' })}</p>
      </SectionCard>
      <TriQuiz items={TN_QUIZZES.htlc} onPass={onPass} done={done} />
    </div>
  );
};
