<?php
/**
 * THƯ VIỆN SÁCH, TÀI LIỆU & MỞ KHÓA 0Đ (VNE POINTS / CRYPTO TESTNET)
 */

require_once __DIR__ . '/core/bootstrap.php';

vneBootstrapApi();
$pdo = getDbConnection();
if (!$pdo) {
    vneJsonError('Không thể kết nối cơ sở dữ liệu.', 503, 'DB_UNAVAILABLE');
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $isMediaList = isset($_GET['media']) && $_GET['media'] === '1';
    if ($isMediaList) {
        vneVerifyAdminAccess();
        $rootDir = dirname(__DIR__);
        $scanDirs = [
            ['dir' => $rootDir . '/uploads/books', 'prefix' => '/uploads/books', 'source' => 'uploads'],
            ['dir' => $rootDir . '/wp-content/uploads', 'prefix' => '/wp-content/uploads', 'source' => 'wp-content'],
        ];
        $byCanonical = [];
        $seenNormUrls = [];
        $scanned = 0;
        foreach ($scanDirs as $cfg) {
            if (!is_dir($cfg['dir'])) continue;
            try {
                $it = new RecursiveIteratorIterator(
                    new RecursiveDirectoryIterator($cfg['dir'], FilesystemIterator::SKIP_DOTS),
                    RecursiveIteratorIterator::LEAVES_ONLY,
                    RecursiveIteratorIterator::CATCH_GET_CHILD
                );
                foreach ($it as $fileInfo) {
                    try {
                        if (!$fileInfo->isFile()) continue;
                        $ext = strtolower($fileInfo->getExtension());
                        if (!in_array($ext, ['png', 'jpg', 'jpeg', 'webp'], true)) continue;
                        $relPath = str_replace('\\', '/', substr($fileInfo->getPathname(), strlen($cfg['dir'])));
                        $url = $cfg['prefix'] . $relPath;
                        $isThumb = (bool)preg_match('/-\d{2,4}x\d{2,4}\.[^.]+$/i', $relPath);
                        $canonicalKey = strtolower((string)preg_replace('/(?:-\d{2,4}x\d{2,4}|-scaled)(?=\.[^.]+$)/i', '', $url));
                        $size = (int)$fileInfo->getSize();
                        $mtime = (int)$fileInfo->getMTime();

                        $existing = $byCanonical[$canonicalKey] ?? null;
                        $shouldReplace = !$existing
                            || ($existing['_is_thumb'] && !$isThumb)
                            || ($existing['_is_thumb'] === $isThumb && $size > $existing['size']);

                        if ($shouldReplace) {
                            $byCanonical[$canonicalKey] = [
                                'url' => $url,
                                'name' => $fileInfo->getFilename(),
                                'size' => $size,
                                'modified_at' => $mtime,
                                'source' => $cfg['source'],
                                '_is_thumb' => $isThumb,
                            ];
                        }
                        $scanned++;
                        if ($scanned >= 1500) break 2;
                    } catch (\Throwable $fileErr) {
                        continue;
                    }
                }
            } catch (\Throwable $dirErr) {
                continue;
            }
        }

        $items = [];
        foreach ($byCanonical as $entry) {
            unset($entry['_is_thumb']);
            $norm = strtolower(parse_url($entry['url'], PHP_URL_PATH) ?: $entry['url']);
            $seenNormUrls[$norm] = true;
            $items[] = $entry;
        }
        usort($items, fn($a, $b) => $b['modified_at'] <=> $a['modified_at']);

        // Also include distinct cover_image URLs stored in DB products
        try {
            $dbCovers = $pdo->query("SELECT cover_image, MAX(title) AS title FROM products WHERE cover_image IS NOT NULL AND cover_image != '' GROUP BY cover_image ORDER BY MAX(id) DESC LIMIT 200");
            foreach ($dbCovers->fetchAll() as $row) {
                $u = trim((string)$row['cover_image']);
                $norm = strtolower(parse_url($u, PHP_URL_PATH) ?: $u);
                if ($u === '' || isset($seenNormUrls[$norm])) continue;
                $seenNormUrls[$norm] = true;
                $items[] = [
                    'url' => $u,
                    'name' => basename(parse_url($u, PHP_URL_PATH) ?: $u),
                    'size' => 0,
                    'modified_at' => 0,
                    'source' => 'database',
                ];
            }
        } catch (\Throwable $dbErr) {
            // Non-fatal: still return filesystem media items
        }
        vneJsonSuccess(array_slice($items, 0, 300));
    }

    $isAdminList = isset($_GET['admin']) && $_GET['admin'] === '1';
    if ($isAdminList) {
        vneVerifyAdminAccess();
        $stmt = $pdo->query(
            "SELECT id, wp_id, slug, title, category_slug, category_name, unlock_type, points_cost,
                    cover_image, external_url, short_description, description_html, status, download_count, updated_at
             FROM products ORDER BY id DESC"
        );
        vneJsonSuccess($stmt->fetchAll());
    }

    $slug = isset($_GET['slug']) ? vneSanitizeSlug((string)$_GET['slug']) : '';
    if ($slug !== '') {
        $stmt = $pdo->prepare(
            "SELECT id, wp_id, slug, title, category_slug, category_name, unlock_type, points_cost,
                    cover_image, external_url, short_description, description_html, faq_json, download_count
             FROM products WHERE slug = :slug AND status = 'published' LIMIT 1"
        );
        $stmt->execute([':slug' => $slug]);
        $item = $stmt->fetch();
        if (!$item) vneJsonError('Không tìm thấy tài liệu.', 404, 'NOT_FOUND');
        vneJsonSuccess($item);
    }

    $cat = isset($_GET['category']) ? vneSanitizeSlug((string)$_GET['category']) : '';
    $cacheKey = "products_list_{$cat}";
    $cached = vneCacheGet($cacheKey, 300);
    if ($cached !== null) vneJsonSuccess($cached);

    $sql = "SELECT id, wp_id, slug, title, category_slug, category_name, unlock_type, points_cost, cover_image, external_url, short_description, download_count
            FROM products WHERE status = 'published'";
    $params = [];
    if ($cat !== '') {
        $sql .= " AND category_slug = :cat";
        $params[':cat'] = $cat;
    }
    $sql .= " ORDER BY id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();
    vneCacheSet($cacheKey, $rows);
    vneJsonSuccess($rows);
}

if ($method === 'POST') {
    vneEnforceRateLimit('unlock', 20, 60);
    $body = vneReadJsonBody();
    $action = (string)($body['action'] ?? 'unlock');

    if ($action === 'upload_cover') {
        vneVerifyAdminAccess();
        $dataUri = trim((string)($body['data_uri'] ?? ''));
        $rawSlug = vneSanitizeSlug((string)($body['slug'] ?? 'book'));
        $slugPrefix = $rawSlug !== '' ? substr($rawSlug, 0, 60) : 'book';
        if (!preg_match('#^data:image/(png|jpeg|jpg|webp);base64,(.+)$#i', $dataUri, $m)) {
            vneJsonError('Định dạng ảnh không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP).', 400, 'INVALID_IMAGE');
        }
        $bin = base64_decode($m[2], true);
        if ($bin === false || strlen($bin) < 64 || strlen($bin) > 5 * 1024 * 1024) {
            vneJsonError('Dung lượng ảnh phải từ 64B đến 5MB.', 400, 'INVALID_IMAGE_SIZE');
        }
        $imgInfo = @getimagesizefromstring($bin);
        if ($imgInfo === false || !in_array((int)($imgInfo[2] ?? 0), [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_WEBP], true)) {
            vneJsonError('Nội dung tệp ảnh không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP).', 400, 'INVALID_IMAGE_CONTENT');
        }
        $ext = strtolower($m[1]) === 'jpeg' ? 'jpg' : strtolower($m[1]);
        $bookDir = dirname(__DIR__) . '/uploads/books';
        if (!is_dir($bookDir)) {
            @mkdir($bookDir, 0755, true);
        }
        $filename = $slugPrefix . '-' . time() . '-' . substr(bin2hex(random_bytes(4)), 0, 8) . '.' . $ext;
        if (@file_put_contents($bookDir . '/' . $filename, $bin) === false) {
            vneJsonError('Không thể lưu file ảnh lên máy chủ.', 500, 'UPLOAD_FAILED');
        }
        vneJsonSuccess(['cover_image' => '/uploads/books/' . $filename], 201);
    }

    if ($action === 'upsert_book') {
        vneVerifyAdminAccess();
        $slug = vneSanitizeSlug((string)($body['slug'] ?? ''));
        $title = vneSanitizePlainText((string)($body['title'] ?? ''), 500);
        $catSlug = vneSanitizeSlug((string)($body['category_slug'] ?? 'kinh-te-so'));
        $catName = vneSanitizePlainText((string)($body['category_name'] ?? 'Sách Kinh tế số'), 150);
        $cover = vneSanitizePlainText((string)($body['cover_image'] ?? ''), 500);
        $clearCover = !empty($body['clear_cover']);
        $extUrl = vneSanitizePlainText((string)($body['external_url'] ?? ''), 700);
        $shortDesc = vneSanitizePlainText((string)($body['short_description'] ?? ''), 1000);
        $descHtml = vneSanitizeHtml((string)($body['description_html'] ?? ''));
        $pointsCost = max(0, min(500, (int)($body['points_cost'] ?? 10)));
        $status = ($body['status'] ?? 'published') === 'draft' ? 'draft' : 'published';
        if ($slug === '' || $title === '') {
            vneJsonError('Thiếu slug hoặc tiêu đề sách.', 400);
        }
        $coverSql = $clearCover
            ? 'NULL'
            : "COALESCE(NULLIF(VALUES(cover_image), ''), cover_image)";
        $stmt = $pdo->prepare("
            INSERT INTO products (slug, title, category_slug, category_name, unlock_type, points_cost, cover_image, external_url, short_description, description_html, status)
            VALUES (:slug, :title, :cs, :cn, :ut, :pc, :ci, :eu, :sd, :dh, :st)
            ON DUPLICATE KEY UPDATE
              title = VALUES(title),
              category_slug = VALUES(category_slug),
              category_name = VALUES(category_name),
              unlock_type = VALUES(unlock_type),
              points_cost = VALUES(points_cost),
              cover_image = {$coverSql},
              external_url = COALESCE(NULLIF(VALUES(external_url), ''), external_url),
              short_description = COALESCE(NULLIF(VALUES(short_description), ''), short_description),
              description_html = COALESCE(NULLIF(VALUES(description_html), ''), description_html),
              status = VALUES(status)
        ");
        $stmt->execute([
            ':slug' => $slug,
            ':title' => $title,
            ':cs' => $catSlug ?: 'kinh-te-so',
            ':cn' => $catName,
            ':ut' => $pointsCost > 0 ? 'points' : 'free',
            ':pc' => $pointsCost,
            ':ci' => $clearCover ? null : ($cover ?: null),
            ':eu' => $extUrl ?: null,
            ':sd' => $shortDesc,
            ':dh' => $descHtml,
            ':st' => $status,
        ]);
        vneCacheInvalidatePrefix('products_list_');
        vneJsonSuccess([
            'saved' => true,
            'slug' => $slug,
            'cover_image' => $clearCover ? null : ($cover ?: null),
            'status' => $status,
            'url' => "https://vneconomics.com/product/{$slug}/",
        ], 201);
    }

    $claims = vneRequireAuth();
    $productId = (int)($body['product_id'] ?? 0);
    if ($productId <= 0) vneJsonError('Thiếu product_id.', 400);

    $uid = (string)$claims['sub'];
    $userStmt = $pdo->prepare("SELECT id FROM users WHERE firebase_uid = :uid LIMIT 1");
    $userStmt->execute([':uid' => $uid]);
    $user = $userStmt->fetch();
    if (!$user) vneJsonError('Tài khoản chưa được đồng bộ.', 403);
    $userId = (int)$user['id'];

    $prodStmt = $pdo->prepare("SELECT id, title, unlock_type, points_cost FROM products WHERE id = :id LIMIT 1");
    $prodStmt->execute([':id' => $productId]);
    $product = $prodStmt->fetch();
    if (!$product) vneJsonError('Tài liệu không tồn tại.', 404);

    $pdo->beginTransaction();
    try {
        $checkUnlock = $pdo->prepare("SELECT id FROM unlock_logs WHERE user_id = :u AND item_type = 'product' AND item_id = :p LIMIT 1");
        $checkUnlock->execute([':u' => $userId, ':p' => $productId]);
        if (!$checkUnlock->fetch()) {
            $cost = $product['unlock_type'] === 'free' ? 0 : (int)$product['points_cost'];
            if ($cost > 0) {
                $ptsStmt = $pdo->prepare("SELECT total_points FROM user_points WHERE user_id = :u FOR UPDATE");
                $ptsStmt->execute([':u' => $userId]);
                $pts = (int)$ptsStmt->fetchColumn();
                if ($pts < $cost) {
                    $pdo->rollBack();
                    vneJsonError("Bạn cần {$cost} VNE Points (hiện có {$pts}).", 402, 'INSUFFICIENT_POINTS');
                }
                $pdo->prepare("UPDATE user_points SET total_points = total_points - :c WHERE user_id = :u")->execute([':c' => $cost, ':u' => $userId]);
                $pdo->prepare("INSERT INTO user_point_events (user_id, points_delta, action_type, reason) VALUES (:u, :d, 'unlock_item', :r)")
                    ->execute([':u' => $userId, ':d' => -$cost, ':r' => 'Mở khóa: ' . $product['title']]);
            }
            $pdo->prepare("INSERT INTO unlock_logs (user_id, item_type, item_id, unlock_method, points_spent) VALUES (:u, 'product', :p, :m, :s)")
                ->execute([':u' => $userId, ':p' => $productId, ':m' => $cost > 0 ? 'points' : 'free', ':s' => $cost]);
        }
        $pdo->commit();
        $token = vneGenerateDownloadToken($userId, $productId, 300);
        vneJsonSuccess(['unlocked' => true, 'download_token' => $token]);
    } catch (\Throwable $e) {
        $pdo->rollBack();
        vneJsonError('Không thể xử lý mở khóa tài liệu.', 500, 'SERVER_ERROR');
    }
}

vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
