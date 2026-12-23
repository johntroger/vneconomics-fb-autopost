<?php
/**
 * Trang Dự báo (/du-bao/): xác suất thật từ các thị trường dự báo thế giới và chỉ báo thật để đối chiếu
 * với các kèo mô phỏng (token testnet, 0 đồng) của VNEconomics.
 *
 * Nguồn keyless (kiểm 19/12/2026 bằng trình duyệt):
 *   - Polymarket Gamma  gamma-api.polymarket.com/events?tag_slug=economy&active=true&closed=false&order=volume
 *                       (mỗi sự kiện có nhiều "market" Yes/No; giá Yes 0–1 = xác suất, bestBid/bestAsk, oneDayPriceChange)
 *   - Kalshi            api.elections.kalshi.com/trade-api/v2/events?series_ticker=KXFED&status=open&with_nested_markets=true
 *                       (thang "trần lãi suất Fed > k%" sau từng cuộc họp FOMC, đơn vị đô la 0–1)
 *
 * Chỉ báo thật (BTC, VN-Index, vàng SJC, USD/VND Vietcombank, EUA, lãi suất tái cấp vốn NHNN) đọc lại
 * từ bộ nhớ đệm của các trang thị trường khác, không gọi thêm nguồn mới.
 *
 * Polymarket có cả thể thao, bầu cử, chiến sự: chỉ lấy các nhóm kinh tế, tài chính, crypto, hàng hóa,
 * AI và loại các tiêu đề nhạy cảm (chiến tranh, lãnh đạo, tội phạm). Kèo theo ngày/tuần cũng bị loại.
 *
 * Feed (api/market_feed.php): ?feed=predictions_live → { world, fedPath, anchors, updatedAt }
 */

require_once __DIR__ . '/defi_onchain.php';

const VNE_PRED_WORLD_TTL = 600;
const VNE_PRED_ANCHOR_TTL = 60;
const VNE_PRED_POLY_BASE = 'https://gamma-api.polymarket.com/events';
const VNE_PRED_KALSHI_BASE = 'https://api.elections.kalshi.com/trade-api/v2/events';

/** Polymarket tag → nhóm hiển thị trên trang. Thứ tự là thứ tự ưu tiên khi một sự kiện có nhiều tag. */
const VNE_PRED_TAG_GROUPS = [
    'crypto' => 'crypto',
    'bitcoin' => 'crypto',
    'ethereum' => 'crypto',
    'commodities' => 'commodities',
    'gold' => 'commodities',
    'oil' => 'commodities',
    'fed' => 'macro',
    'fed-rates' => 'macro',
    'economy' => 'macro',
    'inflation' => 'macro',
    'tariffs' => 'trade',
    'trade' => 'trade',
    'ai' => 'ai-tech',
    'tech' => 'ai-tech',
    'stocks' => 'markets',
    'finance' => 'markets',
];

/** Tag được gọi (mỗi tag một request). */
const VNE_PRED_FETCH_TAGS = ['economy', 'fed', 'inflation', 'crypto', 'commodities', 'tariffs', 'ai', 'stocks', 'finance'];

const VNE_PRED_EXCLUDED_TAGS = [
    'sports', 'politics', 'elections', 'geopolitics', 'world', 'middle-east', 'ukraine', 'russia', 'iran', 'israel',
    'taiwan', 'pop-culture', 'culture', 'mentions', 'celebrities', 'nba', 'nfl', 'soccer', 'esports',
];

/** Tiêu đề nhạy cảm hoặc không hợp một trang kinh tế học thuật. */
const VNE_PRED_EXCLUDED_TITLE = '/\b(invade|invasion|war|military|clash|ceasefire|regime|nuclear|uranium|blockade|strike on|leader|president|prime minister|election|assassin|charged|indicted|arrest|jail|prison|bankrupt|out as|out of|out from|dies?|death|satoshi|kim jong|putin|hamas|hezbollah)\b/i';

/** Kèo ngắn theo ngày/tuần: nhiễu, hết hạn trước khi người đọc kịp xem. */
const VNE_PRED_SHORT_TERM_TITLE = '/(\bon (january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2}\b|\bweek of\b|up or down|\b(january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2}\s*[-–]\s*\d{1,2}\b|\bdaily\b|\btoday\b)/i';

/* ───────────────────────────── Parsers (pure, unit-tested) ───────────────────────────── */

function vnePredNum($v): ?float {
    if ($v === null || $v === '') return null;
    return is_numeric($v) ? (float)$v : null;
}

/** Polymarket trả mảng dưới dạng chuỗi JSON ("[\"Yes\", \"No\"]"). */
function vnePredJsonList($v): array {
    if (is_array($v)) return $v;
    if (!is_string($v) || $v === '') return [];
    $d = json_decode($v, true);
    return is_array($d) ? $d : [];
}

/**
 * Xác suất hiển thị như Polymarket: điểm giữa bid/ask khi chênh lệch ≤ 10 xu, nếu không thì giá khớp cuối,
 * cuối cùng là outcomePrices[0]. Trả 0–1 hoặc null.
 */
function vnePredMarketProb(array $m): ?float {
    $bid = vnePredNum($m['bestBid'] ?? null);
    $ask = vnePredNum($m['bestAsk'] ?? null);
    if ($bid !== null && $ask !== null && $ask > 0 && $ask >= $bid && ($ask - $bid) <= 0.1) {
        return round(($bid + $ask) / 2, 4);
    }
    $last = vnePredNum($m['lastTradePrice'] ?? null);
    if ($last !== null && $last > 0) return round($last, 4);
    $prices = vnePredJsonList($m['outcomePrices'] ?? null);
    $p0 = vnePredNum($prices[0] ?? null);
    return $p0 === null ? null : round($p0, 4);
}

function vnePredGroupForTags(array $tagSlugs, string $fallback = 'macro'): string {
    foreach (VNE_PRED_TAG_GROUPS as $tag => $group) {
        if (in_array($tag, $tagSlugs, true)) return $group;
    }
    return $fallback;
}

/**
 * Một sự kiện Gamma → dạng gọn cho trang. Trả null nếu sự kiện bị loại (đã đóng, sắp hết hạn trong 36 giờ,
 * nhạy cảm, kèo ngắn hạn, không có thị trường còn mở).
 */
function vnePredParsePolyEvent(array $e, int $now, string $fallbackGroup = 'macro'): ?array {
    $slug = (string)($e['slug'] ?? '');
    $title = trim((string)($e['title'] ?? ''));
    if ($slug === '' || $title === '') return null;
    if (!empty($e['closed']) || (isset($e['active']) && !$e['active'])) return null;
    $tags = [];
    foreach ((is_array($e['tags'] ?? null) ? $e['tags'] : []) as $t) {
        $s = strtolower((string)(is_array($t) ? ($t['slug'] ?? '') : $t));
        if ($s !== '') $tags[] = $s;
    }
    foreach ($tags as $t) if (in_array($t, VNE_PRED_EXCLUDED_TAGS, true)) return null;
    if (preg_match(VNE_PRED_EXCLUDED_TITLE, $title) || preg_match(VNE_PRED_SHORT_TERM_TITLE, $title)) return null;
    $endTs = strtotime((string)($e['endDate'] ?? '')) ?: 0;
    if ($endTs > 0 && $endTs < $now + 36 * 3600) return null;

    $markets = is_array($e['markets'] ?? null) ? $e['markets'] : [];
    $outcomes = [];
    if (count($markets) === 1) {
        $m = $markets[0];
        $labels = vnePredJsonList($m['outcomes'] ?? null);
        $prices = vnePredJsonList($m['outcomePrices'] ?? null);
        $isYesNo = count($labels) === 2 && strcasecmp((string)$labels[0], 'Yes') === 0;
        if ($isYesNo) {
            $p = vnePredMarketProb($m);
            if ($p !== null) $outcomes[] = ['label' => 'Yes', 'prob' => $p, 'ch1d' => vnePredNum($m['oneDayPriceChange'] ?? null), 'ch1w' => vnePredNum($m['oneWeekPriceChange'] ?? null)];
        } else {
            foreach ($labels as $i => $lab) {
                $p = vnePredNum($prices[$i] ?? null);
                if ($p !== null) $outcomes[] = ['label' => (string)$lab, 'prob' => round($p, 4), 'ch1d' => null, 'ch1w' => null];
            }
        }
    } else {
        foreach ($markets as $m) {
            if (!is_array($m) || !empty($m['closed']) || (isset($m['active']) && !$m['active'])) continue;
            $p = vnePredMarketProb($m);
            if ($p === null) continue;
            $label = trim((string)($m['groupItemTitle'] ?? ''));
            if ($label === '') $label = trim((string)($m['question'] ?? ''));
            if ($label === '') continue;
            $outcomes[] = ['label' => $label, 'prob' => $p, 'ch1d' => vnePredNum($m['oneDayPriceChange'] ?? null), 'ch1w' => vnePredNum($m['oneWeekPriceChange'] ?? null)];
        }
        usort($outcomes, static fn($a, $b) => $b['prob'] <=> $a['prob']);
    }
    if (!$outcomes) return null;
    $isBinary = count($outcomes) === 1 && $outcomes[0]['label'] === 'Yes';
    // Gần như đã ngã ngũ (≥ 98,5%) và còn dưới 3 tuần: không còn gì để theo dõi.
    $top = $isBinary ? max($outcomes[0]['prob'], 1 - $outcomes[0]['prob']) : $outcomes[0]['prob'];
    if ($top >= 0.985 && $endTs > 0 && $endTs < $now + 21 * 86400) return null;
    return [
        'id' => 'pm:' . $slug,
        'source' => 'Polymarket',
        'slug' => $slug,
        'title' => $title,
        'group' => vnePredGroupForTags($tags, $fallbackGroup),
        'kind' => $isBinary ? 'binary' : 'multi',
        'endDate' => $endTs > 0 ? gmdate('Y-m-d', $endTs) : '',
        'volume' => round((float)(vnePredNum($e['volume'] ?? null) ?? 0)),
        'volume24h' => round((float)(vnePredNum($e['volume24hr'] ?? null) ?? 0)),
        'liquidity' => round((float)(vnePredNum($e['liquidity'] ?? null) ?? 0)),
        'outcomeCount' => count($outcomes),
        'outcomes' => array_slice($outcomes, 0, 8),
        'url' => 'https://polymarket.com/event/' . rawurlencode($slug),
    ];
}

/**
 * Gộp danh sách sự kiện từ nhiều tag: bỏ trùng, giữ tối đa $perGroup sự kiện khối lượng lớn nhất mỗi nhóm.
 * $byTag: tag => mảng sự kiện thô.
 */
function vnePredMergePoly(array $byTag, int $now, int $perGroup = 10): array {
    $seen = [];
    $all = [];
    foreach ($byTag as $tag => $events) {
        if (!is_array($events)) continue;
        $fallback = VNE_PRED_TAG_GROUPS[$tag] ?? 'macro';
        foreach ($events as $e) {
            if (!is_array($e)) continue;
            $row = vnePredParsePolyEvent($e, $now, $fallback);
            if ($row === null || isset($seen[$row['slug']])) continue;
            $seen[$row['slug']] = true;
            $all[] = $row;
        }
    }
    usort($all, static fn($a, $b) => $b['volume'] <=> $a['volume']);
    $count = [];
    $out = [];
    foreach ($all as $row) {
        $g = $row['group'];
        $count[$g] = ($count[$g] ?? 0) + 1;
        if ($count[$g] <= $perGroup) $out[] = $row;
    }
    return $out;
}

/** Giá một thị trường Kalshi (đô la 0–1): điểm giữa bid/ask khi chênh ≤ 10 xu, nếu không thì giá cuối. */
function vnePredKalshiProb(array $m): ?float {
    $bid = vnePredNum($m['yes_bid_dollars'] ?? null);
    $ask = vnePredNum($m['yes_ask_dollars'] ?? null);
    if ($bid !== null && $ask !== null && $ask > 0 && $ask >= $bid && ($ask - $bid) <= 0.1) return ($bid + $ask) / 2;
    $last = vnePredNum($m['last_price_dollars'] ?? null);
    return $last;
}

/**
 * Thang Kalshi KXFED "trần lãi suất > k%" của một cuộc họp → phân phối theo mức trần và giá trị kỳ vọng.
 * P(>k) được ép không tăng theo k; xác suất mức trần k+0,25 = P(>k) − P(>k+0,25), chuẩn hóa tổng = 1.
 */
function vnePredParseKalshiFedEvent(array $e): ?array {
    $ladder = [];
    foreach ((is_array($e['markets'] ?? null) ? $e['markets'] : []) as $m) {
        if (!is_array($m)) continue;
        if (($m['strike_type'] ?? 'greater') !== 'greater') continue;
        $k = vnePredNum($m['floor_strike'] ?? null);
        $p = vnePredKalshiProb($m);
        if ($k === null || $p === null) continue;
        $ladder[(string)round($k, 2)] = ['k' => round($k, 2), 'p' => max(0.0, min(1.0, $p)), 'vol' => (float)(vnePredNum($m['volume_fp'] ?? null) ?? 0)];
    }
    if (count($ladder) < 3) return null;
    usort($ladder, static fn($a, $b) => $a['k'] <=> $b['k']);
    $prev = 1.0;
    foreach ($ladder as &$row) {
        $row['p'] = min($prev, $row['p']);
        $prev = $row['p'];
    }
    unset($row);
    if ($ladder[0]['k'] > 0.001) return null; // thang phải bắt đầu từ 0% để cộng được kỳ vọng
    $weighted = 0.0;
    $total = 0.0;
    $dist = [];
    $n = count($ladder);
    for ($i = 0; $i < $n; $i++) {
        // Mức trần = k_i + 0,25 với xác suất P(>k_i) − P(>k_{i+1}); chuẩn hóa vì giá giữa ở đáy thang chỉ ~0,995.
        $next = $i + 1 < $n ? $ladder[$i + 1]['p'] : 0.0;
        $mass = max(0.0, $ladder[$i]['p'] - $next);
        $upper = round($ladder[$i]['k'] + 0.25, 2);
        $weighted += $upper * $mass;
        $total += $mass;
        if ($mass >= 0.03) $dist[] = ['upper' => $upper, 'prob' => $mass];
    }
    if ($total <= 0) return null;
    $expected = $weighted / $total;
    foreach ($dist as &$d) $d['prob'] = round($d['prob'] / $total, 4);
    unset($d);
    $mode = null;
    foreach ($dist as $d) if ($mode === null || $d['prob'] > $mode['prob']) $mode = $d;
    $dateTs = strtotime((string)($e['strike_date'] ?? '')) ?: 0;
    if ($dateTs === 0) {
        foreach ((is_array($e['markets'] ?? null) ? $e['markets'] : []) as $m) {
            $dateTs = strtotime((string)($m['close_time'] ?? '')) ?: 0;
            if ($dateTs) break;
        }
    }
    return [
        'ticker' => (string)($e['event_ticker'] ?? ''),
        'date' => $dateTs ? gmdate('Y-m-d', $dateTs) : '',
        'expectedUpper' => round($expected, 3),
        'mostLikelyUpper' => $mode['upper'] ?? null,
        'mostLikelyProb' => $mode['prob'] ?? null,
        'distribution' => $dist,
        'url' => 'https://kalshi.com/markets/kxfed',
    ];
}

/** Danh sách sự kiện KXFED → các cuộc họp sắp tới, theo ngày tăng dần. */
function vnePredParseKalshiFed(array $resp, int $now, int $limit = 4): array {
    $out = [];
    foreach ((is_array($resp['events'] ?? null) ? $resp['events'] : []) as $e) {
        if (!is_array($e)) continue;
        $row = vnePredParseKalshiFedEvent($e);
        if ($row === null || $row['date'] === '') continue;
        if (strtotime($row['date'] . 'T23:59:59Z') < $now) continue;
        $out[] = $row;
    }
    usort($out, static fn($a, $b) => strcmp($a['date'], $b['date']));
    return array_slice($out, 0, $limit);
}

/* ───────────────────────────── Builders (network + cache) ───────────────────────────── */

function vneGetPredictionWorld(bool $allowNetwork = true): array {
    $data = vneDefiCached('pred_world_v1', VNE_PRED_WORLD_TTL, $allowNetwork, static function () {
        $reqs = [];
        foreach (VNE_PRED_FETCH_TAGS as $tag) {
            $reqs['pm_' . $tag] = VNE_PRED_POLY_BASE . '?limit=25&active=true&closed=false&archived=false&order=volume&ascending=false&tag_slug=' . rawurlencode($tag);
        }
        $reqs['kalshi_fed'] = VNE_PRED_KALSHI_BASE . '?status=open&series_ticker=KXFED&with_nested_markets=true&limit=8';
        $raw = vneDefiFetchMany($reqs, 20);
        $byTag = [];
        foreach (VNE_PRED_FETCH_TAGS as $tag) {
            $d = vneDefiDecode($raw['pm_' . $tag] ?? null);
            if (is_array($d)) $byTag[$tag] = $d;
        }
        $now = time();
        $events = vnePredMergePoly($byTag, $now);
        $kalshi = vneDefiDecode($raw['kalshi_fed'] ?? null);
        $fedPath = is_array($kalshi) ? vnePredParseKalshiFed($kalshi, $now) : [];
        if (!$events && !$fedPath) return null;
        return [
            'events' => $events,
            'fedPath' => $fedPath,
            'sources' => [
                'polymarket' => count($events) > 0,
                'kalshi' => count($fedPath) > 0,
            ],
            'updatedAt' => gmdate('c'),
        ];
    });
    return is_array($data) ? $data : ['events' => [], 'fedPath' => [], 'sources' => ['polymarket' => false, 'kalshi' => false], 'live' => false, 'updatedAt' => ''];
}

/** Chỉ báo thật để đối chiếu các kèo mô phỏng. Mỗi nguồn hỏng thì để null, không làm hỏng cả feed. */
function vneGetPredictionAnchors(bool $allowNetwork = true): array {
    $cached = vneCacheGet('pred_anchors_v1', VNE_PRED_ANCHOR_TTL, 'market');
    if (is_array($cached)) return $cached;
    $a = ['btc' => null, 'eth' => null, 'vnindex' => null, 'sjcSell' => null, 'usdVcbSell' => null, 'eua' => null, 'sbvRefinancing' => null, 'imfVn' => null];
    try {
        $cm = vneGetCryptoMarkets($allowNetwork);
        foreach ((is_array($cm['coins'] ?? null) ? $cm['coins'] : []) as $c) {
            if (($c['id'] ?? '') === 'bitcoin' && (float)($c['price'] ?? 0) > 0) $a['btc'] = ['value' => (float)$c['price'], 'ch24h' => $c['ch24h'] ?? null];
            if (($c['id'] ?? '') === 'ethereum' && (float)($c['price'] ?? 0) > 0) $a['eth'] = ['value' => (float)$c['price'], 'ch24h' => $c['ch24h'] ?? null];
        }
    } catch (Throwable $e) {}
    try {
        $sb = vneGetStockBoard($allowNetwork);
        foreach ((is_array($sb['indices'] ?? null) ? $sb['indices'] : []) as $i) {
            if (($i['symbol'] ?? '') === 'VNINDEX' && (float)($i['value'] ?? 0) > 0) $a['vnindex'] = ['value' => (float)$i['value'], 'ch24h' => $i['pct'] ?? null];
        }
    } catch (Throwable $e) {}
    try {
        $dg = vneGetDomesticGoldBrands($allowNetwork);
        $sjc = vneFindGoldItem(is_array($dg['brands'] ?? null) ? $dg['brands'] : [], 'sjc', 'bar');
        if ($sjc && (float)($sjc['sellVnd'] ?? 0) > 0) $a['sjcSell'] = ['value' => (float)$sjc['sellVnd'], 'ch24h' => null];
    } catch (Throwable $e) {}
    try {
        $fx = vneGetFxBanks($allowNetwork);
        foreach ((is_array($fx['banks'] ?? null) ? $fx['banks'] : []) as $b) {
            if (($b['id'] ?? '') === 'vcb') {
                $sell = (float)($b['rates']['USD']['sell'] ?? 0);
                if ($sell > 0) $a['usdVcbSell'] = ['value' => $sell, 'ch24h' => null];
            }
        }
    } catch (Throwable $e) {}
    try {
        $cq = vneGetCarbonQuotes($allowNetwork);
        foreach ((is_array($cq['items'] ?? null) ? $cq['items'] : []) as $it) {
            if (($it['id'] ?? '') === 'EUA' && (float)($it['price'] ?? 0) > 0) {
                $prev = (float)($it['prevClose'] ?? 0);
                $a['eua'] = ['value' => (float)$it['price'], 'ch24h' => $prev > 0 ? round(((float)$it['price'] - $prev) / $prev * 100, 2) : null];
                break;
            }
        }
    } catch (Throwable $e) {}
    try {
        $sbv = vneGetSbvRates($allowNetwork);
        foreach ((is_array($sbv['policy'] ?? null) ? $sbv['policy'] : []) as $p) {
            if (($p['id'] ?? '') === 'refinancing' && isset($p['rate'])) $a['sbvRefinancing'] = ['value' => (float)$p['rate'], 'ch24h' => null];
        }
    } catch (Throwable $e) {}
    try {
        // Chỉ đọc bộ nhớ đệm của trang Vĩ mô (gọi IMF + World Bank mất 10–15 giây).
        $mv = vneGetMacroVn(false);
        $gdp = $mv['imf']['NGDP_RPCH']['countries']['VNM'] ?? null;
        $cpi = $mv['imf']['PCPIPCH']['countries']['VNM'] ?? null;
        if (is_array($gdp)) {
            $y = (int)gmdate('Y');
            $a['imfVn'] = [
                'weo' => (string)($mv['weo'] ?? ''),
                'gdp' => [(string)$y => $gdp[(string)$y] ?? null, (string)($y + 1) => $gdp[(string)($y + 1)] ?? null],
                'cpi' => is_array($cpi) ? [(string)$y => $cpi[(string)$y] ?? null, (string)($y + 1) => $cpi[(string)($y + 1)] ?? null] : null,
            ];
        }
    } catch (Throwable $e) {}
    $a['updatedAt'] = gmdate('c');
    $hasAny = false;
    foreach ($a as $k => $v) if ($k !== 'updatedAt' && $v !== null) $hasAny = true;
    if ($hasAny) vneCacheSet('pred_anchors_v1', $a, 'market', VNE_PRED_ANCHOR_TTL);
    return $a;
}

function vneGetPredictionsLive(bool $allowNetwork = true): array {
    $world = vneGetPredictionWorld($allowNetwork);
    return [
        'world' => $world['events'] ?? [],
        'fedPath' => $world['fedPath'] ?? [],
        'sources' => $world['sources'] ?? [],
        'worldLive' => (bool)($world['live'] ?? false),
        'worldUpdatedAt' => (string)($world['updatedAt'] ?? ''),
        'anchors' => vneGetPredictionAnchors($allowNetwork),
        'updatedAt' => gmdate('c'),
    ];
}
