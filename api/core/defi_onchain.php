<?php
/**
 * Trang DeFi & On-chain (/thi-truong/defi-onchain/): TVL toàn cầu theo chuỗi và giao thức, khối lượng
 * DEX, phí giao thức, stablecoin, lợi suất DeFi và phí mạng Bitcoin/Ethereum.
 *
 * Nguồn keyless (kiểm 18/12/2026 bằng trình duyệt):
 *   - DeFiLlama  api.llama.fi/v2/chains, /v2/historicalChainTvl[/{chain}], /protocols (≈10 MB)
 *                api.llama.fi/overview/dexs, /overview/fees (bản miễn phí; /overview/derivatives và
 *                /categories đã chuyển sang gói Pro, trả 402)
 *                stablecoins.llama.fi/stablecoins?includePrices=true, /stablecoincharts/all, /stablecoinchains
 *                yields.llama.fi/pools (≈10 MB, 15k bể)
 *   - mempool.space /api/v1/fees/recommended, /api/blocks/tip/height, /api/v1/difficulty-adjustment,
 *                /api/v1/mining/hashrate/3m
 *   - Ethereum RPC công khai ethereum-rpc.publicnode.com (eth_feeHistory)
 *
 * DeFiLlama bắt buộc ghi nguồn. Danh sách /protocols có cả sàn tập trung (CEX) và chuỗi: hai loại này bị
 * loại khỏi bảng giao thức DeFi (trước đây bảng cũ hiện Binance CEX đứng đầu).
 *
 * Feeds (api/market_feed.php):
 *   ?feed=defi_overview                 tổng TVL, lịch sử TVL, chuỗi, giao thức, nhóm ngành
 *   ?feed=defi_chain_history&chain=Base lịch sử TVL một chuỗi
 *   ?feed=defi_activity                 khối lượng DEX + phí/doanh thu giao thức
 *   ?feed=defi_stablecoins              cung stablecoin, top đồng, theo chuỗi, lịch sử
 *   ?feed=defi_yields                   lợi suất bể stablecoin và tài sản đơn lẻ lớn
 *   ?feed=onchain_network               phí gas Ethereum, phí và khối Bitcoin
 */

const VNE_DEFI_EXCLUDED_CATEGORIES = ['CEX', 'Chain'];
const VNE_DEFI_OVERVIEW_TTL = 900;
const VNE_DEFI_ACTIVITY_TTL = 1800;
const VNE_DEFI_STABLE_TTL = 1800;
const VNE_DEFI_YIELDS_TTL = 3600;
const VNE_DEFI_NETWORK_TTL = 90;
const VNE_DEFI_CHAIN_HISTORY_TTL = 6 * 3600;
const VNE_DEFI_LAST_GOOD_TTL = 14 * 86400;
const VNE_DEFI_FAIL_TTL = 600;
const VNE_DEFI_UA = 'Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.4; +https://vneconomics.com)';
const VNE_ETH_RPC = 'https://ethereum-rpc.publicnode.com';

/** Big DeFiLlama payloads (protocols, pools, fees) need room to decode. */
function vneDefiRaiseMemory(): void {
    $cur = (string)ini_get('memory_limit');
    if ($cur === '-1') return;
    $bytes = (int)$cur;
    $unit = strtoupper(substr(trim($cur), -1));
    if ($unit === 'G') $bytes *= 1024 * 1024 * 1024;
    elseif ($unit === 'M') $bytes *= 1024 * 1024;
    elseif ($unit === 'K') $bytes *= 1024;
    if ($bytes > 0 && $bytes < 768 * 1024 * 1024) @ini_set('memory_limit', '768M');
}

/**
 * Parallel requests. $reqs: key => url, or key => ['url'=>, 'post'=>string json].
 * Returns key => body|null.
 */
function vneDefiFetchMany(array $reqs, int $timeout = 25): array {
    $out = array_fill_keys(array_keys($reqs), null);
    if (!function_exists('curl_multi_init')) {
        foreach ($reqs as $k => $r) {
            $url = is_array($r) ? $r['url'] : $r;
            $opts = ['http' => ['timeout' => $timeout, 'ignore_errors' => false, 'header' => 'User-Agent: ' . VNE_DEFI_UA . "\r\nAccept: application/json\r\n"]];
            if (is_array($r) && isset($r['post'])) {
                $opts['http']['method'] = 'POST';
                $opts['http']['header'] .= "Content-Type: application/json\r\n";
                $opts['http']['content'] = $r['post'];
            }
            $body = @file_get_contents($url, false, stream_context_create($opts));
            $out[$k] = $body !== false ? (string)$body : null;
        }
        return $out;
    }
    $mh = curl_multi_init();
    $handles = [];
    foreach ($reqs as $k => $r) {
        $url = is_array($r) ? $r['url'] : $r;
        $ch = curl_init($url);
        $headers = ['Accept: application/json'];
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_USERAGENT => VNE_DEFI_UA,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_ENCODING => '',
        ]);
        if (is_array($r) && isset($r['post'])) {
            $headers[] = 'Content-Type: application/json';
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $r['post']);
        }
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
        curl_multi_add_handle($mh, $ch);
        $handles[$k] = $ch;
    }
    do {
        $status = curl_multi_exec($mh, $running);
        if ($running) curl_multi_select($mh, 1.0);
    } while ($running && $status === CURLM_OK);
    foreach ($handles as $k => $ch) {
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $body = curl_multi_getcontent($ch);
        $out[$k] = ($code >= 200 && $code < 300 && is_string($body) && $body !== '') ? $body : null;
        curl_multi_remove_handle($mh, $ch);
        curl_close($ch);
    }
    curl_multi_close($mh);
    return $out;
}

function vneDefiDecode(?string $raw): ?array {
    if ($raw === null || $raw === '') return null;
    $d = json_decode($raw, true);
    return is_array($d) ? $d : null;
}

function vneDefiNum($v): float {
    return is_numeric($v) ? (float)$v : 0.0;
}

function vneDefiPct(float $now, float $before): ?float {
    return $before > 0 ? round(($now - $before) / $before * 100, 2) : null;
}

/**
 * Cache wrapper: fresh copy → network build (unless a failure is recent) → last good copy (live=false).
 * $build returns an array or null when the source answered nothing usable.
 */
function vneDefiCached(string $key, int $ttl, bool $allowNetwork, callable $build): ?array {
    $fresh = vneCacheGet($key, $ttl, 'market');
    if (is_array($fresh)) return $fresh;
    $failKey = $key . '_fail';
    if ($allowNetwork && !is_array(vneCacheGet($failKey, VNE_DEFI_FAIL_TTL, 'market'))) {
        $built = null;
        try {
            $built = $build();
        } catch (Throwable $e) {
            $built = null;
        }
        if (is_array($built)) {
            $built['live'] = true;
            $built['updatedAt'] = $built['updatedAt'] ?? gmdate('c');
            vneCacheSet($key, $built, 'market', $ttl);
            vneCacheSet($key . '_last_good', $built, 'market', VNE_DEFI_LAST_GOOD_TTL);
            return $built;
        }
        vneCacheSet($failKey, ['at' => gmdate('c')], 'market', VNE_DEFI_FAIL_TTL);
    }
    $last = vneCacheGet($key . '_last_good', VNE_DEFI_LAST_GOOD_TTL, 'market');
    if (is_array($last)) {
        $last['live'] = false;
        return $last;
    }
    return null;
}

/* ───────────────────────────── Parsers (pure, unit-tested) ───────────────────────────── */

/** /v2/chains → total TVL + every chain with TVL ≥ $1M, sorted, with its share. */
function vneDefiParseChains(array $rows): array {
    $chains = [];
    $total = 0.0;
    foreach ($rows as $c) {
        if (!is_array($c)) continue;
        $tvl = vneDefiNum($c['tvl'] ?? 0);
        if ($tvl <= 0) continue;
        $total += $tvl;
        $chains[] = [
            'name' => (string)($c['name'] ?? ''),
            'symbol' => (string)($c['tokenSymbol'] ?? ''),
            'geckoId' => (string)($c['gecko_id'] ?? ''),
            'tvl' => round($tvl),
        ];
    }
    usort($chains, static fn($a, $b) => $b['tvl'] <=> $a['tvl']);
    $chains = array_values(array_filter($chains, static fn($c) => $c['name'] !== '' && $c['tvl'] >= 1e6));
    foreach ($chains as &$c) $c['share'] = $total > 0 ? round($c['tvl'] / $total * 100, 3) : 0;
    unset($c);
    return ['total' => round($total), 'count' => count($chains), 'chains' => array_slice($chains, 0, 60)];
}

/**
 * /v2/historicalChainTvl → [[t, tvl], ...]: daily for the last 400 days, weekly before, leading zeros dropped.
 */
function vneDefiParseHistory(array $rows): array {
    $pts = [];
    foreach ($rows as $r) {
        if (!is_array($r)) continue;
        $t = (int)($r['date'] ?? 0);
        $v = vneDefiNum($r['tvl'] ?? 0);
        if ($t <= 0) continue;
        if ($v <= 0 && !$pts) continue;
        $pts[] = [$t, round($v)];
    }
    if (!$pts) return [];
    usort($pts, static fn($a, $b) => $a[0] <=> $b[0]);
    $cut = $pts[count($pts) - 1][0] - 400 * 86400;
    $out = [];
    $lastWeek = null;
    foreach ($pts as $p) {
        if ($p[0] >= $cut) {
            $out[] = $p;
            continue;
        }
        $wk = intdiv($p[0], 7 * 86400);
        if ($wk !== $lastWeek) {
            $out[] = $p;
            $lastWeek = $wk;
        }
    }
    return $out;
}

/** Change of a [[t,v]] series over $days (null when history is too short). */
function vneDefiSeriesChange(array $pts, int $days): ?float {
    $n = count($pts);
    if ($n < 2) return null;
    [$lastT, $lastV] = $pts[$n - 1];
    $target = $lastT - $days * 86400;
    if ($pts[0][0] > $target) return null;
    $before = null;
    for ($i = $n - 1; $i >= 0; $i--) {
        if ($pts[$i][0] <= $target) {
            $before = (float)$pts[$i][1];
            break;
        }
    }
    return $before === null ? null : vneDefiPct((float)$lastV, $before);
}

/** chainTvls of /protocols: drop borrowed/staking/pool2/... and per-chain sub-buckets; keep top $limit. */
function vneDefiCleanChainTvls($chainTvls, int $limit = 8): array {
    if (!is_array($chainTvls)) return [];
    $out = [];
    foreach ($chainTvls as $k => $v) {
        $k = (string)$k;
        if ($k === '' || strpos($k, '-') !== false) continue;
        if (in_array(strtolower($k), ['borrowed', 'staking', 'pool2', 'vesting', 'treasury', 'offers', 'doublecounted', 'liquidstaking', 'dcandlsoverlap'], true)) continue;
        $tvl = is_array($v) ? vneDefiNum($v['tvl'] ?? 0) : vneDefiNum($v);
        if ($tvl > 0) $out[$k] = round($tvl);
    }
    arsort($out);
    return array_slice($out, 0, $limit, true);
}

/**
 * /protocols → top DeFi protocols (CEX and chains excluded) + TVL by category.
 */
function vneDefiParseProtocols(array $rows, int $limit = 150): array {
    $items = [];
    $cats = [];
    foreach ($rows as $p) {
        if (!is_array($p)) continue;
        $cat = (string)($p['category'] ?? '');
        if ($cat === '' || in_array($cat, VNE_DEFI_EXCLUDED_CATEGORIES, true)) continue;
        $tvl = vneDefiNum($p['tvl'] ?? 0);
        if ($tvl <= 0) continue;
        $name = (string)($p['name'] ?? '');
        if (!isset($cats[$cat])) $cats[$cat] = ['name' => $cat, 'tvl' => 0.0, 'count' => 0, 'top' => '', 'topTvl' => 0.0];
        $cats[$cat]['tvl'] += $tvl;
        $cats[$cat]['count']++;
        if ($tvl > $cats[$cat]['topTvl']) {
            $cats[$cat]['topTvl'] = $tvl;
            $cats[$cat]['top'] = $name;
        }
        $items[] = $p;
    }
    usort($items, static fn($a, $b) => vneDefiNum($b['tvl'] ?? 0) <=> vneDefiNum($a['tvl'] ?? 0));
    $top = [];
    foreach (array_slice($items, 0, $limit) as $p) {
        $chains = is_array($p['chains'] ?? null) ? array_values(array_map('strval', $p['chains'])) : [];
        $chainTvls = vneDefiCleanChainTvls($p['chainTvls'] ?? null);
        $num = static fn($v) => is_numeric($v) ? round((float)$v, 2) : null;
        $logo = (string)($p['logo'] ?? '');
        $url = (string)($p['url'] ?? '');
        $top[] = [
            'name' => (string)($p['name'] ?? ''),
            'slug' => (string)($p['slug'] ?? ''),
            'symbol' => (string)($p['symbol'] ?? '-') ?: '-',
            'category' => (string)($p['category'] ?? ''),
            'logo' => preg_match('#^https://icons\.llamao\.fi/#', $logo) ? $logo : '',
            'url' => preg_match('#^https://#', $url) ? $url : '',
            'chain' => (string)($p['chain'] ?? ($chains[0] ?? '')),
            'chains' => array_slice($chains, 0, 12),
            'chainCount' => count($chains),
            'chainTvls' => $chainTvls,
            'tvl' => round(vneDefiNum($p['tvl'] ?? 0)),
            'ch1h' => $num($p['change_1h'] ?? null),
            'ch1d' => $num($p['change_1d'] ?? null),
            'ch7d' => $num($p['change_7d'] ?? null),
            'mcap' => is_numeric($p['mcap'] ?? null) && (float)$p['mcap'] > 0 ? round((float)$p['mcap']) : null,
            'parent' => (string)($p['parentProtocolSlug'] ?? ''),
        ];
    }
    $catList = array_values($cats);
    usort($catList, static fn($a, $b) => $b['tvl'] <=> $a['tvl']);
    $catList = array_map(static fn($c) => ['name' => $c['name'], 'tvl' => round($c['tvl']), 'count' => $c['count'], 'top' => $c['top']], $catList);
    return ['protocols' => $top, 'protocolCount' => count($items), 'categories' => array_slice($catList, 0, 24)];
}

/** Shared shape of /overview/dexs and /overview/fees protocol rows. */
function vneDefiDimensionRow(array $p): array {
    $num = static fn($v) => is_numeric($v) ? round((float)$v, 2) : null;
    $logo = (string)($p['logo'] ?? '');
    $chains = is_array($p['chains'] ?? null) ? array_values(array_map('strval', $p['chains'])) : [];
    return [
        'name' => (string)($p['displayName'] ?? $p['name'] ?? ''),
        'slug' => (string)($p['slug'] ?? ''),
        'category' => (string)($p['category'] ?? ''),
        'logo' => preg_match('#^https://icons\.llamao\.fi/#', $logo) ? $logo : '',
        'chains' => array_slice($chains, 0, 8),
        'chainCount' => count($chains),
        'total24h' => round(vneDefiNum($p['total24h'] ?? 0)),
        'total7d' => round(vneDefiNum($p['total7d'] ?? 0)),
        'total30d' => round(vneDefiNum($p['total30d'] ?? 0)),
        'ch1d' => $num($p['change_1d'] ?? null),
        'ch7d' => $num($p['change_7d'] ?? null),
        'ch1m' => $num($p['change_1m'] ?? null),
    ];
}

function vneDefiDimensionTotals(array $raw): array {
    $num = static fn($v) => is_numeric($v) ? round((float)$v, 2) : null;
    return [
        'total24h' => round(vneDefiNum($raw['total24h'] ?? 0)),
        'total7d' => round(vneDefiNum($raw['total7d'] ?? 0)),
        'total30d' => round(vneDefiNum($raw['total30d'] ?? 0)),
        'total1y' => round(vneDefiNum($raw['total1y'] ?? 0)),
        'ch1d' => $num($raw['change_1d'] ?? null),
        'ch7d' => $num($raw['change_7d'] ?? null),
        'ch1m' => $num($raw['change_1m'] ?? null),
    ];
}

/** /overview/dexs → spot DEX totals, last 365 days chart, top DEXs (category Dexs only). */
function vneDefiParseDexs(array $raw, int $limit = 25): array {
    $chart = [];
    foreach (($raw['totalDataChart'] ?? []) as $pt) {
        if (is_array($pt) && count($pt) >= 2 && is_numeric($pt[0]) && is_numeric($pt[1])) $chart[] = [(int)$pt[0], round((float)$pt[1])];
    }
    usort($chart, static fn($a, $b) => $a[0] <=> $b[0]);
    $chart = array_slice($chart, -365);
    $rows = [];
    foreach (($raw['protocols'] ?? []) as $p) {
        if (!is_array($p) || ($p['category'] ?? '') !== 'Dexs') continue;
        if (vneDefiNum($p['total24h'] ?? 0) <= 0) continue;
        $rows[] = vneDefiDimensionRow($p);
    }
    usort($rows, static fn($a, $b) => $b['total24h'] <=> $a['total24h']);
    return ['totals' => vneDefiDimensionTotals($raw), 'chart' => $chart, 'top' => array_slice($rows, 0, $limit), 'count' => count($rows)];
}

/** /overview/fees → totals + top fee earners. */
function vneDefiParseFees(array $raw, int $limit = 25): array {
    $rows = [];
    foreach (($raw['protocols'] ?? []) as $p) {
        if (!is_array($p) || vneDefiNum($p['total24h'] ?? 0) <= 0) continue;
        $rows[] = vneDefiDimensionRow($p);
    }
    usort($rows, static fn($a, $b) => $b['total24h'] <=> $a['total24h']);
    return ['totals' => vneDefiDimensionTotals($raw), 'top' => array_slice($rows, 0, $limit), 'count' => count($rows)];
}

/** /stablecoins + /stablecoincharts/all + /stablecoinchains → USD stablecoin supply. */
function vneDefiParseStablecoins(array $raw, ?array $chart, ?array $chains, int $limit = 20): array {
    $assets = is_array($raw['peggedAssets'] ?? null) ? $raw['peggedAssets'] : [];
    $rows = [];
    $tot = ['now' => 0.0, 'day' => 0.0, 'week' => 0.0, 'month' => 0.0];
    $mech = [];
    foreach ($assets as $a) {
        if (!is_array($a) || ($a['pegType'] ?? '') !== 'peggedUSD') continue;
        $c = vneDefiNum($a['circulating']['peggedUSD'] ?? 0);
        if ($c <= 0) continue;
        $d = vneDefiNum($a['circulatingPrevDay']['peggedUSD'] ?? 0);
        $w = vneDefiNum($a['circulatingPrevWeek']['peggedUSD'] ?? 0);
        $m = vneDefiNum($a['circulatingPrevMonth']['peggedUSD'] ?? 0);
        $tot['now'] += $c;
        $tot['day'] += $d;
        $tot['week'] += $w;
        $tot['month'] += $m;
        $mk = (string)($a['pegMechanism'] ?? 'other');
        $mech[$mk] = ($mech[$mk] ?? 0) + $c;
        $rows[] = [
            'name' => (string)($a['name'] ?? ''),
            'symbol' => (string)($a['symbol'] ?? ''),
            'mechanism' => $mk,
            'supply' => round($c),
            'ch1d' => vneDefiPct($c, $d),
            'ch7d' => vneDefiPct($c, $w),
            'ch30d' => vneDefiPct($c, $m),
            'price' => is_numeric($a['price'] ?? null) ? round((float)$a['price'], 5) : null,
            'chainCount' => is_array($a['chains'] ?? null) ? count($a['chains']) : 0,
        ];
    }
    usort($rows, static fn($a, $b) => $b['supply'] <=> $a['supply']);
    foreach ($rows as &$r) $r['share'] = $tot['now'] > 0 ? round($r['supply'] / $tot['now'] * 100, 2) : 0;
    unset($r);

    $series = [];
    foreach (($chart ?? []) as $pt) {
        if (!is_array($pt)) continue;
        $t = (int)($pt['date'] ?? 0);
        $v = vneDefiNum($pt['totalCirculatingUSD']['peggedUSD'] ?? 0);
        if ($t > 0 && $v > 0) $series[] = [$t, round($v)];
    }
    usort($series, static fn($a, $b) => $a[0] <=> $b[0]);
    // Daily for 2 years, weekly before
    $cut = $series ? $series[count($series) - 1][0] - 730 * 86400 : 0;
    $hist = [];
    $lastWk = null;
    foreach ($series as $p) {
        if ($p[0] >= $cut) {
            $hist[] = $p;
            continue;
        }
        $wk = intdiv($p[0], 7 * 86400);
        if ($wk !== $lastWk) {
            $hist[] = $p;
            $lastWk = $wk;
        }
    }

    $byChain = [];
    foreach (($chains ?? []) as $c) {
        if (!is_array($c)) continue;
        $v = vneDefiNum($c['totalCirculatingUSD']['peggedUSD'] ?? 0);
        if ($v > 0) $byChain[] = ['name' => (string)($c['name'] ?? ''), 'supply' => round($v)];
    }
    usort($byChain, static fn($a, $b) => $b['supply'] <=> $a['supply']);
    arsort($mech);
    $mechList = [];
    foreach ($mech as $k => $v) $mechList[] = ['name' => (string)$k, 'supply' => round($v)];

    return [
        'total' => round($tot['now']),
        'ch1d' => vneDefiPct($tot['now'], $tot['day']),
        'ch7d' => vneDefiPct($tot['now'], $tot['week']),
        'ch30d' => vneDefiPct($tot['now'], $tot['month']),
        'count' => count($rows),
        'top' => array_slice($rows, 0, $limit),
        'mechanisms' => $mechList,
        'byChain' => array_slice($byChain, 0, 12),
        'history' => $hist,
        'ch1y' => vneDefiSeriesChange($series, 365),
    ];
}

/** yields.llama.fi/pools → stablecoin pools and big single-asset pools, with a TVL-weighted average. */
function vneDefiParseYields(array $raw, int $limit = 40): array {
    $pools = is_array($raw['data'] ?? null) ? $raw['data'] : [];
    $stable = [];
    $single = [];
    $wSum = 0.0;
    $wTvl = 0.0;
    $apys = [];
    $row = static function (array $p): array {
        $num = static fn($v) => is_numeric($v) ? round((float)$v, 2) : null;
        $id = (string)($p['pool'] ?? '');
        return [
            'chain' => (string)($p['chain'] ?? ''),
            'project' => (string)($p['project'] ?? ''),
            'symbol' => (string)($p['symbol'] ?? ''),
            'meta' => (string)($p['poolMeta'] ?? ''),
            'tvl' => round(vneDefiNum($p['tvlUsd'] ?? 0)),
            'apy' => $num($p['apy'] ?? null),
            'apyBase' => $num($p['apyBase'] ?? null),
            'apyReward' => $num($p['apyReward'] ?? null),
            'apyMean30d' => $num($p['apyMean30d'] ?? null),
            'il' => (string)($p['ilRisk'] ?? ''),
            'exposure' => (string)($p['exposure'] ?? ''),
            'pool' => preg_match('/^[a-z0-9-]{8,80}$/i', $id) ? $id : '',
            'volume1d' => is_numeric($p['volumeUsd1d'] ?? null) ? round((float)$p['volumeUsd1d']) : null,
        ];
    };
    // Bể thanh khoản ETH/BTC với USDC/USDT trên các DEX lớn (dùng cho Phòng Thí nghiệm DeFi, bài LP).
    $lpProjects = ['uniswap-v3', 'uniswap-v2', 'uniswap-v4', 'curve-dex', 'aerodrome-slipstream', 'aerodrome-v1', 'pancakeswap-amm-v3', 'sushiswap', 'balancer-v2', 'orca-dex', 'raydium-amm'];
    $lp = [];
    foreach ($pools as $p) {
        if (!is_array($p) || !empty($p['outlier'])) continue;
        $tvl = vneDefiNum($p['tvlUsd'] ?? 0);
        $apy = vneDefiNum($p['apy'] ?? 0);
        if ($tvl < 5e6 || $apy <= 0 || $apy > 60) continue;
        if (!empty($p['stablecoin'])) {
            $stable[] = $row($p);
            if ($tvl >= 1e7) {
                $wSum += $apy * $tvl;
                $wTvl += $tvl;
                $apys[] = $apy;
            }
        } elseif (($p['exposure'] ?? '') === 'single' && $tvl >= 5e7) {
            $single[] = $row($p);
        }
    }
    foreach ($pools as $p) {
        if (!is_array($p) || !empty($p['outlier']) || ($p['exposure'] ?? '') !== 'multi') continue;
        $tvl = vneDefiNum($p['tvlUsd'] ?? 0);
        $apy = vneDefiNum($p['apy'] ?? 0);
        if ($tvl < 1e7 || $apy <= 0 || $apy > 200) continue;
        if (!in_array((string)($p['project'] ?? ''), $lpProjects, true)) continue;
        $sym = strtoupper((string)($p['symbol'] ?? ''));
        if (!preg_match('/(^|-)(W?ETH|W?BTC|CBBTC|SOL|WSOL)(-|$)/', $sym) || !preg_match('/(^|-)(USDC|USDT|USDC\.E)(-|$)/', $sym)) continue;
        $lp[] = $row($p);
    }
    usort($stable, static fn($a, $b) => $b['tvl'] <=> $a['tvl']);
    usort($single, static fn($a, $b) => $b['tvl'] <=> $a['tvl']);
    usort($lp, static fn($a, $b) => $b['tvl'] <=> $a['tvl']);
    sort($apys);
    $n = count($apys);
    $median = $n ? ($n % 2 ? $apys[intdiv($n, 2)] : ($apys[$n / 2 - 1] + $apys[$n / 2]) / 2) : null;
    return [
        'poolCount' => count($pools),
        'stableCount' => count($stable),
        'stableAvgApy' => $wTvl > 0 ? round($wSum / $wTvl, 2) : null,
        'stableMedianApy' => $median === null ? null : round($median, 2),
        'stable' => array_slice($stable, 0, $limit),
        'single' => array_slice($single, 0, 20),
        'lp' => array_slice($lp, 0, 15),
    ];
}

/** eth_feeHistory result → gwei figures. */
function vneDefiParseEthFees(?array $gasPrice, ?array $feeHistory, ?array $block): ?array {
    $hexF = static fn($h) => is_string($h) && preg_match('/^0x[0-9a-f]+$/i', $h) ? (float)hexdec($h) : null;
    $res = is_array($feeHistory['result'] ?? null) ? $feeHistory['result'] : null;
    if (!$res) return null;
    $base = array_values(array_filter(array_map($hexF, $res['baseFeePerGas'] ?? []), static fn($v) => $v !== null));
    if (!$base) return null;
    $tips = [[], [], []];
    foreach (($res['reward'] ?? []) as $r) {
        if (!is_array($r)) continue;
        foreach ([0, 1, 2] as $i) {
            $v = $hexF($r[$i] ?? null);
            if ($v !== null) $tips[$i][] = $v;
        }
    }
    $med = static function (array $a): float {
        if (!$a) return 0.0;
        sort($a);
        $n = count($a);
        return $n % 2 ? $a[intdiv($n, 2)] : ($a[$n / 2 - 1] + $a[$n / 2]) / 2;
    };
    $nextBase = $base[count($base) - 1];
    $g = static fn($wei) => round($wei / 1e9, 4);
    $ratios = array_values(array_filter($res['gasUsedRatio'] ?? [], 'is_numeric'));
    return [
        'baseGwei' => $g($nextBase),
        'slowGwei' => $g($nextBase + $med($tips[0])),
        'standardGwei' => $g($nextBase + $med($tips[1])),
        'fastGwei' => $g($nextBase + $med($tips[2])),
        'gasPriceGwei' => ($gp = $hexF($gasPrice['result'] ?? null)) !== null ? $g($gp) : null,
        'utilization' => $ratios ? round(array_sum($ratios) / count($ratios) * 100, 1) : null,
        'block' => ($b = $hexF($block['result'] ?? null)) !== null ? (int)$b : null,
    ];
}

/* ───────────────────────────── Builders ───────────────────────────── */

function vneGetDefiOverview(bool $allowNetwork = true): array {
    $data = vneDefiCached('market_defi_overview_v1', VNE_DEFI_OVERVIEW_TTL, $allowNetwork, static function () {
        vneDefiRaiseMemory();
        $raw = vneDefiFetchMany([
            'chains' => 'https://api.llama.fi/v2/chains',
            'history' => 'https://api.llama.fi/v2/historicalChainTvl',
            'protocols' => 'https://api.llama.fi/protocols',
        ], 30);
        $chainsRaw = vneDefiDecode($raw['chains']);
        if (!$chainsRaw) return null;
        $chains = vneDefiParseChains($chainsRaw);
        unset($chainsRaw);
        $histRaw = vneDefiDecode($raw['history']);
        $history = $histRaw ? vneDefiParseHistory($histRaw) : [];
        unset($histRaw, $raw['history']);
        $protoRaw = vneDefiDecode($raw['protocols']);
        unset($raw['protocols']);
        $protos = $protoRaw ? vneDefiParseProtocols($protoRaw) : ['protocols' => [], 'protocolCount' => 0, 'categories' => []];
        unset($protoRaw);
        if ($chains['total'] <= 0) return null;
        $histMax = 0;
        $histMaxT = 0;
        foreach ($history as $p) if ($p[1] > $histMax) {
            $histMax = $p[1];
            $histMaxT = $p[0];
        }
        return [
            'totalTvl' => $chains['total'],
            'chainCount' => $chains['count'],
            'chains' => $chains['chains'],
            'history' => $history,
            'ch1d' => vneDefiSeriesChange($history, 1),
            'ch7d' => vneDefiSeriesChange($history, 7),
            'ch30d' => vneDefiSeriesChange($history, 30),
            'ch1y' => vneDefiSeriesChange($history, 365),
            'ath' => ['tvl' => $histMax, 't' => $histMaxT],
            'protocols' => $protos['protocols'],
            'protocolCount' => $protos['protocolCount'],
            'categories' => $protos['categories'],
            'updatedAt' => gmdate('c'),
            'source' => 'DefiLlama',
        ];
    });
    return $data ?? ['totalTvl' => 0, 'chains' => [], 'history' => [], 'protocols' => [], 'categories' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'DefiLlama'];
}

function vneGetDefiChainHistory(string $chain): array {
    $chain = trim($chain);
    if (!preg_match('/^[A-Za-z0-9][A-Za-z0-9 .\-]{0,39}$/', $chain)) $chain = 'Ethereum';
    $key = 'market_defi_chain_hist_v1_' . strtolower(preg_replace('/[^a-z0-9]+/i', '_', $chain));
    $data = vneDefiCached($key, VNE_DEFI_CHAIN_HISTORY_TTL, true, static function () use ($chain) {
        $raw = vneDefiFetchMany(['h' => 'https://api.llama.fi/v2/historicalChainTvl/' . rawurlencode($chain)], 20);
        $rows = vneDefiDecode($raw['h']);
        $pts = $rows ? vneDefiParseHistory($rows) : [];
        return count($pts) >= 2 ? ['chain' => $chain, 'history' => $pts, 'updatedAt' => gmdate('c')] : null;
    });
    return $data ?? ['chain' => $chain, 'history' => [], 'live' => false];
}

function vneGetDefiActivity(bool $allowNetwork = true): array {
    $data = vneDefiCached('market_defi_activity_v1', VNE_DEFI_ACTIVITY_TTL, $allowNetwork, static function () {
        vneDefiRaiseMemory();
        $raw = vneDefiFetchMany([
            'dexs' => 'https://api.llama.fi/overview/dexs?excludeTotalDataChart=false&excludeTotalDataChartBreakdown=true',
            'fees' => 'https://api.llama.fi/overview/fees?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true',
        ], 30);
        $d = vneDefiDecode($raw['dexs']);
        unset($raw['dexs']);
        $dexs = $d ? vneDefiParseDexs($d) : null;
        unset($d);
        $f = vneDefiDecode($raw['fees']);
        unset($raw['fees']);
        $fees = $f ? vneDefiParseFees($f) : null;
        unset($f);
        if (!$dexs && !$fees) return null;
        return ['dexs' => $dexs, 'fees' => $fees, 'updatedAt' => gmdate('c'), 'source' => 'DefiLlama'];
    });
    return $data ?? ['dexs' => null, 'fees' => null, 'live' => false];
}

function vneGetDefiStablecoins(bool $allowNetwork = true): array {
    $data = vneDefiCached('market_defi_stable_v1', VNE_DEFI_STABLE_TTL, $allowNetwork, static function () {
        $raw = vneDefiFetchMany([
            'assets' => 'https://stablecoins.llama.fi/stablecoins?includePrices=true',
            'chart' => 'https://stablecoins.llama.fi/stablecoincharts/all',
            'chains' => 'https://stablecoins.llama.fi/stablecoinchains',
        ], 25);
        $assets = vneDefiDecode($raw['assets']);
        if (!$assets) return null;
        $out = vneDefiParseStablecoins($assets, vneDefiDecode($raw['chart']), vneDefiDecode($raw['chains']));
        if ($out['total'] <= 0) return null;
        $out['updatedAt'] = gmdate('c');
        $out['source'] = 'DefiLlama Stablecoins';
        return $out;
    });
    return $data ?? ['total' => 0, 'top' => [], 'history' => [], 'byChain' => [], 'mechanisms' => [], 'live' => false];
}

function vneGetDefiYields(bool $allowNetwork = true): array {
    $data = vneDefiCached('market_defi_yields_v2', VNE_DEFI_YIELDS_TTL, $allowNetwork, static function () {
        vneDefiRaiseMemory();
        $raw = vneDefiFetchMany(['pools' => 'https://yields.llama.fi/pools'], 35);
        $pools = vneDefiDecode($raw['pools']);
        unset($raw);
        if (!$pools) return null;
        $out = vneDefiParseYields($pools);
        unset($pools);
        if (!$out['stable']) return null;
        $out['updatedAt'] = gmdate('c');
        $out['source'] = 'DefiLlama Yields';
        return $out;
    });
    return $data ?? ['stable' => [], 'single' => [], 'lp' => [], 'live' => false];
}

function vneGetOnchainNetwork(bool $allowNetwork = true): array {
    $data = vneDefiCached('market_onchain_network_v1', VNE_DEFI_NETWORK_TTL, $allowNetwork, static function () {
        $rpc = static fn(int $id, string $method, array $params) => ['url' => VNE_ETH_RPC, 'post' => json_encode(['jsonrpc' => '2.0', 'id' => $id, 'method' => $method, 'params' => $params])];
        $raw = vneDefiFetchMany([
            'gas' => $rpc(1, 'eth_gasPrice', []),
            'fh' => $rpc(2, 'eth_feeHistory', [20, 'latest', [10, 50, 90]]),
            'bn' => $rpc(3, 'eth_blockNumber', []),
            'btcFees' => 'https://mempool.space/api/v1/fees/recommended',
            'btcHeight' => 'https://mempool.space/api/blocks/tip/height',
            'btcDiff' => 'https://mempool.space/api/v1/difficulty-adjustment',
            'btcHash' => 'https://mempool.space/api/v1/mining/hashrate/3m',
            'btcMempool' => 'https://mempool.space/api/mempool',
        ], 12);
        $eth = vneDefiParseEthFees(vneDefiDecode($raw['gas']), vneDefiDecode($raw['fh']), vneDefiDecode($raw['bn']));
        $fees = vneDefiDecode($raw['btcFees']);
        $diff = vneDefiDecode($raw['btcDiff']);
        $hash = vneDefiDecode($raw['btcHash']);
        $mem = vneDefiDecode($raw['btcMempool']);
        $height = is_numeric(trim((string)$raw['btcHeight'])) ? (int)trim((string)$raw['btcHeight']) : null;
        $btc = null;
        if ($fees || $height) {
            $btc = [
                'fastest' => isset($fees['fastestFee']) ? (float)$fees['fastestFee'] : null,
                'halfHour' => isset($fees['halfHourFee']) ? (float)$fees['halfHourFee'] : null,
                'hour' => isset($fees['hourFee']) ? (float)$fees['hourFee'] : null,
                'economy' => isset($fees['economyFee']) ? (float)$fees['economyFee'] : null,
                'height' => $height,
                'mempoolTx' => isset($mem['count']) ? (int)$mem['count'] : null,
                'mempoolVsize' => isset($mem['vsize']) ? (int)$mem['vsize'] : null,
                'hashrate' => isset($hash['currentHashrate']) ? (float)$hash['currentHashrate'] : null,
                'difficulty' => isset($hash['currentDifficulty']) ? (float)$hash['currentDifficulty'] : null,
                'retargetPct' => isset($diff['difficultyChange']) ? round((float)$diff['difficultyChange'], 2) : null,
                'retargetProgress' => isset($diff['progressPercent']) ? round((float)$diff['progressPercent'], 1) : null,
                'retargetBlocks' => isset($diff['remainingBlocks']) ? (int)$diff['remainingBlocks'] : null,
                'retargetAt' => isset($diff['estimatedRetargetDate']) ? (int)round(((float)$diff['estimatedRetargetDate']) / 1000) : null,
                'avgBlockSec' => isset($diff['timeAvg']) ? round(((float)$diff['timeAvg']) / 1000) : null,
            ];
        }
        if (!$eth && !$btc) return null;
        return ['eth' => $eth, 'btc' => $btc, 'updatedAt' => gmdate('c'), 'source' => 'mempool.space • Ethereum RPC (publicnode)'];
    });
    return $data ?? ['eth' => null, 'btc' => null, 'live' => false];
}

/**
 * mempool.space /api/v1/blocks → 8 khối Bitcoin mới nhất (dùng cho trang Mô phỏng Blockchain).
 * Chỉ giữ trường cần hiển thị, hash phải là 64 ký tự hex.
 */
function vneParseBitcoinBlocks($rows): array {
    if (!is_array($rows)) return [];
    $out = [];
    foreach ($rows as $b) {
        if (!is_array($b)) continue;
        $hash = strtolower((string)($b['id'] ?? ''));
        if (!preg_match('/^[0-9a-f]{64}$/', $hash) || !isset($b['height'])) continue;
        $prev = strtolower((string)($b['previousblockhash'] ?? ''));
        $merkle = strtolower((string)($b['merkle_root'] ?? ''));
        $ex = is_array($b['extras'] ?? null) ? $b['extras'] : [];
        $pool = is_array($ex['pool'] ?? null) ? trim((string)($ex['pool']['name'] ?? '')) : '';
        $out[] = [
            'height' => (int)$b['height'],
            'hash' => $hash,
            'prev' => preg_match('/^[0-9a-f]{64}$/', $prev) ? $prev : '',
            'merkleRoot' => preg_match('/^[0-9a-f]{64}$/', $merkle) ? $merkle : '',
            'time' => (int)($b['timestamp'] ?? 0),
            'txCount' => (int)($b['tx_count'] ?? 0),
            'size' => (int)($b['size'] ?? 0),
            'weight' => (int)($b['weight'] ?? 0),
            'nonce' => (int)($b['nonce'] ?? 0),
            'difficulty' => (float)($b['difficulty'] ?? 0),
            'pool' => mb_substr(preg_replace('/[^\p{L}\p{N} ._\-]/u', '', $pool) ?? '', 0, 40),
            'reward' => isset($ex['reward']) ? (int)$ex['reward'] : null,
            'fees' => isset($ex['totalFees']) ? (int)$ex['totalFees'] : null,
            'medianFee' => isset($ex['medianFee']) ? round((float)$ex['medianFee'], 1) : null,
        ];
        if (count($out) >= 8) break;
    }
    usort($out, static fn($a, $b) => $b['height'] <=> $a['height']);
    return $out;
}

/** ?feed=btc_live: khối Bitcoin mới nhất + số liệu mạng (độ khó, hashrate, phí, kỳ điều chỉnh). */
function vneGetBitcoinLive(bool $allowNetwork = true): array {
    $blocks = vneDefiCached('market_btc_blocks_v1', 90, $allowNetwork, static function () {
        $raw = vneDefiFetchMany(['blocks' => 'https://mempool.space/api/v1/blocks'], 12);
        $rows = vneParseBitcoinBlocks(vneDefiDecode($raw['blocks']));
        if (!$rows) return null;
        return ['blocks' => $rows, 'updatedAt' => gmdate('c'), 'source' => 'mempool.space'];
    });
    $net = vneGetOnchainNetwork($allowNetwork);
    return [
        'blocks' => is_array($blocks['blocks'] ?? null) ? $blocks['blocks'] : [],
        'btc' => $net['btc'] ?? null,
        'updatedAt' => (string)($blocks['updatedAt'] ?? ($net['updatedAt'] ?? gmdate('c'))),
        'live' => (bool)($blocks['live'] ?? false),
        'source' => 'mempool.space',
    ];
}

/** Legacy shape kept for ?feed=defi and the Market Hub bundle (overview cards, sidebar). */
function vneDefiLegacyFeed(bool $allowNetwork = true): array {
    $o = vneGetDefiOverview($allowNetwork);
    $topChains = array_map(static fn($c) => ['name' => $c['name'], 'tokenSymbol' => $c['symbol'], 'tvl' => $c['tvl']], array_slice($o['chains'] ?? [], 0, 12));
    $topProtocols = array_map(static fn($p) => [
        'name' => $p['name'],
        'category' => $p['category'],
        'chain' => $p['chain'],
        'chains' => array_slice($p['chains'], 0, 5),
        'tvl' => $p['tvl'],
        'change1d' => (float)($p['ch1d'] ?? 0),
        'change7d' => (float)($p['ch7d'] ?? 0),
        'symbol' => $p['symbol'],
    ], array_slice($o['protocols'] ?? [], 0, 20));
    return [
        'totalDefiTvlUsd' => (float)($o['totalTvl'] ?? 0),
        'topChains' => $topChains,
        'topProtocols' => $topProtocols,
        'updatedAt' => (string)($o['updatedAt'] ?? gmdate('c')),
        'source' => 'DefiLlama',
    ];
}
