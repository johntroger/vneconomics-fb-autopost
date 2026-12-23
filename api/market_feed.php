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
 *   - ?feed=stock_quote&symbols=FPT,HPG : giá + 3 bước giá mua/bán của tối đa 20 mã (VPS), cho sàn mô phỏng
 *   - ?feed=macro   : World Bank Vietnam GDP, CPI, FDI, Export/GDP
 *   - ?feed=defi    : DeFiLlama TVL chuỗi + top giao thức DeFi (dạng cũ, lấy từ defi_overview)
 *   - ?feed=defi_overview : tổng TVL, lịch sử, 60 chuỗi, 150 giao thức (bỏ CEX), nhóm ngành
 *   - ?feed=defi_chain_history&chain=Ethereum : lịch sử TVL một chuỗi
 *   - ?feed=defi_activity : khối lượng DEX (biểu đồ 365 ngày) + phí giao thức
 *   - ?feed=defi_stablecoins : cung stablecoin USD, top đồng, theo chuỗi, lịch sử
 *   - ?feed=defi_yields : lợi suất bể stablecoin và bể tài sản đơn lớn
 *   - ?feed=onchain_network : phí gas Ethereum, phí/khối/hashrate Bitcoin
 *   - ?feed=btc_live : 8 khối Bitcoin mới nhất + số liệu mạng (trang Mô phỏng Blockchain)
 *   - ?feed=macro_lab : giá cuối tháng VN-Index (VPS), S&P 500, vàng, BTC, USD/VND (Yahoo) cho Phòng Định lượng & Danh mục Vĩ mô
 *   - ?feed=marketing_lab : thí nghiệm email Hillstrom (64.000 khách) gộp theo ô cho Phòng Thí nghiệm Marketing
 *   - ?feed=ai_lab : hồ sơ tín dụng UCI German Credit, giá ngày VN-Index (VPS) và BTC (Yahoo), bảng giá mô hình ngôn ngữ (OpenRouter) cho Phòng Thí nghiệm AI & Dữ liệu
 *   - ?feed=governance_live : quản trị Cardano CIP-1694 (Koios: đề xuất, kiểm phiếu, DRep, ngân khố, Ủy ban) + DAO Ethereum (Snapshot)
 *   - ?feed=rates   : Lãi suất tiết kiệm 30+ ngân hàng (Tại quầy + Online, bảng so sánh Techcombank)
 *   - ?feed=rates_sbv : lãi suất điều hành NHNN + lãi suất liên ngân hàng (qua đêm → 12 tháng)
 *   - ?feed=rates_history&days=30|90|180|365|730&bank=vietcombank : diễn biến từ ảnh chụp hằng ngày
 *   - ?feed=commodities : 20 hàng hóa tương lai + DXY + lợi suất Mỹ 10 năm (Yahoo), đổi 1N/1T/1Th/YTD/1N
 *   - ?feed=commodity_quotes : 23 hợp đồng tương lai hàng hóa (Yahoo, cache 60 giây) cho sàn hàng hóa mô phỏng
 *   - ?feed=commodity_candles&symbol=GC=F&range=1d|5d|1mo|6mo|1y|5y : nến OHLCV một hợp đồng
 *   - ?feed=forex_quotes : 21 cặp tiền + DXY (Yahoo, cache 60 giây) cho sàn ngoại hối mô phỏng
 *   - ?feed=forex_candles&symbol=FX:EURUSD&range=1d|5d|1mo|6mo|1y|5y : nến OHLC một cặp tiền
 *   - ?feed=carbon_quotes : EUA (SparkChange ETC), KCCA, KRBN + tỷ giá EUR/GBP/USD/CNY sang VND (Yahoo, cache 60 giây) cho sàn tín chỉ carbon
 *   - ?feed=carbon_candles&symbol=EUA|KCCA|KRBN&range=1d|5d|1mo|6mo|1y|5y : nến một mã carbon
 *   - ?feed=commodity_history&symbol=BZ=F&range=1mo|3mo|6mo|1y|5y|10y : lịch sử giá một hàng hóa
 *   - ?feed=fuel_vn : giá xăng dầu bán lẻ Petrolimex vùng 1/vùng 2 + các lần điều chỉnh đã lưu
 *   - ?feed=source_check : kiểm tra máy chủ gọi được Yahoo/IMF/World Bank/Petrolimex (cache 10 phút)
 *   - ?feed=predictions_live : xác suất Polymarket (kinh tế, crypto, hàng hóa, AI) + đường lãi suất Fed Kalshi + chỉ báo thật cho trang /du-bao/
 *   - ?feed=agri_prices : giá nông sản trong nước (Bộ NN&MT, chocaphe.vn, giatieu.com, VFA)
 *   - ?feed=agri_history&series=cf-dak-lak&range=3mo|1y|5y|max : lịch sử một chuỗi giá nông sản + mùa vụ
 *   - ?feed=world_indices : 28 chỉ số và mã thế giới (Yahoo) + VN-Index (VPS), kèm tương quan 52 tuần với VN-Index
 *   - ?feed=world_history&symbol=^GSPC&range=1mo|3mo|6mo|1y|5y : lịch sử một chỉ số
 *   - ?feed=silver_vn : giá bạc Phú Quý + bạc thế giới quy đổi
 *   - ?feed=silver_history&days=7|30|90|365 : lịch sử mua bán bạc Phú Quý
 *   - ?feed=econ_calendar : lịch kinh tế quốc tế tuần này (Forex Factory)
 *   - ?feed=funds_open : hơn 70 quỹ mở (Fmarket): NAV, phí quản lý, tăng trưởng 1 tháng đến 5 năm
 *   - ?feed=fund_history&id=28 / fund_detail&id=28 : lịch sử NAV / danh mục, ngành, biểu phí một quỹ
 *   - ?feed=etf_board : 21 ETF nội địa trên HOSE (VPS): giá, thanh khoản, khối ngoại, hiệu suất
 *   - ?feed=bond_curve : đường cong lợi suất trái phiếu Chính phủ (HNX) + lịch sử 5 năm tự lấy bù
 *   - ?feed=bond_market : kết quả đấu thầu TPCP + trái phiếu doanh nghiệp mới (HNX)
 *   - ?feed=funds_source_check : máy chủ gọi được Fmarket/HNX không (cache 10 phút)
 *   - ?feed=macro_vn : IMF WEO (Việt Nam + 8 nước so sánh, có dự báo) + World Bank
 */

require_once __DIR__ . '/core/bootstrap.php';
$feed = strtolower(trim((string)($_GET['feed'] ?? 'all')));
$allowedFeeds = ['all', 'crypto', 'crypto_markets', 'crypto_history', 'forex', 'fx_banks', 'fx_history', 'stock_board', 'stock_history', 'stock_quote', 'gold', 'gold_history', 'macro', 'defi', 'rates', 'rates_sbv', 'rates_history', 'commodities', 'commodity_history', 'commodity_quotes', 'commodity_candles', 'forex_quotes', 'forex_candles', 'carbon_quotes', 'carbon_candles', 'fuel_vn', 'macro_vn', 'source_check', 'defi_overview', 'defi_chain_history', 'defi_activity', 'defi_stablecoins', 'defi_yields', 'onchain_network', 'btc_live', 'predictions_live', 'governance_live', 'ai_lab', 'funds_open', 'fund_history', 'fund_detail', 'etf_board', 'bond_curve', 'bond_market', 'funds_source_check', 'marketing_lab', 'macro_lab', ...array_keys(vneFeedTable())];

if (!defined('VNE_FEED_WARM')) {
    vneBootstrapApi();
    vneEnforceRateLimit('market_feed', 150, 60);
    if (!in_array($feed, $allowedFeeds, true)) {
        vneJsonError('Invalid feed parameter.', 400);
    }
    if ($feed === 'source_check' || $feed === 'funds_source_check') {
        vneEnforceRateLimit('market_source_check', 10, 60);
    }
}

/**
 * Feed khai theo bảng: tên => [module cần nạp, hàm dựng nhận tham số]. Feed mới thêm vào đây.
 * Feed không có tham số thì thêm thời hạn ở VNE_FEED_SWR.
 */
function vneFeedTable(): array {
    return [
        'agri_prices' => [['fx_rates', 'agri_prices'], static fn() => vneGetAgriPrices(true)],
        'agri_history' => [['fx_rates', 'agri_prices'], static function (array $q) {
            $series = strtolower((string)($q['series'] ?? ''));
            return preg_match('/^[a-z0-9-]{4,90}$/', $series) ? vneGetAgriHistory($series, (string)($q['range'] ?? '1y')) : null;
        }],
        'world_indices' => [['fx_rates', 'stock_prices', 'macro_commodities', 'market_pages', 'world_indices'], static fn() => vneGetWorldIndices(true)],
        'world_history' => [['fx_rates', 'stock_prices', 'macro_commodities', 'market_pages', 'world_indices'], static fn(array $q) => vneGetWorldHistory((string)($q['symbol'] ?? '^GSPC'), strtolower((string)($q['range'] ?? '1y')))],
        'silver_vn' => [['fx_rates', 'macro_commodities', 'market_pages', 'silver_prices'], static fn() => vneGetSilverVn(true)],
        'silver_history' => [['macro_commodities', 'market_pages', 'silver_prices'], static fn(array $q) => vneGetSilverHistory((int)($q['days'] ?? 30))],
        'econ_calendar' => [['macro_commodities', 'market_pages', 'econ_calendar'], static fn() => vneGetEconCalendar(true)],
    ];
}

// Lazy-load đúng các module core cần thiết cho từng feed thay vì nạp toàn bộ 11 tệp mỗi request
function vneLoadMarketFeedModules(string $feed): void {
    foreach (vneFeedTable()[$feed][0] ?? [] as $module) {
        require_once __DIR__ . '/core/' . $module . '.php';
    }
    if (in_array($feed, ['all', 'gold', 'gold_history', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/gold_prices.php';
    }
    if (in_array($feed, ['crypto_markets', 'crypto_history', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/crypto_prices.php';
    }
    if (in_array($feed, ['fx_banks', 'fx_history', 'forex_quotes', 'forex_candles', 'carbon_quotes', 'carbon_candles', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/fx_rates.php';
    }
    if (in_array($feed, ['stock_board', 'stock_history', 'stock_quote', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/stock_prices.php';
    }
    if (in_array($feed, ['all', 'rates', 'rates_sbv', 'rates_history', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/interest_rates.php';
    }
    if (in_array($feed, ['commodities', 'commodity_history', 'fuel_vn', 'macro_vn', 'source_check', 'commodity_quotes', 'commodity_candles', 'forex_quotes', 'forex_candles', 'carbon_quotes', 'carbon_candles', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/macro_commodities.php';
    }
    // forex_sim và carbon_sim dùng chung vneParseYahooQuote() và VNE_SIM_CANDLE_RANGES của commodity_sim
    if (in_array($feed, ['commodity_quotes', 'commodity_candles', 'forex_quotes', 'forex_candles', 'carbon_quotes', 'carbon_candles'], true)) {
        require_once __DIR__ . '/core/commodity_sim.php';
    }
    if (in_array($feed, ['forex_quotes', 'forex_candles'], true)) {
        require_once __DIR__ . '/core/forex_sim.php';
    }
    if (in_array($feed, ['carbon_quotes', 'carbon_candles', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/carbon_sim.php';
    }
    if (in_array($feed, ['all', 'defi', 'defi_overview', 'defi_chain_history', 'defi_activity', 'defi_stablecoins', 'defi_yields', 'onchain_network', 'btc_live', 'predictions_live'], true)) {
        require_once __DIR__ . '/core/defi_onchain.php';
    }
    if ($feed === 'predictions_live') {
        require_once __DIR__ . '/core/prediction_markets.php';
    }
    if (in_array($feed, ['funds_open', 'fund_history', 'fund_detail', 'etf_board', 'bond_curve', 'bond_market', 'funds_source_check'], true)) {
        require_once __DIR__ . '/core/funds_bonds.php';
    }
    if ($feed === 'governance_live') {
        require_once __DIR__ . '/core/governance.php';
    }
    if ($feed === 'ai_lab') {
        require_once __DIR__ . '/core/fx_rates.php';
        require_once __DIR__ . '/core/stock_prices.php';
        require_once __DIR__ . '/core/ai_lab.php';
    }
    if ($feed === 'marketing_lab') {
        require_once __DIR__ . '/core/fx_rates.php';
        require_once __DIR__ . '/core/stock_prices.php';
        require_once __DIR__ . '/core/marketing_lab.php';
    }
    if ($feed === 'macro_lab') {
        require_once __DIR__ . '/core/fx_rates.php';
        require_once __DIR__ . '/core/stock_prices.php';
        require_once __DIR__ . '/core/macro_lab.php';
    }
}
/** Feed không có tham số: [làm mới sau, tuổi tối đa được trả] (giây). Khách luôn nhận bản dựng sẵn, api/warm_cache.php làm mới theo lịch. */
const VNE_FEED_SWR = [
    // Báo giá trực tiếp: bản cũ không quá 7 phút
    'all' => [30, 420], 'crypto' => [30, 420], 'stock_board' => [15, 420], 'btc_live' => [30, 420],
    'commodity_quotes' => [30, 420], 'forex_quotes' => [30, 420], 'carbon_quotes' => [30, 420],
    // Cập nhật vài phút một lần
    'crypto_markets' => [60, 1800], 'forex' => [60, 1800], 'fx_banks' => [60, 1800], 'gold' => [60, 1800],
    'onchain_network' => [60, 1800], 'predictions_live' => [60, 1800], 'etf_board' => [30, 1800],
    'governance_live' => [120, 1800], 'commodities' => [60, 1800], 'world_indices' => [60, 1800], 'silver_vn' => [60, 1800],
    // Cập nhật theo giờ hoặc theo ngày
    'agri_prices' => [300, 21600], 'econ_calendar' => [300, 21600], 'fuel_vn' => [300, 21600], 'rates' => [300, 21600], 'rates_sbv' => [300, 21600],
    'defi' => [300, 21600], 'defi_overview' => [300, 21600], 'defi_activity' => [300, 21600], 'defi_stablecoins' => [300, 21600],
    'defi_yields' => [300, 21600], 'funds_open' => [300, 21600], 'bond_curve' => [300, 21600], 'bond_market' => [300, 21600],
    'macro' => [600, 86400], 'macro_vn' => [600, 86400], 'macro_lab' => [600, 86400], 'ai_lab' => [600, 86400], 'marketing_lab' => [600, 86400],
];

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
    return vneDefiLegacyFeed(true);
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


/** Dựng dữ liệu một feed. null = tham số không hợp lệ. */
function vneBuildMarketFeed(string $feed, array $q): ?array {
    vneLoadMarketFeedModules($feed);
    if (isset(vneFeedTable()[$feed])) {
        return vneFeedTable()[$feed][1]($q);
    }
    if ($feed === 'crypto') {
        return vneGetCryptoFeed();
    }
    if ($feed === 'crypto_markets') {
        return vneGetCryptoMarkets(true);
    }
    if ($feed === 'crypto_history') {
        return vneGetCryptoHistory(
            (string)($q['symbol'] ?? 'BTC'),
            (string)($q['range'] ?? '7d'),
            (string)($q['id'] ?? '')
        );
    }
    if ($feed === 'forex') {
        return vneGetForexFeed();
    }
    if ($feed === 'fx_banks') {
        return vneGetFxBanks(true);
    }
    if ($feed === 'fx_history') {
        return vneGetFxHistory((string)($q['code'] ?? 'USD'), (int)($q['days'] ?? 30));
    }
    if ($feed === 'stock_board') {
        return vneGetStockBoard(true);
    }
    if ($feed === 'stock_quote') {
        return vneGetStockQuotes((string)($q['symbols'] ?? ''));
    }
    if ($feed === 'stock_history') {
        return vneGetStockHistory((string)($q['symbol'] ?? 'VNINDEX'), strtolower((string)($q['range'] ?? '3m')));
    }
    if ($feed === 'gold') {
        $c = vneGetCryptoFeed();
        $f = vneGetForexFeed();
        return vneGetGoldFeed($c, $f);
    }
    if ($feed === 'gold_history') {
        $f = vneGetForexFeed();
        $days = (int)($q['days'] ?? 30);
        return vneGetGoldHistory($days, (float)($f['usdVnd'] ?? 25450.0));
    }
    if ($feed === 'defi') {
        return vneGetDefiFeed();
    }
    if ($feed === 'defi_overview') {
        return vneGetDefiOverview(true);
    }
    if ($feed === 'defi_chain_history') {
        return vneGetDefiChainHistory((string)($q['chain'] ?? 'Ethereum'));
    }
    if ($feed === 'defi_activity') {
        return vneGetDefiActivity(true);
    }
    if ($feed === 'defi_stablecoins') {
        return vneGetDefiStablecoins(true);
    }
    if ($feed === 'defi_yields') {
        return vneGetDefiYields(true);
    }
    if ($feed === 'onchain_network') {
        return vneGetOnchainNetwork(true);
    }
    if ($feed === 'btc_live') {
        return vneGetBitcoinLive(true);
    }
    if ($feed === 'governance_live') {
        return vneGetGovernanceLive(true);
    }
    if ($feed === 'ai_lab') {
        return vneGetAiLab(true);
    }
    if ($feed === 'marketing_lab') {
        return vneGetMarketingLab(true);
    }
    if ($feed === 'macro_lab') {
        return vneGetMacroLab(true);
    }
    if ($feed === 'macro') {
        return vneGetMacroFeed();
    }
    if ($feed === 'commodities') {
        return vneGetCommodities(true);
    }
    if ($feed === 'commodity_quotes') {
        return vneGetCommodityQuotes(true);
    }
    if ($feed === 'commodity_candles') {
        return vneGetCommodityCandles((string)($q['symbol'] ?? 'GC=F'), strtolower((string)($q['range'] ?? '1d')));
    }
    if ($feed === 'forex_quotes') {
        return vneGetForexQuotes(true);
    }
    if ($feed === 'forex_candles') {
        return vneGetForexCandles((string)($q['symbol'] ?? 'FX:EURUSD'), strtolower((string)($q['range'] ?? '1d')));
    }
    if ($feed === 'carbon_quotes') {
        return vneGetCarbonQuotes(true);
    }
    if ($feed === 'carbon_candles') {
        return vneGetCarbonCandles((string)($q['symbol'] ?? 'EUA'), strtolower((string)($q['range'] ?? '1y')));
    }
    if ($feed === 'commodity_history') {
        return vneGetCommodityHistory((string)($q['symbol'] ?? 'BZ=F'), strtolower((string)($q['range'] ?? '1y')));
    }
    if ($feed === 'source_check') {
        return vneMacroSourceCheck();
    }
    if ($feed === 'fuel_vn') {
        return vneGetFuelPrices(true);
    }
    if ($feed === 'macro_vn') {
        return vneGetMacroVn(true);
    }
    if ($feed === 'predictions_live') {
        return vneGetPredictionsLive(true);
    }
    if ($feed === 'funds_open') {
        return vneGetOpenFunds(true);
    }
    if ($feed === 'fund_history') {
        return vneGetFundHistory((int)($q['id'] ?? 0));
    }
    if ($feed === 'fund_detail') {
        return vneGetFundDetail((int)($q['id'] ?? 0));
    }
    if ($feed === 'etf_board') {
        return vneGetEtfBoard(true);
    }
    if ($feed === 'bond_curve') {
        return vneGetBondCurve(true);
    }
    if ($feed === 'bond_market') {
        return vneGetBondMarket(true);
    }
    if ($feed === 'funds_source_check') {
        return vneFbSourceCheck();
    }
    if ($feed === 'rates') {
        return vneGetBankRatesFeed(true);
    }
    if ($feed === 'rates_sbv') {
        return vneGetSbvRates(true);
    }
    if ($feed === 'rates_history') {
        return vneGetRatesHistory((int)($q['days'] ?? 365), (string)($q['bank'] ?? ''));
    }

    // feed === 'all' (Single-Flight Stale-While-Revalidate prevents external API stampedes)
    $bundle = vneCacheGetOrBuild('market_all_bundle_v2', 60, static function () {
        $crypto = vneGetCryptoFeed();
        $forex = vneGetForexFeed();
        $gold = vneGetGoldFeed($crypto, $forex);
        $defi = vneGetDefiFeed();
        $macro = vneGetMacroFeed();
        $rates = vneGetBankRatesFeed(true);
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

    return $bundle;
}

if (defined('VNE_FEED_WARM')) return;

$feedCacheControl = [
    'stock_quote' => 'public, max-age=3, stale-while-revalidate=10',
    'btc_live' => 'public, max-age=30, stale-while-revalidate=60',
    'governance_live' => 'public, max-age=120, stale-while-revalidate=300',
    'ai_lab' => 'public, max-age=3600, stale-while-revalidate=7200',
    'marketing_lab' => 'public, max-age=21600, stale-while-revalidate=86400',
    'macro_lab' => 'public, max-age=3600, stale-while-revalidate=7200',
];
header('Cache-Control: ' . ($feedCacheControl[$feed] ?? 'public, max-age=60, stale-while-revalidate=120'));
if (isset(VNE_FEED_SWR[$feed])) {
    [$softTtl, $maxStale] = VNE_FEED_SWR[$feed];
    vneRespondCached('feed_' . $feed, $softTtl, $maxStale, static fn() => vneBuildMarketFeed($feed, []));
}
$payload = vneBuildMarketFeed($feed, $_GET);
if ($payload === null) vneJsonError('Invalid series or range.', 400);
vneJsonSuccess($payload);
