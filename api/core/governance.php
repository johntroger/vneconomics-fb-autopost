<?php
/**
 * Dữ liệu quản trị thật cho Phòng Thí nghiệm DAO & DRep (/mo-phong/dao-drep/).
 *
 * Nguồn keyless:
 *   - Koios (api.koios.rest/api/v1, PostgREST đọc sổ cái Cardano mainnet; gói miễn phí không cần khóa):
 *       /tip, /totals?_epoch_no=, /proposal_list, /proposal_voting_summary?_proposal_id=,
 *       /committee_info, /drep_epoch_summary?_epoch_no=, /drep_history?_epoch_no=, POST /drep_metadata
 *   - Snapshot (hub.snapshot.org/graphql): đề xuất đang mở và vừa đóng của các DAO lớn trên Ethereum.
 *
 * Feed (api/market_feed.php): ?feed=governance_live
 * Đệm 10 phút; lỗi nguồn thì trả bản tốt gần nhất (live=false). Trường của Koios được đọc phòng thủ
 * (nhiều tên dự phòng) vì API có thể đổi tên trường giữa các phiên bản.
 */

require_once __DIR__ . '/defi_onchain.php';

const VNE_GOV_TTL = 600;
const VNE_KOIOS = 'https://api.koios.rest/api/v1';
const VNE_SNAPSHOT_GQL = 'https://hub.snapshot.org/graphql';
const VNE_SNAPSHOT_SPACES = ['uniswapgovernance.eth', 'aavedao.eth', 'arbitrumfoundation.eth', 'ens.eth', 'lido-snapshot.eth', 'opcollective.eth', 'gitcoindao.eth', 'safe.eth', 'cvx.eth', 'balancer.eth', 'sushigov.eth', 'stgdao.eth'];

/** Chuẩn hóa loại hành động Koios (snake_case hoặc PascalCase) về tên dùng ở frontend. */
function vneGovKind($raw): string {
    $k = strtolower(str_replace(['_', '-', ' '], '', (string)$raw));
    $map = [
        'noconfidence' => 'NoConfidence',
        'newcommittee' => 'UpdateCommittee',
        'updatecommittee' => 'UpdateCommittee',
        'newconstitution' => 'NewConstitution',
        'hardforkinitiation' => 'HardFork',
        'hardfork' => 'HardFork',
        'parameterchange' => 'ParameterChange',
        'treasurywithdrawals' => 'TreasuryWithdrawal',
        'treasurywithdrawal' => 'TreasuryWithdrawal',
        'infoaction' => 'Info',
        'info' => 'Info',
    ];
    return $map[$k] ?? 'Info';
}

function vneGovAda($lovelace): float {
    return is_numeric($lovelace) ? round((float)$lovelace / 1e6, 2) : 0.0;
}

function vneGovPct($v): ?float {
    return is_numeric($v) ? round((float)$v, 2) : null;
}

function vneGovStr($v, int $max = 220): string {
    $s = trim(preg_replace('/\s+/u', ' ', strip_tags((string)$v)) ?? '');
    if (function_exists('mb_strlen') && mb_strlen($s, 'UTF-8') > $max) {
        $s = rtrim(mb_substr($s, 0, $max - 1, 'UTF-8')) . '…';
    } elseif (strlen($s) > $max * 2) {
        $s = substr($s, 0, $max * 2) . '…';
    }
    return $s;
}

/** Tiêu đề/tóm tắt từ metadata CIP-108 (meta_json.body.title / abstract). */
function vneGovMeta(array $p): array {
    $meta = $p['meta_json'] ?? null;
    if (is_string($meta)) $meta = json_decode($meta, true);
    $body = is_array($meta) ? ($meta['body'] ?? $meta) : [];
    $title = is_array($body) ? ($body['title'] ?? '') : '';
    $abstract = is_array($body) ? ($body['abstract'] ?? '') : '';
    if (is_array($title)) $title = $title['@value'] ?? '';
    if (is_array($abstract)) $abstract = $abstract['@value'] ?? '';
    return [vneGovStr($title, 140), vneGovStr($abstract, 260)];
}

/** Tổng ADA xin rút (withdrawal là mảng hoặc một đối tượng). */
function vneGovWithdrawalAda($w): ?float {
    if (!is_array($w) || !$w) return null;
    if (isset($w['amount'])) return vneGovAda($w['amount']);
    $sum = 0.0;
    foreach ($w as $row) {
        if (is_array($row) && isset($row['amount'])) $sum += vneGovAda($row['amount']);
    }
    return $sum > 0 ? round($sum, 2) : null;
}

function vneGovStatus(array $p): string {
    if (!empty($p['enacted_epoch'])) return 'enacted';
    if (!empty($p['ratified_epoch'])) return 'ratified';
    if (!empty($p['dropped_epoch'])) return 'dropped';
    if (!empty($p['expired_epoch'])) return 'expired';
    return 'active';
}

/** Chọn dòng tổng hợp phiếu của epoch mới nhất. */
function vneGovLatestSummary($rows): ?array {
    if (!is_array($rows) || !$rows) return null;
    $best = null;
    foreach ($rows as $r) {
        if (!is_array($r)) continue;
        if ($best === null || (int)($r['epoch_no'] ?? 0) > (int)($best['epoch_no'] ?? 0)) $best = $r;
    }
    return $best;
}

function vneGetCardanoGovernance(bool $allowNetwork = true): ?array {
    return vneDefiCached('gov_cardano_v1', VNE_GOV_TTL, $allowNetwork, static function () {
        $first = vneDefiFetchMany([
            'tip' => VNE_KOIOS . '/tip',
            'proposals' => VNE_KOIOS . '/proposal_list',
            'committee' => VNE_KOIOS . '/committee_info',
        ], 20);
        $tipRows = vneDefiDecode($first['tip']);
        $tip = is_array($tipRows) ? ($tipRows[0] ?? $tipRows) : null;
        $epoch = (int)($tip['epoch_no'] ?? 0);
        $proposals = vneDefiDecode($first['proposals']);
        if ($epoch <= 0 || !is_array($proposals)) return null;

        // Tổng cung / ngân khố của epoch hiện tại; DRep: epoch trước (epoch hiện tại có thể chưa chốt).
        $second = vneDefiFetchMany([
            'totals' => VNE_KOIOS . '/totals?_epoch_no=' . $epoch,
            'drep_summary' => VNE_KOIOS . '/drep_epoch_summary?_epoch_no=' . ($epoch - 1),
            'drep_history' => VNE_KOIOS . '/drep_history?_epoch_no=' . ($epoch - 1),
        ], 25);
        $totalsRows = vneDefiDecode($second['totals']);
        $totals = is_array($totalsRows) ? ($totalsRows[0] ?? null) : null;
        $drepSum = vneDefiDecode($second['drep_summary']);
        $drepSum = is_array($drepSum) ? ($drepSum[0] ?? null) : null;

        // Danh sách đề xuất
        $active = [];
        $recent = [];
        foreach ($proposals as $p) {
            if (!is_array($p) || empty($p['proposal_id'])) continue;
            [$title, $abstract] = vneGovMeta($p);
            $row = [
                'id' => (string)$p['proposal_id'],
                'kind' => vneGovKind($p['proposal_type'] ?? ''),
                'title' => $title,
                'abstract' => $abstract,
                'proposedEpoch' => (int)($p['proposed_epoch'] ?? 0),
                'expiration' => isset($p['expiration']) ? (int)$p['expiration'] : null,
                'depositAda' => vneGovAda($p['deposit'] ?? 0),
                'withdrawalAda' => vneGovWithdrawalAda($p['withdrawal'] ?? null),
                'status' => vneGovStatus($p),
                'statusEpoch' => (int)($p['enacted_epoch'] ?? $p['ratified_epoch'] ?? $p['dropped_epoch'] ?? $p['expired_epoch'] ?? 0),
                'blockTime' => (int)($p['block_time'] ?? 0),
            ];
            if ($row['status'] === 'active') $active[] = $row;
            else $recent[] = $row;
        }
        usort($active, static fn($a, $b) => ($a['expiration'] ?? PHP_INT_MAX) <=> ($b['expiration'] ?? PHP_INT_MAX));
        usort($recent, static fn($a, $b) => $b['statusEpoch'] <=> $a['statusEpoch'] ?: $b['blockTime'] <=> $a['blockTime']);
        $active = array_slice($active, 0, 16);
        $statusCount = ['enacted' => 0, 'ratified' => 0, 'expired' => 0, 'dropped' => 0];
        foreach ($recent as $r) {
            if (isset($statusCount[$r['status']])) $statusCount[$r['status']]++;
        }
        $recent = array_slice($recent, 0, 10);

        // Kiểm phiếu cho từng đề xuất đang mở
        if ($active) {
            $reqs = [];
            foreach ($active as $i => $a) {
                $reqs['v' . $i] = VNE_KOIOS . '/proposal_voting_summary?_proposal_id=' . rawurlencode($a['id']);
            }
            $votes = vneDefiFetchMany($reqs, 25);
            foreach ($active as $i => &$a) {
                $s = vneGovLatestSummary(vneDefiDecode($votes['v' . $i] ?? null));
                if (!$s) continue;
                $a['votes'] = [
                    'epoch' => (int)($s['epoch_no'] ?? 0),
                    'drepYesPct' => vneGovPct($s['drep_yes_pct'] ?? null),
                    'drepNoPct' => vneGovPct($s['drep_no_pct'] ?? null),
                    'drepYesAda' => vneGovAda($s['drep_yes_vote_power'] ?? $s['drep_active_yes_vote_power'] ?? 0),
                    'drepNoAda' => vneGovAda($s['drep_no_vote_power'] ?? $s['drep_active_no_vote_power'] ?? 0),
                    'drepAbstainAda' => vneGovAda($s['drep_active_abstain_vote_power'] ?? 0),
                    'alwaysAbstainAda' => vneGovAda($s['drep_always_abstain_vote_power'] ?? 0),
                    'alwaysNoConfidenceAda' => vneGovAda($s['drep_always_no_confidence_vote_power'] ?? 0),
                    'drepYesCount' => (int)($s['drep_yes_votes_cast'] ?? 0),
                    'drepNoCount' => (int)($s['drep_no_votes_cast'] ?? 0),
                    'drepAbstainCount' => (int)($s['drep_abstain_votes_cast'] ?? 0),
                    'spoYesPct' => vneGovPct($s['pool_yes_pct'] ?? null),
                    'spoNoPct' => vneGovPct($s['pool_no_pct'] ?? null),
                    'ccYes' => (int)($s['committee_yes_votes_cast'] ?? 0),
                    'ccNo' => (int)($s['committee_no_votes_cast'] ?? 0),
                    'ccAbstain' => (int)($s['committee_abstain_votes_cast'] ?? 0),
                    'ccYesPct' => vneGovPct($s['committee_yes_pct'] ?? null),
                ];
            }
            unset($a);
        }

        // Ủy ban Hiến pháp
        $cc = null;
        $ccRows = vneDefiDecode($first['committee']);
        $ccRow = is_array($ccRows) ? ($ccRows[0] ?? null) : null;
        if (is_array($ccRow) && is_array($ccRow['members'] ?? null)) {
            $members = $ccRow['members'];
            $authorized = 0;
            $activeMembers = 0;
            foreach ($members as $m) {
                if (!is_array($m)) continue;
                $exp = (int)($m['expiration_epoch'] ?? 0);
                if ($exp === 0 || $exp >= $epoch) $activeMembers++;
                if (($m['status'] ?? '') === 'authorized' && ($exp === 0 || $exp >= $epoch)) $authorized++;
            }
            $num = (float)($ccRow['quorum_numerator'] ?? 0);
            $den = (float)($ccRow['quorum_denominator'] ?? 0);
            $cc = [
                'members' => count($members),
                'active' => $activeMembers,
                'authorized' => $authorized,
                'threshold' => $den > 0 ? round($num / $den, 4) : null,
            ];
        }

        // DRep lớn nhất theo quyền biểu quyết
        $topDreps = [];
        $drepPowerTotal = 0.0;
        $drepCount = 0;
        $hist = vneDefiDecode($second['drep_history']);
        if (is_array($hist)) {
            $rows = [];
            foreach ($hist as $h) {
                if (!is_array($h) || empty($h['drep_id'])) continue;
                $ada = vneGovAda($h['amount'] ?? 0);
                $id = (string)$h['drep_id'];
                if ($ada <= 0) continue;
                if (in_array($id, ['drep_always_abstain', 'drep_always_no_confidence'], true)) continue;
                $drepPowerTotal += $ada;
                $drepCount++;
                $rows[] = ['id' => $id, 'powerAda' => $ada];
            }
            usort($rows, static fn($a, $b) => $b['powerAda'] <=> $a['powerAda']);
            $topDreps = array_slice($rows, 0, 12);
            $powers = array_map(static fn($r) => $r['powerAda'], $rows);
            $acc = 0.0;
            $toMajority = 0;
            foreach ($powers as $pw) {
                $acc += $pw;
                $toMajority++;
                if ($drepPowerTotal > 0 && $acc / $drepPowerTotal > 0.5) break;
            }
            // Tên DRep từ metadata CIP-119
            if ($topDreps) {
                $metaRaw = vneDefiFetchMany(['m' => [
                    'url' => VNE_KOIOS . '/drep_metadata',
                    'post' => json_encode(['_drep_ids' => array_map(static fn($d) => $d['id'], $topDreps)]),
                ]], 15);
                $meta = vneDefiDecode($metaRaw['m']);
                $names = [];
                if (is_array($meta)) {
                    foreach ($meta as $m) {
                        if (!is_array($m) || empty($m['drep_id'])) continue;
                        $mj = $m['meta_json'] ?? null;
                        if (is_string($mj)) $mj = json_decode($mj, true);
                        $given = is_array($mj) ? ($mj['body']['givenName'] ?? $mj['body']['dRepName'] ?? '') : '';
                        if (is_array($given)) $given = $given['@value'] ?? '';
                        if ($given !== '') $names[(string)$m['drep_id']] = vneGovStr($given, 48);
                    }
                }
                foreach ($topDreps as &$d) {
                    $d['name'] = $names[$d['id']] ?? '';
                }
                unset($d);
            }
        }

        return [
            'epoch' => $epoch,
            'blockTime' => (int)($tip['block_time'] ?? 0),
            'treasuryAda' => $totals ? vneGovAda($totals['treasury'] ?? 0) : null,
            'reservesAda' => $totals ? vneGovAda($totals['reserves'] ?? 0) : null,
            'circulationAda' => $totals ? vneGovAda($totals['circulation'] ?? 0) : null,
            'feesAda' => $totals ? vneGovAda($totals['fees'] ?? 0) : null,
            'drepCount' => $drepCount ?: (int)($drepSum['dreps'] ?? 0),
            'drepPowerAda' => $drepPowerTotal ?: ($drepSum ? vneGovAda($drepSum['amount'] ?? 0) : 0),
            'drepsToMajority' => $toMajority ?? null,
            'topDreps' => $topDreps,
            'committee' => $cc,
            'active' => $active,
            'recent' => $recent,
            'statusCount' => $statusCount,
            'totalProposals' => count($proposals),
            'source' => 'Koios',
        ];
    });
}

function vneGetSnapshotDaos(bool $allowNetwork = true): ?array {
    return vneDefiCached('gov_snapshot_v1', VNE_GOV_TTL, $allowNetwork, static function () {
        $spaces = json_encode(VNE_SNAPSHOT_SPACES);
        $fields = 'id title state start end choices scores scores_total votes quorum type space { id name }';
        $query = '{ active: proposals(first: 12, where: { space_in: ' . $spaces . ', state: "active" }, orderBy: "end", orderDirection: asc) { ' . $fields . ' } '
            . 'closed: proposals(first: 12, where: { space_in: ' . $spaces . ', state: "closed" }, orderBy: "end", orderDirection: desc) { ' . $fields . ' } }';
        $raw = vneDefiFetchMany(['q' => ['url' => VNE_SNAPSHOT_GQL, 'post' => json_encode(['query' => $query])]], 20);
        $json = vneDefiDecode($raw['q']);
        $data = is_array($json) ? ($json['data'] ?? null) : null;
        if (!is_array($data)) return null;
        $norm = static function ($rows): array {
            $out = [];
            foreach ((array)$rows as $r) {
                if (!is_array($r) || empty($r['id'])) continue;
                $choices = array_slice(array_map(static fn($c) => vneGovStr($c, 40), (array)($r['choices'] ?? [])), 0, 6);
                $scores = array_slice(array_map(static fn($s) => is_numeric($s) ? (float)$s : 0.0, (array)($r['scores'] ?? [])), 0, 6);
                $out[] = [
                    'id' => (string)$r['id'],
                    'title' => vneGovStr($r['title'] ?? '', 140),
                    'space' => (string)($r['space']['id'] ?? ''),
                    'spaceName' => vneGovStr($r['space']['name'] ?? '', 40),
                    'state' => (string)($r['state'] ?? ''),
                    'start' => (int)($r['start'] ?? 0),
                    'end' => (int)($r['end'] ?? 0),
                    'choices' => $choices,
                    'scores' => $scores,
                    'scoresTotal' => is_numeric($r['scores_total'] ?? null) ? (float)$r['scores_total'] : 0.0,
                    'votes' => (int)($r['votes'] ?? 0),
                    'quorum' => is_numeric($r['quorum'] ?? null) ? (float)$r['quorum'] : 0.0,
                    'type' => (string)($r['type'] ?? ''),
                ];
            }
            return $out;
        };
        $active = $norm($data['active'] ?? []);
        $closed = $norm($data['closed'] ?? []);
        if (!$active && !$closed) return null;
        return ['active' => $active, 'closed' => $closed, 'source' => 'Snapshot'];
    });
}

function vneGetGovernanceLive(bool $allowNetwork = true): array {
    $cardano = vneGetCardanoGovernance($allowNetwork);
    $snapshot = vneGetSnapshotDaos($allowNetwork);
    return [
        'cardano' => $cardano,
        'snapshot' => $snapshot,
        'updatedAt' => (string)($cardano['updatedAt'] ?? ($snapshot['updatedAt'] ?? gmdate('c'))),
    ];
}
