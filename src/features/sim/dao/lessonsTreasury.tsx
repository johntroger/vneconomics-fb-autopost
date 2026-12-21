/**
 * Bài 5: ngân khố và ngân sách cộng đồng. Bài 6: tấn công quản trị và phòng thủ.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { PiggyBank, ShieldAlert, ShieldCheck, Swords, Wallet } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { ATTACK_CASES, DAO_QUIZZES } from './daoContent.ts';
import { allocateBudget, CONWAY_PARAMS, governanceAttackCost, projectTreasury, treasuryInflowPerEpoch, type BudgetProposal } from './daoModels.ts';
import { Explain, fmtAda, fmtNum, fmtPct, fmtUsdCompact, Formula, LineChart, LiveBadge, Panel, SectionCard, Slider, Stat, ThresholdBar, TriQuiz, TryIt, type ModuleProps } from './daoUi.tsx';

/** Số liệu mặc định khi chưa có dữ liệu sống (cỡ số của mainnet cuối 2026, làm tròn). */
const DEFAULT_TREASURY = 1_600_000_000;
const DEFAULT_RESERVES = 6_600_000_000;
const DEFAULT_FEES = 60_000;

/* ─────────────────────────────── Bài 5 ─────────────────────────────── */

interface BudgetLine extends BudgetProposal {
  name: { vi: string; en: string; zh: string };
}

const BUDGET_SEED: BudgetLine[] = [
  { id: 'node', name: { vi: 'Bảo trì và phát triển node lõi', en: 'Core node maintenance and development', zh: '核心节点维护与开发' }, askAda: 120_000_000, drepYes: 0.78, ccOk: true },
  { id: 'research', name: { vi: 'Nghiên cứu học thuật (Leios, Peras)', en: 'Academic research (Leios, Peras)', zh: '学术研究（Leios、Peras）' }, askAda: 70_000_000, drepYes: 0.71, ccOk: true },
  { id: 'audit', name: { vi: 'Kiểm toán bảo mật hợp đồng', en: 'Smart contract security audits', zh: '智能合约安全审计' }, askAda: 15_000_000, drepYes: 0.82, ccOk: true },
  { id: 'defi', name: { vi: 'Thanh khoản stablecoin cho DeFi', en: 'Stablecoin liquidity for DeFi', zh: 'DeFi 稳定币流动性' }, askAda: 50_000_000, drepYes: 0.69, ccOk: true },
  { id: 'events', name: { vi: 'Sự kiện và marketing toàn cầu', en: 'Global events and marketing', zh: '全球活动与营销' }, askAda: 25_000_000, drepYes: 0.41, ccOk: true },
  { id: 'edu', name: { vi: 'Giáo dục cộng đồng (có VN)', en: 'Community education (incl. Vietnam)', zh: '社区教育（含越南）' }, askAda: 8_000_000, drepYes: 0.74, ccOk: true },
  { id: 'vague', name: { vi: 'Quỹ tùy ý không có mốc nghiệm thu', en: 'Discretionary fund without milestones', zh: '无里程碑的自由支配基金' }, askAda: 90_000_000, drepYes: 0.7, ccOk: false },
];

export const TreasuryModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const gov = live?.cardano;
  const liveTreasury = gov?.treasuryAda && gov.treasuryAda > 1e8 ? gov.treasuryAda : null;
  const liveReserves = gov?.reservesAda && gov.reservesAda > 1e8 ? gov.reservesAda : null;
  const liveFees = gov?.feesAda && gov.feesAda > 1_000 && gov.feesAda < 5_000_000 ? gov.feesAda : null;

  const [treasury, setTreasury] = useState(liveTreasury ?? DEFAULT_TREASURY);
  const [reserves, setReserves] = useState(liveReserves ?? DEFAULT_RESERVES);
  const [fees, setFees] = useState(liveFees ?? DEFAULT_FEES);
  const [withdrawYear, setWithdrawYear] = useState(300);
  const [years, setYears] = useState(15);
  const [ncl, setNcl] = useState(300);
  const [lines, setLines] = useState(BUDGET_SEED);

  useEffect(() => {
    if (liveTreasury) setTreasury(liveTreasury);
    if (liveReserves) setReserves(liveReserves);
    if (liveFees) setFees(liveFees);
  }, [liveTreasury, liveReserves, liveFees]);

  const inflow = treasuryInflowPerEpoch({ reservesAda: reserves, feesPerEpochAda: fees });
  const proj = useMemo(
    () => projectTreasury({ treasuryAda: treasury, reservesAda: reserves, feesPerEpochAda: fees, withdrawalsPerYearAda: withdrawYear * 1e6, years }),
    [treasury, reserves, fees, withdrawYear, years],
  );
  const zeroYear = proj.find((p) => p.year > 0 && p.treasury <= 0)?.year ?? null;
  const alloc = allocateBudget(lines, ncl * 1e6);

  useEffect(() => {
    onSummary(
      `Treasury ${Math.round(treasury / 1e6)}M ADA, reserves ${Math.round(reserves / 1e6)}M, fees ${Math.round(fees)} ADA/epoch → treasury inflow ${Math.round(inflow.toTreasury)} ADA/epoch (${Math.round((inflow.toTreasury * 73) / 1e6)}M/year). ` +
        `Withdrawals ${withdrawYear}M ADA/year → treasury after ${years} years ${Math.round(proj[proj.length - 1].treasury / 1e6)}M${zeroYear ? `, empty in year ${zeroYear}` : ''}. ` +
        `Budget NCL ${ncl}M: passed ${alloc.passed.join(',')} (${Math.round(alloc.totalAda / 1e6)}M), blocked by NCL ${alloc.blockedByNcl.join(',') || 'none'}, failed vote ${alloc.failedVote.join(',') || 'none'}.`,
    );
  }, [treasury, reserves, fees, inflow.toTreasury, withdrawYear, years, proj, zeroYear, ncl, alloc.passed, alloc.blockedByNcl, alloc.failedVote, alloc.totalAda, onSummary]);

  const setLine = (id: string, patch: Partial<BudgetLine>) => setLines((s) => s.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const realWithdrawals = (gov?.active ?? []).filter((p) => p.kind === 'TreasuryWithdrawal' && p.withdrawalAda);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ngân khố Cardano lấy tiền từ đâu?', en: 'Where does the Cardano treasury get its money?', zh: 'Cardano 国库的钱从哪里来？' })}>
        <p>
          {tx({
            vi: 'Mỗi epoch, một phần nhỏ của quỹ dự trữ ADA chưa phát hành (ρ = 0,3%, nhân hiệu suất tạo khối) cộng với toàn bộ phí giao dịch tạo thành quỹ thưởng. 20% (τ) vào ngân khố, phần còn lại trả cho SPO và người stake. Dự trữ giảm dần nên dòng tiền vào ngân khố cũng giảm dần: ngân khố không phải giếng không đáy.',
            en: 'Each epoch a small slice of unissued ADA reserves (ρ = 0.3%, times block performance) plus all transaction fees form the reward pot. 20% (τ) goes to the treasury and the rest to SPOs and stakers. Reserves shrink, so treasury inflow shrinks too: the treasury is not a bottomless well.',
            zh: '每个纪元，未发行 ADA 储备的一小部分（ρ = 0.3%，乘以出块表现）加上全部交易费构成奖励池。其中 20%（τ）进入国库，其余分给 SPO 与质押者。储备逐渐减少，国库流入也随之减少：国库不是无底井。',
          })}
        </p>
        <Formula>{'reward pot = reserves × ρ × η + fees\ntreasury += τ × reward pot      (ρ = 0.003, τ = 0.2, 73 epochs/year)'}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Dòng tiền và dự phóng ngân khố', en: 'Treasury flows and projection', zh: '国库资金流与预测' })} icon={<PiggyBank className="w-5 h-5 text-[#146EBE]" />} right={<LiveBadge live={Boolean(liveTreasury)} />}>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Ngân khố hiện có', en: 'Treasury now', zh: '国库现有' })} value={Math.round(treasury / 1e6)} min={100} max={4000} step={10} onChange={(v) => setTreasury(v * 1e6)} display={`${fmtNum(treasury / 1e6, 0)}M ₳`} hint={liveTreasury ? `Koios · epoch ${gov?.epoch}` : tx({ vi: 'Số ước tính', en: 'Estimate', zh: '估算值' })} />
            <Slider label={tx({ vi: 'Dự trữ chưa phát hành', en: 'Unissued reserves', zh: '未发行储备' })} value={Math.round(reserves / 1e6)} min={1000} max={14000} step={50} onChange={(v) => setReserves(v * 1e6)} display={`${fmtNum(reserves / 1e6, 0)}M ₳`} />
            <Slider label={tx({ vi: 'Phí giao dịch mỗi epoch', en: 'Fees per epoch', zh: '每纪元交易费' })} value={Math.round(fees)} min={0} max={1_000_000} step={5000} onChange={setFees} display={fmtAda(fees)} />
            <Slider label={tx({ vi: 'Chi tiêu mỗi năm', en: 'Spending per year', zh: '每年支出' })} value={withdrawYear} min={0} max={1500} step={10} onChange={setWithdrawYear} display={`${withdrawYear}M ₳`} />
            <Slider label={tx({ vi: 'Số năm dự phóng', en: 'Years to project', zh: '预测年数' })} value={years} min={5} max={40} onChange={setYears} />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Stat label={tx({ vi: 'Vào ngân khố / epoch', en: 'Inflow / epoch', zh: '每纪元流入' })} value={fmtAda(inflow.toTreasury, true)} />
              <Stat label={tx({ vi: 'Vào ngân khố / năm', en: 'Inflow / year', zh: '每年流入' })} value={fmtAda(inflow.toTreasury * CONWAY_PARAMS.epochsPerYear, true)} />
              <Stat label={tx({ vi: 'Hết tiền vào năm', en: 'Runs dry in year', zh: '耗尽年份' })} value={zeroYear ? `+${zeroYear}` : tx({ vi: 'không', en: 'never', zh: '不会' })} tone={zeroYear ? 'bad' : 'good'} />
            </div>
            <LineChart
              ariaLabel={tx({ vi: 'Dự phóng ngân khố', en: 'Treasury projection', zh: '国库预测' })}
              series={[
                { points: proj.map((p) => [p.year, p.treasury / 1e6]), color: '#146EBE', label: tx({ vi: 'Ngân khố (triệu ₳)', en: 'Treasury (M ₳)', zh: '国库（百万 ₳）' }) },
                { points: proj.map((p) => [p.year, (p.inflow || inflow.toTreasury * 73) / 1e6]), color: '#10B981', label: tx({ vi: 'Tiền vào mỗi năm', en: 'Yearly inflow', zh: '年流入' }), dashed: true },
              ]}
              hLines={[{ y: withdrawYear, label: tx({ vi: 'chi mỗi năm', en: 'yearly spend', zh: '年支出' }), color: '#EF4444' }]}
              xFmt={(v) => `+${fmtNum(v, 0)}`}
              yFmt={(v) => fmtNum(v, 0)}
              yMin={0}
            />
          </div>
        </div>
        <TryIt>
          {tx({
            vi: 'Khi chi mỗi năm vượt đường xanh lá (tiền vào), ngân khố bắt đầu cạn. Đó là lý do Hiến pháp đặt Giới hạn Thay đổi Ròng cho mỗi kỳ ngân sách.',
            en: 'Once yearly spending exceeds the green line (inflow), the treasury starts to drain. That is why the constitution sets a Net Change Limit for each budget period.',
            zh: '当年支出超过绿线（流入）时，国库开始缩水。这就是宪法为每个预算周期设定净变动上限的原因。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Bạn là DRep: duyệt ngân sách trong Giới hạn Thay đổi Ròng', en: 'You are a DRep: approve a budget within the Net Change Limit', zh: '你是 DRep：在净变动上限内审批预算' })} icon={<Wallet className="w-5 h-5 text-[#146EBE]" />}>
        <Slider label={tx({ vi: 'Giới hạn Thay đổi Ròng của kỳ (NCL)', en: 'Net Change Limit for the period (NCL)', zh: '本期净变动上限（NCL）' })} value={ncl} min={50} max={800} step={10} onChange={setNcl} display={`${ncl}M ₳`} />
        <ThresholdBar label={tx({ vi: 'Đã duyệt / NCL', en: 'Approved / NCL', zh: '已批准 / NCL' })} ratio={alloc.totalAda / (ncl * 1e6)} threshold={1} right={`${fmtNum(alloc.totalAda / 1e6, 0)}M / ${ncl}M ₳`} />
        <div className="space-y-2">
          {lines.map((l) => {
            const state = alloc.passed.includes(l.id) ? 'pass' : alloc.blockedByNcl.includes(l.id) ? 'ncl' : 'fail';
            return (
              <div key={l.id} className={`rounded-xl border p-3 grid sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] gap-3 items-center ${state === 'pass' ? 'border-emerald-300 dark:border-emerald-800' : state === 'ncl' ? 'border-amber-300 dark:border-amber-800' : 'border-paper-300 dark:border-ink-700'}`}>
                <div>
                  <p className="text-sm font-bold">{tx(l.name)}</p>
                  <p className="text-xs text-ink-600 dark:text-ink-400">
                    {fmtNum(l.askAda / 1e6, 0)}M ₳ ·{' '}
                    <label className="inline-flex items-center gap-1">
                      <input type="checkbox" className="accent-[#146EBE]" checked={l.ccOk} onChange={(e) => setLine(l.id, { ccOk: e.target.checked })} />
                      {tx({ vi: 'Ủy ban xác nhận hợp hiến', en: 'Committee finds it constitutional', zh: '委员会认定合宪' })}
                    </label>
                  </p>
                </div>
                <Slider label={tx({ vi: 'DRep Có', en: 'DRep Yes', zh: 'DRep 赞成' })} value={Math.round(l.drepYes * 100)} min={0} max={100} onChange={(v) => setLine(l.id, { drepYes: v / 100 })} display={`${Math.round(l.drepYes * 100)}%`} />
                <span className={`text-xs font-bold text-right ${state === 'pass' ? 'text-emerald-700 dark:text-emerald-400' : state === 'ncl' ? 'text-amber-700 dark:text-amber-400' : 'text-red-700 dark:text-red-400'}`}>
                  {state === 'pass' ? tx({ vi: 'Được chi', en: 'Funded', zh: '获拨款' }) : state === 'ncl' ? tx({ vi: 'Vượt NCL', en: 'Over NCL', zh: '超出上限' }) : l.ccOk ? tx({ vi: 'Thiếu phiếu', en: 'Not enough votes', zh: '票数不足' }) : tx({ vi: 'Ủy ban bác', en: 'Committee rejects', zh: '委员会否决' })}
                </span>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-ink-500">
          {tx({
            vi: 'Danh mục là ví dụ minh họa. Khoản rút được xét theo thứ tự nộp; khoản đủ phiếu nhưng làm tổng vượt NCL vẫn bị chặn.',
            en: 'The list is illustrative. Withdrawals are considered in submission order; one with enough votes that would push the total over the NCL is still blocked.',
            zh: '列表仅为示例。提款按提交顺序审议；即使票数足够，若使总额超过上限仍会被拦下。',
          })}
        </p>
        {realWithdrawals.length > 0 && (
          <Panel title={tx({ vi: 'Khoản rút ngân khố thật đang chờ bỏ phiếu', en: 'Real treasury withdrawals awaiting votes', zh: '待投票的真实国库提款' })}>
            <ul className="text-xs space-y-1">
              {realWithdrawals.slice(0, 8).map((p) => (
                <li key={p.id} className="flex justify-between gap-2">
                  <span className="truncate">{p.title || p.id}</span>
                  <span className="tabular-nums shrink-0">
                    {fmtAda(p.withdrawalAda, true)} · DRep {p.votes?.drepYesPct !== null && p.votes?.drepYesPct !== undefined ? fmtPct(p.votes.drepYesPct, 1) : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </SectionCard>

      <TriQuiz items={DAO_QUIZZES.treasury} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────────────────────── Bài 6 ─────────────────────────────── */

type Preset = 'beanstalk' | 'protected' | 'lowturnout';

export const AttacksModule: React.FC<ModuleProps> = ({ done, onPass, onSummary }) => {
  const [supplyM, setSupplyM] = useState(1000);
  const [price, setPrice] = useState(5);
  const [turnout, setTurnout] = useState(8);
  const [oppose, setOppose] = useState(60);
  const [quorum, setQuorum] = useState(4);
  const [depth, setDepth] = useState(5);
  const [snapshot, setSnapshot] = useState(false);
  const [timelock, setTimelock] = useState(false);

  const applyPreset = (p: Preset) => {
    if (p === 'beanstalk') {
      setTurnout(10);
      setOppose(70);
      setQuorum(0);
      setSnapshot(false);
      setTimelock(false);
    } else if (p === 'protected') {
      setTurnout(25);
      setOppose(70);
      setQuorum(4);
      setSnapshot(true);
      setTimelock(true);
    } else {
      setTurnout(2);
      setOppose(50);
      setQuorum(0);
      setSnapshot(true);
      setTimelock(false);
    }
  };

  const res = governanceAttackCost({
    supply: supplyM * 1e6,
    priceUsd: price,
    turnout: turnout / 100,
    opposeShare: oppose / 100,
    quorum: quorum / 100,
    marketDepthTokens: (depth / 100) * supplyM * 1e6,
    snapshot,
    timelock,
  });

  useEffect(() => {
    onSummary(
      `Governance token: supply ${supplyM}M at $${price}, turnout ${turnout}%, ${oppose}% of voters oppose, quorum ${quorum}%, market depth ${depth}% of supply, snapshot ${snapshot}, timelock ${timelock}. ` +
        `Attacker needs ${(res.tokensNeeded / 1e6).toFixed(1)}M tokens (${(res.shareOfSupply * 100).toFixed(1)}% of supply); market buy costs $${Math.round(res.buyCostUsd).toLocaleString('en-US')}` +
        `${res.flashLoanCostUsd !== null ? `, flash loan costs only $${Math.round(res.flashLoanCostUsd).toLocaleString('en-US')}` : ', flash loan not possible'}.`,
    );
  }, [supplyM, price, turnout, oppose, quorum, depth, snapshot, timelock, res, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Chiếm một DAO tốn bao nhiêu?', en: 'What does it cost to capture a DAO?', zh: '控制一个 DAO 要花多少钱？' })}>
        <p>
          {tx({
            vi: 'Kẻ tấn công không cần 51% tổng cung, chỉ cần nhiều hơn số phiếu phản đối thực tế và đạt túc số. Khi tỷ lệ đi bầu chỉ 5–10%, con số này nhỏ đến bất ngờ. Nếu quyền biểu quyết tính theo số dư ngay lúc bỏ phiếu và đề xuất thực thi ngay, kẻ tấn công còn chẳng cần mua: vay chớp nhoáng, bỏ phiếu, thực thi, trả nợ trong một giao dịch.',
            en: 'An attacker does not need 51% of supply, only more than the actual opposition plus the quorum. With 5–10% turnout that is surprisingly small. If votes are counted from live balances and proposals execute immediately, the attacker does not even need to buy: flash-borrow, vote, execute and repay in one transaction.',
            zh: '攻击者不需要 51% 的供应量，只需多于实际反对票并达到法定人数。投票率只有 5–10% 时，这个数字小得惊人。若投票权按即时余额计算且提案立即执行，攻击者甚至无需购买：闪电贷、投票、执行、还款一笔交易完成。',
          })}
        </p>
        <Formula>{'tokens needed = max(Oppose − Support, Quorum × Supply − Votes cast) + 1'}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Máy tính chi phí tấn công', en: 'Attack cost calculator', zh: '攻击成本计算器' })} icon={<Swords className="w-5 h-5 text-red-600" />}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">{tx({ vi: 'Kịch bản:', en: 'Preset:', zh: '场景：' })}</span>
          <button type="button" onClick={() => applyPreset('beanstalk')} className="rounded-lg border border-paper-300 dark:border-ink-700 hover:border-red-500 px-2.5 py-1 font-semibold">
            {tx({ vi: 'Kiểu Beanstalk', en: 'Beanstalk-style', zh: 'Beanstalk 式' })}
          </button>
          <button type="button" onClick={() => applyPreset('lowturnout')} className="rounded-lg border border-paper-300 dark:border-ink-700 hover:border-red-500 px-2.5 py-1 font-semibold">
            {tx({ vi: 'Đi bầu thấp, không túc số', en: 'Low turnout, no quorum', zh: '低投票率、无法定人数' })}
          </button>
          <button type="button" onClick={() => applyPreset('protected')} className="rounded-lg border border-paper-300 dark:border-ink-700 hover:border-emerald-500 px-2.5 py-1 font-semibold">
            {tx({ vi: 'Được bảo vệ', en: 'Protected', zh: '有防护' })}
          </button>
        </div>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'Tổng cung token', en: 'Token supply', zh: '代币总量' })} value={supplyM} min={10} max={10_000} step={10} onChange={setSupplyM} display={`${fmtNum(supplyM, 0)}M`} />
            <Slider label={tx({ vi: 'Giá token (USD)', en: 'Token price (USD)', zh: '代币价格（美元）' })} value={price} min={0.1} max={100} step={0.1} onChange={setPrice} display={`$${fmtNum(price, 2)}`} />
            <Slider label={tx({ vi: 'Tỷ lệ cung đi bầu', en: 'Supply that votes', zh: '参与投票的供应量' })} value={turnout} min={1} max={60} onChange={setTurnout} display={`${turnout}%`} />
            <Slider label={tx({ vi: 'Trong số đó phản đối', en: 'Of which oppose', zh: '其中反对' })} value={oppose} min={0} max={100} onChange={setOppose} display={`${oppose}%`} />
            <Slider label={tx({ vi: 'Túc số', en: 'Quorum', zh: '法定人数' })} value={quorum} min={0} max={40} onChange={setQuorum} display={`${quorum}%`} />
            <Slider label={tx({ vi: 'Độ sâu thị trường (% cung mua được trước khi giá gấp đôi)', en: 'Market depth (% of supply buyable before price doubles)', zh: '市场深度（价格翻倍前可买入的供应量 %）' })} value={depth} min={1} max={50} onChange={setDepth} display={`${depth}%`} />
            <div className="flex flex-wrap gap-3 text-xs pt-1">
              <label className="inline-flex items-center gap-1.5 font-semibold">
                <input type="checkbox" className="accent-emerald-600" checked={snapshot} onChange={(e) => setSnapshot(e.target.checked)} />
                {tx({ vi: 'Chụp số dư trước khi mở phiếu', en: 'Balance snapshot before voting', zh: '投票前快照余额' })}
              </label>
              <label className="inline-flex items-center gap-1.5 font-semibold">
                <input type="checkbox" className="accent-emerald-600" checked={timelock} onChange={(e) => setTimelock(e.target.checked)} />
                {tx({ vi: 'Khóa thời gian trước khi thực thi', en: 'Timelock before execution', zh: '执行前时间锁' })}
              </label>
            </div>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label={tx({ vi: 'Token cần có', en: 'Tokens needed', zh: '所需代币' })} value={`${fmtNum(res.tokensNeeded / 1e6, 1)}M`} hint={`${fmtPct(res.shareOfSupply * 100, 2)} ${tx({ vi: 'tổng cung', en: 'of supply', zh: '总量' })}`} />
              <Stat label={tx({ vi: 'Giá vốn trung bình', en: 'Average price paid', zh: '平均买入价' })} value={`$${fmtNum(res.avgPriceUsd, 2)}`} hint={`+${fmtPct((res.avgPriceUsd / price - 1) * 100, 1)}`} />
              <Stat label={tx({ vi: 'Chi phí mua trên thị trường', en: 'Cost to buy on market', zh: '市场买入成本' })} value={fmtUsdCompact(res.buyCostUsd)} />
              <Stat
                label={tx({ vi: 'Chi phí vay chớp nhoáng', en: 'Flash loan cost', zh: '闪电贷成本' })}
                value={res.flashLoanCostUsd !== null ? fmtUsdCompact(res.flashLoanCostUsd) : tx({ vi: 'Không thể', en: 'Impossible', zh: '不可行' })}
                tone={res.flashLoanPossible ? 'bad' : 'good'}
                hint={res.flashLoanPossible ? tx({ vi: 'phí 0,05% (Aave v3)', en: '0.05% fee (Aave v3)', zh: '0.05% 费用（Aave v3）' }) : undefined}
              />
            </div>
            <div className={`rounded-xl border-2 p-3 text-sm ${res.flashLoanPossible ? 'border-red-400 bg-red-50 dark:bg-red-950/30' : 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/25'}`}>
              {res.flashLoanPossible ? (
                <p className="font-bold text-red-800 dark:text-red-300 inline-flex items-start gap-2">
                  <ShieldAlert className="w-5 h-5 shrink-0" />
                  {tx({ vi: 'DAO này có thể bị chiếm với chi phí chỉ bằng phí vay. Đây đúng là lỗ hổng của Beanstalk.', en: 'This DAO can be captured for the price of a loan fee. That is exactly the Beanstalk hole.', zh: '这个 DAO 只需一笔借贷手续费就能被控制，这正是 Beanstalk 的漏洞。' })}
                </p>
              ) : (
                <p className="font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-start gap-2">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  {tx({ vi: 'Kẻ tấn công phải thật sự mua và giữ token qua thời gian chụp số dư; cộng đồng có thời gian phản ứng nhờ khóa thời gian.', en: 'The attacker must really buy and hold through the snapshot; the timelock gives the community time to react.', zh: '攻击者必须真正买入并持有到快照之后；时间锁给社区留出反应时间。' })}
                </p>
              )}
            </div>
            <p className="text-xs text-ink-600 dark:text-ink-400">
              {tx({
                vi: 'Cardano: quyền biểu quyết DRep/SPO được chụp ở ranh giới epoch nên không vay chớp nhoáng được; rút ngân khố còn cần Ủy ban Hiến pháp 2/3 và nằm trong NCL.',
                en: 'Cardano: DRep/SPO voting power is snapshotted at epoch boundaries, so flash loans do not work; withdrawals also need the Constitutional Committee at 2/3 and must fit the NCL.',
                zh: 'Cardano：DRep/SPO 投票权在纪元边界快照，闪电贷无效；国库提款还需宪法委员会 2/3 同意且在净变动上限内。',
              })}
            </p>
          </div>
        </div>
        <TryIt>
          {tx({
            vi: 'Chọn "Kiểu Beanstalk" rồi bật lần lượt hai hàng rào. Sau đó tăng tỷ lệ đi bầu: chi phí tấn công tăng gần như tuyến tính. Người đi bầu chính là bức tường.',
            en: 'Pick "Beanstalk-style" and switch on each defence. Then raise turnout: attack cost rises almost linearly. Voters are the wall.',
            zh: '选择“Beanstalk 式”，再逐个开启防护。然后提高投票率：攻击成本几乎线性上升。投票者就是城墙。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: '6 vụ việc có thật', en: '6 real cases', zh: '6 个真实案例' })} icon={<ShieldAlert className="w-5 h-5 text-red-600" />}>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {ATTACK_CASES.map((c) => (
            <div key={c.id} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold">
                  {c.name} <span className="text-ink-500 font-normal">· {c.year}</span>
                </p>
                <span className="text-[11px] font-bold text-red-700 dark:text-red-400 tabular-nums">${c.lossUsd}</span>
              </div>
              <p className="text-xs text-ink-700 dark:text-ink-300">{tx(c.how)}</p>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                <strong>{tx({ vi: 'Bài học:', en: 'Lesson:', zh: '教训：' })}</strong> {tx(c.lesson)}
              </p>
            </div>
          ))}
        </div>
      </SectionCard>

      <Panel title={tx({ vi: 'Danh sách phòng thủ cho một DAO', en: 'A DAO defence checklist', zh: 'DAO 防御清单' })}>
        <ul className="grid sm:grid-cols-2 gap-1.5 text-xs list-disc pl-5">
          <li>{tx({ vi: 'Chụp số dư ở khối trước khi mở phiếu', en: 'Snapshot balances at a block before voting opens', zh: '在投票开始前的区块快照余额' })}</li>
          <li>{tx({ vi: 'Khóa thời gian 2–7 ngày trước khi thực thi', en: '2–7 day timelock before execution', zh: '执行前 2–7 天时间锁' })}</li>
          <li>{tx({ vi: 'Túc số đủ cao, ngưỡng siêu đa số cho việc lớn', en: 'A meaningful quorum and supermajority for big moves', zh: '足够的法定人数，重大事项需绝对多数' })}</li>
          <li>{tx({ vi: 'Cơ quan thẩm định độc lập có quyền chặn (như Ủy ban Hiến pháp)', en: 'An independent reviewer with veto power (like a Constitutional Committee)', zh: '拥有否决权的独立审查机构（如宪法委员会）' })}</li>
          <li>{tx({ vi: 'Cọc đề xuất cao để chống spam', en: 'High proposal deposits against spam', zh: '高提案押金防止垃圾提案' })}</li>
          <li>{tx({ vi: 'Đọc và kiểm toán mã đề xuất, không chỉ mô tả', en: 'Read and audit proposal code, not just its description', zh: '审查提案代码而非仅看描述' })}</li>
          <li>{tx({ vi: 'Ủy quyền cho người đại diện tích cực, có công bố lý do', en: 'Delegate to active representatives who publish rationales', zh: '委托给积极且公开理由的代表' })}</li>
          <li>{tx({ vi: 'Giới hạn chi tiêu mỗi kỳ (NCL) và giải ngân theo mốc', en: 'Per-period spending caps (NCL) and milestone payouts', zh: '每期支出上限（NCL）与按里程碑拨款' })}</li>
        </ul>
      </Panel>

      <TriQuiz items={DAO_QUIZZES.attacks} onPass={onPass} done={done} />
    </div>
  );
};
