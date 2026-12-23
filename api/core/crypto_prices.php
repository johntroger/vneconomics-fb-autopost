<?php
/**
 * GIÁ CRYPTO: BẢNG TOP 100, LỊCH SỬ GIÁ, USDT/VND (dùng chung cho market_feed.php và ssr_render.php)
 *
 * Nguồn miễn phí, không cần khóa:
 *   - CoinGecko keyless  GET https://api.coingecko.com/api/v3/coins/markets
 *       (top 100 theo vốn hóa, sparkline 7 ngày, % 1h/24h/7d/30d/1y). Giới hạn khoảng 5 lượt/phút
 *       cho mỗi IP, nên máy chủ chỉ gọi tối đa 1 lần mỗi 5 phút và giữ bản tốt gần nhất 3 ngày.
 *       Bắt buộc ghi nguồn CoinGecko khi hiển thị (trang có dòng "Dữ liệu: CoinGecko").
 *   - Binance           GET https://api.binance.com/api/v3/klines   (nến cho biểu đồ từng đồng)
 *                       GET https://api.binance.com/api/v3/ticker/24hr (dự phòng khi CoinGecko lỗi)
 *   - Binance P2P       POST https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search
 *       (giá USDT/VND người Việt mua bán thực tế; API không chính thức, lỗi thì trang ẩn số này)
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_CRYPTO_MARKETS_TTL = 300;
const VNE_CRYPTO_LAST_GOOD_TTL = 259200; // 3 ngày
const VNE_CRYPTO_RANGES = [
    '1d' => ['interval' => '15m', 'limit' => 96, 'ttl' => 120, 'days' => 1],
    '7d' => ['interval' => '1h', 'limit' => 168, 'ttl' => 600, 'days' => 7],
    '30d' => ['interval' => '4h', 'limit' => 180, 'ttl' => 1800, 'days' => 30],
    '90d' => ['interval' => '12h', 'limit' => 180, 'ttl' => 3600, 'days' => 90],
    '365d' => ['interval' => '1d', 'limit' => 365, 'ttl' => 7200, 'days' => 365],
];

/** Đồng dự phòng khi CoinGecko lỗi: chỉ có giá Binance, không có vốn hóa. */
const VNE_CRYPTO_FALLBACK_COINS = [
    ['bitcoin', 'BTC', 'Bitcoin'], ['ethereum', 'ETH', 'Ethereum'], ['binancecoin', 'BNB', 'BNB'],
    ['solana', 'SOL', 'Solana'], ['ripple', 'XRP', 'XRP'], ['dogecoin', 'DOGE', 'Dogecoin'],
    ['cardano', 'ADA', 'Cardano'], ['tron', 'TRX', 'TRON'], ['chainlink', 'LINK', 'Chainlink'],
    ['avalanche-2', 'AVAX', 'Avalanche'], ['sui', 'SUI', 'Sui'], ['stellar', 'XLM', 'Stellar'],
    ['the-open-network', 'TON', 'Toncoin'], ['shiba-inu', 'SHIB', 'Shiba Inu'], ['hedera-hashgraph', 'HBAR', 'Hedera'],
    ['litecoin', 'LTC', 'Litecoin'], ['polkadot', 'DOT', 'Polkadot'], ['bitcoin-cash', 'BCH', 'Bitcoin Cash'],
    ['uniswap', 'UNI', 'Uniswap'], ['near', 'NEAR', 'NEAR Protocol'], ['aptos', 'APT', 'Aptos'],
    ['pepe', 'PEPE', 'Pepe'], ['aave', 'AAVE', 'Aave'], ['internet-computer', 'ICP', 'Internet Computer'],
    ['ethereum-classic', 'ETC', 'Ethereum Classic'], ['render-token', 'RENDER', 'Render'], ['arbitrum', 'ARB', 'Arbitrum'],
    ['filecoin', 'FIL', 'Filecoin'], ['cosmos', 'ATOM', 'Cosmos Hub'], ['optimism', 'OP', 'Optimism'],
];

function vneCryptoHttp(string $url, ?string $jsonBody = null, int $timeout = 8): ?string {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $headers = ['Accept: application/json'];
        $opts = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; VNEconomics-MarketBot/1.2; +https://vneconomics.com)',
            CURLOPT_SSL_VERIFYPEER => true,
        ];
        if ($jsonBody !== null) {
            $opts[CURLOPT_POST] = true;
            $opts[CURLOPT_POSTFIELDS] = $jsonBody;
            $headers[] = 'Content-Type: application/json';
        }
        $opts[CURLOPT_HTTPHEADER] = $headers;
        curl_setopt_array($ch, $opts);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return ($body !== false && $code >= 200 && $code < 400) ? (string)$body : null;
    }
    $http = [
        'timeout' => $timeout,
        'header' => "User-Agent: VNEconomics-MarketBot/1.2\r\nAccept: application/json\r\n",
    ];
    if ($jsonBody !== null) {
        $http['method'] = 'POST';
        $http['header'] .= "Content-Type: application/json\r\n";
        $http['content'] = $jsonBody;
    }
    $body = @file_get_contents($url, false, stream_context_create(['http' => $http]));
    return $body !== false ? $body : null;
}

function vneCryptoJson(string $url, ?string $jsonBody = null, int $timeout = 8): ?array {
    $raw = vneCryptoHttp($url, $jsonBody, $timeout);
    if ($raw === null) return null;
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

/** Làm tròn giữ 6 chữ số có nghĩa để JSON gọn mà vẫn đúng với coin giá rất nhỏ (PEPE, SHIB). */
function vneCryptoSig($v, int $digits = 6): float {
    $f = (float)$v;
    if ($f == 0.0 || !is_finite($f)) return 0.0;
    $mag = (int)floor(log10(abs($f)));
    $dec = max(0, $digits - 1 - $mag);
    return round($f, min(12, $dec));
}

function vneCryptoNum($v): ?float {
    if ($v === null || $v === '') return null;
    $f = (float)$v;
    return is_finite($f) ? $f : null;
}

/** Chuẩn hóa một dòng /coins/markets của CoinGecko. */
function vneNormalizeGeckoCoin(array $c): ?array {
    $id = (string)($c['id'] ?? '');
    $symbol = strtoupper((string)($c['symbol'] ?? ''));
    $price = vneCryptoNum($c['current_price'] ?? null);
    if ($id === '' || $symbol === '' || $price === null) return null;

    $spark = [];
    $raw = $c['sparkline_in_7d']['price'] ?? [];
    if (is_array($raw) && count($raw) > 0) {
        $n = count($raw);
        $step = max(1, (int)floor($n / 42));
        for ($i = 0; $i < $n; $i += $step) {
            $spark[] = vneCryptoSig($raw[$i], 5);
        }
        $last = vneCryptoSig($raw[$n - 1], 5);
        if (end($spark) !== $last) $spark[] = $last;
    }

    return [
        'id' => $id,
        'symbol' => $symbol,
        'name' => (string)($c['name'] ?? $symbol),
        'image' => (string)($c['image'] ?? ''),
        'rank' => (int)($c['market_cap_rank'] ?? 0),
        'price' => vneCryptoSig($price, 7),
        'marketCap' => (float)($c['market_cap'] ?? 0),
        'fdv' => (float)($c['fully_diluted_valuation'] ?? 0),
        'volume24h' => (float)($c['total_volume'] ?? 0),
        'high24h' => vneCryptoSig($c['high_24h'] ?? 0, 7),
        'low24h' => vneCryptoSig($c['low_24h'] ?? 0, 7),
        'ch1h' => vneCryptoNum($c['price_change_percentage_1h_in_currency'] ?? null),
        'ch24h' => vneCryptoNum($c['price_change_percentage_24h_in_currency'] ?? ($c['price_change_percentage_24h'] ?? null)),
        'ch7d' => vneCryptoNum($c['price_change_percentage_7d_in_currency'] ?? null),
        'ch30d' => vneCryptoNum($c['price_change_percentage_30d_in_currency'] ?? null),
        'ch1y' => vneCryptoNum($c['price_change_percentage_1y_in_currency'] ?? null),
        'circulating' => (float)($c['circulating_supply'] ?? 0),
        'totalSupply' => (float)($c['total_supply'] ?? 0),
        'maxSupply' => vneCryptoNum($c['max_supply'] ?? null),
        'ath' => vneCryptoSig($c['ath'] ?? 0, 7),
        'athChangePct' => vneCryptoNum($c['ath_change_percentage'] ?? null),
        'athDate' => (string)($c['ath_date'] ?? ''),
        'spark' => $spark,
    ];
}

function vneFetchGeckoMarkets(): ?array {
    $url = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc'
        . '&per_page=100&page=1&sparkline=true&price_change_percentage=1h%2C24h%2C7d%2C30d%2C1y';
    $rows = vneCryptoJson($url, null, 10);
    if (!is_array($rows) || !isset($rows[0])) return null;
    $coins = [];
    foreach ($rows as $row) {
        if (!is_array($row)) continue;
        $n = vneNormalizeGeckoCoin($row);
        if ($n) $coins[] = $n;
    }
    return count($coins) >= 20 ? $coins : null;
}

/** Dự phòng: giá 24h từ Binance cho khoảng 30 đồng lớn (không có vốn hóa, sparkline). */
function vneFetchBinanceFallbackCoins(): ?array {
    $symbols = array_map(static fn($c) => $c[1] . 'USDT', VNE_CRYPTO_FALLBACK_COINS);
    $rows = vneCryptoJson('https://api.binance.com/api/v3/ticker/24hr?symbols=' . urlencode(json_encode($symbols)), null, 8);
    if (!is_array($rows)) return null;
    $bySymbol = [];
    foreach ($rows as $r) {
        if (isset($r['symbol'])) $bySymbol[$r['symbol']] = $r;
    }
    $coins = [];
    foreach (VNE_CRYPTO_FALLBACK_COINS as $i => [$id, $sym, $name]) {
        $r = $bySymbol[$sym . 'USDT'] ?? null;
        if (!$r) continue;
        $coins[] = [
            'id' => $id, 'symbol' => $sym, 'name' => $name, 'image' => '', 'rank' => $i + 1,
            'price' => vneCryptoSig($r['lastPrice'] ?? 0, 7),
            'marketCap' => 0.0, 'fdv' => 0.0,
            'volume24h' => (float)($r['quoteVolume'] ?? 0),
            'high24h' => vneCryptoSig($r['highPrice'] ?? 0, 7),
            'low24h' => vneCryptoSig($r['lowPrice'] ?? 0, 7),
            'ch1h' => null, 'ch24h' => vneCryptoNum($r['priceChangePercent'] ?? null),
            'ch7d' => null, 'ch30d' => null, 'ch1y' => null,
            'circulating' => 0.0, 'totalSupply' => 0.0, 'maxSupply' => null,
            'ath' => 0.0, 'athChangePct' => null, 'athDate' => '', 'spark' => [],
        ];
    }
    return count($coins) > 0 ? $coins : null;
}

/** Trung vị giá của 10 quảng cáo P2P đầu tiên cho một chiều mua/bán. */
function vneFetchP2pSide(string $tradeType): ?array {
    $body = json_encode([
        'asset' => 'USDT', 'fiat' => 'VND', 'merchantCheck' => false, 'page' => 1, 'rows' => 10,
        'payTypes' => [], 'publisherType' => null, 'tradeType' => $tradeType,
    ]);
    $res = vneCryptoJson('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', $body, 8);
    $prices = [];
    foreach (($res['data'] ?? []) as $row) {
        $p = (float)($row['adv']['price'] ?? 0);
        if ($p > 10000 && $p < 100000) $prices[] = $p;
    }
    if (count($prices) < 3) return null;
    sort($prices);
    $mid = intdiv(count($prices), 2);
    $median = count($prices) % 2 ? $prices[$mid] : ($prices[$mid - 1] + $prices[$mid]) / 2;
    return ['median' => round($median), 'best' => $tradeType === 'BUY' ? $prices[0] : end($prices), 'count' => count($prices)];
}

function vneGetUsdtVnd(bool $allowNetwork = true): ?array {
    $cached = vneCacheGet('crypto_usdt_vnd_v1', VNE_CRYPTO_MARKETS_TTL, 'market');
    if (is_array($cached)) return $cached;
    if ($allowNetwork) {
        // BUY: giá người dùng trả để mua USDT; SELL: giá người dùng nhận khi bán USDT
        $buy = vneFetchP2pSide('BUY');
        $sell = vneFetchP2pSide('SELL');
        if ($buy && $sell) {
            $payload = [
                'buy' => $buy['median'],
                'sell' => $sell['median'],
                'updatedAt' => gmdate('c'),
                'source' => 'Binance P2P',
                'stale' => false,
            ];
            vneCacheSet('crypto_usdt_vnd_v1', $payload, 'market', VNE_CRYPTO_MARKETS_TTL);
            vneCacheSet('crypto_usdt_vnd_last', $payload, 'market', 86400);
            return $payload;
        }
    }
    $last = vneCacheGet('crypto_usdt_vnd_last', 86400, 'market');
    if (is_array($last)) {
        $last['stale'] = true;
        return $last;
    }
    return null;
}

/**
 * Bảng top 100 đồng. $allowNetwork=false (SSR) chỉ đọc cache, không gọi mạng.
 * Trả về: coins[], usdtVnd, updatedAt, source, stale, partial (true khi chỉ có dữ liệu dự phòng Binance).
 */
function vneGetCryptoMarkets(bool $allowNetwork = true): array {
    $cached = vneCacheGet('crypto_markets_v1', VNE_CRYPTO_MARKETS_TTL, 'market');
    if (is_array($cached) && !empty($cached['coins'])) {
        $cached['usdtVnd'] = vneGetUsdtVnd($allowNetwork);
        return $cached;
    }

    $coins = $allowNetwork ? vneFetchGeckoMarkets() : null;
    if ($coins) {
        $payload = [
            'coins' => $coins,
            'updatedAt' => gmdate('c'),
            'source' => 'CoinGecko',
            'stale' => false,
            'partial' => false,
        ];
        vneCacheSet('crypto_markets_v1', $payload, 'market', VNE_CRYPTO_MARKETS_TTL);
        vneCacheSet('crypto_markets_last', $payload, 'market', VNE_CRYPTO_LAST_GOOD_TTL);
        $payload['usdtVnd'] = vneGetUsdtVnd($allowNetwork);
        return $payload;
    }

    $last = vneCacheGet('crypto_markets_last', VNE_CRYPTO_LAST_GOOD_TTL, 'market');
    if (is_array($last) && !empty($last['coins'])) {
        $last['stale'] = true;
        $last['usdtVnd'] = vneGetUsdtVnd($allowNetwork);
        return $last;
    }

    $fallback = $allowNetwork ? vneFetchBinanceFallbackCoins() : null;
    return [
        'coins' => $fallback ?: [],
        'updatedAt' => gmdate('c'),
        'source' => 'Binance',
        'stale' => false,
        'partial' => true,
        'usdtVnd' => vneGetUsdtVnd($allowNetwork),
    ];
}

function vneCryptoRangeKey(string $range): string {
    return array_key_exists($range, VNE_CRYPTO_RANGES) ? $range : '7d';
}

/**
 * Lịch sử giá một đồng: nến Binance {SYMBOL}USDT; nếu Binance không niêm yết thì lấy
 * CoinGecko /coins/{id}/market_chart. points: [{t, c, h, l, v}] (t: giây, v: khối lượng USD).
 */
function vneGetCryptoHistory(string $symbol, string $range, string $geckoId = ''): array {
    $range = vneCryptoRangeKey($range);
    $spec = VNE_CRYPTO_RANGES[$range];
    $symbol = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $symbol));
    $geckoId = preg_match('/^[a-z0-9-]{1,64}$/', $geckoId) ? $geckoId : '';
    $pair = preg_match('/^[A-Z0-9]{2,12}$/', $symbol) ? $symbol . 'USDT' : '';

    $binanceKey = 'crypto_hist_v1_' . $pair . '_' . $range;
    $geckoKey = 'crypto_hist_cg_v1_' . $geckoId . '_' . $range;
    $geckoTtl = max(1800, $spec['ttl']); // CoinGecko keyless chỉ ~5 lượt/phút: giữ lâu hơn
    if ($pair !== '') {
        $cached = vneCacheGet($binanceKey, $spec['ttl'], 'market');
        if (is_array($cached) && !empty($cached['points'])) return $cached;
    }
    if ($geckoId !== '') {
        $cached = vneCacheGet($geckoKey, $geckoTtl, 'market');
        if (is_array($cached) && !empty($cached['points'])) return $cached;
    }

    $points = [];
    $source = '';
    if ($pair !== '') {
        $rows = vneCryptoJson(
            'https://api.binance.com/api/v3/klines?symbol=' . $pair . '&interval=' . $spec['interval'] . '&limit=' . $spec['limit'],
            null,
            8
        );
        if (is_array($rows) && isset($rows[0])) {
            foreach ($rows as $k) {
                if (!is_array($k) || count($k) < 8) continue;
                $points[] = [
                    't' => (int)floor(((float)$k[0]) / 1000),
                    'c' => vneCryptoSig($k[4], 7),
                    'h' => vneCryptoSig($k[2], 7),
                    'l' => vneCryptoSig($k[3], 7),
                    'v' => round((float)$k[7]),
                ];
            }
            if ($points) $source = 'Binance ' . $pair;
        }
    }

    if (!$points && $geckoId !== '') {
        $res = vneCryptoJson(
            'https://api.coingecko.com/api/v3/coins/' . $geckoId . '/market_chart?vs_currency=usd&days=' . $spec['days'],
            null,
            10
        );
        $vols = [];
        foreach (($res['total_volumes'] ?? []) as $v) {
            if (is_array($v) && count($v) >= 2) $vols[(int)floor($v[0] / 1000)] = (float)$v[1];
        }
        foreach (($res['prices'] ?? []) as $p) {
            if (!is_array($p) || count($p) < 2) continue;
            $t = (int)floor($p[0] / 1000);
            $c = vneCryptoSig($p[1], 7);
            $points[] = ['t' => $t, 'c' => $c, 'h' => $c, 'l' => $c, 'v' => round($vols[$t] ?? 0)];
        }
        if ($points) $source = 'CoinGecko';
    }

    $payload = [
        'symbol' => $symbol,
        'id' => $geckoId,
        'range' => $range,
        'points' => $points,
        'source' => $source,
        'updatedAt' => gmdate('c'),
    ];
    if ($points) {
        if ($source === 'CoinGecko') {
            vneCacheSet($geckoKey, $payload, 'market', $geckoTtl);
        } else {
            vneCacheSet($binanceKey, $payload, 'market', $spec['ttl']);
        }
    }
    return $payload;
}
