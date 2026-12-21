/**
 * Dữ liệu quản trị thật cho Phòng Thí nghiệm DAO & DRep:
 * /api/market_feed.php?feed=governance_live (Koios cho Cardano CIP-1694, Snapshot cho DAO Ethereum),
 * máy chủ đệm 10 phút. Trình duyệt giữ bản gần nhất 6 giờ để mở trang không bị trống.
 */
import { useEffect, useState } from 'react';
import type { GovActionKind } from './daoModels.ts';

export interface GovVotes {
  epoch: number;
  drepYesPct: number | null;
  drepNoPct: number | null;
  drepYesAda: number;
  drepNoAda: number;
  drepAbstainAda: number;
  alwaysAbstainAda: number;
  alwaysNoConfidenceAda: number;
  drepYesCount: number;
  drepNoCount: number;
  drepAbstainCount: number;
  spoYesPct: number | null;
  spoNoPct: number | null;
  ccYes: number;
  ccNo: number;
  ccAbstain: number;
  ccYesPct: number | null;
}

export interface GovProposal {
  id: string;
  kind: GovActionKind;
  title: string;
  abstract: string;
  proposedEpoch: number;
  expiration: number | null;
  depositAda: number;
  withdrawalAda: number | null;
  status: 'active' | 'ratified' | 'enacted' | 'expired' | 'dropped';
  statusEpoch: number;
  blockTime: number;
  votes?: GovVotes;
}

export interface CardanoGovernance {
  epoch: number;
  blockTime: number;
  treasuryAda: number | null;
  reservesAda: number | null;
  circulationAda: number | null;
  feesAda: number | null;
  drepCount: number;
  drepPowerAda: number;
  drepsToMajority: number | null;
  topDreps: { id: string; powerAda: number; name?: string }[];
  committee: { members: number; active: number; authorized: number; threshold: number | null } | null;
  active: GovProposal[];
  recent: GovProposal[];
  statusCount: { enacted: number; ratified: number; expired: number; dropped: number };
  totalProposals: number;
  updatedAt: string;
  live: boolean;
}

export interface SnapshotProposal {
  id: string;
  title: string;
  space: string;
  spaceName: string;
  state: string;
  start: number;
  end: number;
  choices: string[];
  scores: number[];
  scoresTotal: number;
  votes: number;
  quorum: number;
  type: string;
}

export interface GovernanceLive {
  cardano: CardanoGovernance | null;
  snapshot: { active: SnapshotProposal[]; closed: SnapshotProposal[]; updatedAt: string; live: boolean } | null;
  updatedAt: string;
}

const KEY = 'vne_gov_live_v1';
const REFRESH_MS = 5 * 60_000;

function readCache(): GovernanceLive | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: GovernanceLive };
    if (parsed?.data && Date.now() - parsed.at < 6 * 3600_000) return parsed.data;
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
  return null;
}

function usable(d: GovernanceLive | null | undefined): d is GovernanceLive {
  return Boolean(d && ((d.cardano && d.cardano.epoch > 0) || (d.snapshot && (d.snapshot.active?.length || d.snapshot.closed?.length))));
}

export function useGovernanceLive(): { data: GovernanceLive | null; loading: boolean; error: boolean } {
  const [data, setData] = useState<GovernanceLive | null>(() => readCache());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch('/api/market_feed.php?feed=governance_live');
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { ok?: boolean; data?: GovernanceLive };
        if (!alive) return;
        if (json?.ok && usable(json.data)) {
          setData(json.data);
          setError(false);
          try {
            localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: json.data }));
          } catch {
            // bỏ qua lỗi hết dung lượng
          }
        } else {
          setError(true);
        }
      } catch {
        if (alive) setError(true);
      } finally {
        if (alive) setLoading(false);
      }
    };
    void load();
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, []);

  return { data, loading, error };
}

/** Rút gọn mã đề xuất / DRep: gov_action1abcd…wxyz */
export function shortId(id: string, head = 12, tail = 6): string {
  if (!id || id.length <= head + tail + 1) return id;
  return `${id.slice(0, head)}…${id.slice(-tail)}`;
}

export const cardanoscanAction = (id: string): string => `https://cardanoscan.io/govAction/${encodeURIComponent(id)}`;
export const cardanoscanDrep = (id: string): string => `https://cardanoscan.io/dRep/${encodeURIComponent(id)}`;
export const snapshotUrl = (p: SnapshotProposal): string => `https://snapshot.box/#/s:${encodeURIComponent(p.space)}/proposal/${encodeURIComponent(p.id)}`;
