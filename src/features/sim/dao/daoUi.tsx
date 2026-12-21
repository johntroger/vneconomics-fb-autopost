/**
 * Thành phần giao diện dùng chung của Phòng Thí nghiệm DAO & DRep: thanh ngưỡng, bảng đề xuất Cardano thật,
 * bảng bỏ phiếu Snapshot, định dạng ADA. Tái dùng khung bài học của DeFi Lab / Mô phỏng Blockchain.
 */
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { fmtNum } from '../defi/defiLabUi.tsx';
import { FALLBACK_ACTIONS, FALLBACK_AS_OF, FALLBACK_SOURCE_URL, GOV_KIND_LABEL } from './daoContent.ts';
import { epochStartDate, thresholdsFor } from './daoModels.ts';
import { cardanoscanAction, shortId, snapshotUrl, type CardanoGovernance, type GovernanceLive, type GovProposal, type SnapshotProposal } from './useGovernanceLive.ts';

export { Explain, fmtNum, fmtPct, fmtUsd, fmtUsdCompact, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt } from '../defi/defiLabUi.tsx';

export interface ModuleProps {
  live: GovernanceLive | null;
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

const locale = () => tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });

/** 1.234.567 ADA hoặc dạng gọn 1,23 tỷ ADA. */
export function fmtAda(v: number | null | undefined, compact = false): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  if (compact) return `${new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 2 }).format(v)} ₳`;
  return `${v.toLocaleString(locale(), { maximumFractionDigits: 0 })} ₳`;
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Thanh tỷ lệ có vạch ngưỡng. */
export const ThresholdBar: React.FC<{ label: React.ReactNode; ratio: number | null; threshold: number | null; right?: React.ReactNode; muted?: boolean }> = ({ label, ratio, threshold, right, muted }) => {
  const pct = ratio === null ? 0 : Math.max(0, Math.min(1, ratio)) * 100;
  const pass = ratio !== null && threshold !== null && ratio >= threshold - 1e-12;
  return (
    <div className={`space-y-1 ${muted ? 'opacity-50' : ''}`}>
      <div className="flex justify-between gap-2 text-[11px] font-semibold">
        <span className="truncate">{label}</span>
        <span className="tabular-nums shrink-0">
          {right ?? (ratio === null ? '—' : `${fmtNum(pct, 1)}%`)}
          {threshold !== null && <span className="text-ink-500 font-normal"> / {fmtNum(threshold * 100, 0)}%</span>}
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
        <div className={`h-full rounded-full ${threshold === null ? 'bg-ink-400' : pass ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
        {threshold !== null && threshold <= 1 && <div className="absolute top-0 bottom-0 w-0.5 bg-ink-900 dark:bg-paper-50" style={{ left: `calc(${threshold * 100}% - 1px)` }} />}
      </div>
    </div>
  );
};

export const kindLabel = (k: keyof typeof GOV_KIND_LABEL): string => tx(GOV_KIND_LABEL[k]);

/** Một thẻ đề xuất Cardano thật (từ Koios). */
export const CardanoActionCard: React.FC<{ p: GovProposal; epoch: number }> = ({ p, epoch }) => {
  const th = thresholdsFor(p.kind, { groups: ['economic'] });
  const v = p.votes;
  const exp = p.expiration;
  const left = exp !== null ? Math.max(0, exp - epoch) : null;
  return (
    <div className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-[#146EBE] font-bold">{kindLabel(p.kind)}</span>
        {exp !== null && (
          <span className="text-ink-500">
            {tx({ vi: 'Bỏ phiếu đến', en: 'Voting until', zh: '投票截至' })} {fmtDate(epochStartDate(exp))} (epoch {exp})
            {left !== null && ` · ${tx({ vi: 'còn', en: '', zh: '剩' })} ${left} epoch`}
          </span>
        )}
        <a href={cardanoscanAction(p.id)} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-0.5 font-mono text-ink-500 hover:text-[#146EBE]">
          {shortId(p.id)} <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      <h3 className="text-sm font-bold leading-snug">{p.title || tx({ vi: '(Không có tiêu đề trong metadata)', en: '(No title in metadata)', zh: '（元数据无标题）' })}</h3>
      {p.abstract && <p className="text-xs text-ink-600 dark:text-ink-400 line-clamp-2">{p.abstract}</p>}
      {p.withdrawalAda ? (
        <p className="text-xs">
          {tx({ vi: 'Xin rút:', en: 'Requests:', zh: '申请：' })} <strong className="tabular-nums">{fmtAda(p.withdrawalAda)}</strong>
        </p>
      ) : null}
      {v ? (
        <div className="space-y-1.5">
          <ThresholdBar label={`DRep (${v.drepYesCount} ${tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} · ${v.drepNoCount} ${tx({ vi: 'Không', en: 'No', zh: '反对' })} · ${v.drepAbstainCount} ${tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })})`} ratio={v.drepYesPct === null ? null : v.drepYesPct / 100} threshold={th.drep} />
          {th.spo !== null && <ThresholdBar label="SPO" ratio={v.spoYesPct === null ? null : v.spoYesPct / 100} threshold={th.spo} />}
          {th.cc !== null && (
            <p className="text-[11px] text-ink-600 dark:text-ink-400">
              {tx({ vi: 'Ủy ban Hiến pháp:', en: 'Constitutional Committee:', zh: '宪法委员会：' })} <strong className="text-emerald-700 dark:text-emerald-400">{v.ccYes}</strong> {tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} · <strong className="text-red-600">{v.ccNo}</strong> {tx({ vi: 'Không', en: 'No', zh: '反对' })} · {v.ccAbstain} {tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })}
            </p>
          )}
        </div>
      ) : (
        <p className="text-[11px] text-ink-500">{tx({ vi: 'Chưa có số liệu kiểm phiếu.', en: 'No tally yet.', zh: '暂无计票数据。' })}</p>
      )}
    </div>
  );
};

/** Danh sách đề xuất Cardano đang mở (thật hoặc dự phòng đã kiểm chứng). */
export const CardanoActiveList: React.FC<{ gov: CardanoGovernance | null | undefined; limit?: number }> = ({ gov, limit = 6 }) => {
  if (gov && gov.active.length) {
    return (
      <div className="grid md:grid-cols-2 gap-2.5">
        {gov.active.slice(0, limit).map((p) => (
          <CardanoActionCard key={p.id} p={p} epoch={gov.epoch} />
        ))}
      </div>
    );
  }
  if (gov && gov.epoch > 0) {
    return <p className="text-sm text-ink-600 dark:text-ink-400">{tx({ vi: 'Hiện không có hành động quản trị nào đang mở bỏ phiếu.', en: 'No governance action is open for voting right now.', zh: '目前没有正在投票的治理行动。' })}</p>;
  }
  return (
    <div className="space-y-2">
      <p className="text-[11px] text-ink-500">
        {tx({ vi: 'Chưa tải được dữ liệu sống. Số liệu đã kiểm chứng lúc', en: 'Live data not loaded yet. Verified figures as of', zh: '尚未加载实时数据。已核实数据时间：' })} {new Date(FALLBACK_AS_OF).toLocaleString(locale())} (
        <a href={FALLBACK_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="underline">
          Intersect
        </a>
        ).
      </p>
      <div className="grid md:grid-cols-2 gap-2.5">
        {FALLBACK_ACTIONS.slice(0, limit).map((a) => {
          const th = thresholdsFor(a.kind);
          return (
            <div key={a.title} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-[#146EBE] font-bold">{kindLabel(a.kind)}</span>
                <span className="text-ink-500">
                  {tx({ vi: 'Hết hạn epoch', en: 'Expires epoch', zh: '到期纪元' })} {a.expiresEpoch}
                </span>
              </div>
              <h3 className="text-sm font-bold leading-snug">{a.title}</h3>
              {a.withdrawalAda && (
                <p className="text-xs">
                  {tx({ vi: 'Xin rút:', en: 'Requests:', zh: '申请：' })} <strong className="tabular-nums">{fmtAda(a.withdrawalAda)}</strong>
                </p>
              )}
              <ThresholdBar label="DRep" ratio={a.drepYesPct / 100} threshold={th.drep} />
              {a.spoYesPct !== null && <ThresholdBar label="SPO" ratio={a.spoYesPct / 100} threshold={th.spo} />}
              <p className="text-[11px] text-ink-600 dark:text-ink-400">
                CC: {a.cc[0]} {tx({ vi: 'Có', en: 'Yes', zh: '赞成' })} · {a.cc[1]} {tx({ vi: 'Không', en: 'No', zh: '反对' })} · {a.cc[2]} {tx({ vi: 'Trắng', en: 'Abstain', zh: '弃权' })} · {a.cc[3]} {tx({ vi: 'chưa bỏ', en: 'pending', zh: '未投' })}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Bảng bỏ phiếu Snapshot của các DAO Ethereum. */
export const SnapshotList: React.FC<{ rows: SnapshotProposal[]; limit?: number }> = ({ rows, limit = 6 }) => {
  if (!rows.length) return <p className="text-xs text-ink-500">{tx({ vi: 'Chưa có dữ liệu Snapshot.', en: 'No Snapshot data yet.', zh: '暂无 Snapshot 数据。' })}</p>;
  return (
    <div className="grid md:grid-cols-2 gap-2.5">
      {rows.slice(0, limit).map((p) => {
        const total = p.scoresTotal || p.scores.reduce((a, b) => a + b, 0);
        const top = p.scores.map((s, i) => ({ s, i })).sort((a, b) => b.s - a.s).slice(0, 3);
        const quorumPct = p.quorum > 0 ? Math.min(1, total / p.quorum) : null;
        return (
          <a key={p.id} href={snapshotUrl(p)} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3.5 space-y-2 hover:border-[#146EBE]">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold">{p.spaceName || p.space}</span>
              <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${p.state === 'active' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300'}`}>{p.state}</span>
              <span className="ml-auto text-ink-500">
                {p.votes.toLocaleString(locale())} {tx({ vi: 'ví', en: 'voters', zh: '个钱包' })} · {fmtDate(new Date(p.end * 1000))}
              </span>
            </div>
            <h3 className="text-sm font-bold leading-snug line-clamp-2">{p.title}</h3>
            <div className="space-y-1">
              {top.map(({ s, i }) => (
                <ThresholdBar key={i} label={p.choices[i] ?? `#${i + 1}`} ratio={total > 0 ? s / total : 0} threshold={null} />
              ))}
            </div>
            {quorumPct !== null && (
              <p className="text-[10px] text-ink-500">
                {tx({ vi: 'Túc số', en: 'Quorum', zh: '法定票数' })}: {fmtNum(quorumPct * 100, 0)}% ({new Intl.NumberFormat(locale(), { notation: 'compact' }).format(total)} / {new Intl.NumberFormat(locale(), { notation: 'compact' }).format(p.quorum)})
              </p>
            )}
          </a>
        );
      })}
    </div>
  );
};
