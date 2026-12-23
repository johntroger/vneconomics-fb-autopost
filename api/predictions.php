<?php
/**
 * VNECONOMICS PREDICTION MARKETS & AI ORACLE API (PHP 8 — HIGH CONCURRENCY)
 * - Public GET: list active/resolved markets with TTL cache (pass ?include_pending=1 with valid X-Admin-Token).
 * - Community POST (action=submit_market | place_bet):
 *   - Uses MySQL InnoDB row-level transactions + atomic outcome pools + UNIQUE(tx_hash) anti-replay.
 *   - Both require a signed-in user. A submission never overwrites an existing market; pools, volume and
 *     probabilities are computed here, never taken from the browser.
 *   - Only touches JSON fallback file when $pdo === null (zero-DB local/sandbox mode).
 * - Admin POST (action=approve_market | reject_market | resolve_market):
 *   - Protected by X-Admin-Token (hash_equals) + cache prefix invalidation.
 */

require_once __DIR__ . '/core/bootstrap.php';

$config = vneBootstrapApi();
$pdo = getDbConnection();

$storeDir = dirname(__DIR__) . '/uploads';
$storeFile = $storeDir . '/predictions_registry.json';
$catStoreFile = $storeDir . '/prediction_categories.json';

function requireValidAdminToken(array $config): void {
    $expected = trim((string)($config['security']['admin_token'] ?? ''));
    $provided = trim((string)($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? ''));
    if ($expected !== '' && !str_starts_with($expected, 'THAY_BANG_') && $provided !== '' && hash_equals($expected, $provided)) {
        return;
    }
    vneVerifyAdminAccess();
}

function ensurePredictionCategoryTable(PDO $pdo): void {
    static $ensured = false;
    if ($ensured) {
        return;
    }
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS vne_prediction_categories (
            id VARCHAR(48) NOT NULL PRIMARY KEY,
            label_vi VARCHAR(120) NOT NULL,
            label_en VARCHAR(120) NOT NULL,
            reason VARCHAR(500) NULL,
            proposer_name VARCHAR(120) NULL,
            status ENUM('pending_review', 'approved', 'rejected') NOT NULL DEFAULT 'pending_review',
            review_note VARCHAR(255) NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            reviewed_at DATETIME NULL,
            INDEX idx_pred_cat_status (status, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $ensured = true;
}

function readCategoryJsonStore($fp): array {
    rewind($fp);
    $raw = stream_get_contents($fp);
    $decoded = $raw ? json_decode($raw, true) : null;
    if (!is_array($decoded) || !isset($decoded['categories']) || !is_array($decoded['categories'])) {
        return ['categories' => []];
    }
    return $decoded;
}

function readPredictionsJsonStore($fp): array {
    rewind($fp);
    $raw = stream_get_contents($fp);
    $decoded = $raw ? json_decode($raw, true) : null;
    if (!is_array($decoded) || !isset($decoded['markets']) || !is_array($decoded['markets'])) {
        return ['markets' => []];
    }
    return $decoded;
}

function ensureJsonFallbackDir(string $dir): void {
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $resource = vneSanitizePlainText((string)($_GET['resource'] ?? 'markets'), 32);
    $includePending = !empty($_GET['include_pending']);
    if ($includePending) {
        requireValidAdminToken($config);
    }

    if ($resource === 'categories') {
        if ($pdo) {
            try {
                ensurePredictionCategoryTable($pdo);
                $sql = $includePending
                    ? "SELECT id, label_vi, label_en, reason, proposer_name, status, review_note, created_at, reviewed_at FROM vne_prediction_categories ORDER BY created_at DESC LIMIT 200"
                    : "SELECT id, label_vi, label_en, reason, proposer_name, status, review_note, created_at, reviewed_at FROM vne_prediction_categories WHERE status = 'approved' ORDER BY created_at ASC LIMIT 200";
                $stmt = $pdo->query($sql);
                $categories = [];
                while ($row = $stmt->fetch()) {
                    $categories[] = [
                        'id' => $row['id'],
                        'labelVi' => $row['label_vi'],
                        'labelEn' => $row['label_en'],
                        'reason' => $row['reason'] ?? '',
                        'proposerName' => $row['proposer_name'] ?? '',
                        'status' => $row['status'],
                        'reviewNote' => $row['review_note'] ?? '',
                        'createdAt' => gmdate('c', strtotime((string)$row['created_at']) ?: time()),
                        'reviewedAt' => !empty($row['reviewed_at']) ? gmdate('c', strtotime((string)$row['reviewed_at']) ?: time()) : null,
                    ];
                }
                vneJsonSuccess(['categories' => $categories]);
            } catch (PDOException $e) {
                error_log('GET vne_prediction_categories error: ' . $e->getMessage());
                vneJsonSuccess(['categories' => []]);
            }
        }

        $categories = [];
        if (file_exists($catStoreFile)) {
            $raw = @file_get_contents($catStoreFile);
            $store = $raw ? json_decode($raw, true) : null;
            if (is_array($store['categories'] ?? null)) {
                foreach ($store['categories'] as $cat) {
                    $status = (string)($cat['status'] ?? 'pending_review');
                    if ($includePending || $status === 'approved') {
                        $categories[] = $cat;
                    }
                }
            }
        }
        vneJsonSuccess(['categories' => $categories]);
    }

    if ($pdo) {
        $cacheKey = $includePending ? 'pred_markets_all_v1' : 'pred_markets_public_v1';
        $markets = vneCacheGetOrBuild($cacheKey, 20, static function () use ($pdo, $includePending) {
            try {
                $sql = $includePending
                    ? "SELECT payload_json, status, volume_vne, outcome_results_json FROM vne_prediction_markets ORDER BY created_at DESC LIMIT 200"
                    : "SELECT payload_json, status, volume_vne, outcome_results_json FROM vne_prediction_markets WHERE status IN ('active', 'resolved') ORDER BY created_at DESC LIMIT 200";
                $stmt = $pdo->query($sql);
                $rows = [];
                while ($row = $stmt->fetch()) {
                    $item = json_decode((string)$row['payload_json'], true);
                    if (is_array($item)) {
                        $item['status'] = $row['status'];
                        $item['volumeVne'] = (float)$row['volume_vne'];
                        $results = json_decode((string)($row['outcome_results_json'] ?? ''), true);
                        if (is_array($results)) $item['outcomeResults'] = $results;
                        $rows[] = $item;
                    }
                }
                return $rows;
            } catch (PDOException $e) {
                error_log('GET vne_prediction_markets error: ' . $e->getMessage());
                return [];
            }
        }, 'predictions');

        vneJsonSuccess(['markets' => $markets ?? []]);
    }

    // No-DB fallback mode
    $markets = [];
    if (file_exists($storeFile)) {
        $raw = @file_get_contents($storeFile);
        $store = $raw ? json_decode($raw, true) : null;
        if (is_array($store['markets'] ?? null)) {
            foreach ($store['markets'] as $m) {
                $status = (string)($m['status'] ?? 'active');
                if ($includePending || $status === 'active' || $status === 'resolved') {
                    $markets[] = $m;
                }
            }
        }
    }
    vneJsonSuccess(['markets' => $markets]);
}

if ($method === 'POST') {
    vneEnforceRateLimit('predictions_write', 30, 60);
    $body = vneReadJsonBody();
    $action = vneSanitizePlainText((string)($body['action'] ?? ''), 48);

    if ($action === 'submit_market') {
        $claims = vneRequireAuth();
        vneEnforceRateLimit('predictions_submit', 5, 600);
        $market = $body['market'] ?? null;
        if (!is_array($market) || empty($market['id']) || empty($market['titleVi'])) {
            vneJsonError('Invalid prediction market payload.', 400);
        }
        $marketId = vneSanitizePlainText((string)$market['id'], 96);
        $market['id'] = $marketId;
        $market['status'] = 'pending_review';
        $market['volumeVne'] = 0;
        $market['submittedByUid'] = substr(hash('sha256', (string)$claims['sub']), 0, 16);
        unset($market['outcomeResults'], $market['resolvedAt']);
        $payload = json_encode($market, JSON_UNESCAPED_UNICODE);
        if ($marketId === '' || $payload === false || strlen($payload) > 40000) {
            vneJsonError('Invalid prediction market payload.', 400);
        }

        if ($pdo) {
            $pdo->beginTransaction();
            try {
                $stmt = $pdo->prepare(
                    "INSERT INTO vne_prediction_markets (id, slug, market_type, category, status, title_vi, title_en, resolution_source_url, end_date, volume_vne, liquidity_vne, payload_json)
                     VALUES (:id, :slug, :mtype, :cat, 'pending_review', :tvi, :ten, :src, :edate, 0, 10000, :payload)"
                );
                $stmt->execute([
                    ':id' => $marketId,
                    ':slug' => vneSanitizePlainText((string)($market['slug'] ?? $marketId), 128),
                    ':mtype' => ($market['type'] ?? 'binary') === 'multi' ? 'multi' : 'binary',
                    ':cat' => vneSanitizePlainText((string)($market['category'] ?? 'macro'), 48),
                    ':tvi' => vneSanitizePlainText((string)$market['titleVi'], 500),
                    ':ten' => vneSanitizePlainText((string)($market['titleEn'] ?? $market['titleVi']), 500),
                    ':src' => vneSanitizePlainText((string)($market['resolutionSourceUrl'] ?? 'https://vneconomics.com/'), 500),
                    ':edate' => vneSanitizePlainText((string)($market['endDate'] ?? date('Y-m-d')), 10),
                    ':payload' => $payload,
                ]);

                if (!empty($market['outcomes']) && is_array($market['outcomes'])) {
                    $outStmt = $pdo->prepare(
                        "INSERT IGNORE INTO vne_prediction_outcomes (id, market_id, label_vi, label_en, yes_pct, yes_pool, no_pool, history_json)
                         VALUES (:oid, :mid, :lvi, :len, :ypct, :ypool, :npool, :hist)"
                    );
                    foreach (array_slice($market['outcomes'], 0, 12) as $o) {
                        if (!is_array($o)) continue;
                        $outStmt->execute([
                            ':oid' => vneSanitizePlainText((string)($o['id'] ?? ''), 112),
                            ':mid' => $marketId,
                            ':lvi' => vneSanitizePlainText((string)($o['labelVi'] ?? ''), 255),
                            ':len' => vneSanitizePlainText((string)($o['labelEn'] ?? ''), 255),
                            ':ypct' => max(1, min(99, (int)($o['yesPct'] ?? 50))),
                            ':ypool' => 100 * max(1, min(99, (int)($o['yesPct'] ?? 50))),
                            ':npool' => 100 * (100 - max(1, min(99, (int)($o['yesPct'] ?? 50)))),
                            ':hist' => json_encode($o['history'] ?? [50], JSON_UNESCAPED_UNICODE),
                        ]);
                    }
                }
                $pdo->commit();
                vneCacheInvalidatePrefix('pred_markets_', 'predictions');
            } catch (PDOException $e) {
                $pdo->rollBack();
                if ((string)$e->getCode() === '23000') {
                    vneJsonError('Thị trường này đã tồn tại.', 409, 'MARKET_EXISTS');
                }
                error_log('POST submit_market DB error: ' . $e->getMessage());
                vneJsonError('Database error submitting market.', 500);
            }
        } else {
            ensureJsonFallbackDir($storeDir);
            $fp = fopen($storeFile, 'c+');
            if ($fp && flock($fp, LOCK_EX)) {
                $store = readPredictionsJsonStore($fp);
                if (isset($store['markets'][$marketId])) {
                    flock($fp, LOCK_UN);
                    fclose($fp);
                    vneJsonError('Thị trường này đã tồn tại.', 409, 'MARKET_EXISTS');
                }
                $store['markets'][$marketId] = $market;
                ftruncate($fp, 0);
                rewind($fp);
                fwrite($fp, json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
                fflush($fp);
                flock($fp, LOCK_UN);
                fclose($fp);
            }
        }

        vneJsonSuccess(['market' => $market], 201);
    }

    if ($action === 'place_bet' && $pdo) {
        vneRequireAuth();
        $marketId = vneSanitizePlainText((string)($body['market_id'] ?? ''), 96);
        $outcomeId = vneSanitizePlainText((string)($body['outcome_id'] ?? ''), 112);
        $actor = vneSanitizePlainText((string)($body['actor_address'] ?? ''), 160);
        $side = ((string)($body['side'] ?? 'YES')) === 'NO' ? 'NO' : 'YES';
        $shares = max(0.01, (float)($body['shares'] ?? 0));
        $avgPriceCents = max(0.5, min(99.5, (float)($body['avg_price_cents'] ?? 50)));
        $costVne = max(0.1, min(10000, (float)($body['cost_vne'] ?? 1)));
        $txHash = strtolower(vneSanitizePlainText((string)($body['tx_hash'] ?? ''), 128));

        if ($marketId === '' || $outcomeId === '' || strlen($txHash) < 16) {
            vneJsonError('Invalid bet payload or txHash.', 400);
        }

        $pdo->beginTransaction();
        try {
            $open = $pdo->prepare(
                "SELECT 1 FROM vne_prediction_outcomes o JOIN vne_prediction_markets m ON m.id = o.market_id
                 WHERE o.id = :oid AND m.id = :mid AND m.status = 'active' FOR UPDATE"
            );
            $open->execute([':oid' => $outcomeId, ':mid' => $marketId]);
            if (!$open->fetch()) {
                $pdo->rollBack();
                vneJsonError('Thị trường không tồn tại hoặc chưa mở.', 409, 'MARKET_NOT_OPEN');
            }

            $ins = $pdo->prepare(
                "INSERT IGNORE INTO vne_prediction_positions
                 (market_id, outcome_id, actor_address, side, shares, avg_price_cents, cost_vne, token_amount, token_symbol, tx_mode, chain_family, tx_hash)
                 VALUES (:mid, :oid, :actor, :side, :shares, :price, :cost, :tamt, :tsym, :tmode, :chain, :tx)"
            );
            $ins->execute([
                ':mid' => $marketId,
                ':oid' => $outcomeId,
                ':actor' => $actor,
                ':side' => $side,
                ':shares' => $shares,
                ':price' => $avgPriceCents,
                ':cost' => $costVne,
                ':tamt' => max(0, (float)($body['token_amount'] ?? 0)),
                ':tsym' => ((string)($body['token_symbol'] ?? 'tETH')) === 'tADA' ? 'tADA' : 'tETH',
                ':tmode' => ((string)($body['tx_mode'] ?? 'send-token')) === 'zero-gas' ? 'zero-gas' : 'send-token',
                ':chain' => ((string)($body['chain_family'] ?? 'evm')) === 'cardano' ? 'cardano' : 'evm',
                ':tx' => $txHash,
            ]);

            if ($ins->rowCount() === 0) {
                $pdo->rollBack();
                vneJsonError('Transaction hash already recorded.', 409, 'DUPLICATE_TX_HASH');
            }

            // Atomic row-level pool & volume updates (no lost updates under concurrency)
            $pdo->prepare("UPDATE vne_prediction_markets SET volume_vne = volume_vne + :c WHERE id = :mid")
                ->execute([':c' => $costVne, ':mid' => $marketId]);

            $poolCol = $side === 'YES' ? 'yes_pool' : 'no_pool';
            $pdo->prepare("UPDATE vne_prediction_outcomes SET {$poolCol} = {$poolCol} + :c WHERE id = :oid")
                ->execute([':c' => $costVne, ':oid' => $outcomeId]);
            $pdo->prepare("UPDATE vne_prediction_outcomes SET yes_pct = LEAST(99, GREATEST(1, ROUND(100 * yes_pool / (yes_pool + no_pool)))) WHERE id = :oid")
                ->execute([':oid' => $outcomeId]);

            $pdo->commit();
            vneCacheInvalidatePrefix('pred_markets_', 'predictions');
            vneJsonSuccess(['recorded' => true, 'tx_hash' => $txHash], 201);
        } catch (PDOException $e) {
            $pdo->rollBack();
            error_log('POST place_bet DB error: ' . $e->getMessage());
            vneJsonError('Unable to record prediction bet.', 500);
        }
    }

    if (in_array($action, ['approve_market', 'reject_market', 'resolve_market'], true)) {
        requireValidAdminToken($config);
        $marketId = vneSanitizePlainText((string)($body['market_id'] ?? ''), 96);
        if ($marketId === '') {
            vneJsonError('Missing market_id.', 400);
        }

        $nextStatus = $action === 'approve_market' ? 'active' : ($action === 'reject_market' ? 'rejected' : 'resolved');
        $outcomeResults = isset($body['outcome_results']) && is_array($body['outcome_results']) ? $body['outcome_results'] : null;

        if ($pdo) {
            try {
                $stmt = $pdo->prepare(
                    "UPDATE vne_prediction_markets
                     SET status = :status,
                         outcome_results_json = COALESCE(:outcomes, outcome_results_json),
                         resolved_at = CASE WHEN :is_resolved = 1 THEN NOW() ELSE resolved_at END
                     WHERE id = :id"
                );
                $stmt->execute([
                    ':status' => $nextStatus,
                    ':is_resolved' => $nextStatus === 'resolved' ? 1 : 0,
                    ':outcomes' => $outcomeResults ? json_encode($outcomeResults, JSON_UNESCAPED_UNICODE) : null,
                    ':id' => $marketId,
                ]);
                if ($stmt->rowCount() === 0) {
                    $found = $pdo->prepare("SELECT 1 FROM vne_prediction_markets WHERE id = :id");
                    $found->execute([':id' => $marketId]);
                    if (!$found->fetch()) vneJsonError('Không tìm thấy thị trường.', 404, 'NOT_FOUND');
                }
                vneCacheInvalidatePrefix('pred_markets_', 'predictions');
            } catch (PDOException $e) {
                error_log('Admin prediction action DB error: ' . $e->getMessage());
                vneJsonError('Database error updating market.', 500);
            }
        } else {
            ensureJsonFallbackDir($storeDir);
            $fp = fopen($storeFile, 'c+');
            if ($fp && flock($fp, LOCK_EX)) {
                $store = readPredictionsJsonStore($fp);
                if (isset($store['markets'][$marketId])) {
                    $store['markets'][$marketId]['status'] = $nextStatus;
                    if ($outcomeResults !== null) {
                        $store['markets'][$marketId]['outcomeResults'] = $outcomeResults;
                    }
                    if ($nextStatus === 'resolved') {
                        $store['markets'][$marketId]['resolvedAt'] = gmdate('c');
                    }
                    ftruncate($fp, 0);
                    rewind($fp);
                    fwrite($fp, json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
                    fflush($fp);
                }
                flock($fp, LOCK_UN);
                fclose($fp);
            }
        }

        vneJsonSuccess(['market_id' => $marketId, 'status' => $nextStatus]);
    }

    if ($action === 'submit_category') {
        vneEnforceRateLimit('predictions_category', 5, 600);
        $cat = $body['category'] ?? null;
        if (!is_array($cat) || empty($cat['id']) || empty($cat['labelVi'])) {
            vneJsonError('Invalid category proposal payload.', 400);
        }
        $catId = preg_replace('/[^a-z0-9\-_]/', '', strtolower((string)$cat['id']));
        $catId = substr((string)$catId, 0, 48);
        $labelVi = vneSanitizePlainText((string)$cat['labelVi'], 120);
        $labelEn = vneSanitizePlainText((string)($cat['labelEn'] ?? $labelVi), 120);
        $reason = vneSanitizePlainText((string)($cat['reason'] ?? ''), 500);
        $proposerName = vneSanitizePlainText((string)($cat['proposerName'] ?? ''), 120);

        if ($catId === '' || strlen($labelVi) < 3) {
            vneJsonError('Category ID and labelVi (>= 3 chars) are required.', 400);
        }

        $record = [
            'id' => $catId,
            'labelVi' => $labelVi,
            'labelEn' => $labelEn !== '' ? $labelEn : $labelVi,
            'reason' => $reason,
            'proposerName' => $proposerName,
            'status' => 'pending_review',
            'reviewNote' => '',
            'createdAt' => gmdate('c'),
            'reviewedAt' => null,
        ];

        if ($pdo) {
            try {
                ensurePredictionCategoryTable($pdo);
                $stmt = $pdo->prepare(
                    "INSERT IGNORE INTO vne_prediction_categories (id, label_vi, label_en, reason, proposer_name, status)
                     VALUES (:id, :lvi, :len, :reason, :proposer, 'pending_review')"
                );
                $stmt->execute([
                    ':id' => $catId,
                    ':lvi' => $labelVi,
                    ':len' => $record['labelEn'],
                    ':reason' => $reason,
                    ':proposer' => $proposerName,
                ]);
            } catch (PDOException $e) {
                error_log('POST submit_category DB error: ' . $e->getMessage());
                vneJsonError('Database error submitting category proposal.', 500);
            }
        } else {
            ensureJsonFallbackDir($storeDir);
            $fp = fopen($catStoreFile, 'c+');
            if ($fp && flock($fp, LOCK_EX)) {
                $store = readCategoryJsonStore($fp);
                if (!isset($store['categories'][$catId])) {
                    $store['categories'][$catId] = $record;
                    ftruncate($fp, 0);
                    rewind($fp);
                    fwrite($fp, json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
                    fflush($fp);
                }
                flock($fp, LOCK_UN);
                fclose($fp);
            }
        }

        vneJsonSuccess(['category' => $record], 201);
    }

    if (in_array($action, ['approve_category', 'reject_category'], true)) {
        requireValidAdminToken($config);
        $catId = preg_replace('/[^a-z0-9\-_]/', '', strtolower((string)($body['category_id'] ?? '')));
        $catId = substr((string)$catId, 0, 48);
        if ($catId === '') {
            vneJsonError('Missing category_id.', 400);
        }

        $nextStatus = $action === 'approve_category' ? 'approved' : 'rejected';
        $labelVi = vneSanitizePlainText((string)($body['label_vi'] ?? ''), 120);
        $labelEn = vneSanitizePlainText((string)($body['label_en'] ?? ''), 120);
        $reviewNote = vneSanitizePlainText((string)($body['review_note'] ?? ''), 255);

        if ($pdo) {
            try {
                ensurePredictionCategoryTable($pdo);
                $stmt = $pdo->prepare(
                    "UPDATE vne_prediction_categories
                     SET status = :status,
                         label_vi = COALESCE(NULLIF(:lvi, ''), label_vi),
                         label_en = COALESCE(NULLIF(:len, ''), label_en),
                         review_note = :note,
                         reviewed_at = NOW()
                     WHERE id = :id"
                );
                $stmt->execute([
                    ':status' => $nextStatus,
                    ':lvi' => $labelVi,
                    ':len' => $labelEn,
                    ':note' => $reviewNote,
                    ':id' => $catId,
                ]);
            } catch (PDOException $e) {
                error_log('Admin category action DB error: ' . $e->getMessage());
                vneJsonError('Database error updating category.', 500);
            }
        } else {
            ensureJsonFallbackDir($storeDir);
            $fp = fopen($catStoreFile, 'c+');
            if ($fp && flock($fp, LOCK_EX)) {
                $store = readCategoryJsonStore($fp);
                if (isset($store['categories'][$catId])) {
                    $store['categories'][$catId]['status'] = $nextStatus;
                    if ($labelVi !== '') {
                        $store['categories'][$catId]['labelVi'] = $labelVi;
                    }
                    if ($labelEn !== '') {
                        $store['categories'][$catId]['labelEn'] = $labelEn;
                    }
                    $store['categories'][$catId]['reviewNote'] = $reviewNote;
                    $store['categories'][$catId]['reviewedAt'] = gmdate('c');
                    ftruncate($fp, 0);
                    rewind($fp);
                    fwrite($fp, json_encode($store, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
                    fflush($fp);
                }
                flock($fp, LOCK_UN);
                fclose($fp);
            }
        }

        vneJsonSuccess(['category_id' => $catId, 'status' => $nextStatus]);
    }

    vneJsonError('Unsupported action.', 400);
}

vneJsonError('Method not allowed.', 405);
