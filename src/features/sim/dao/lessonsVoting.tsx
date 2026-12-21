/**
 * Bài 1: DAO và luật biểu quyết. Bài 2: ủy quyền và DRep.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Scale, Users, UserCheck, Vote } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { DAO_EXAMPLES, DAO_QUIZZES } from './daoContent.ts';
import {
  drepConcentration,
  drepYesRatio,
  gini,
  nakamotoCoefficient,
  powerLawBalances,
  quadraticCost,
  quadraticSybilGain,
  quadraticVotes,
  runDaoElection,
  tallyFromSeats,
  type DrepSeat,
  type VoteRule,
} from './daoModels.ts';
import { Explain, fmtAda, fmtNum, fmtPct, Formula, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, ThresholdBar, TriQuiz, TryIt, type ModuleProps } from './daoUi.tsx';
import { cardanoscanDrep, shortId } from './useGovernanceLive.ts';

const RULE_LABEL: Record<VoteRule, { vi: string; en: string; zh: string }> = {
  token: { vi: '1 token = 1 phiếu', en: '1 token = 1 vote', zh: '1 代币 = 1 票' },
  person: { vi: '1 người = 1 phiếu', en: '1 person = 1 vote', zh: '1 人 = 1 票' },
  quadratic: { vi: 'Bậc hai (√token)', en: 'Quadratic (√tokens)', zh: '二次方（√代币）' },
};

/* ─────────────────────────────── Bài 1 ─────────────────────────────── */

export const BasicsModule: React.FC<ModuleProps> = ({ done, onPass, onSummary }) => {
  const [holders, setHolders] = useState(200);
  const [skew, setSkew] = useState(1.1);
  const [whaleCount, setWhaleCount] = useState(3);
  const [whaleVote, setWhaleVote] = useState<'yes' | 'no'>('no');
  const [smallSupport, setSmallSupport] = useState(70);
  const [smallTurnout, setSmallTurnout] = useState(15);
  const [quorum, setQuorum] = useState(10);
  const [credits, setCredits] = useState(100);
  const [wallets, setWallets] = useState(4);

  const balances = useMemo(() => powerLawBalances(holders, skew), [holders, skew]);
  const g = useMemo(() => gini(balances), [balances]);
  const nak = useMemo(() => nakamotoCoefficient(balances), [balances]);
  const topShare = balances[0] / balances.reduce((a, b) => a + b, 0);
  const results = useMemo(
    () => runDaoElection({ balances, whaleCount, whaleVote, smallSupport: smallSupport / 100, smallTurnout: smallTurnout / 100, quorum: quorum / 100 }),
    [balances, whaleCount, whaleVote, smallSupport, smallTurnout, quorum],
  );

  useEffect(() => {
    onSummary(
      `DAO with ${holders} holders, power-law skew ${skew}, Gini ${g.toFixed(2)}, Nakamoto coefficient ${nak}, largest wallet ${(topShare * 100).toFixed(1)}%. ` +
        `Top ${whaleCount} whales vote ${whaleVote}; ${smallSupport}% of small holders support, turnout ${smallTurnout}%, quorum ${quorum}% of supply. ` +
        results.map((r) => `${r.rule}: yes ${(r.yesShare * 100).toFixed(1)}%, ${r.passed ? 'passes' : r.quorumMet ? 'fails' : 'no quorum'}`).join('; '),
    );
  }, [holders, skew, g, nak, topShare, whaleCount, whaleVote, smallSupport, smallTurnout, quorum, results, onSummary]);

  // Biểu đồ Lorenz đơn giản: tỷ trọng tích lũy của top 1%, 10%, 50%.
  const sortedDesc = useMemo(() => balances.slice().sort((a, b) => b - a), [balances]);
  const shareTop = (p: number) => {
    const n = Math.max(1, Math.round(sortedDesc.length * p));
    return sortedDesc.slice(0, n).reduce((a, b) => a + b, 0) / sortedDesc.reduce((a, b) => a + b, 0);
  };

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'DAO ra quyết định thế nào?', en: 'How does a DAO decide?', zh: 'DAO 如何做决定？' })}>
        <p>
          {tx({
            vi: 'DAO thay ban giám đốc bằng lá phiếu trên blockchain. Câu hỏi khó nhất không phải công nghệ mà là ai được bao nhiêu phiếu. Phổ biến nhất là 1 token = 1 phiếu: dễ làm, nhưng người giàu quyết định. Một người một phiếu công bằng hơn nhưng cần chứng minh mỗi ví là một người thật. Bỏ phiếu bậc hai nằm giữa: số phiếu bằng căn bậc hai số token.',
            en: 'A DAO replaces the board with on-chain votes. The hard question is not technology but who gets how many votes. Most common is 1 token = 1 vote: simple, but the rich decide. One person one vote is fairer but needs proof that each wallet is a real person. Quadratic voting sits in between: votes equal the square root of tokens.',
            zh: 'DAO 用链上投票取代董事会。最难的不是技术，而是谁拥有多少票。最常见的是 1 代币 = 1 票：简单，但富人说了算。一人一票更公平，但需证明每个钱包都是真人。二次方投票介于两者之间：票数等于代币数的平方根。',
          })}
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
          {DAO_EXAMPLES.map((d) => (
            <div key={d.name} className="rounded-lg bg-white/70 dark:bg-ink-950/60 border border-sky-200 dark:border-sky-900 p-2.5">
              <p className="text-xs font-bold">{d.name}</p>
              <p className="text-[10px] font-semibold text-[#146EBE]">{tx(d.model)}</p>
              <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx(d.note)}</p>
            </div>
          ))}
        </div>
      </Explain>

      <SectionCard title={tx({ vi: 'Phòng thí nghiệm: một DAO, ba luật bỏ phiếu', en: 'Lab: one DAO, three voting rules', zh: '实验：一个 DAO，三种投票规则' })} icon={<Scale className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Số người giữ token', en: 'Token holders', zh: '代币持有人数' })} value={holders} min={10} max={1000} step={10} onChange={setHolders} />
            <Slider
              label={tx({ vi: 'Độ lệch phân phối (s)', en: 'Distribution skew (s)', zh: '分布偏度 (s)' })}
              value={skew}
              min={0}
              max={2}
              step={0.05}
              onChange={setSkew}
              display={fmtNum(skew, 2)}
              hint={tx({ vi: 'Số dư người thứ i ∝ 1/iˢ. s = 0 là chia đều, s ≈ 1 giống phần lớn token quản trị.', en: 'Balance of holder i ∝ 1/iˢ. s = 0 is equal, s ≈ 1 resembles most governance tokens.', zh: '第 i 位持有人余额 ∝ 1/iˢ。s = 0 为均分，s ≈ 1 接近多数治理代币。' })}
            />
            <Slider label={tx({ vi: 'Số cá voi bỏ cùng một phía', en: 'Whales voting together', zh: '同向投票的巨鲸数' })} value={whaleCount} min={0} max={10} onChange={setWhaleCount} />
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Cá voi bỏ', en: 'Whales vote', zh: '巨鲸投票' })}</span>
              <Seg
                size="xs"
                value={whaleVote}
                onChange={setWhaleVote}
                options={[
                  { id: 'yes', label: tx({ vi: 'Có', en: 'Yes', zh: '赞成' }) },
                  { id: 'no', label: tx({ vi: 'Không', en: 'No', zh: '反对' }) },
                ]}
              />
            </div>
            <Slider label={tx({ vi: 'Ví nhỏ ủng hộ', en: 'Small holders in favour', zh: '小户支持率' })} value={smallSupport} min={0} max={100} onChange={setSmallSupport} display={`${smallSupport}%`} />
            <Slider label={tx({ vi: 'Ví nhỏ đi bầu', en: 'Small-holder turnout', zh: '小户投票率' })} value={smallTurnout} min={1} max={100} onChange={setSmallTurnout} display={`${smallTurnout}%`} />
            <Slider label={tx({ vi: 'Túc số (% tổng cung phải tham gia)', en: 'Quorum (% of supply that must vote)', zh: '法定人数（须参与的供应量 %）' })} value={quorum} min={0} max={60} onChange={setQuorum} display={`${quorum}%`} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Gini" value={fmtNum(g, 2)} hint={g > 0.8 ? tx({ vi: 'rất tập trung', en: 'very concentrated', zh: '高度集中' }) : g > 0.5 ? tx({ vi: 'tập trung', en: 'concentrated', zh: '较集中' }) : tx({ vi: 'khá đều', en: 'fairly even', zh: '较均匀' })} tone={g > 0.8 ? 'bad' : 'default'} />
              <Stat label="Nakamoto" value={nak} hint={tx({ vi: 'ví để vượt 50%', en: 'wallets for >50%', zh: '个钱包即可过半' })} tone={nak <= 3 ? 'bad' : 'default'} />
              <Stat label={tx({ vi: 'Ví lớn nhất', en: 'Largest wallet', zh: '最大钱包' })} value={fmtPct(topShare * 100, 1)} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {[0.01, 0.1, 0.5].map((p) => (
                <div key={p} className="rounded-lg bg-paper-100 dark:bg-ink-900 px-2 py-1.5">
                  <p className="text-ink-500">
                    Top {p * 100}% {tx({ vi: 'nắm', en: 'hold', zh: '持有' })}
                  </p>
                  <p className="font-bold tabular-nums">{fmtPct(shareTop(p) * 100, 1)}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2.5">
              {results.map((r) => (
                <div key={r.rule} className={`rounded-xl border p-3 space-y-1.5 ${r.passed ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700'}`}>
                  <div className="flex items-center justify-between text-xs">
                    <strong>{tx(RULE_LABEL[r.rule])}</strong>
                    <span className={`font-bold ${r.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                      {r.passed ? tx({ vi: 'THÔNG QUA', en: 'PASSES', zh: '通过' }) : r.quorumMet ? tx({ vi: 'BÁC', en: 'REJECTED', zh: '否决' }) : tx({ vi: 'THIẾU TÚC SỐ', en: 'NO QUORUM', zh: '未达法定人数' })}
                    </span>
                  </div>
                  <ThresholdBar label={tx({ vi: 'Tỷ lệ Có', en: 'Yes share', zh: '赞成比例' })} ratio={r.yesShare} threshold={0.5} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <TryIt>
          {tx({
            vi: 'Để s = 1,1 và 3 cá voi bỏ "Không": 70% ví nhỏ ủng hộ vẫn thua ở luật theo token nhưng thắng ở luật một người một phiếu. Giảm tỷ lệ đi bầu xuống 2% để thấy túc số chặn đề xuất.',
            en: 'Keep s = 1.1 with 3 whales voting "No": 70% small-holder support loses under token voting but wins under one person one vote. Drop turnout to 2% to watch the quorum block it.',
            zh: '保持 s = 1.1、3 头巨鲸投“反对”：70% 小户支持在按代币投票下失败，在一人一票下获胜。把投票率降到 2%，看法定人数如何拦下提案。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Bỏ phiếu bậc hai và tấn công Sybil', en: 'Quadratic voting and Sybil attacks', zh: '二次方投票与女巫攻击' })} icon={<Users className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid md:grid-cols-2 gap-4">
          <Panel title={tx({ vi: 'Chi phí phiếu tăng theo bình phương', en: 'Vote cost grows with the square', zh: '投票成本按平方增长' })}>
            <Formula>{'votes = √credits     cost(n) = n²'}</Formula>
            <Slider label={tx({ vi: 'Tín dụng bỏ ra', en: 'Credits spent', zh: '投入积分' })} value={credits} min={1} max={10_000} step={1} onChange={setCredits} />
            <div className="grid grid-cols-2 gap-2">
              <Stat label={tx({ vi: 'Số phiếu nhận', en: 'Votes received', zh: '获得票数' })} value={fmtNum(quadraticVotes(credits), 1)} />
              <Stat label={tx({ vi: 'Phiếu thêm tiếp theo tốn', en: 'Next vote costs', zh: '下一票成本' })} value={fmtNum(quadraticCost(Math.floor(quadraticVotes(credits)) + 1) - quadraticCost(Math.floor(quadraticVotes(credits))), 0)} />
            </div>
          </Panel>
          <Panel title={tx({ vi: 'Chia tiền ra nhiều ví giả', en: 'Splitting funds across fake wallets', zh: '把资金拆到多个假钱包' })}>
            <Slider label={tx({ vi: 'Số ví', en: 'Wallets', zh: '钱包数' })} value={wallets} min={1} max={100} onChange={setWallets} />
            <Stat label={tx({ vi: 'Sức nặng phiếu so với một ví', en: 'Voting weight vs one wallet', zh: '相对单个钱包的投票权重' })} value={`×${fmtNum(quadraticSybilGain(10_000, wallets), 2)}`} tone={wallets > 1 ? 'bad' : 'default'} hint="= √k" />
            <p className="text-xs text-ink-600 dark:text-ink-400">
              {tx({
                vi: 'Vì vậy bỏ phiếu bậc hai luôn cần chống Sybil: xác minh danh tính (Gitcoin Passport, World ID) hoặc chỉ cho thành viên đã được xác nhận.',
                en: 'That is why quadratic voting always needs Sybil resistance: identity checks (Gitcoin Passport, World ID) or verified membership.',
                zh: '因此二次方投票总是需要抵御女巫攻击：身份验证（Gitcoin Passport、World ID）或仅限已认证成员。',
              })}
            </p>
          </Panel>
        </div>
      </SectionCard>

      <TriQuiz items={DAO_QUIZZES.basics} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────────────────────── Bài 2 ─────────────────────────────── */

const SEED_DREPS: (DrepSeat & { name: { vi: string; en: string; zh: string } })[] = [
  { id: 'a', name: { vi: 'Quỹ hệ sinh thái lớn', en: 'Large ecosystem fund', zh: '大型生态基金' }, power: 320, vote: 'no', active: true },
  { id: 'b', name: { vi: 'Nhóm nhà phát triển', en: 'Developer collective', zh: '开发者联盟' }, power: 210, vote: 'yes', active: true },
  { id: 'c', name: { vi: 'Sàn giao dịch', en: 'Exchange', zh: '交易所' }, power: 180, vote: 'none', active: true },
  { id: 'd', name: { vi: 'Cộng đồng Việt Nam', en: 'Vietnam community', zh: '越南社区' }, power: 90, vote: 'yes', active: true },
  { id: 'e', name: { vi: 'Nhà nghiên cứu độc lập', en: 'Independent researcher', zh: '独立研究者' }, power: 60, vote: 'abstain', active: true },
  { id: 'f', name: { vi: 'DRep bỏ quên (không hoạt động)', en: 'Forgotten DRep (inactive)', zh: '被遗忘的 DRep（不活跃）' }, power: 140, vote: 'none', active: false },
];

type DelegTarget = string | 'always_abstain' | 'always_no_confidence' | 'none';

export const DrepModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [seats, setSeats] = useState(SEED_DREPS);
  const [alwaysAbstain, setAlwaysAbstain] = useState(150);
  const [alwaysNoConf, setAlwaysNoConf] = useState(40);
  const [myAda, setMyAda] = useState(50);
  const [target, setTarget] = useState<DelegTarget>('d');
  const [motion, setMotion] = useState<'TreasuryWithdrawal' | 'NoConfidence'>('TreasuryWithdrawal');

  const withMine = useMemo(() => {
    const s = seats.map((x) => ({ ...x }));
    let aa = alwaysAbstain;
    let anc = alwaysNoConf;
    if (target === 'always_abstain') aa += myAda;
    else if (target === 'always_no_confidence') anc += myAda;
    else if (target !== 'none') {
      const seat = s.find((x) => x.id === target);
      if (seat) seat.power += myAda;
    }
    return { seats: s, aa, anc };
  }, [seats, alwaysAbstain, alwaysNoConf, myAda, target]);

  const tallyBefore = tallyFromSeats(seats, alwaysAbstain, alwaysNoConf);
  const tallyAfter = tallyFromSeats(withMine.seats, withMine.aa, withMine.anc);
  const ratioBefore = drepYesRatio(tallyBefore, motion);
  const ratioAfter = drepYesRatio(tallyAfter, motion);
  const threshold = 0.67;
  const conc = drepConcentration(withMine.seats.filter((s) => s.active).map((s) => s.power));

  useEffect(() => {
    onSummary(
      `Action: ${motion}. DReps (power, vote, active): ${withMine.seats.map((s) => `${s.id}=${s.power}M/${s.vote}/${s.active ? 'active' : 'inactive'}`).join(', ')}. ` +
        `Always Abstain ${withMine.aa}M, Always No Confidence ${withMine.anc}M. Student delegates ${myAda}M ADA to ${target}. ` +
        `DRep yes ratio ${(ratioBefore * 100).toFixed(1)}% → ${(ratioAfter * 100).toFixed(1)}% vs 67% threshold. Largest DRep share ${(conc.topShare * 100).toFixed(1)}%.`,
    );
  }, [motion, withMine, myAda, target, ratioBefore, ratioAfter, conc.topShare, onSummary]);

  const update = (id: string, patch: Partial<DrepSeat>) => setSeats((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const gov = live?.cardano;
  const topTotal = gov?.drepPowerAda || 0;

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ủy quyền: giao lá phiếu, giữ nguyên tài sản', en: 'Delegation: hand over the vote, keep the asset', zh: '委托：交出投票权，保留资产' })}>
        <p>
          {tx({
            vi: 'Không phải ai cũng có thời gian đọc hàng chục đề xuất mỗi tháng. Cardano cho người giữ ADA ủy quyền quyền biểu quyết cho một Đại diện (DRep). ADA không rời ví, đổi DRep lúc nào cũng được. Ngoài DRep thật còn hai lựa chọn mặc định: Always Abstain (luôn bỏ trắng) và Always No Confidence (luôn bất tín nhiệm Ủy ban Hiến pháp).',
            en: 'Not everyone has time to read dozens of proposals a month. Cardano lets ADA holders delegate voting power to a representative (DRep). ADA never leaves the wallet and you can switch at any time. Besides real DReps there are two defaults: Always Abstain and Always No Confidence (in the Constitutional Committee).',
            zh: '并非每个人都有时间每月阅读几十份提案。Cardano 允许 ADA 持有者把投票权委托给代表（DRep）。ADA 不离开钱包，可随时更换。除了真实 DRep，还有两个默认选项：“始终弃权”和“始终不信任”（宪法委员会）。',
          })}
        </p>
        <Formula>{'DRep yes ratio = Yes / (Yes + No + Not voted + Always No Confidence*)\n* counted as Yes on a no-confidence motion. Abstain, Always Abstain and inactive DReps leave the denominator.'}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Thử ủy quyền và xem lá phiếu của bạn đổi gì', en: 'Delegate and see what your vote changes', zh: '尝试委托，看看你的票改变了什么' })} icon={<UserCheck className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">{tx({ vi: 'Đề xuất đang bỏ phiếu:', en: 'Action under vote:', zh: '投票中的行动：' })}</span>
          <Seg
            size="xs"
            value={motion}
            onChange={setMotion}
            options={[
              { id: 'TreasuryWithdrawal', label: tx({ vi: 'Rút ngân khố', en: 'Treasury withdrawal', zh: '国库提款' }) },
              { id: 'NoConfidence', label: tx({ vi: 'Bất tín nhiệm Ủy ban', en: 'No-confidence motion', zh: '不信任动议' }) },
            ]}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[560px]">
            <thead>
              <tr className="text-left text-ink-500">
                <th className="py-1.5 font-semibold">DRep</th>
                <th className="py-1.5 font-semibold text-right">{tx({ vi: 'Quyền (triệu ₳)', en: 'Power (M ₳)', zh: '权益（百万 ₳）' })}</th>
                <th className="py-1.5 font-semibold pl-3">{tx({ vi: 'Phiếu', en: 'Vote', zh: '投票' })}</th>
                <th className="py-1.5 font-semibold">{tx({ vi: 'Hoạt động', en: 'Active', zh: '活跃' })}</th>
              </tr>
            </thead>
            <tbody>
              {seats.map((s) => (
                <tr key={s.id} className={`border-t border-paper-200 dark:border-ink-800 ${!s.active ? 'opacity-60' : ''}`}>
                  <td className="py-1.5 pr-2">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input type="radio" name="deleg" checked={target === s.id} onChange={() => setTarget(s.id)} className="accent-[#146EBE]" />
                      {tx(s.name)}
                    </label>
                  </td>
                  <td className="py-1.5 text-right tabular-nums">
                    {withMine.seats.find((x) => x.id === s.id)?.power}
                  </td>
                  <td className="py-1.5 pl-3">
                    <Seg
                      size="xs"
                      value={s.vote}
                      onChange={(v) => update(s.id, { vote: v })}
                      options={[
                        { id: 'yes', label: tx({ vi: 'Có', en: 'Yes', zh: '赞成' }) },
                        { id: 'no', label: tx({ vi: 'Không', en: 'No', zh: '反对' }) },
                        { id: 'abstain', label: tx({ vi: 'Trắng', en: 'Abst.', zh: '弃权' }) },
                        { id: 'none', label: tx({ vi: 'Chưa bỏ', en: 'None', zh: '未投' }) },
                      ]}
                    />
                  </td>
                  <td className="py-1.5">
                    <input type="checkbox" checked={s.active} onChange={(e) => update(s.id, { active: e.target.checked })} className="accent-[#146EBE]" aria-label={tx({ vi: 'Hoạt động', en: 'Active', zh: '活跃' })} />
                  </td>
                </tr>
              ))}
              <tr className="border-t border-paper-200 dark:border-ink-800">
                <td className="py-1.5">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="deleg" checked={target === 'always_abstain'} onChange={() => setTarget('always_abstain')} className="accent-[#146EBE]" /> Always Abstain
                  </label>
                </td>
                <td className="py-1.5 text-right tabular-nums">{withMine.aa}</td>
                <td className="py-1.5 pl-3 text-ink-500" colSpan={2}>
                  <input type="range" min={0} max={400} value={alwaysAbstain} onChange={(e) => setAlwaysAbstain(Number(e.target.value))} className="w-32 accent-[#146EBE] align-middle" aria-label="Always Abstain" />
                </td>
              </tr>
              <tr className="border-t border-paper-200 dark:border-ink-800">
                <td className="py-1.5">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="deleg" checked={target === 'always_no_confidence'} onChange={() => setTarget('always_no_confidence')} className="accent-[#146EBE]" /> Always No Confidence
                  </label>
                </td>
                <td className="py-1.5 text-right tabular-nums">{withMine.anc}</td>
                <td className="py-1.5 pl-3 text-ink-500" colSpan={2}>
                  <input type="range" min={0} max={400} value={alwaysNoConf} onChange={(e) => setAlwaysNoConf(Number(e.target.value))} className="w-32 accent-[#146EBE] align-middle" aria-label="Always No Confidence" />
                </td>
              </tr>
              <tr className="border-t border-paper-200 dark:border-ink-800">
                <td className="py-1.5" colSpan={4}>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="deleg" checked={target === 'none'} onChange={() => setTarget('none')} className="accent-[#146EBE]" /> {tx({ vi: 'Không ủy quyền (không rút được thưởng staking)', en: 'No delegation (cannot withdraw staking rewards)', zh: '不委托（无法提取质押奖励）' })}
                  </label>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 items-start">
          <Slider label={tx({ vi: 'ADA của bạn (triệu ₳)', en: 'Your ADA (M ₳)', zh: '你的 ADA（百万 ₳）' })} value={myAda} min={0} max={300} step={5} onChange={setMyAda} />
          <div className="space-y-2">
            <ThresholdBar label={tx({ vi: 'Trước khi bạn ủy quyền', en: 'Before your delegation', zh: '你委托之前' })} ratio={ratioBefore} threshold={threshold} />
            <ThresholdBar label={tx({ vi: 'Sau khi bạn ủy quyền', en: 'After your delegation', zh: '你委托之后' })} ratio={ratioAfter} threshold={threshold} />
            <p className={`text-xs font-bold ${ratioAfter >= threshold ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
              {ratioAfter >= threshold ? tx({ vi: 'DRep đã đạt ngưỡng 67%.', en: 'DReps reach the 67% threshold.', zh: 'DRep 已达到 67% 门槛。' }) : tx({ vi: 'Chưa đạt ngưỡng 67%.', en: 'Below the 67% threshold.', zh: '尚未达到 67% 门槛。' })}{' '}
              <span className="font-normal text-ink-600 dark:text-ink-400">
                {tx({ vi: 'Thay đổi do bạn:', en: 'Change caused by you:', zh: '你带来的变化：' })} {fmtPct((ratioAfter - ratioBefore) * 100, 2, true)}
              </span>
            </p>
          </div>
        </div>
        <TryIt>
          {tx({
            vi: 'Bật DRep "bỏ quên" thành hoạt động: 140 triệu ₳ "chưa bỏ phiếu" quay lại mẫu số như phiếu Không và tỷ lệ tụt. Chuyển sang "Bất tín nhiệm": Always No Confidence bỗng thành phiếu Có.',
            en: 'Mark the "forgotten" DRep as active: its 140M ₳ of non-votes re-enter the denominator as No and the ratio drops. Switch to "No-confidence": Always No Confidence suddenly counts as Yes.',
            zh: '把“被遗忘”的 DRep 设为活跃：其 1.4 亿 ₳ 未投票权益作为反对票重新进入分母，比例下降。切换到“不信任动议”：始终不信任突然算作赞成。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard
        title={tx({ vi: 'DRep thật trên mainnet Cardano', en: 'Real DReps on Cardano mainnet', zh: 'Cardano 主网上的真实 DRep' })}
        icon={<Vote className="w-5 h-5 text-[#146EBE]" />}
        right={<LiveBadge live={Boolean(gov?.live && gov.topDreps.length)} />}
      >
        {gov && gov.topDreps.length ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <Stat label={tx({ vi: 'DRep có quyền', en: 'DReps with power', zh: '有权益的 DRep' })} value={gov.drepCount.toLocaleString()} />
              <Stat label={tx({ vi: 'Tổng ADA ủy quyền', en: 'Total delegated', zh: '委托总量' })} value={fmtAda(gov.drepPowerAda, true)} />
              <Stat label={tx({ vi: 'Số DRep để vượt 50%', en: 'DReps to pass 50%', zh: '过半所需 DRep' })} value={gov.drepsToMajority ?? '—'} tone={(gov.drepsToMajority ?? 99) <= 10 ? 'bad' : 'default'} />
              <Stat label="Epoch" value={gov.epoch} />
            </div>
            <div className="space-y-1.5">
              {gov.topDreps.slice(0, 10).map((d, i) => (
                <div key={d.id} className="flex items-center gap-2 text-xs">
                  <span className="w-5 text-right text-ink-500 tabular-nums">{i + 1}</span>
                  <a href={cardanoscanDrep(d.id)} target="_blank" rel="noopener noreferrer" className="w-44 sm:w-56 truncate hover:text-[#146EBE] inline-flex items-center gap-1">
                    {d.name || <span className="font-mono">{shortId(d.id, 10, 4)}</span>}
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <div className="flex-1 h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                    <div className="h-full bg-[#146EBE] rounded-full" style={{ width: `${topTotal ? (d.powerAda / gov.topDreps[0].powerAda) * 100 : 0}%` }} />
                  </div>
                  <span className="w-24 text-right tabular-nums">{fmtAda(d.powerAda, true)}</span>
                  <span className="w-12 text-right tabular-nums text-ink-500">{topTotal ? fmtPct((d.powerAda / topTotal) * 100, 1) : ''}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-ink-500">Koios · epoch {gov.epoch - 1}</p>
          </>
        ) : (
          <p className="text-sm text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'Đang tải danh sách DRep từ sổ cái. Bạn có thể tra mọi DRep, hồ sơ và lịch sử bỏ phiếu trên gov.tools hoặc Cardanoscan.',
              en: 'Loading DReps from the ledger. You can look up any DRep, profile and voting history on gov.tools or Cardanoscan.',
              zh: '正在从账本加载 DRep 列表。你可在 gov.tools 或 Cardanoscan 查询任何 DRep 的资料与投票记录。',
            })}{' '}
            <a href="https://gov.tools/drep_directory" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
              gov.tools
            </a>
          </p>
        )}
      </SectionCard>

      <TriQuiz items={DAO_QUIZZES.drep} onPass={onPass} done={done} />
    </div>
  );
};
