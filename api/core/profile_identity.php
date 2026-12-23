<?php
/**
 * CHỦ SỞ HỮU HỒ SƠ CÔNG KHAI
 * Hồ sơ thuộc về Firebase UID. Phần trước @ của email chỉ là gợi ý đường dẫn ban đầu:
 * an@gmail.com và an@cong-ty.vn là hai người khác nhau.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

function vneSanitizeProfileHandle(string $raw): string {
    return strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', $raw));
}

function vneDeriveHandleFromEmail(string $email, string $fallback = ''): string {
    $prefix = '';
    if ($email !== '' && str_contains($email, '@')) {
        $prefix = vneSanitizeProfileHandle(explode('@', $email)[0]);
    }
    if (strlen($prefix) >= 3) {
        return substr($prefix, 0, 32);
    }
    if ($prefix !== '') {
        return substr('u-' . $prefix, 0, 32);
    }
    $cleanFallback = vneSanitizeProfileHandle($fallback);
    if (strlen($cleanFallback) >= 3) {
        return substr($cleanFallback, 0, 32);
    }
    $seed = $email !== '' ? $email : ($fallback !== '' ? $fallback : 'vne');
    return 'member-' . substr(hash('sha256', $seed), 0, 6);
}

function vneReadProfilesJson(): array {
    $file = dirname(__DIR__, 2) . '/data/public_profiles.json';
    $decoded = is_file($file) ? json_decode((string)@file_get_contents($file), true) : null;
    return is_array($decoded) ? array_filter($decoded, 'is_array') : [];
}

/** Chép các trường chỉ có trong JSON sang cột MySQL vừa thêm (migration 017), nhất là chế độ riêng tư. */
function vneCopyProfilesFromJson(PDO $pdo): int {
    $json = static fn($v) => json_encode($v ?: new stdClass(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $stmt = $pdo->prepare(
        "UPDATE vne_public_profiles SET is_public = :pub, firebase_uid = :uid, role_label = :role, target_goal = :goal,
            organization = :org, cover_theme = :theme, social_links_json = :soc, stats_json = :stats,
            created_at = COALESCE(:made, created_at), updated_at = updated_at
         WHERE original_handle = :o"
    );
    $n = 0;
    $pdo->beginTransaction();
    try {
        foreach (vneReadProfilesJson() as $k => $row) {
            $stmt->execute([
                ':pub' => ($row['is_public'] ?? true) ? 1 : 0,
                ':uid' => ($row['firebase_uid'] ?? '') ?: null,
                ':role' => $row['role_label'] ?? 'Sinh viên',
                ':goal' => $row['target_goal'] ?? '',
                ':org' => $row['organization'] ?? '',
                ':theme' => $row['cover_theme'] ?? 'navy',
                ':soc' => $json($row['social_links'] ?? null),
                ':stats' => $json($row['stats'] ?? null),
                ':made' => ($row['created_at'] ?? '') ?: null,
                ':o' => $row['original_handle'] ?? $k,
            ]);
            $n += $stmt->rowCount();
        }
        $pdo->commit();
    } catch (\Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    return $n;
}

/** Ghép bản JSON và bản MySQL của một hồ sơ; MySQL thắng, trừ các cột còn trống UID. */
function vneMergeProfileSources(?array $dbRow, ?array $jsonRow): ?array {
    if ($dbRow === null || $jsonRow === null) {
        return $dbRow ?? $jsonRow;
    }
    $merged = array_merge($jsonRow, $dbRow);
    $merged['firebase_uid'] = ($dbRow['firebase_uid'] ?? '') ?: ($jsonRow['firebase_uid'] ?? '');
    return $merged;
}

/** Tìm hồ sơ theo original_handle hoặc custom_handle. Lỗi DB được ném ra để không ai được coi là chủ do nhầm. */
function vneFindProfileByHandle(?PDO $pdo, string $handle): ?array {
    if ($handle === '') {
        return null;
    }
    $dbRow = null;
    if ($pdo) {
        $stmt = $pdo->prepare(
            "SELECT * FROM vne_public_profiles WHERE original_handle = :h1 OR custom_handle = :h2
             ORDER BY original_handle = :h3 DESC LIMIT 1"
        );
        $stmt->execute([':h1' => $handle, ':h2' => $handle, ':h3' => $handle]);
        $dbRow = $stmt->fetch() ?: null;
    }
    $key = $dbRow ? strtolower((string)$dbRow['original_handle']) : $handle;
    $jsonRow = null;
    foreach (vneReadProfilesJson() as $k => $row) {
        $orig = strtolower((string)($row['original_handle'] ?? $k));
        if ($orig === $key || (!$dbRow && strtolower((string)($row['custom_handle'] ?? '')) === $key)) {
            $jsonRow = $row + ['original_handle' => $orig];
            break;
        }
    }
    return vneMergeProfileSources($dbRow, $jsonRow);
}

function vneFindProfileByUid(?PDO $pdo, string $uid): ?array {
    if ($uid === '') {
        return null;
    }
    if ($pdo && $pdo->query("SHOW COLUMNS FROM vne_public_profiles LIKE 'firebase_uid'")->fetch()) {
        $stmt = $pdo->prepare("SELECT original_handle FROM vne_public_profiles WHERE firebase_uid = :uid ORDER BY created_at ASC LIMIT 1");
        $stmt->execute([':uid' => $uid]);
        $orig = $stmt->fetchColumn();
        if ($orig !== false) {
            return vneFindProfileByHandle($pdo, strtolower((string)$orig));
        }
    }
    foreach (vneReadProfilesJson() as $k => $row) {
        if (($row['firebase_uid'] ?? '') === $uid) {
            $found = vneFindProfileByHandle($pdo, strtolower((string)($row['original_handle'] ?? $k)));
            return $found && ($found['firebase_uid'] ?? '') === $uid ? $found : null;
        }
    }
    return null;
}

function vneClaimsOwnProfile(?PDO $pdo, ?array $claims, array $profile): bool {
    $uid = trim((string)($claims['sub'] ?? ''));
    if ($uid === '') {
        return false;
    }
    $owner = trim((string)($profile['firebase_uid'] ?? ''));
    $email = (string)($claims['email'] ?? '');
    $emailVerified = ($claims['email_verified'] ?? false) === true;
    if ($owner !== '') {
        if (hash_equals($owner, $uid)) {
            return true;
        }
        // Cùng email đã xác minh nhưng UID mới: người dùng tạo lại tài khoản Firebase
        if (!$pdo || $email === '' || !$emailVerified) {
            return false;
        }
        $stmt = $pdo->prepare("SELECT 1 FROM users WHERE firebase_uid = :uid AND email = :email LIMIT 1");
        $stmt->execute([':uid' => $owner, ':email' => $email]);
        return (bool)$stmt->fetchColumn();
    }

    // Hồ sơ cũ chưa ghi UID: chủ là tài khoản đã đăng ký đường dẫn này trong bảng users
    $orig = strtolower((string)($profile['original_handle'] ?? ''));
    if ($email === '' || $orig === '' || vneDeriveHandleFromEmail($email) !== $orig) {
        return false;
    }
    if ($pdo) {
        $stmt = $pdo->prepare(
            "SELECT firebase_uid FROM users
             WHERE slug IN (:s1, :s2) AND firebase_uid IS NOT NULL ORDER BY id ASC LIMIT 1"
        );
        $stmt->execute([':s1' => $orig, ':s2' => strtolower((string)($profile['custom_handle'] ?? $orig))]);
        $registered = $stmt->fetchColumn();
        if ($registered !== false) {
            return hash_equals((string)$registered, $uid);
        }
    }
    return $emailVerified;
}

/**
 * original_handle của người đang đăng nhập: hồ sơ gắn với UID, hoặc đường dẫn gợi ý nếu còn trống,
 * hoặc đường dẫn gợi ý kèm hậu tố khi đã có người khác dùng.
 */
function vneResolveOwnHandle(?PDO $pdo, array $claims, string $requested): string {
    $uid = trim((string)$claims['sub']);
    $mine = vneFindProfileByUid($pdo, $uid);
    if ($mine !== null) {
        return strtolower((string)$mine['original_handle']);
    }
    $email = (string)($claims['email'] ?? '');
    $base = $email !== '' ? vneDeriveHandleFromEmail($email, $requested) : vneSanitizeProfileHandle($requested);
    if (strlen($base) < 3) {
        $base = 'member-' . substr(hash('sha256', $uid), 0, 6);
    }
    $base = substr($base, 0, 32);
    $holder = vneFindProfileByHandle($pdo, $base);
    if ($holder === null) {
        return $base;
    }
    if (strtolower((string)$holder['original_handle']) === $base && vneClaimsOwnProfile($pdo, $claims, $holder)) {
        return $base;
    }
    return substr($base, 0, 25) . '-' . substr(hash('sha256', $uid), 0, 6);
}
