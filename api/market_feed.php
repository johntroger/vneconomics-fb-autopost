<?php
/**
 * VNECONOMICS REALTIME MARKET DATA PROXY & CACHE ENDPOINT
 * Fetches 100% free public feeds (Binance, Vietcombank XML, Open ExchangeRate,
 * Alternative.me Fear & Greed, DeFiLlama Cardano/Chains TVL, CoinGecko Global,
 * World Bank Vietnam Macro) with file-based TTL caching via api/core/cache.php.
 *
 * Actions (?feed=all|crypto|forex|gold|macro|defi|rates):
 *   - ?feed=all     : Returns bundled snapshot for Market Hub & Simulation Lab
 *   - ?feed=crypto  : Binance 24h tickers + CoinGecko global + Fear & Greed
 *   - ?feed=forex   : Vietcombank official FX XML + Open ExchangeRate cross rates
 *   - ?feed=gold    : Spot XAU (via PAXGUSDT) + VND conversion + SJC/PNJ official boards
 *   - ?feed=gold_history&days=7|30|90|365 : SJC bar/ring history + world gold converted to VND/tael
 *   - ?feed=crypto_markets : CoinGecko top 100 (sparkline 7d, 1h/24h/7d/30d/1y) + Binance P2P USDT/VND
 *   - ?feed=crypto_history&symbol=BTC&id=bitcoin&range=1d|7d|30d|90d|365d : Binance klines (CoinGecko fallback)
 *   - ?feed=fx_banks : USD & 20 ngoại tệ tại Vietcombank, BIDV, Techcombank, Eximbank + USD/VND quốc tế
 *   - ?feed=fx_history&code=USD&days=7|30|90|365 : lịch sử Vietcombank (mua TM/CK, bán) + đường quốc tế
 *   - ?feed=stock_board : VN-Index, VN30, HNX, UPCoM + bảng giá toàn bộ mã HOSE/HNX (VPS), khối ngoại
 *   - ?feed=stock_history&symbol=VNINDEX&range=1d|1w|1m|3m|6m|1y|5y : nến chỉ số/cổ phiếu (VPS, dự phòng DNSE)
 *   - ?feed=macro   : World Bank Vietnam GDP, CPI, FDI, Export/GDP
 *   - ?feed=defi    : DeFiLlama Chains TVL + Cardano top protocols
 *   - ?feed=rates   : Aggregated Vietnam bank deposit & loan reference rates
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/gold_prices.php';
require_once __DIR__ . '/core/crypto_prices.php';
require_once __DIR__ . '/core/fx_rates.php';
require_once __DIR__ . '/core/stock_prices.php';
vneBootstrapApi();
header('Cache-Control: public, max-age=60, stale-while-revalidate=120');

$feed = strtolower(trim((string)($_GET['feed'] ?? 'all')));
$allowedFeeds = ['all', 'crypto', 'crypto_markets', 'crypto_history', 'forex', 'fx_banks', 'fx_history', 'stock_board', 'stock_history', 'gold', 'gold_history', 'macro', 'defi', 'rates'];
if (!in_array($feed, $allowedFeeds, true)) {
    vneJsonError('Invalid feed parameter.', 400);
}

function vneFetchHttp(string $url, int $timeout = 8): ?string {
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_TIMEOUT => $timeout,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_USERAGENT => 'VNEconomics-MarketBot/1.0 (+https://vneconomics.com)',
            CURLOPT_SSL_VERIFYPEER => true,
        ]);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($body !== false && $code >= 200 && $code < 400) {
            return (string)$body;
        }
        return null;
    }

    $ctx = stream_context_create([
        'http' => [
            'timeout' => $timeout,
            'header' => "User-Agent: VNEconomics-MarketBot/1.0\r\n",
        ],
    ]);
    $body = @file_get_contents($url, false, $ctx);
    return $body !== false ? $body : null;
}

function vneFetchJson(string $url, int $timeout = 8): ?array {
    $raw = vneFetchHttp($url, $timeout);
    if ($raw === null) return null;
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function vneGetCryptoFeed(): array {
    $cached = vneCacheGet('market_crypto_v2', 60, 'market');
    if (is_array($cached)) {
        return $cached;
    }

    $symbols = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT', 'PAXGUSDT'];
    $query = urlencode(json_encode($symbols));
    $tickersRaw = vneFetchJson("https://api.binance.com/api/v3/ticker/24hr?symbols={$query}", 6);

    $tickers = [];
    if (is_array($tickersRaw)) {
        foreach ($tickersRaw as $row) {
            if (!isset($row['symbol'])) continue;
            $tickers[$row['symbol']] = [
                'symbol' => $row['symbol'],
                'price' => (float)($row['lastPrice'] ?? 0),
                'changePercent24h' => (float)($row['priceChangePercent'] ?? 0),
                'high24h' => (float)($row['highPrice'] ?? 0),
                'low24h' => (float)($row['lowPrice'] ?? 0),
                'quoteVolume' => (float)($row['quoteVolume'] ?? 0),
            ];
        }
    }

    $fngRaw = vneFetchJson('https://api.alternative.me/fng/?limit=31', 5);
    $fng = [];
    if (isset($fngRaw['data']) && is_array($fngRaw['data'])) {
        foreach ($fngRaw['data'] as $item) {
            $fng[] = [
                'value' => (int)($item['value'] ?? 50),
                'classification' => (string)($item['value_classification'] ?? 'Neutral'),
                'timestamp' => (int)($item['timestamp'] ?? time()),
            ];
        }
    }

    // CoinGecko keyless ~5 lượt/phút/IP: số liệu toàn cầu giữ 5 phút, lỗi thì dùng bản gần nhất (1 ngày)
    $global = vneCacheGet('crypto_global_v1', 300, 'market');
    if (!is_array($global)) {
        $globalRaw = vneFetchJson('https://api.coingecko.com/api/v3/global', 6);
        if (isset($globalRaw['data']) && is_array($globalRaw['data'])) {
            $g = $globalRaw['data'];
            $global = [
                'totalMarketCapUsd' => (float)($g['total_market_cap']['usd'] ?? 0),
                'totalVolume24hUsd' => (float)($g['total_volume']['usd'] ?? 0),
                'btcDominance' => (float)($g['market_cap_percentage']['btc'] ?? 0),
                'ethDominance' => (float)($g['market_cap_percentage']['eth'] ?? 0),
                'marketCapChange24h' => (float)($g['market_cap_change_percentage_24h_usd'] ?? 0),
                'activeCryptocurrencies' => (int)($g['active_cryptocurrencies'] ?? 0),
                'markets' => (int)($g['markets'] ?? 0),
            ];
            vneCacheSet('crypto_global_v1', $global, 'market', 300);
            vneCacheSet('crypto_global_last', $global, 'market', 86400);
        } else {
            $last = vneCacheGet('crypto_global_last', 86400, 'market');
            $global = is_array($last) ? $last : null;
        }
    }

    $payload = [
        'tickers' => $tickers,
        'fearAndGreed' => $fng,
        'global' => $global,
        'updatedAt' => gmdate('c'),
        'source' => 'Binance Public API • Alternative.me • CoinGecko',
    ];

    if (!empty($tickers)) {
        vneCacheSet('market_crypto_v2', $payload, 'market');
    }
    return $payload;
}

function vneGetForexFeed(): array {
    $cached = vneCacheGet('market_forex_v1', 300, 'market');
    if (is_array($cached)) {
        return $cached;
    }

    // 1. Vietcombank Official XML Feed
    $vcbRates = [];
    $vcbDate = '';
    $xmlStr = vneFetchHttp('https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx', 8);
    if ($xmlStr !== null && str_contains($xmlStr, '<ExrateList>')) {
        libxml_use_internal_errors(true);
        $xml = simplexml_load_string($xmlStr);
        if ($xml !== false) {
            $vcbDate = (string)($xml->DateTime ?? '');
            foreach ($xml->Exrate as $node) {
                $attrs = $node->attributes();
                $code = (string)($attrs['CurrencyCode'] ?? '');
                if ($code === '') continue;
                $buy = (float)str_replace([',', '-'], ['', '0'], (string)($attrs['Buy'] ?? '0'));
                $transfer = (float)str_replace([',', '-'], ['', '0'], (string)($attrs['Transfer'] ?? '0'));
                $sell = (float)str_replace([',', '-'], ['', '0'], (string)($attrs['Sell'] ?? '0'));
                $vcbRates[$code] = [
                    'code' => $code,
                    'name' => trim((string)($attrs['CurrencyName'] ?? $code)),
                    'buyCash' => $buy,
                    'buyTransfer' => $transfer,
                    'sell' => $sell,
                ];
            }
        }
    }

    // 2. Open ExchangeRate API (150+ currencies vs USD)
    $erRaw = vneFetchJson('https://open.er-api.com/v6/latest/USD', 6);
    $crossUsd = is_array($erRaw['rates'] ?? null) ? $erRaw['rates'] : [];

    $usdVnd = $vcbRates['USD']['sell'] ?? ($crossUsd['VND'] ?? 25450);

    $payload = [
        'usdVnd' => (float)$usdVnd,
        'vcbDate' => $vcbDate,
        'vcbRates' => array_values($vcbRates),
        'crossUsd' => $crossUsd,
        'updatedAt' => gmdate('c'),
        'source' => 'Vietcombank Official XML • Open ExchangeRate API',
    ];

    if (!empty($vcbRates) || !empty($crossUsd)) {
        vneCacheSet('market_forex_v1', $payload, 'market');
    }
    return $payload;
}

function vneGetGoldFeed(array $cryptoFeed, array $forexFeed): array {
    $cached = vneCacheGet('market_gold_v2', 120, 'market');
    if (is_array($cached)) {
        return $cached;
    }

    $xauUsd = (float)($cryptoFeed['tickers']['PAXGUSDT']['price'] ?? 2650.0);
    $xauChange = (float)($cryptoFeed['tickers']['PAXGUSDT']['changePercent24h'] ?? 0.0);
    $usdVnd = (float)($forexFeed['usdVnd'] ?? 25450.0);

    // 1 luong (tael) = 37.5g = 1.20565303 troy oz
    $globalVndPerTael = round($xauUsd * VNE_TAEL_TO_OZ * $usdVnd);

    // Bảng giá trong nước chính thức: SJC + PNJ (xem api/core/gold_prices.php)
    $domestic = vneGetDomesticGoldBrands(true);
    $brands = is_array($domestic['brands'] ?? null) ? $domestic['brands'] : [];

    $sjcBar = vneFindGoldItem($brands, 'sjc', 'bar') ?? vneFindGoldItem($brands, 'pnj', 'bar');
    $ring = vneFindGoldItem($brands, 'sjc', 'ring') ?? vneFindGoldItem($brands, 'pnj', 'ring');

    // vnGoldItems giữ định dạng cũ cho máy tính hòa vốn & sàn mô phỏng
    $vnGoldItems = [];
    foreach ($brands as $b) {
        foreach (($b['items'] ?? []) as $it) {
            $vnGoldItems[] = [
                'name' => ($b['id'] === 'pnj' ? 'PNJ · ' : '') . $it['name'],
                'karat' => $it['karat'],
                'buyVnd' => $it['buyVnd'],
                'sellVnd' => $it['sellVnd'],
                'updatedAt' => (string)($b['updatedAt'] ?? ''),
            ];
            if (count($vnGoldItems) >= 24) break 2;
        }
    }

    $hasDomestic = $sjcBar !== null;
    $sjcReferenceSell = $hasDomestic
        ? (float)$sjcBar['sellVnd']
        : round($globalVndPerTael * 1.042, -5);

    $payload = [
        'xauUsd' => $xauUsd,
        'xauChange24h' => $xauChange,
        'usdVnd' => $usdVnd,
        'globalVndPerTael' => $globalVndPerTael,
        'sjcReferenceSellVnd' => $sjcReferenceSell,
        'sjcReferenceBuyVnd' => $hasDomestic ? (float)$sjcBar['buyVnd'] : null,
        'ringSellVnd' => $ring ? (float)$ring['sellVnd'] : null,
        'ringBuyVnd' => $ring ? (float)$ring['buyVnd'] : null,
        'spreadVnd' => $sjcReferenceSell - $globalVndPerTael,
        'domesticLive' => $hasDomestic,
        'domesticStale' => (bool)($domestic['stale'] ?? false),
        'brands' => $brands,
        'vnGoldItems' => $vnGoldItems,
        'updatedAt' => gmdate('c'),
        'source' => 'SJC • PNJ • Binance PAXG/XAU • Vietcombank FX',
    ];

    vneCacheSet('market_gold_v2', $payload, 'market', 120);
    return $payload;
}

function vneGetDefiFeed(): array {
    $cached = vneCacheGet('market_defi_v2', 300, 'market');
    if (is_array($cached)) {
        return $cached;
    }

    $chainsRaw = vneFetchJson('https://api.llama.fi/v2/chains', 8);
    $topChains = [];
    $totalDefiTvl = 0.0;
    if (is_array($chainsRaw)) {
        usort($chainsRaw, fn($a, $b) => ($b['tvl'] ?? 0) <=> ($a['tvl'] ?? 0));
        foreach ($chainsRaw as $c) {
            $tvl = (float)($c['tvl'] ?? 0);
            $totalDefiTvl += $tvl;
            if (count($topChains) < 12) {
                $topChains[] = [
                    'name' => (string)($c['name'] ?? ''),
                    'tokenSymbol' => (string)($c['tokenSymbol'] ?? ''),
                    'tvl' => $tvl,
                ];
            }
        }
    }

    $protocolsRaw = vneFetchJson('https://api.llama.fi/protocols', 10);
    $topProtocols = [];
    if (is_array($protocolsRaw)) {
        usort($protocolsRaw, fn($a, $b) => ($b['tvl'] ?? 0) <=> ($a['tvl'] ?? 0));
        foreach ($protocolsRaw as $p) {
            $tvl = (float)($p['tvl'] ?? 0);
            if ($tvl <= 0) continue;
            $chains = is_array($p['chains'] ?? null) ? $p['chains'] : [];
            $topProtocols[] = [
                'name' => (string)($p['name'] ?? ''),
                'category' => (string)($p['category'] ?? 'DeFi'),
                'chain' => (string)($p['chain'] ?? ($chains[0] ?? 'Multi-Chain')),
                'chains' => array_slice($chains, 0, 5),
                'tvl' => $tvl,
                'change1d' => (float)($p['change_1d'] ?? 0),
                'change7d' => (float)($p['change_7d'] ?? 0),
                'symbol' => (string)($p['symbol'] ?? ''),
            ];
            if (count($topProtocols) >= 20) break;
        }
    }

    $payload = [
        'totalDefiTvlUsd' => $totalDefiTvl,
        'topChains' => $topChains,
        'topProtocols' => $topProtocols,
        'updatedAt' => gmdate('c'),
        'source' => 'DeFiLlama Open API (v2)',
    ];

    if (!empty($topChains)) {
        vneCacheSet('market_defi_v2', $payload, 'market');
    }
    return $payload;
}

function vneGetMacroFeed(): array {
    $cached = vneCacheGet('market_macro_v1', 86400, 'market');
    if (is_array($cached)) {
        return $cached;
    }

    $indicators = [
        'gdpGrowth' => ['code' => 'NY.GDP.MKTP.KD.ZG', 'unit' => '%'],
        'cpiInflation' => ['code' => 'FP.CPI.TOTL.ZG', 'unit' => '%'],
        'gdpPerCapita' => ['code' => 'NY.GDP.PCAP.CD', 'unit' => 'USD'],
        'fdiInflowPctGdp' => ['code' => 'BX.KLT.DINV.WD.GD.ZS', 'unit' => '% GDP'],
        'exportsPctGdp' => ['code' => 'NE.EXP.GNFS.ZS', 'unit' => '% GDP'],
    ];

    $results = [];
    foreach ($indicators as $key => $meta) {
        $raw = vneFetchJson("https://api.worldbank.org/v2/country/VNM/indicator/{$meta['code']}?format=json&per_page=10", 8);
        $series = [];
        if (isset($raw[1]) && is_array($raw[1])) {
            foreach ($raw[1] as $pt) {
                if ($pt['value'] === null) continue;
                $series[] = [
                    'year' => (string)($pt['date'] ?? ''),
                    'value' => round((float)$pt['value'], 2),
                ];
            }
        }
        $results[$key] = [
            'unit' => $meta['unit'],
            'latest' => $series[0] ?? null,
            'series' => array_slice($series, 0, 6),
        ];
    }

    $payload = [
        'country' => 'VNM',
        'indicators' => $results,
        'updatedAt' => gmdate('c'),
        'source' => 'World Bank Open Data API (v2)',
    ];

    vneCacheSet('market_macro_v1', $payload, 'market');
    return $payload;
}

function vneExtractRateNumber(string $text): ?float {
    $clean = trim(html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    $clean = str_replace(["\xc2\xa0", ','], [' ', '.'], $clean);
    if (preg_match('/(\d+(?:\.\d+)?)/', $clean, $m)) {
        $val = (float)$m[1];
        if ($val >= 0 && $val <= 30) {
            return round($val, 2);
        }
    }
    return null;
}

function vneNormalizeBankKey(string $name): string {
    $lower = mb_strtolower(trim($name), 'UTF-8');
    $lower = preg_replace('/\s+/', ' ', $lower) ?? $lower;
    if (str_contains($lower, 'cbbank') || str_contains($lower, 'vcb neo')) {
        return 'cbbank';
    }
    if (str_contains($lower, 'bvbank') || str_contains($lower, 'viet capital')) {
        return 'bvbank';
    }
    $alnum = preg_replace('/[^a-z0-9]/', '', $lower) ?? $lower;
    if ($alnum === 'mb' || $alnum === 'mbbank') {
        return 'mbbank';
    }
    return $alnum;
}

function vneDetectBankGroup(string $bankName): string {
    $key = vneNormalizeBankKey($bankName);
    return in_array($key, ['vietcombank', 'bidv', 'vietinbank', 'agribank'], true) ? 'Big4' : 'TMCP';
}

function vneParseTechcombankTable(\DOMElement $table): array {
    $rows = $table->getElementsByTagName('tr');
    if ($rows->length < 2) {
        return [];
    }

    $colMap = [];
    $headerCells = $rows->item(0)->getElementsByTagName('th');
    if ($headerCells->length === 0) {
        $headerCells = $rows->item(0)->getElementsByTagName('td');
    }
    for ($i = 0; $i < $headerCells->length; $i++) {
        $label = mb_strtolower(trim(preg_replace('/\s+/', ' ', $headerCells->item($i)->textContent ?? '') ?? ''), 'UTF-8');
        if (str_contains($label, 'ngân hàng')) {
            $colMap['bank'] = $i;
        } elseif (preg_match('/\b1\s*tháng\b/u', $label)) {
            $colMap['m1'] = $i;
        } elseif (preg_match('/\b3\s*tháng\b/u', $label)) {
            $colMap['m3'] = $i;
        } elseif (preg_match('/\b6\s*tháng\b/u', $label)) {
            $colMap['m6'] = $i;
        } elseif (preg_match('/\b12\s*tháng\b/u', $label)) {
            $colMap['m12'] = $i;
        } elseif (preg_match('/\b18\s*tháng\b/u', $label)) {
            $colMap['m18'] = $i;
        } elseif (preg_match('/\b24\s*tháng\b/u', $label)) {
            $colMap['m24'] = $i;
        } elseif (preg_match('/\b36\s*tháng\b/u', $label)) {
            $colMap['m36'] = $i;
        }
    }

    if (!isset($colMap['bank'], $colMap['m1'], $colMap['m12'])) {
        return [];
    }

    $parsed = [];
    for ($r = 1; $r < $rows->length; $r++) {
        $cells = $rows->item($r)->getElementsByTagName('td');
        if ($cells->length < 5) {
            continue;
        }
        $bankName = trim(preg_replace('/\s+/', ' ', $cells->item($colMap['bank'])->textContent ?? '') ?? '');
        if ($bankName === '' || mb_stripos($bankName, 'lưu ý') !== false) {
            continue;
        }
        $entry = ['bank' => $bankName];
        foreach (['m1', 'm3', 'm6', 'm12', 'm18', 'm24', 'm36'] as $term) {
            $idx = $colMap[$term] ?? null;
            $val = ($idx !== null && $idx < $cells->length) ? vneExtractRateNumber($cells->item($idx)->textContent ?? '') : null;
            $entry[$term] = $val;
        }
        if ($entry['m1'] !== null || $entry['m12'] !== null) {
            $parsed[vneNormalizeBankKey($bankName)] = $entry;
        }
    }

    return $parsed;
}

function vneFetchTechcombankRates(): ?array {
    $url = 'https://techcombank.com/thong-tin/blog/lai-suat-tiet-kiem';
    $html = vneFetchHttp($url, 12);
    if ($html === null || strlen($html) < 10000) {
        return null;
    }

    $prevErrors = libxml_use_internal_errors(true);
    $dom = new \DOMDocument();
    $loaded = @$dom->loadHTML('<?xml encoding="utf-8" ?>' . $html, LIBXML_NOWARNING | LIBXML_NOERROR);
    libxml_clear_errors();
    libxml_use_internal_errors($prevErrors);

    if (!$loaded) {
        return null;
    }

    $xpath = new \DOMXPath($dom);
    $nodes = $xpath->query('//h1 | //h2 | //h3 | //h4 | //table');
    if (!$nodes) {
        return null;
    }

    $counterTable = null;
    $onlineTable = null;
    $section = '';

    foreach ($nodes as $node) {
        $tag = strtolower($node->nodeName);
        if ($tag !== 'table') {
            $heading = mb_strtolower(trim(preg_replace('/\s+/', ' ', $node->textContent ?? '') ?? ''), 'UTF-8');
            if (str_contains($heading, 'tại quầy')) {
                $section = 'counter';
            } elseif (str_contains($heading, 'online') || str_contains($heading, 'trực tuyến')) {
                $section = 'online';
            }
            continue;
        }

        if (!($node instanceof \DOMElement)) {
            continue;
        }
        $rows = $node->getElementsByTagName('tr');
        if ($rows->length < 10) {
            continue;
        }

        if ($section === 'counter' && $counterTable === null) {
            $counterTable = vneParseTechcombankTable($node);
        } elseif ($section === 'online' && $onlineTable === null) {
            $onlineTable = vneParseTechcombankTable($node);
        }
    }

    if (empty($counterTable) || count($counterTable) < 15) {
        return null;
    }

    // Reference loan rates for major banks (since Techcombank table covers deposit rates only)
    $loanRef = [
        'vietcombank' => 6.8, 'bidv' => 6.9, 'vietinbank' => 6.9, 'agribank' => 6.7,
        'techcombank' => 7.4, 'mbbank' => 7.3, 'acb' => 7.5, 'vpbank' => 8.1,
        'tpbank' => 7.8, 'hdbank' => 7.9, 'vib' => 7.6, 'sacombank' => 7.7,
    ];

    $banks = [];
    foreach ($counterTable as $key => $c) {
        $o = $onlineTable[$key] ?? null;
        $banks[] = [
            'bank' => $c['bank'],
            'group' => vneDetectBankGroup($c['bank']),
            'm1' => (float)($c['m1'] ?? 0),
            'm3' => (float)($c['m3'] ?? 0),
            'm6' => (float)($c['m6'] ?? 0),
            'm12' => (float)($c['m12'] ?? 0),
            'm18' => (float)($c['m18'] ?? 0),
            'm24' => (float)($c['m24'] ?? 0),
            'm36' => (float)($c['m36'] ?? 0),
            'loanAvg' => $loanRef[$key] ?? null,
            'online' => $o ? [
                'm1' => (float)($o['m1'] ?? 0),
                'm3' => (float)($o['m3'] ?? 0),
                'm6' => (float)($o['m6'] ?? 0),
                'm12' => (float)($o['m12'] ?? 0),
                'm18' => (float)($o['m18'] ?? 0),
                'm24' => (float)($o['m24'] ?? 0),
                'm36' => (float)($o['m36'] ?? 0),
            ] : null,
        ];
    }

    $sourceDate = null;
    if (preg_match('/(\d{2}\/\d{2}\/\d{4})/', $html, $dm)) {
        $sourceDate = $dm[1];
    }

    return [
        'updatedAt' => gmdate('c'),
        'sourceDate' => $sourceDate,
        'source' => 'Techcombank Market Aggregator (30+ Banks)',
        'banks' => $banks,
    ];
}

function vneGetBankRatesFeed(): array {
    $cached = vneCacheGet('market_rates_tcb_v2', 21600, 'market');
    if (is_array($cached) && !empty($cached['banks'])) {
        return $cached;
    }

    $live = vneFetchTechcombankRates();
    if (is_array($live) && !empty($live['banks'])) {
        vneCacheSet('market_rates_tcb_v2', $live, 'market');
        return $live;
    }

    // Fallback reference matrix if upstream is temporarily unreachable
    return [
        'updatedAt' => gmdate('c'),
        'source' => 'VNEconomics Vietnam Banking Rate Benchmark (Fallback)',
        'banks' => [
            ['bank' => 'Vietcombank', 'group' => 'Big4', 'm1' => 1.6, 'm3' => 1.9, 'm6' => 2.9, 'm12' => 4.6, 'm24' => 4.7, 'loanAvg' => 6.8],
            ['bank' => 'BIDV', 'group' => 'Big4', 'm1' => 1.7, 'm3' => 2.0, 'm6' => 3.0, 'm12' => 4.7, 'm24' => 4.8, 'loanAvg' => 6.9],
            ['bank' => 'VietinBank', 'group' => 'Big4', 'm1' => 1.7, 'm3' => 2.0, 'm6' => 3.0, 'm12' => 4.7, 'm24' => 4.8, 'loanAvg' => 6.9],
            ['bank' => 'Agribank', 'group' => 'Big4', 'm1' => 1.7, 'm3' => 2.1, 'm6' => 3.1, 'm12' => 4.7, 'm24' => 4.8, 'loanAvg' => 6.7],
            ['bank' => 'Techcombank', 'group' => 'TMCP', 'm1' => 3.15, 'm3' => 3.45, 'm6' => 4.45, 'm12' => 4.95, 'm24' => 5.1, 'loanAvg' => 7.4],
            ['bank' => 'MB Bank', 'group' => 'TMCP', 'm1' => 3.2, 'm3' => 3.6, 'm6' => 4.5, 'm12' => 5.0, 'm24' => 5.5, 'loanAvg' => 7.3],
            ['bank' => 'ACB', 'group' => 'TMCP', 'm1' => 2.7, 'm3' => 3.1, 'm6' => 4.2, 'm12' => 4.8, 'm24' => 5.0, 'loanAvg' => 7.5],
            ['bank' => 'VPBank', 'group' => 'TMCP', 'm1' => 3.5, 'm3' => 3.8, 'm6' => 4.8, 'm12' => 5.3, 'm24' => 5.6, 'loanAvg' => 8.1],
            ['bank' => 'TPBank', 'group' => 'TMCP', 'm1' => 3.3, 'm3' => 3.6, 'm6' => 4.6, 'm12' => 5.2, 'm24' => 5.5, 'loanAvg' => 7.8],
            ['bank' => 'HDBank', 'group' => 'TMCP', 'm1' => 3.45, 'm3' => 3.65, 'm6' => 5.0, 'm12' => 5.5, 'm24' => 5.8, 'loanAvg' => 7.9],
            ['bank' => 'VIB', 'group' => 'TMCP', 'm1' => 3.2, 'm3' => 3.5, 'm6' => 4.5, 'm12' => 5.1, 'm24' => 5.3, 'loanAvg' => 7.6],
            ['bank' => 'Sacombank', 'group' => 'TMCP', 'm1' => 2.8, 'm3' => 3.2, 'm6' => 4.4, 'm12' => 5.0, 'm24' => 5.2, 'loanAvg' => 7.7],
        ],
    ];
}

if ($feed === 'crypto') {
    vneJsonSuccess(vneGetCryptoFeed());
}
if ($feed === 'crypto_markets') {
    vneJsonSuccess(vneGetCryptoMarkets(true));
}
if ($feed === 'crypto_history') {
    vneJsonSuccess(vneGetCryptoHistory(
        (string)($_GET['symbol'] ?? 'BTC'),
        (string)($_GET['range'] ?? '7d'),
        (string)($_GET['id'] ?? '')
    ));
}
if ($feed === 'forex') {
    vneJsonSuccess(vneGetForexFeed());
}
if ($feed === 'fx_banks') {
    vneJsonSuccess(vneGetFxBanks(true));
}
if ($feed === 'fx_history') {
    vneJsonSuccess(vneGetFxHistory((string)($_GET['code'] ?? 'USD'), (int)($_GET['days'] ?? 30)));
}
if ($feed === 'stock_board') {
    vneJsonSuccess(vneGetStockBoard(true));
}
if ($feed === 'stock_history') {
    vneJsonSuccess(vneGetStockHistory((string)($_GET['symbol'] ?? 'VNINDEX'), strtolower((string)($_GET['range'] ?? '3m'))));
}
if ($feed === 'gold') {
    $c = vneGetCryptoFeed();
    $f = vneGetForexFeed();
    vneJsonSuccess(vneGetGoldFeed($c, $f));
}
if ($feed === 'gold_history') {
    $f = vneGetForexFeed();
    $days = (int)($_GET['days'] ?? 30);
    vneJsonSuccess(vneGetGoldHistory($days, (float)($f['usdVnd'] ?? 25450.0)));
}
if ($feed === 'defi') {
    vneJsonSuccess(vneGetDefiFeed());
}
if ($feed === 'macro') {
    vneJsonSuccess(vneGetMacroFeed());
}
if ($feed === 'rates') {
    vneJsonSuccess(vneGetBankRatesFeed());
}

// feed === 'all' (Single-Flight Stale-While-Revalidate prevents external API stampedes)
$bundle = vneCacheGetOrBuild('market_all_bundle_v2', 60, static function () {
    $crypto = vneGetCryptoFeed();
    $forex = vneGetForexFeed();
    $gold = vneGetGoldFeed($crypto, $forex);
    $defi = vneGetDefiFeed();
    $macro = vneGetMacroFeed();
    $rates = vneGetBankRatesFeed();
    return [
        'crypto' => $crypto,
        'forex' => $forex,
        'gold' => $gold,
        'defi' => $defi,
        'macro' => $macro,
        'rates' => $rates,
        'updatedAt' => gmdate('c'),
    ];
}, 'market');

vneJsonSuccess($bundle);
