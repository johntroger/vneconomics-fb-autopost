<?php
/**
 * SÀN CÔNG NGHỆ (VNE TECH MALL) - API QUẢN LÝ & TRA CỨU
 */

require_once __DIR__ . '/core/bootstrap.php';

vneBootstrapApi();
$pdo = getDbConnection();
if (!$pdo) {
    vneJsonError('Không thể kết nối cơ sở dữ liệu.', 503, 'DB_UNAVAILABLE');
}

function vneFormatTechRow(array $row): array {
    $payload = [];
    if (!empty($row['payload_json'])) {
        $decoded = json_decode((string)$row['payload_json'], true);
        if (is_array($decoded)) {
            $payload = $decoded;
        }
    }

    return array_merge([
        'id' => (int)($row['id'] ?? 0),
        'slug' => (string)$row['slug'],
        'division' => (string)$row['division'],
        'categorySlug' => (string)$row['category_slug'],
        'titleVi' => (string)$row['title_vi'],
        'titleEn' => (string)$row['title_en'],
        'vendor' => (string)$row['vendor'],
        'originCountryVi' => (string)($row['origin_country_vi'] ?? ''),
        'originCountryEn' => (string)($row['origin_country_en'] ?? ''),
        'releaseYear' => (string)($row['release_year'] ?? '2026'),
        'maturity' => (string)$row['maturity'],
        'costModel' => (string)$row['cost_model'],
        'priceNoteVi' => (string)($row['price_note_vi'] ?? ''),
        'priceNoteEn' => (string)($row['price_note_en'] ?? ''),
        'shortDescVi' => (string)($row['short_desc_vi'] ?? ''),
        'shortDescEn' => (string)($row['short_desc_en'] ?? ''),
        'tldrVi' => (string)($row['tldr_vi'] ?? ''),
        'tldrEn' => (string)($row['tldr_en'] ?? ''),
        'referenceUrl' => (string)$row['reference_url'],
        'referenceDomain' => (string)$row['reference_domain'],
        'docsUrl' => $row['docs_url'] ?: null,
        'coverImage' => $row['cover_image'] ?: null,
        'status' => (string)($row['status'] ?? 'published'),
        'highlightsVi' => $payload['highlightsVi'] ?? [],
        'highlightsEn' => $payload['highlightsEn'] ?? [],
        'specs' => $payload['specs'] ?? [],
        'economicImpactVi' => $payload['economicImpactVi'] ?? '',
        'economicImpactEn' => $payload['economicImpactEn'] ?? '',
        'prosVi' => $payload['prosVi'] ?? [],
        'prosEn' => $payload['prosEn'] ?? [],
        'considerationsVi' => $payload['considerationsVi'] ?? [],
        'considerationsEn' => $payload['considerationsEn'] ?? [],
        'scores' => $payload['scores'] ?? [
            'maturity' => 9.0,
            'deployEase' => 8.5,
            'costEfficiency' => 8.5,
            'security' => 9.0,
            'economicImpact' => 9.0,
        ],
        'industriesVi' => $payload['industriesVi'] ?? [],
        'industriesEn' => $payload['industriesEn'] ?? [],
    ]);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $isAdminList = isset($_GET['admin']) && $_GET['admin'] === '1';
    if ($isAdminList) {
        vneVerifyAdminAccess();
        try {
            $stmt = $pdo->query("SELECT * FROM tech_products ORDER BY id DESC");
            $rows = array_map('vneFormatTechRow', $stmt->fetchAll());
            vneJsonSuccess($rows);
        } catch (\Throwable $e) {
            vneJsonSuccess([]);
        }
    }

    $rows = vneCacheGetOrBuild('tech_products_published_v1', 300, static function () use ($pdo): array {
        try {
            $stmt = $pdo->query("SELECT * FROM tech_products WHERE status = 'published' ORDER BY id DESC");
            return array_map('vneFormatTechRow', $stmt->fetchAll());
        } catch (\Throwable $e) {
            return [];
        }
    });
    vneJsonSuccess($rows);
}

vneVerifyAdminAccess();
$body = vneReadJsonBody();

if ($method === 'POST' || $method === 'PUT') {
    $slug = vneSanitizeSlug((string)($body['slug'] ?? ''));
    $titleVi = trim((string)($body['titleVi'] ?? ''));
    $titleEn = trim((string)($body['titleEn'] ?? $titleVi));
    $vendor = trim((string)($body['vendor'] ?? ''));
    $referenceUrl = trim((string)($body['referenceUrl'] ?? ''));

    if ($slug === '' || $titleVi === '' || $vendor === '' || $referenceUrl === '') {
        vneJsonError('Thiếu slug, tên công nghệ, hãng hoặc link tham khảo.', 400, 'INVALID_PAYLOAD');
    }

    $parsedHost = parse_url($referenceUrl, PHP_URL_HOST);
    $referenceDomain = trim((string)($body['referenceDomain'] ?? ($parsedHost ?: '')));
    $referenceDomain = preg_replace('/^www\./i', '', $referenceDomain);

    $payloadJson = json_encode([
        'highlightsVi' => $body['highlightsVi'] ?? [],
        'highlightsEn' => $body['highlightsEn'] ?? [],
        'specs' => $body['specs'] ?? [],
        'economicImpactVi' => $body['economicImpactVi'] ?? '',
        'economicImpactEn' => $body['economicImpactEn'] ?? '',
        'prosVi' => $body['prosVi'] ?? [],
        'prosEn' => $body['prosEn'] ?? [],
        'considerationsVi' => $body['considerationsVi'] ?? [],
        'considerationsEn' => $body['considerationsEn'] ?? [],
        'scores' => $body['scores'] ?? [
            'maturity' => 9.0,
            'deployEase' => 8.5,
            'costEfficiency' => 8.5,
            'security' => 9.0,
            'economicImpact' => 9.0,
        ],
        'industriesVi' => $body['industriesVi'] ?? [],
        'industriesEn' => $body['industriesEn'] ?? [],
    ], JSON_UNESCAPED_UNICODE);

    $sql = "INSERT INTO tech_products (
                slug, division, category_slug, title_vi, title_en, vendor,
                origin_country_vi, origin_country_en, release_year, maturity, cost_model,
                price_note_vi, price_note_en, short_desc_vi, short_desc_en,
                tldr_vi, tldr_en, reference_url, reference_domain, docs_url, cover_image,
                payload_json, status
            ) VALUES (
                :slug, :division, :category_slug, :title_vi, :title_en, :vendor,
                :origin_vi, :origin_en, :release_year, :maturity, :cost_model,
                :price_vi, :price_en, :short_vi, :short_en,
                :tldr_vi, :tldr_en, :ref_url, :ref_domain, :docs_url, :cover_image,
                :payload_json, :status
            ) ON DUPLICATE KEY UPDATE
                division = VALUES(division),
                category_slug = VALUES(category_slug),
                title_vi = VALUES(title_vi),
                title_en = VALUES(title_en),
                vendor = VALUES(vendor),
                origin_country_vi = VALUES(origin_country_vi),
                origin_country_en = VALUES(origin_country_en),
                release_year = VALUES(release_year),
                maturity = VALUES(maturity),
                cost_model = VALUES(cost_model),
                price_note_vi = VALUES(price_note_vi),
                price_note_en = VALUES(price_note_en),
                short_desc_vi = VALUES(short_desc_vi),
                short_desc_en = VALUES(short_desc_en),
                tldr_vi = VALUES(tldr_vi),
                tldr_en = VALUES(tldr_en),
                reference_url = VALUES(reference_url),
                reference_domain = VALUES(reference_domain),
                docs_url = VALUES(docs_url),
                cover_image = VALUES(cover_image),
                payload_json = VALUES(payload_json),
                status = VALUES(status)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':slug' => $slug,
        ':division' => (string)($body['division'] ?? 'hardware'),
        ':category_slug' => (string)($body['categorySlug'] ?? 'flycam-uav'),
        ':title_vi' => $titleVi,
        ':title_en' => $titleEn,
        ':vendor' => $vendor,
        ':origin_vi' => (string)($body['originCountryVi'] ?? ''),
        ':origin_en' => (string)($body['originCountryEn'] ?? ''),
        ':release_year' => (string)($body['releaseYear'] ?? '2026'),
        ':maturity' => (string)($body['maturity'] ?? 'mass'),
        ':cost_model' => (string)($body['costModel'] ?? 'consumer_hardware'),
        ':price_vi' => (string)($body['priceNoteVi'] ?? ''),
        ':price_en' => (string)($body['priceNoteEn'] ?? ''),
        ':short_vi' => (string)($body['shortDescVi'] ?? ''),
        ':short_en' => (string)($body['shortDescEn'] ?? ''),
        ':tldr_vi' => (string)($body['tldrVi'] ?? ''),
        ':tldr_en' => (string)($body['tldrEn'] ?? ''),
        ':ref_url' => $referenceUrl,
        ':ref_domain' => $referenceDomain,
        ':docs_url' => $body['docsUrl'] ?: null,
        ':cover_image' => $body['coverImage'] ?: null,
        ':payload_json' => $payloadJson,
        ':status' => (string)($body['status'] ?? 'published'),
    ]);

    vneCacheInvalidatePrefix('tech_products_');
    vneJsonSuccess(['slug' => $slug, 'saved' => true]);
}

if ($method === 'DELETE') {
    $slug = vneSanitizeSlug((string)($_GET['slug'] ?? $body['slug'] ?? ''));
    if ($slug === '') {
        vneJsonError('Thiếu slug cần xóa.', 400, 'INVALID_SLUG');
    }
    $stmt = $pdo->prepare("DELETE FROM tech_products WHERE slug = :s LIMIT 1");
    $stmt->execute([':s' => $slug]);
    vneCacheInvalidatePrefix('tech_products_');
    vneJsonSuccess(['deleted' => true, 'slug' => $slug]);
}

vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
