/**
 * Bài 3: ba cơ quan và ngưỡng phê chuẩn CIP-1694. Bài 4: vòng đời đề xuất.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Download, Gavel, Landmark, ListChecks } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { DAO_QUIZZES, GOV_KIND_EXAMPLE } from './daoContent.ts';
import {
  CONWAY_PARAMS,
  drepYesNeeded,
  epochAt,
  epochStartDate,
  GOV_ACTION_PRIORITY,
  purposeOf,
  ratifyAction,
  runGovTimeline,
  thresholdsFor,
  type GovActionKind,
  type ParamGroup,
  type SimAction,
} from './daoModels.ts';
import { CardanoActiveList, Explain, fmtAda, fmtDate, fmtNum, Formula, kindLabel, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, ThresholdBar, TriQuiz, TryIt, type ModuleProps } from './daoUi.tsx';
import type { GovProposal } from './useGovernanceLive.ts';

const pctOrDash = (v: number | null) => (v === null ? '—' : `${fmtNum(v * 100, 0)}%`);

/* ─────────────────────────────── Bài 3 ─────────────────────────────── */

const ThresholdTable: React.FC = () => {
  const rows: { label: string; th: ReturnType<typeof thresholdsFor> }[] = [
    { label: kindLabel('NoConfidence'), th: thresholdsFor('NoConfidence') },
    { label: kindLabel('UpdateCommittee'), th: thresholdsFor('UpdateCommittee') },
    { label: `${kindLabel('UpdateCommittee')} (${tx({ vi: 'khi đang bất tín nhiệm', en: 'in no-confidence state', zh: '不信任状态下' })})`, th: thresholdsFor('UpdateCommittee', { noConfidenceState: true }) },
    { label: kindLabel('NewConstitution'), th: thresholdsFor('NewConstitution') },
    { label: kindLabel('HardFork'), th: thresholdsFor('HardFork') },
    { label: `${kindLabel('ParameterChange')}: ${tx({ vi: 'mạng / kinh tế / kỹ thuật', en: 'network / economic / technical', zh: '网络 / 经济 / 技术' })}`, th: thresholdsFor('ParameterChange', { groups: ['economic'] }) },
    { label: `${kindLabel('ParameterChange')}: ${tx({ vi: 'quản trị', en: 'governance', zh: '治理' })}`, th: thresholdsFor('ParameterChange', { groups: ['governance'] }) },
    { label: `${kindLabel('ParameterChange')}: ${tx({ vi: 'nhóm bảo mật', en: 'security group', zh: '安全组' })}`, th: thresholdsFor('ParameterChange', { groups: ['economic'], security: true }) },
    { label: kindLabel('TreasuryWithdrawal'), th: thresholdsFor('TreasuryWithdrawal') },
    { label: kindLabel('Info'), th: thresholdsFor('Info') },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs min-w-[520px]">
        <thead>
          <tr className="text-left text-ink-500 border-b border-paper-200 dark:border-ink-800">
            <th className="py-1.5 font-semibold">{tx({ vi: 'Loại hành động', en: 'Action type', zh: '行动类型' })}</th>
            <th className="py-1.5 font-semibold text-center">{tx({ vi: 'Ủy ban HP', en: 'CC', zh: '宪法委员会' })}</th>
            <th className="py-1.5 font-semibold text-center">DRep</th>
            <th className="py-1.5 font-semibold text-center">SPO</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-paper-100 dark:border-ink-900">
              <td className="py-1.5 pr-2">{r.label}</td>
              <td className="py-1.5 text-center tabular-nums">{r.th.cc === null ? '—' : '2/3'}</td>
              <td className="py-1.5 text-center tabular-nums font-bold">{pctOrDash(r.th.drep)}</td>
              <td className="py-1.5 text-center tabular-nums">{pctOrDash(r.th.spo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[10px] text-ink-500 pt-1">
        {tx({
          vi: 'Nhóm bảo mật: kích thước khối/giao dịch, phí cố định và theo byte, chi phí lưu UTxO, cọc hành động quản trị... Hành động thông tin 100% nghĩa là không bao giờ được phê chuẩn.',
          en: 'Security group: block/transaction size, fixed and per-byte fees, UTxO storage cost, governance action deposit... Info at 100% means it is never ratified.',
          zh: '安全组：区块/交易大小、固定与按字节费用、UTxO 存储成本、治理行动押金等。信息行动 100% 意味着永不批准。',
        })}
      </p>
    </div>
  );
};

const NumIn: React.FC<{ label: string; value: number; onChange: (v: number) => void; max?: number; step?: number }> = ({ label, value, onChange, max = 30_000, step = 50 }) => (
  <Slider label={label} value={value} min={0} max={max} step={step} onChange={onChange} display={`${fmtNum(value, 0)}M`} />
);

export const Cip1694Module: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [kind, setKind] = useState<GovActionKind>('TreasuryWithdrawal');
  const [groups, setGroups] = useState<ParamGroup[]>(['economic']);
  const [security, setSecurity] = useState(false);
  const [noConfState, setNoConfState] = useState(false);
  // DRep (triệu ADA)
  const [dYes, setDYes] = useState(1800);
  const [dNo, setDNo] = useState(900);
  const [dAbs, setDAbs] = useState(300);
  const [dNot, setDNot] = useState(1200);
  const [dAA, setDAA] = useState(4500);
  const [dANC, setDANC] = useState(200);
  // SPO (triệu ADA stake)
  const [sYes, setSYes] = useState(8000);
  const [sNo, setSNo] = useState(2000);
  const [sAbs, setSAbs] = useState(1000);
  const [sNot, setSNot] = useState(9000);
  const [sNotAA, setSNotAA] = useState(0);
  const [sNotANC, setSNotANC] = useState(0);
  // CC (số thành viên)
  const [cYes, setCYes] = useState(5);
  const [cNo, setCNo] = useState(1);
  const [cAbs, setCAbs] = useState(0);
  const [cNot, setCNot] = useState(1);
  const [ask, setAsk] = useState(20);
  const [loadedTitle, setLoadedTitle] = useState('');

  const treasuryAda = live?.cardano?.treasuryAda ?? null;
  const res = ratifyAction({
    kind,
    groups,
    security,
    noConfidenceState: noConfState,
    drep: { yes: dYes, no: dNo, abstain: dAbs, notVoted: dNot, alwaysAbstain: dAA, alwaysNoConfidence: dANC },
    spo: { yes: sYes, no: sNo, abstain: sAbs, notVoted: sNot, notVotedAlwaysAbstain: sNotAA, notVotedAlwaysNoConfidence: sNotANC },
    cc: { yes: cYes, no: cNo, abstain: cAbs, notVoted: cNot },
    withdrawalAda: kind === 'TreasuryWithdrawal' ? ask * 1e6 : undefined,
    treasuryAda: kind === 'TreasuryWithdrawal' && treasuryAda ? treasuryAda : undefined,
  });
  const need = res.drep.applicable && res.drep.threshold !== null ? drepYesNeeded({ yes: dYes, no: dNo, abstain: dAbs, notVoted: dNot, alwaysAbstain: dAA, alwaysNoConfidence: dANC }, kind, res.drep.threshold) : 0;

  useEffect(() => {
    onSummary(
      `Action ${kind}${kind === 'ParameterChange' ? ` groups ${groups.join('+')}${security ? ' +security' : ''}` : ''}${loadedTitle ? ` (real proposal: ${loadedTitle})` : ''}. ` +
        `DRep (M ADA) yes ${dYes}, no ${dNo}, abstain ${dAbs}, not voted ${dNot}, Always Abstain ${dAA}, Always No Confidence ${dANC} → ${(res.drep.ratio * 100).toFixed(1)}% vs ${res.drep.threshold}. ` +
        `SPO yes ${sYes}, no ${sNo}, not voted ${sNot} → ${(res.spo.ratio * 100).toFixed(1)}% vs ${res.spo.threshold}. CC ${cYes}/${cNo}/${cAbs}/${cNot} → ${(res.cc.ratio * 100).toFixed(1)}%. Ratified: ${res.ratified}.`,
    );
  }, [kind, groups, security, loadedTitle, dYes, dNo, dAbs, dNot, dAA, dANC, sYes, sNo, sNot, cYes, cNo, cAbs, cNot, res.drep.ratio, res.drep.threshold, res.spo.ratio, res.spo.threshold, res.cc.ratio, res.ratified, onSummary]);

  const gov = live?.cardano;
  const loadReal = (p: GovProposal) => {
    const v = p.votes;
    if (!v || !gov) return;
    const M = 1e6;
    const total = gov.drepPowerAda / M;
    const yes = v.drepYesAda / M;
    const no = v.drepNoAda / M;
    const abs = v.drepAbstainAda / M;
    const aa = v.alwaysAbstainAda / M;
    const anc = v.alwaysNoConfidenceAda / M;
    setKind(p.kind);
    setDYes(Math.round(yes));
    setDNo(Math.round(no));
    setDAbs(Math.round(abs));
    setDAA(Math.round(aa));
    setDANC(Math.round(anc));
    setDNot(Math.max(0, Math.round(total - yes - no - abs)));
    setCYes(v.ccYes);
    setCNo(v.ccNo);
    setCAbs(v.ccAbstain);
    setCNot(Math.max(0, (gov.committee?.active ?? 7) - v.ccYes - v.ccNo - v.ccAbstain));
    if (p.withdrawalAda) setAsk(Math.max(1, Math.round(p.withdrawalAda / 1e6)));
    setLoadedTitle(p.title || p.id);
  };

  const noteText = (n?: string) =>
    n === 'cc_below_min'
      ? tx({ vi: 'Ủy ban dưới 7 thành viên hoạt động: không phê duyệt được', en: 'Fewer than 7 active members: cannot approve', zh: '活跃成员少于 7 名：无法批准' })
      : n === 'cc_no_confidence'
        ? tx({ vi: 'Đang bất tín nhiệm: Ủy ban không phê duyệt được', en: 'No-confidence state: committee cannot approve', zh: '不信任状态：委员会无法批准' })
        : n === 'info_never'
          ? tx({ vi: 'Hành động thông tin không bao giờ được phê chuẩn', en: 'Info actions are never ratified', zh: '信息行动永不批准' })
          : '';

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ba cơ quan kiểm soát lẫn nhau', en: 'Three bodies that check each other', zh: '相互制衡的三方机构' })}>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>DRep</strong>: {tx({ vi: 'đại diện cho người giữ ADA, bỏ phiếu theo số ADA được ủy quyền. Có tiếng nói ở mọi loại hành động.', en: 'represent ADA holders, weighted by delegated ADA. They have a say on every action type.', zh: '代表 ADA 持有者，按被委托 ADA 加权，对所有类型行动都有发言权。' })}
          </li>
          <li>
            <strong>SPO</strong>: {tx({ vi: 'nhà vận hành stake pool, bỏ phiếu theo stake. Chỉ quyết các việc chạm tới vận hành mạng: hard fork, tham số bảo mật, Ủy ban, bất tín nhiệm.', en: 'stake pool operators, weighted by stake. They only decide things that touch network operation: hard forks, security parameters, the committee, no-confidence.', zh: '权益池运营者，按权益加权，只决定涉及网络运行的事项：硬分叉、安全参数、委员会、不信任动议。' })}
          </li>
          <li>
            <strong>{tx({ vi: 'Ủy ban Hiến pháp (CC)', en: 'Constitutional Committee (CC)', zh: '宪法委员会（CC）' })}</strong>: {tx({ vi: 'tối thiểu 7 thành viên, mỗi người một phiếu, cần 2/3. Không chọn chính sách, chỉ xét có hợp Hiến pháp không.', en: 'at least 7 members, one vote each, 2/3 needed. It does not choose policy, only whether an action is constitutional.', zh: '至少 7 名成员，每人一票，需 2/3。不决定政策，只审查是否合宪。' })}
          </li>
        </ul>
        <ThresholdTable />
      </Explain>

      <SectionCard title={tx({ vi: 'Bộ kiểm phiếu CIP-1694', en: 'CIP-1694 tally machine', zh: 'CIP-1694 计票器' })} icon={<Gavel className="w-5 h-5 text-[#146EBE]" />}>
        <div className="flex flex-wrap gap-1.5">
          {GOV_ACTION_PRIORITY.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setKind(k);
                setLoadedTitle('');
              }}
              aria-pressed={kind === k}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border ${kind === k ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
            >
              {kindLabel(k)}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-600 dark:text-ink-400">
          {tx(GOV_KIND_EXAMPLE[kind])}
          {loadedTitle && (
            <span className="ml-1 font-semibold text-emerald-700 dark:text-emerald-400">
              {tx({ vi: '· Đang dùng số phiếu thật của:', en: '· Using real votes of:', zh: '· 正在使用真实票数：' })} {loadedTitle}
            </span>
          )}
        </p>
        {kind === 'ParameterChange' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(['network', 'economic', 'technical', 'governance'] as ParamGroup[]).map((g) => (
              <label key={g} className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  className="accent-[#146EBE]"
                  checked={groups.includes(g)}
                  onChange={(e) => setGroups((s) => (e.target.checked ? [...s, g] : s.filter((x) => x !== g)))}
                />
                {g === 'network' ? tx({ vi: 'Mạng', en: 'Network', zh: '网络' }) : g === 'economic' ? tx({ vi: 'Kinh tế', en: 'Economic', zh: '经济' }) : g === 'technical' ? tx({ vi: 'Kỹ thuật', en: 'Technical', zh: '技术' }) : tx({ vi: 'Quản trị', en: 'Governance', zh: '治理' })}
              </label>
            ))}
            <label className="inline-flex items-center gap-1 font-semibold">
              <input type="checkbox" className="accent-rose-600" checked={security} onChange={(e) => setSecurity(e.target.checked)} />
              {tx({ vi: 'Chạm tham số bảo mật', en: 'Touches a security parameter', zh: '涉及安全参数' })}
            </label>
          </div>
        )}
        {(kind === 'UpdateCommittee' || kind === 'NewConstitution' || kind === 'TreasuryWithdrawal' || kind === 'HardFork' || kind === 'ParameterChange') && (
          <label className="inline-flex items-center gap-1.5 text-xs">
            <input type="checkbox" className="accent-rose-600" checked={noConfState} onChange={(e) => setNoConfState(e.target.checked)} />
            {tx({ vi: 'Mạng đang ở trạng thái bất tín nhiệm Ủy ban', en: 'Network is in a no-confidence state', zh: '网络处于不信任状态' })}
          </label>
        )}

        <div className="grid lg:grid-cols-3 gap-3">
          <Panel title={<>DRep <span className="text-[10px] font-normal text-ink-500">({tx({ vi: 'triệu ₳', en: 'M ₳', zh: '百万 ₳' })})</span></>} className={res.thresholds.drep === null ? 'opacity-50' : ''}>
            <NumIn label={tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} value={dYes} onChange={setDYes} />
            <NumIn label={tx({ vi: 'Không', en: 'No', zh: '反对' })} value={dNo} onChange={setDNo} />
            <NumIn label={tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })} value={dAbs} onChange={setDAbs} />
            <NumIn label={tx({ vi: 'Hoạt động, chưa bỏ phiếu', en: 'Active, not voted', zh: '活跃但未投票' })} value={dNot} onChange={setDNot} />
            <NumIn label="Always Abstain" value={dAA} onChange={setDAA} />
            <NumIn label="Always No Confidence" value={dANC} onChange={setDANC} max={5000} step={10} />
          </Panel>
          <Panel title={<>SPO <span className="text-[10px] font-normal text-ink-500">({tx({ vi: 'triệu ₳ stake', en: 'M ₳ stake', zh: '百万 ₳ 权益' })})</span></>} className={res.thresholds.spo === null ? 'opacity-50' : ''}>
            {res.thresholds.spo === null && <p className="text-[11px] text-ink-500">{tx({ vi: 'SPO không bỏ phiếu loại hành động này.', en: 'SPOs do not vote on this action type.', zh: 'SPO 不对此类行动投票。' })}</p>}
            <NumIn label={tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} value={sYes} onChange={setSYes} />
            <NumIn label={tx({ vi: 'Không', en: 'No', zh: '反对' })} value={sNo} onChange={setSNo} />
            <NumIn label={tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })} value={sAbs} onChange={setSAbs} />
            <NumIn label={tx({ vi: 'Chưa bỏ phiếu', en: 'Not voted', zh: '未投票' })} value={sNot} onChange={setSNot} />
            <NumIn label={tx({ vi: 'Chưa bỏ, ví thưởng → Always Abstain', en: 'Not voted, reward acct → Always Abstain', zh: '未投票，奖励账户 → 始终弃权' })} value={sNotAA} onChange={setSNotAA} max={10_000} />
            <NumIn label={tx({ vi: 'Chưa bỏ, ví thưởng → Always No Conf.', en: 'Not voted, reward acct → Always No Conf.', zh: '未投票，奖励账户 → 始终不信任' })} value={sNotANC} onChange={setSNotANC} max={10_000} />
          </Panel>
          <Panel title={tx({ vi: 'Ủy ban Hiến pháp (thành viên)', en: 'Constitutional Committee (members)', zh: '宪法委员会（成员）' })} className={res.thresholds.cc === null ? 'opacity-50' : ''}>
            {res.thresholds.cc === null && <p className="text-[11px] text-ink-500">{tx({ vi: 'Ủy ban không bỏ phiếu loại này (vì chính nó là đối tượng).', en: 'The committee does not vote on this type (it is the subject).', zh: '委员会不对此类投票（它本身是对象）。' })}</p>}
            <Slider label={tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} value={cYes} min={0} max={11} onChange={setCYes} />
            <Slider label={tx({ vi: 'Không', en: 'No', zh: '反对' })} value={cNo} min={0} max={11} onChange={setCNo} />
            <Slider label={tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })} value={cAbs} min={0} max={11} onChange={setCAbs} />
            <Slider label={tx({ vi: 'Chưa bỏ phiếu', en: 'Not voted', zh: '未投票' })} value={cNot} min={0} max={11} onChange={setCNot} />
            {kind === 'TreasuryWithdrawal' && (
              <Slider
                label={tx({ vi: 'Số tiền xin rút', en: 'Amount requested', zh: '申请金额' })}
                value={ask}
                min={1}
                max={2000}
                onChange={setAsk}
                display={`${fmtNum(ask, 0)}M ₳`}
                hint={treasuryAda ? `${tx({ vi: 'Ngân khố hiện có', en: 'Treasury now', zh: '国库现有' })} ${fmtAda(treasuryAda, true)}` : undefined}
              />
            )}
          </Panel>
        </div>

        <div data-rp="note" data-tone={res.ratified ? 'good' : 'warn'} className={`rounded-xl border-2 p-4 space-y-2.5 ${res.ratified ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/25' : 'border-amber-300 bg-amber-50/60 dark:bg-amber-950/20'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`font-bold text-sm ${res.ratified ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
              {res.ratified ? tx({ vi: 'ĐƯỢC PHÊ CHUẨN ở ranh giới epoch tới', en: 'RATIFIED at the next epoch boundary', zh: '将在下一纪元边界获批准' }) : tx({ vi: 'CHƯA ĐƯỢC PHÊ CHUẨN', en: 'NOT RATIFIED', zh: '未获批准' })}
            </p>
            {need > 0 && Number.isFinite(need) && (
              <span className="text-xs">
                {tx({ vi: 'DRep cần thêm', en: 'DReps need another', zh: 'DRep 还需' })} <strong>{fmtNum(need, 0)}M ₳</strong> {tx({ vi: 'chuyển sang "Có"', en: 'switched to "Yes"', zh: '转为“赞成”' })}
              </span>
            )}
          </div>
          <ThresholdBar label={`DRep ${noteText(res.drep.note) ? `· ${noteText(res.drep.note)}` : ''}`} ratio={res.drep.ratio} threshold={res.drep.threshold} muted={!res.drep.applicable} right={res.drep.applicable ? undefined : tx({ vi: 'không bỏ phiếu', en: 'no vote', zh: '不投票' })} />
          <ThresholdBar label={`SPO ${noteText(res.spo.note) ? `· ${noteText(res.spo.note)}` : ''}`} ratio={res.spo.ratio} threshold={res.spo.threshold} muted={!res.spo.applicable} right={res.spo.applicable ? undefined : tx({ vi: 'không bỏ phiếu', en: 'no vote', zh: '不投票' })} />
          <ThresholdBar label={`${tx({ vi: 'Ủy ban Hiến pháp', en: 'Constitutional Committee', zh: '宪法委员会' })} ${noteText(res.cc.note) ? `· ${noteText(res.cc.note)}` : ''}`} ratio={res.cc.ratio} threshold={res.cc.threshold} muted={!res.cc.applicable} right={res.cc.applicable ? undefined : tx({ vi: 'không bỏ phiếu', en: 'no vote', zh: '不投票' })} />
          {!res.treasuryOk && <p className="text-xs font-bold text-red-700">{tx({ vi: 'Số tiền xin vượt số dư ngân khố.', en: 'The request exceeds the treasury balance.', zh: '申请金额超过国库余额。' })}</p>}
        </div>
        <TryIt>
          {tx({
            vi: 'Kéo "Always Abstain" lên thật cao: tỷ lệ DRep không đổi vì phiếu trắng bị loại khỏi mẫu số. Kéo "Hoạt động, chưa bỏ phiếu" lên: tỷ lệ tụt vì im lặng là "Không". Chọn "Bất tín nhiệm" để thấy Always No Confidence đổi phe.',
            en: 'Push "Always Abstain" very high: the DRep ratio does not move because abstentions leave the denominator. Push "Active, not voted": it drops because silence is "No". Pick "No confidence" to watch Always No Confidence switch sides.',
            zh: '把“始终弃权”拉到很高：DRep 比例不变，因为弃权被移出分母。把“活跃但未投票”调高：比例下降，因为沉默即“反对”。选择“不信任动议”，看始终不信任如何倒向赞成。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard
        title={tx({ vi: 'Hành động đang bỏ phiếu trên mainnet', en: 'Actions being voted on mainnet', zh: '主网正在投票的行动' })}
        icon={<Landmark className="w-5 h-5 text-[#146EBE]" />}
        right={<LiveBadge live={Boolean(gov?.live)} />}
      >
        {gov && gov.active.some((p) => p.votes) && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs font-semibold inline-flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> {tx({ vi: 'Nạp số phiếu thật vào bộ kiểm phiếu:', en: 'Load real votes into the tally machine:', zh: '把真实票数载入计票器：' })}
            </span>
            {gov.active
              .filter((p) => p.votes)
              .slice(0, 6)
              .map((p) => (
                <button key={p.id} type="button" onClick={() => loadReal(p)} className="rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-2 py-1 text-[11px] font-semibold max-w-[16rem] truncate">
                  {p.title || p.id}
                </button>
              ))}
          </div>
        )}
        <CardanoActiveList gov={gov} />
      </SectionCard>

      <TriQuiz items={DAO_QUIZZES.cip1694} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────────────────────── Bài 4 ─────────────────────────────── */

interface Scenario {
  id: string;
  title: { vi: string; en: string; zh: string };
  actions: (SimAction & { label: string })[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'normal',
    title: { vi: 'Đề xuất bình thường', en: 'A normal proposal', zh: '普通提案' },
    actions: [{ id: 'A', label: 'A', kind: 'TreasuryWithdrawal', submitEpoch: 0, passesAfter: 2 }],
  },
  {
    id: 'expire',
    title: { vi: 'Không đủ phiếu, hết hạn', en: 'Not enough votes, expires', zh: '票数不足，到期' },
    actions: [{ id: 'A', label: 'A', kind: 'TreasuryWithdrawal', submitEpoch: 0, passesAfter: null }],
  },
  {
    id: 'delay',
    title: { vi: 'Hard fork trì hoãn mọi thứ khác', en: 'A hard fork delays everything else', zh: '硬分叉延迟其他一切' },
    actions: [
      { id: 'HF', label: 'Hard fork', kind: 'HardFork', submitEpoch: 0, passesAfter: 1, prevId: null },
      { id: 'T', label: 'Treasury', kind: 'TreasuryWithdrawal', submitEpoch: 0, passesAfter: 1 },
    ],
  },
  {
    id: 'race',
    title: { vi: 'Hai đề xuất tranh nhau "hành động trước"', en: 'Two proposals race for the same previous action', zh: '两个提案争夺同一前序行动' },
    actions: [
      { id: 'P1', label: 'Param #1', kind: 'ParameterChange', submitEpoch: 0, passesAfter: 1, prevId: null },
      { id: 'P2', label: 'Param #2', kind: 'ParameterChange', submitEpoch: 0, passesAfter: 3, prevId: null },
      { id: 'P3', label: 'Param #3 (→ #1)', kind: 'ParameterChange', submitEpoch: 2, passesAfter: 1, prevId: 'P1' },
    ],
  },
];

const STATE_CLS: Record<string, string> = {
  active: 'bg-sky-200 dark:bg-sky-900',
  ratified: 'bg-emerald-400 text-white',
  enacted: 'bg-emerald-700 text-white',
  expired: 'bg-paper-300 dark:bg-ink-700 text-ink-600',
  dropped: 'bg-red-300 dark:bg-red-900',
  delayed: 'bg-amber-300 dark:bg-amber-800',
};

export const LifecycleModule: React.FC<ModuleProps> = ({ live, done, onPass, onSummary }) => {
  const [scId, setScId] = useState('race');
  const base = SCENARIOS.find((s) => s.id === scId) ?? SCENARIOS[0];
  const [passes, setPasses] = useState<Record<string, number | null>>({});
  useEffect(() => setPasses({}), [scId]);
  const actions = base.actions.map((a) => ({ ...a, passesAfter: a.id in passes ? passes[a.id] : a.passesAfter }));
  const horizon = 9;
  const result = useMemo(() => runGovTimeline(actions, 0, horizon), [JSON.stringify(actions)]); // eslint-disable-line react-hooks/exhaustive-deps

  const nowEpoch = live?.cardano?.epoch ?? epochAt(Date.now());
  const expiryEpoch = nowEpoch + CONWAY_PARAMS.govActionLifetime;

  useEffect(() => {
    onSummary(
      `Scenario "${base.id}": ` +
        actions.map((a) => `${a.label} (${a.kind}, submitted epoch ${a.submitEpoch}, reaches thresholds after ${a.passesAfter ?? 'never'}, prev ${a.prevId ?? 'root'}) → ${result.status[a.id]?.state} at ${result.status[a.id]?.epoch ?? '-'}`).join('; ') +
        `. Lifetime ${CONWAY_PARAMS.govActionLifetime} epochs, deposit ${CONWAY_PARAMS.govActionDepositAda} ADA.`,
    );
  }, [base.id, JSON.stringify(actions), result, onSummary]); // eslint-disable-line react-hooks/exhaustive-deps

  const cellState = (id: string, e: number): string | null => {
    const evs = result.events.filter((x) => x.actionId === id && x.epoch <= e);
    if (!evs.length) return null;
    const atE = result.events.filter((x) => x.actionId === id && x.epoch === e).map((x) => x.type);
    if (atE.includes('enacted')) return 'enacted';
    if (atE.includes('dropped')) return 'dropped';
    if (atE.includes('expired')) return 'expired';
    if (atE.includes('ratified')) return 'ratified';
    if (atE.includes('delayed')) return 'delayed';
    const last = evs[evs.length - 1].type;
    if (last === 'enacted' || last === 'expired' || last === 'dropped') return null;
    if (last === 'ratified') return 'ratified';
    return 'active';
  };

  const evLabel = (t: string) =>
    ({
      submitted: tx({ vi: 'nộp, khóa cọc 100.000 ₳', en: 'submitted, 100,000 ₳ deposit locked', zh: '提交，锁定 10 万 ₳ 押金' }),
      ratified: tx({ vi: 'đạt ngưỡng, được phê chuẩn cuối epoch', en: 'ratified at end of epoch', zh: '纪元末获批准' }),
      enacted: tx({ vi: 'ban hành, trả cọc', en: 'enacted, deposit returned', zh: '生效，退还押金' }),
      expired: tx({ vi: 'hết hạn, trả cọc', en: 'expired, deposit returned', zh: '到期，退还押金' }),
      dropped: tx({ vi: 'bị loại vì "hành động trước" đã lỗi thời, trả cọc', en: 'dropped: previous action is stale, deposit returned', zh: '前序行动过时被丢弃，退还押金' }),
      delayed: tx({ vi: 'đủ phiếu nhưng bị trì hoãn sang epoch sau', en: 'has the votes but is delayed to the next epoch', zh: '票数足够但被延迟到下一纪元' }),
    })[t] ?? t;

  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Một đề xuất đi qua những bước nào?', en: 'What steps does a proposal go through?', zh: '提案要经过哪些步骤？' })}>
        <ol className="list-decimal pl-5 space-y-1">
          <li>{tx({ vi: 'Thảo luận ngoài chuỗi (diễn đàn, GovTool), viết metadata CIP-108 và đưa lên kho bất biến (IPFS).', en: 'Off-chain discussion (forum, GovTool), CIP-108 metadata stored immutably (IPFS).', zh: '链下讨论（论坛、GovTool），撰写 CIP-108 元数据并存于不可变存储（IPFS）。' })}</li>
          <li>{tx({ vi: `Nộp lên chuỗi kèm cọc ${CONWAY_PARAMS.govActionDepositAda.toLocaleString('vi-VN')} ₳.`, en: `Submit on chain with a ${CONWAY_PARAMS.govActionDepositAda.toLocaleString('en-US')} ₳ deposit.`, zh: `上链提交并缴纳 ${CONWAY_PARAMS.govActionDepositAda.toLocaleString('zh-CN')} ₳ 押金。` })}</li>
          <li>{tx({ vi: `Bỏ phiếu trong tối đa ${CONWAY_PARAMS.govActionLifetime} epoch (~${CONWAY_PARAMS.govActionLifetime * 5} ngày). Lá phiếu được đổi tới khi đề xuất kết thúc.`, en: `Vote for up to ${CONWAY_PARAMS.govActionLifetime} epochs (~${CONWAY_PARAMS.govActionLifetime * 5} days). Votes can be changed until it closes.`, zh: `最多投票 ${CONWAY_PARAMS.govActionLifetime} 个纪元（约 ${CONWAY_PARAMS.govActionLifetime * 5} 天），结束前可更改投票。` })}</li>
          <li>{tx({ vi: 'Cuối mỗi epoch, sổ cái kiểm phiếu theo thứ tự ưu tiên; đủ ngưỡng thì phê chuẩn.', en: 'At the end of each epoch the ledger tallies in priority order and ratifies those that pass.', zh: '每个纪元末，账本按优先顺序计票，达标即批准。' })}</li>
          <li>{tx({ vi: 'Ban hành ở ranh giới epoch kế tiếp, trả cọc. Hết hạn hoặc bị loại cũng được trả cọc.', en: 'Enacted at the next epoch boundary and the deposit is returned. Expired or dropped actions also get it back.', zh: '在下一纪元边界生效并退还押金；到期或被丢弃同样退还。' })}</li>
        </ol>
        <Formula>{`Priority: ${GOV_ACTION_PRIORITY.join(' > ')}\nDelaying: NoConfidence, UpdateCommittee, NewConstitution, HardFork`}</Formula>
      </Explain>

      <SectionCard title={tx({ vi: 'Mô phỏng dòng thời gian theo epoch', en: 'Epoch timeline simulator', zh: '纪元时间线模拟' })} icon={<ListChecks className="w-5 h-5 text-[#146EBE]" />}>
        <Seg size="xs" value={scId} onChange={setScId} options={SCENARIOS.map((s) => ({ id: s.id, label: tx(s.title) }))} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {actions.map((a) => (
            <Slider
              key={a.id}
              label={`${a.label}: ${tx({ vi: 'đạt ngưỡng sau', en: 'reaches thresholds after', zh: '达到门槛于' })}`}
              value={a.passesAfter ?? 8}
              min={0}
              max={8}
              onChange={(v) => setPasses((s) => ({ ...s, [a.id]: v >= 8 ? null : v }))}
              display={a.passesAfter === null ? tx({ vi: 'không bao giờ', en: 'never', zh: '永不' }) : `${a.passesAfter} epoch`}
              hint={`${kindLabel(a.kind)}${purposeOf(a.kind) ? ` · prev: ${a.prevId ?? 'root'}` : ''} · ${tx({ vi: 'nộp ở epoch', en: 'submitted epoch', zh: '提交于纪元' })} ${a.submitEpoch}`}
            />
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="text-[11px] border-separate border-spacing-1">
            <thead>
              <tr>
                <th className="text-left pr-2 font-semibold text-ink-500">Epoch</th>
                {Array.from({ length: horizon + 1 }, (_, e) => (
                  <th key={e} className="w-12 text-center font-semibold text-ink-500 tabular-nums">
                    {e}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {actions.map((a) => (
                <tr key={a.id}>
                  <td className="pr-2 font-bold whitespace-nowrap">{a.label}</td>
                  {Array.from({ length: horizon + 1 }, (_, e) => {
                    const st = cellState(a.id, e);
                    return (
                      <td key={e} className={`h-7 rounded text-center text-[9px] font-bold ${st ? STATE_CLS[st] : 'bg-paper-100 dark:bg-ink-900'}`} title={st ?? ''}>
                        {st === 'ratified' ? '✓' : st === 'enacted' ? '★' : st === 'expired' ? '⌛' : st === 'dropped' ? '✗' : st === 'delayed' ? '⏸' : ''}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ol className="text-xs space-y-0.5 max-h-48 overflow-y-auto">
          {result.events.map((ev, i) => (
            <li key={i}>
              <span className="tabular-nums text-ink-500">Epoch {ev.epoch}:</span> <strong>{actions.find((a) => a.id === ev.actionId)?.label}</strong> {evLabel(ev.type)}
            </li>
          ))}
        </ol>
        <TryIt>
          {tx({
            vi: 'Ở kịch bản "tranh nhau": Param #1 được ban hành nên Param #2 bị loại dù sau đó đủ phiếu, còn Param #3 xây trên #1 thì đi tiếp. Ở kịch bản hard fork: rút ngân khố đủ phiếu cùng lúc nhưng phải chờ thêm một epoch.',
            en: 'In the "race" scenario Param #1 is enacted, so Param #2 is dropped even if it later has the votes, while Param #3, built on #1, goes through. In the hard fork scenario the withdrawal has the votes at the same time but waits one more epoch.',
            zh: '在“争夺”场景中，Param #1 生效，所以 Param #2 即使后来票数足够也被丢弃，而基于 #1 的 Param #3 继续推进。在硬分叉场景中，提款同时达标但需多等一个纪元。',
          })}
        </TryIt>
      </SectionCard>

      <SectionCard title={tx({ vi: 'Nếu bạn nộp đề xuất hôm nay', en: 'If you submitted a proposal today', zh: '如果你今天提交提案' })} icon={<CalendarClock className="w-5 h-5 text-[#146EBE]" />}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Epoch hiện tại', en: 'Current epoch', zh: '当前纪元' })} value={nowEpoch} hint={live?.cardano ? 'Koios' : tx({ vi: 'ước tính', en: 'estimated', zh: '估算' })} />
          <Stat label={tx({ vi: 'Cọc phải khóa', en: 'Deposit locked', zh: '锁定押金' })} value={fmtAda(CONWAY_PARAMS.govActionDepositAda)} />
          <Stat label={tx({ vi: 'Epoch hết hạn', en: 'Expiry epoch', zh: '到期纪元' })} value={expiryEpoch} />
          <Stat label={tx({ vi: 'Hạn chót bỏ phiếu', en: 'Voting deadline', zh: '投票截止' })} value={fmtDate(epochStartDate(expiryEpoch))} />
        </div>
      </SectionCard>

      <TriQuiz items={DAO_QUIZZES.lifecycle} onPass={onPass} done={done} />
    </div>
  );
};
