<?php
declare(strict_types=1);

/**
 * VNEconomics Public Account Profile & /user/:handle API (Plesk PHP 8)
 * - Uses vneBootstrapApi() (strict CORS + security headers) & rate limiting.
 * - Requires Firebase JWT auth on POST when configured. A profile belongs to its Firebase UID
 *   (core/profile_identity.php); the email prefix only suggests the first /user/<handle>.
 * - Supports 3 POST actions:
 *     1) 'ensure'       - Auto-provisions /user/<email-prefix> without consuming 1/1 handle edit.
 *     2) 'update_info'  - Unlimited edits to display name, bio, avatar, theme, links, stats, visibility.
 *     3) 'claim_handle' - Default; one-time custom URL handle edit locked via has_edited_once = 1.
 * - Stores avatars as image files in uploads/avatars/ (no multi-MB base64 inside JSON).
 * - Uses atomic flock(LOCK_EX) on JSON fallback + MySQL vne_public_profiles when available.
 * - Degrades gracefully when Migration 017 extended columns are not yet applied in MySQL.
 */

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/profile_identity.php';

$config = vneBootstrapApi();
$pdo = getDbConnection();

$storeDir = dirname(__DIR__) . '/data';
if (!is_dir($storeDir)) {
    @mkdir($storeDir, 0755, true);
}
$storageFile = $storeDir . '/public_profiles.json';

function readProfilesLocked($fp): array {
    rewind($fp);
    $raw = stream_get_contents($fp);
    $decoded = $raw ? json_decode($raw, true) : null;
    return is_array($decoded) ? $decoded : [];
}

function writeProfilesLocked($fp, array $profiles): void {
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($profiles, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fp);
}

function readProfilesJsonFile(string $storageFile): array {
    if (!file_exists($storageFile)) {
        return [];
    }
    $raw = @file_get_contents($storageFile);
    $decoded = $raw ? json_decode($raw, true) : null;
    return is_array($decoded) ? $decoded : [];
}

function vneReservedProfileHandles(): array {
    return [
        'user', 'u', 'admin', 'api', 'tai-khoan', 'tu-sach-cua-toi', 'tu-sach-cong-cong',
        'thu-vien-sach', 'nguon-hoc-lieu-mo', 'product', 'hoc-vien', 'course', 'luyen-tap',
        'tu-dien', 'ai-skills', 'san-cong-nghe', 'thi-truong', 'mo-phong', 'du-bao',
        'learn-and-earn', 'cardano-hub', 'web3-hub', 'verify', 'ai-lab', 'founder', 'blog', 'shop',
        'login', 'register', 'settings', 'profile', 'kinh-te-so', 'blockchain-tai-san-so',
        'ai-cong-nghe', 'digital-marketing', 'nghien-cuu-khoa-hoc', 'tin-quoc-te',
        'tin-kinh-te-viet-nam', 'tin-tai-san-so', 'tin-tri-tue-nhan-tao',
        'gia-vang', 'gia-crypto', 'ty-gia-ngoai-te', 'lai-suat-ngan-hang',
        'lai-suat-vay-ngan-hang', 'gia-chung-khoan', 'quy-mo-etf-trai-phieu', 'gia-xang-dau', 'gia-nong-san', 've-chung-toi', 'contact',
        'hop-tac-dang-bai', 'bao-gia-quang-cao', 'terms-of-use', 'privacy-and-cookie-policy',
    ];
}

function vneAllowedCoverThemes(): array {
    return ['navy', 'emerald', 'amber', 'violet'];
}

function vneSanitizeCoverTheme(string $theme): string {
    $t = strtolower(trim($theme));
    return in_array($t, vneAllowedCoverThemes(), true) ? $t : 'navy';
}

function vneSanitizeSocialLinks($raw): array {
    if (is_string($raw) && $raw !== '') {
        $decoded = json_decode($raw, true);
        $raw = is_array($decoded) ? $decoded : [];
    }
    if (!is_array($raw)) {
        return [];
    }
    $allowedKeys = ['website', 'linkedin', 'github', 'orcid', 'scholar', 'x'];
    $clean = [];
    foreach ($allowedKeys as $key) {
        if (!isset($raw[$key]) || !is_string($raw[$key])) {
            continue;
        }
        $url = trim($raw[$key]);
        if ($url === '') {
            continue;
        }
        if (strlen($url) <= 256 && preg_match('#^https://[^\s<>"\']+$#i', $url)) {
            $clean[$key] = $url;
        }
    }
    return $clean;
}

function vneSanitizeProfileStats($raw): array {
    if (is_string($raw) && $raw !== '') {
        $decoded = json_decode($raw, true);
        $raw = is_array($decoded) ? $decoded : [];
    }
    if (!is_array($raw)) {
        return [];
    }
    $intFields = [
        'vnePoints', 'tierLevel', 'dailyStreak', 'avgAccuracy',
        'srsReviewed', 'booksCount', 'nftCount', 'unlockedCount',
    ];
    $clean = [];
    foreach ($intFields as $field) {
        if (isset($raw[$field]) && is_numeric($raw[$field])) {
            $val = (int)$raw[$field];
            if ($val < 0) {
                $val = 0;
            }
            if ($field === 'avgAccuracy' && $val > 100) {
                $val = 100;
            }
            if ($field === 'tierLevel') {
                $val = max(1, min(10, $val));
            }
            $clean[$field] = $val;
        }
    }
    if (isset($raw['tierTitle']) && is_string($raw['tierTitle'])) {
        $clean['tierTitle'] = vneSanitizePlainText($raw['tierTitle'], 80);
    }
    return $clean;
}

function vneProfileHasExtendedColumns(?PDO $pdo): bool {
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }
    if (!$pdo) {
        $cached = false;
        return false;
    }
    try {
        $stmt = $pdo->query("SHOW COLUMNS FROM vne_public_profiles LIKE 'role_label'");
        $cached = (bool)$stmt->fetch();
    } catch (PDOException $e) {
        $cached = false;
    }
    return $cached;
}

function vneNormalizeProfileRow(array $row, ?array $jsonFallback = null): array {
    $merged = is_array($jsonFallback) ? array_merge($jsonFallback, $row) : $row;

    $socialRaw = $merged['social_links'] ?? ($merged['social_links_json'] ?? []);
    $statsRaw = $merged['stats'] ?? ($merged['stats_json'] ?? []);
    $isPublic = true;
    if (array_key_exists('is_public', $merged)) {
        $isPublic = (bool)$merged['is_public'];
    } elseif (is_array($jsonFallback) && array_key_exists('is_public', $jsonFallback)) {
        $isPublic = (bool)$jsonFallback['is_public'];
    }

    return [
        'firebase_uid'    => (string)(($row['firebase_uid'] ?? '') ?: ($jsonFallback['firebase_uid'] ?? '')),
        'original_handle' => strtolower((string)($merged['original_handle'] ?? '')),
        'custom_handle'   => strtolower((string)($merged['custom_handle'] ?? ($merged['original_handle'] ?? ''))),
        'display_name'    => (string)($merged['display_name'] ?? ''),
        'bio'             => (string)($merged['bio'] ?? ''),
        'location'        => (string)($merged['location'] ?? 'Việt Nam'),
        'specialty_tag'   => (string)($merged['specialty_tag'] ?? 'VNEconomics Reader'),
        'role_label'      => (string)($merged['role_label'] ?? 'Sinh viên'),
        'target_goal'     => (string)($merged['target_goal'] ?? ''),
        'organization'    => (string)($merged['organization'] ?? ''),
        'avatar_url'      => (string)($merged['avatar_url'] ?? ''),
        'cover_theme'     => vneSanitizeCoverTheme((string)($merged['cover_theme'] ?? 'navy')),
        'social_links'    => vneSanitizeSocialLinks($socialRaw),
        'stats'           => vneSanitizeProfileStats($statsRaw),
        'is_public'       => $isPublic,
        'has_edited_once' => !empty($merged['has_edited_once']),
        'edited_at'       => isset($merged['edited_at']) && $merged['edited_at'] !== null ? (string)$merged['edited_at'] : null,
        'created_at'      => isset($merged['created_at']) && $merged['created_at'] !== null ? (string)$merged['created_at'] : null,
    ];
}

function vneStripPrivateProfileFields(array $row): array {
    unset($row['firebase_uid'], $row['email'], $row['social_links_json'], $row['stats_json']);
    return $row;
}

function vneUpsertFirebaseUser(?PDO $pdo, ?array $authClaims, string $displayName, string $handle): void {
    if (!$pdo || !$authClaims || empty($authClaims['sub'])) {
        return;
    }
    $uid = trim((string)$authClaims['sub']);
    $email = trim((string)($authClaims['email'] ?? ''));
    $emailVerified = ($authClaims['email_verified'] ?? false) === true;
    $safeName = vneSanitizePlainText($displayName !== '' ? $displayName : $handle, 150);
    $slug = substr(vneSanitizeProfileHandle($handle), 0, 150);
    try {
        $find = static function (string $column, string $value) use ($pdo): ?array {
            $stmt = $pdo->prepare("SELECT id, firebase_uid FROM users WHERE {$column} = :v LIMIT 1");
            $stmt->execute([':v' => $value]);
            return $stmt->fetch() ?: null;
        };
        $me = $find('firebase_uid', $uid);
        $emailHolder = $email !== '' ? $find('email', $email) : null;
        // Cùng email đã xác minh nhưng UID mới (tạo lại tài khoản): nối vào tài khoản cũ
        if ($me === null && $emailHolder !== null && $emailVerified) {
            $pdo->prepare("UPDATE users SET firebase_uid = :uid WHERE id = :id")
                ->execute([':uid' => $uid, ':id' => $emailHolder['id']]);
            if (!empty($emailHolder['firebase_uid']) && vneProfileHasExtendedColumns($pdo)) {
                $pdo->prepare("UPDATE vne_public_profiles SET firebase_uid = :uid WHERE firebase_uid = :old")
                    ->execute([':uid' => $uid, ':old' => $emailHolder['firebase_uid']]);
            }
            $me = $emailHolder;
        }
        $emailFree = $email !== '' && ($emailHolder === null || ($me !== null && (int)$emailHolder['id'] === (int)$me['id']));
        $slugHolder = $slug !== '' ? $find('slug', $slug) : null;
        if ($slugHolder !== null && ($me === null || (int)$slugHolder['id'] !== (int)$me['id'])) {
            $slug .= '-' . substr(hash('sha256', $uid), 0, 6);
        }
        $values = [
            ':uid'   => $uid,
            ':email' => $emailFree ? $email : null,
            ':dn'    => $safeName !== '' ? $safeName : 'Độc giả VNEconomics',
            ':slug'  => $slug !== '' ? $slug : null,
        ];
        if ($me === null) {
            $pdo->prepare(
                "INSERT INTO users (firebase_uid, email, display_name, slug, last_login_at)
                 VALUES (:uid, :email, :dn, :slug, NOW())"
            )->execute($values);
            return;
        }
        // Chỉ sửa đúng dòng của UID này, không bao giờ rơi sang dòng trùng email hoặc slug
        $pdo->prepare(
            "UPDATE users SET
                email = COALESCE(:email, email),
                display_name = IF(display_name = '' OR display_name = 'Độc giả VNEconomics', :dn, display_name),
                slug = COALESCE(slug, :slug),
                last_login_at = NOW()
             WHERE firebase_uid = :uid"
        )->execute($values);
    } catch (PDOException $e) {
        error_log('vneUpsertFirebaseUser error: ' . $e->getMessage());
    }
}

function saveAvatarFromDataUri(string $dataUri, string $handle): string {
    if (!preg_match('#^data:image/(png|jpeg|jpg|webp);base64,(.+)$#i', $dataUri, $m)) {
        return '';
    }
    $ext = strtolower($m[1]) === 'jpeg' ? 'jpg' : strtolower($m[1]);
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) < 64 || strlen($bin) > 2 * 1024 * 1024) {
        vneJsonError('Ảnh đại diện không hợp lệ hoặc vượt quá 2MB.', 400, 'INVALID_AVATAR');
    }
    $imgInfo = @getimagesizefromstring($bin);
    if ($imgInfo === false || !in_array((int)($imgInfo[2] ?? 0), [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_WEBP], true)) {
        vneJsonError('Nội dung tệp ảnh đại diện không hợp lệ (chỉ hỗ trợ PNG, JPG, WEBP).', 400, 'INVALID_AVATAR_CONTENT');
    }
    $avatarDir = dirname(__DIR__) . '/uploads/avatars';
    if (!is_dir($avatarDir)) {
        @mkdir($avatarDir, 0755, true);
    }
    $safeHandle = vneSanitizeProfileHandle($handle) ?: 'avatar';
    $filename = $safeHandle . '-' . substr(hash('sha256', $bin), 0, 10) . '.' . $ext;
    if (@file_put_contents($avatarDir . '/' . $filename, $bin, LOCK_EX) === false) {
        return '';
    }
    return '/uploads/avatars/' . $filename;
}

function vneSaveRecordToMySql(?PDO $pdo, array $record, ?string $firebaseUid, bool $isClaimHandle): void {
    if (!$pdo) {
        return;
    }
    $hasExt = vneProfileHasExtendedColumns($pdo);
    $socialJson = json_encode($record['social_links'] ?? [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $statsJson = json_encode($record['stats'] ?? [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    try {
        if ($hasExt) {
            $sql = "
                INSERT INTO vne_public_profiles (
                    original_handle, firebase_uid, custom_handle, display_name, bio, location,
                    specialty_tag, role_label, target_goal, organization, avatar_url, cover_theme,
                    social_links_json, stats_json, is_public, has_edited_once, edited_at
                ) VALUES (
                    :o, :uid, :c, :dn, :bio, :loc,
                    :tag, :role, :goal, :org, :av, :theme,
                    :soc, :stats, :pub, :heo, :ed
                )
                ON DUPLICATE KEY UPDATE
                    firebase_uid = COALESCE(NULLIF(firebase_uid, ''), VALUES(firebase_uid)),
                    custom_handle = " . ($isClaimHandle ? "VALUES(custom_handle)" : "custom_handle") . ",
                    display_name = VALUES(display_name),
                    bio = VALUES(bio),
                    location = VALUES(location),
                    specialty_tag = VALUES(specialty_tag),
                    role_label = VALUES(role_label),
                    target_goal = VALUES(target_goal),
                    organization = VALUES(organization),
                    avatar_url = VALUES(avatar_url),
                    cover_theme = VALUES(cover_theme),
                    social_links_json = VALUES(social_links_json),
                    stats_json = VALUES(stats_json),
                    is_public = VALUES(is_public),
                    has_edited_once = " . ($isClaimHandle ? "1" : "has_edited_once") . ",
                    edited_at = " . ($isClaimHandle ? "VALUES(edited_at)" : "edited_at");
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':o'     => $record['original_handle'],
                ':uid'   => $firebaseUid,
                ':c'     => $record['custom_handle'],
                ':dn'    => $record['display_name'],
                ':bio'   => $record['bio'],
                ':loc'   => $record['location'],
                ':tag'   => $record['specialty_tag'],
                ':role'  => $record['role_label'],
                ':goal'  => $record['target_goal'],
                ':org'   => $record['organization'],
                ':av'    => $record['avatar_url'],
                ':theme' => $record['cover_theme'],
                ':soc'   => $socialJson !== false ? $socialJson : '{}',
                ':stats' => $statsJson !== false ? $statsJson : '{}',
                ':pub'   => !empty($record['is_public']) ? 1 : 0,
                ':heo'   => !empty($record['has_edited_once']) ? 1 : 0,
                ':ed'    => $record['edited_at'] ?: null,
            ]);
        } else {
            $sql = "
                INSERT INTO vne_public_profiles (
                    original_handle, custom_handle, display_name, bio, location,
                    specialty_tag, avatar_url, has_edited_once, edited_at
                ) VALUES (
                    :o, :c, :dn, :bio, :loc,
                    :tag, :av, :heo, :ed
                )
                ON DUPLICATE KEY UPDATE
                    custom_handle = " . ($isClaimHandle ? "VALUES(custom_handle)" : "custom_handle") . ",
                    display_name = VALUES(display_name),
                    bio = VALUES(bio),
                    location = VALUES(location),
                    specialty_tag = VALUES(specialty_tag),
                    avatar_url = VALUES(avatar_url),
                    has_edited_once = " . ($isClaimHandle ? "1" : "has_edited_once") . ",
                    edited_at = " . ($isClaimHandle ? "VALUES(edited_at)" : "edited_at");
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':o'   => $record['original_handle'],
                ':c'   => $record['custom_handle'],
                ':dn'  => $record['display_name'],
                ':bio' => $record['bio'],
                ':loc' => $record['location'],
                ':tag' => $record['specialty_tag'],
                ':av'  => $record['avatar_url'],
                ':heo' => !empty($record['has_edited_once']) ? 1 : 0,
                ':ed'  => $record['edited_at'] ?: null,
            ]);
        }
    } catch (PDOException $e) {
        error_log('POST vne_public_profiles error: ' . $e->getMessage());
    }
}

/** Handle của người gửi; trả 503 khi không đọc được dữ liệu thay vì đoán chủ hồ sơ. */
function vneResolveOwnHandleOrFail(?PDO $pdo, array $claims, string $requested): string {
    if (!$pdo) {
        vneJsonError('Không thể kết nối cơ sở dữ liệu.', 503, 'DB_UNAVAILABLE');
    }
    try {
        return vneResolveOwnHandle($pdo, $claims, $requested);
    } catch (PDOException $e) {
        error_log('vneResolveOwnHandle error: ' . $e->getMessage());
        vneJsonError('Chưa kiểm tra được chủ hồ sơ. Vui lòng thử lại sau.', 503, 'DB_UNAVAILABLE');
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $handle = vneSanitizeProfileHandle((string)($_GET['handle'] ?? ''));
    $jsonProfiles = readProfilesJsonFile($storageFile);
    $profiles = [];

    foreach ($jsonProfiles as $k => $cfg) {
        if (is_array($cfg)) {
            $norm = vneNormalizeProfileRow($cfg);
            $key = $norm['original_handle'] !== '' ? $norm['original_handle'] : strtolower((string)$k);
            $profiles[$key] = $norm;
        }
    }

    if ($pdo) {
        $hasExt = vneProfileHasExtendedColumns($pdo);
        $cols = $hasExt
            ? "original_handle, firebase_uid, custom_handle, display_name, bio, location, specialty_tag, role_label, target_goal, organization, avatar_url, cover_theme, social_links_json, stats_json, is_public, has_edited_once, edited_at, created_at"
            : "original_handle, custom_handle, display_name, bio, location, specialty_tag, avatar_url, has_edited_once, edited_at";
        try {
            if ($handle !== '') {
                $stmt = $pdo->prepare(
                    "SELECT {$cols} FROM vne_public_profiles
                     WHERE original_handle = :h1 OR custom_handle = :h2 LIMIT 1"
                );
                $stmt->execute([':h1' => $handle, ':h2' => $handle]);
                $row = $stmt->fetch();
                if ($row) {
                    $origKey = strtolower((string)$row['original_handle']);
                    $norm = vneNormalizeProfileRow($row, $profiles[$origKey] ?? null);
                    $profiles[$origKey] = $norm;
                }
            } else {
                $stmt = $pdo->query(
                    "SELECT {$cols} FROM vne_public_profiles ORDER BY edited_at DESC, original_handle ASC LIMIT 200"
                );
                while ($row = $stmt->fetch()) {
                    $origKey = strtolower((string)$row['original_handle']);
                    $profiles[$origKey] = vneNormalizeProfileRow($row, $profiles[$origKey] ?? null);
                }
            }
        } catch (PDOException $e) {
            error_log('GET vne_public_profiles error: ' . $e->getMessage());
        }
    }

    if ($handle !== '') {
        $found = null;
        foreach ($profiles as $cfg) {
            if (
                strtolower((string)($cfg['original_handle'] ?? '')) === $handle ||
                strtolower((string)($cfg['custom_handle'] ?? '')) === $handle
            ) {
                $found = $cfg;
                break;
            }
        }
        if ($found === null) {
            vneJsonSuccess(['profile' => null]);
        }

        if (empty($found['is_public'])) {
            $bearer = vneGetBearerToken();
            $viewerClaims = $bearer !== '' ? vneVerifyFirebaseToken($bearer) : null;
            try {
                $isOwner = vneClaimsOwnProfile($pdo, $viewerClaims, $found);
            } catch (PDOException $e) {
                $isOwner = false;
            }
            if (!$isOwner) {
                vneJsonSuccess([
                    'profile' => [
                        'original_handle' => $found['original_handle'],
                        'custom_handle'   => $found['custom_handle'],
                        'display_name'    => $found['display_name'],
                        'is_public'       => false,
                    ],
                ]);
            }
        }

        vneJsonSuccess(['profile' => vneStripPrivateProfileFields($found)]);
    }

    $publicList = [];
    foreach ($profiles as $k => $cfg) {
        if (!empty($cfg['is_public'])) {
            $publicList[$k] = vneStripPrivateProfileFields($cfg);
        }
    }
    vneJsonSuccess(['profiles' => $publicList]);
}

if ($method === 'POST') {
    vneEnforceRateLimit('profiles_edit', 25, 60);

    // Require Firebase JWT when configured on production
    $projectId = trim((string)($config['firebase']['project_id'] ?? ''));
    $firebaseEnabled = $projectId !== '' && $projectId !== 'YOUR_FIREBASE_PROJECT_ID';
    $authClaims = $firebaseEnabled ? vneRequireAuth() : null;
    $firebaseUid = ($authClaims && !empty($authClaims['sub'])) ? (string)$authClaims['sub'] : null;

    $input = vneReadJsonBody();
    $action = strtolower(trim((string)($input['action'] ?? 'claim_handle')));

    if (!in_array($action, ['ensure', 'update_info', 'claim_handle'], true)) {
        vneJsonError('Hành động không hợp lệ.', 400, 'INVALID_ACTION');
    }

    // ------------------------------------------------------------------
    // ACTION 1: ensure — Auto-provision /user/<email-prefix> (1-time edit intact)
    // ------------------------------------------------------------------
    if ($action === 'ensure') {
        $claimedEmail = ($authClaims && !empty($authClaims['email'])) ? (string)$authClaims['email'] : '';
        $rawOrig = (string)($input['original_handle'] ?? '');
        if ($authClaims) {
            $orig = vneResolveOwnHandleOrFail($pdo, $authClaims, $rawOrig);
        } else {
            $orig = vneSanitizeProfileHandle($rawOrig);
            if (strlen($orig) < 3) {
                $orig = vneDeriveHandleFromEmail('', (string)($input['display_name'] ?? 'member'));
            }
            $orig = substr($orig, 0, 32);
        }

        $inputDisplayName = vneSanitizePlainText((string)($input['display_name'] ?? $orig), 120);
        $inputRole = vneSanitizePlainText((string)($input['role_label'] ?? 'Sinh viên'), 80);
        $inputGoal = vneSanitizePlainText((string)($input['target_goal'] ?? ''), 255);
        $inputStats = isset($input['stats']) ? vneSanitizeProfileStats($input['stats']) : [];

        $existing = null;
        $jsonProfiles = readProfilesJsonFile($storageFile);
        if (isset($jsonProfiles[$orig]) && is_array($jsonProfiles[$orig])) {
            $existing = vneNormalizeProfileRow($jsonProfiles[$orig]);
        }

        if ($pdo) {
            $hasExt = vneProfileHasExtendedColumns($pdo);
            $cols = $hasExt
                ? "original_handle, firebase_uid, custom_handle, display_name, bio, location, specialty_tag, role_label, target_goal, organization, avatar_url, cover_theme, social_links_json, stats_json, is_public, has_edited_once, edited_at, created_at"
                : "original_handle, custom_handle, display_name, bio, location, specialty_tag, avatar_url, has_edited_once, edited_at";
            try {
                $stmt = $pdo->prepare("SELECT {$cols} FROM vne_public_profiles WHERE original_handle = :o LIMIT 1");
                $stmt->execute([':o' => $orig]);
                $dbRow = $stmt->fetch();
                if ($dbRow) {
                    $existing = vneNormalizeProfileRow($dbRow, $existing);
                }
            } catch (PDOException $e) {
                error_log('ENSURE lookup error: ' . $e->getMessage());
            }
        }

        if ($existing !== null) {
            $record = $existing;
            $record['firebase_uid'] = (string)($firebaseUid ?? $record['firebase_uid']);
            if ($record['display_name'] === '' && $inputDisplayName !== '') {
                $record['display_name'] = $inputDisplayName;
            }
            if ($record['role_label'] === '' && $inputRole !== '') {
                $record['role_label'] = $inputRole;
            }
            if ($record['target_goal'] === '' && $inputGoal !== '') {
                $record['target_goal'] = $inputGoal;
            }
            if (!empty($inputStats)) {
                $record['stats'] = $inputStats;
            }
        } else {
            $initialCustom = $orig;
            $reserved = vneReservedProfileHandles();
            $taken = in_array($initialCustom, $reserved, true);

            if (!$taken && $pdo) {
                try {
                    $dup = $pdo->prepare(
                        "SELECT original_handle FROM vne_public_profiles WHERE (custom_handle = :c1 OR original_handle = :c2) AND original_handle != :o LIMIT 1"
                    );
                    $dup->execute([':c1' => $initialCustom, ':c2' => $initialCustom, ':o' => $orig]);
                    if ($dup->fetch()) {
                        $taken = true;
                    }
                } catch (PDOException $e) {}
            }
            if (!$taken) {
                foreach ($jsonProfiles as $key => $cfg) {
                    if ($key !== $orig && is_array($cfg) && (
                        strtolower((string)($cfg['custom_handle'] ?? '')) === $initialCustom ||
                        strtolower((string)($cfg['original_handle'] ?? '')) === $initialCustom
                    )) {
                        $taken = true;
                        break;
                    }
                }
            }
            if ($taken) {
                $suffix = substr(hash('sha256', $orig . ($claimedEmail ?: $orig)), 0, 4);
                $initialCustom = substr($orig, 0, 27) . '-' . $suffix;
            }

            $record = [
                'firebase_uid'    => (string)$firebaseUid,
                'original_handle' => $orig,
                'custom_handle'   => $initialCustom,
                'display_name'    => $inputDisplayName !== '' ? $inputDisplayName : $orig,
                'bio'             => '',
                'location'        => 'Việt Nam',
                'specialty_tag'   => 'VNEconomics Reader',
                'role_label'      => $inputRole !== '' ? $inputRole : 'Sinh viên',
                'target_goal'     => $inputGoal,
                'organization'    => '',
                'avatar_url'      => '',
                'cover_theme'     => 'navy',
                'social_links'    => [],
                'stats'           => $inputStats,
                'is_public'       => true,
                'has_edited_once' => false,
                'edited_at'       => null,
                'created_at'      => gmdate('Y-m-d'),
            ];
        }

        vneUpsertFirebaseUser($pdo, $authClaims, (string)$record['display_name'], (string)$record['custom_handle']);
        vneSaveRecordToMySql($pdo, $record, $firebaseUid, false);

        $fp = @fopen($storageFile, 'c+');
        if ($fp && flock($fp, LOCK_EX)) {
            $profiles = readProfilesLocked($fp);
            $profiles[$orig] = $record;
            writeProfilesLocked($fp, $profiles);
            flock($fp, LOCK_UN);
            fclose($fp);
        }

        vneJsonSuccess(['profile' => vneStripPrivateProfileFields($record)]);
    }

    // ------------------------------------------------------------------
    // Validate owner identity for update_info & claim_handle
    // ------------------------------------------------------------------
    if (empty($input['original_handle'])) {
        vneJsonError('Thiếu thông tin handle.', 400, 'INVALID_PAYLOAD');
    }

    $orig = vneSanitizeProfileHandle((string)$input['original_handle']);
    if ($orig === '') {
        vneJsonError('Mã định danh gốc không hợp lệ.', 400, 'INVALID_HANDLE');
    }

    if ($authClaims) {
        $own = vneResolveOwnHandleOrFail($pdo, $authClaims, $orig);
        // Trình duyệt mở từ trước còn gửi đường dẫn suy từ email: ghi vào hồ sơ của chính người gửi
        $suggested = empty($authClaims['email']) ? $orig : vneDeriveHandleFromEmail((string)$authClaims['email']);
        if ($orig !== $own && $orig !== $suggested) {
            vneJsonError('Bạn không có quyền chỉnh sửa handle của tài khoản khác.', 403, 'FORBIDDEN_HANDLE');
        }
        $orig = $own;
    }

    // Load current state from JSON + MySQL
    $currentRecord = null;
    $jsonProfiles = readProfilesJsonFile($storageFile);
    if (isset($jsonProfiles[$orig]) && is_array($jsonProfiles[$orig])) {
        $currentRecord = vneNormalizeProfileRow($jsonProfiles[$orig]);
    }
    if ($pdo) {
        $hasExt = vneProfileHasExtendedColumns($pdo);
        $cols = $hasExt
            ? "original_handle, firebase_uid, custom_handle, display_name, bio, location, specialty_tag, role_label, target_goal, organization, avatar_url, cover_theme, social_links_json, stats_json, is_public, has_edited_once, edited_at, created_at"
            : "original_handle, custom_handle, display_name, bio, location, specialty_tag, avatar_url, has_edited_once, edited_at";
        try {
            $checkStmt = $pdo->prepare("SELECT {$cols} FROM vne_public_profiles WHERE original_handle = :o LIMIT 1");
            $checkStmt->execute([':o' => $orig]);
            $dbRow = $checkStmt->fetch();
            if ($dbRow) {
                $currentRecord = vneNormalizeProfileRow($dbRow, $currentRecord);
            }
        } catch (PDOException $e) {
            error_log('Lookup vne_public_profiles error: ' . $e->getMessage());
        }
    }

    $baseRecord = $currentRecord ?? [
        'original_handle' => $orig,
        'custom_handle'   => $orig,
        'display_name'    => $orig,
        'bio'             => '',
        'location'        => 'Việt Nam',
        'specialty_tag'   => 'VNEconomics Reader',
        'role_label'      => 'Sinh viên',
        'target_goal'     => '',
        'organization'    => '',
        'avatar_url'      => '',
        'cover_theme'     => 'navy',
        'social_links'    => [],
        'stats'           => [],
        'is_public'       => true,
        'has_edited_once' => false,
        'edited_at'       => null,
        'created_at'      => gmdate('Y-m-d'),
    ];

    // Resolve avatar update
    $safeAvatar = (string)$baseRecord['avatar_url'];
    if (!empty($input['clear_avatar'])) {
        $safeAvatar = '';
    } elseif (array_key_exists('avatar_url', $input)) {
        $avatarInput = trim((string)($input['avatar_url'] ?? ''));
        if ($avatarInput === '') {
            $safeAvatar = '';
        } elseif (str_starts_with($avatarInput, 'data:image/')) {
            $savedPath = saveAvatarFromDataUri($avatarInput, $baseRecord['custom_handle'] ?: $orig);
            if ($savedPath !== '') {
                $safeAvatar = $savedPath;
            }
        } elseif (strlen($avatarInput) <= 512 && (str_starts_with($avatarInput, 'https://') || str_starts_with($avatarInput, '/uploads/'))) {
            $safeAvatar = $avatarInput;
        }
    }

    // ------------------------------------------------------------------
    // ACTION 2: update_info — Unlimited profile metadata updates
    // ------------------------------------------------------------------
    if ($action === 'update_info') {
        $displayName = array_key_exists('display_name', $input)
            ? vneSanitizePlainText((string)$input['display_name'], 120)
            : (string)$baseRecord['display_name'];
        if (mb_strlen($displayName, 'UTF-8') < 2) {
            vneJsonError('Tên hiển thị phải có ít nhất 2 ký tự.', 400, 'INVALID_DISPLAY_NAME');
        }

        $record = [
            'firebase_uid'    => (string)($firebaseUid ?? ($currentRecord['firebase_uid'] ?? '')),
            'original_handle' => $orig,
            'custom_handle'   => (string)$baseRecord['custom_handle'],
            'display_name'    => $displayName,
            'bio'             => array_key_exists('bio', $input)
                ? vneSanitizePlainText((string)$input['bio'], 600)
                : (string)$baseRecord['bio'],
            'location'        => array_key_exists('location', $input)
                ? vneSanitizePlainText((string)$input['location'], 100)
                : (string)$baseRecord['location'],
            'specialty_tag'   => array_key_exists('specialty_tag', $input)
                ? vneSanitizePlainText((string)$input['specialty_tag'], 120)
                : (string)$baseRecord['specialty_tag'],
            'role_label'      => array_key_exists('role_label', $input)
                ? vneSanitizePlainText((string)$input['role_label'], 80)
                : (string)$baseRecord['role_label'],
            'target_goal'     => array_key_exists('target_goal', $input)
                ? vneSanitizePlainText((string)$input['target_goal'], 255)
                : (string)$baseRecord['target_goal'],
            'organization'    => array_key_exists('organization', $input)
                ? vneSanitizePlainText((string)$input['organization'], 160)
                : (string)$baseRecord['organization'],
            'avatar_url'      => $safeAvatar,
            'cover_theme'     => array_key_exists('cover_theme', $input)
                ? vneSanitizeCoverTheme((string)$input['cover_theme'])
                : (string)$baseRecord['cover_theme'],
            'social_links'    => array_key_exists('social_links', $input)
                ? vneSanitizeSocialLinks($input['social_links'])
                : (array)$baseRecord['social_links'],
            'stats'           => array_key_exists('stats', $input)
                ? vneSanitizeProfileStats($input['stats'])
                : (array)$baseRecord['stats'],
            'is_public'       => array_key_exists('is_public', $input)
                ? (bool)$input['is_public']
                : (bool)$baseRecord['is_public'],
            'has_edited_once' => !empty($baseRecord['has_edited_once']),
            'edited_at'       => $baseRecord['edited_at'],
            'created_at'      => $baseRecord['created_at'] ?: gmdate('Y-m-d'),
        ];

        vneUpsertFirebaseUser($pdo, $authClaims, $record['display_name'], $record['custom_handle']);
        vneSaveRecordToMySql($pdo, $record, $firebaseUid, false);

        $fp = @fopen($storageFile, 'c+');
        if ($fp && flock($fp, LOCK_EX)) {
            $profiles = readProfilesLocked($fp);
            $profiles[$orig] = $record;
            writeProfilesLocked($fp, $profiles);
            flock($fp, LOCK_UN);
            fclose($fp);
        }

        vneJsonSuccess(['profile' => vneStripPrivateProfileFields($record)]);
    }

    // ------------------------------------------------------------------
    // ACTION 3: claim_handle (default) — One-time custom URL edit
    // ------------------------------------------------------------------
    if (empty($input['custom_handle'])) {
        vneJsonError('Thiếu thông tin handle.', 400, 'INVALID_PAYLOAD');
    }

    $custom = vneSanitizeProfileHandle((string)$input['custom_handle']);
    if (strlen($custom) < 3 || strlen($custom) > 32) {
        vneJsonError('Mã định danh URL phải từ 3 đến 32 ký tự.', 400, 'INVALID_HANDLE_LENGTH');
    }

    if (in_array($custom, vneReservedProfileHandles(), true)) {
        vneJsonError('Đường dẫn này trùng với route hệ thống. Vui lòng chọn tên khác.', 400, 'RESERVED_HANDLE');
    }

    if (!empty($baseRecord['has_edited_once'])) {
        vneJsonError('Bạn đã sử dụng 1/1 lượt đổi URL duy nhất.', 409, 'ALREADY_EDITED_ONCE');
    }

    if ($pdo) {
        try {
            $check = $pdo->prepare("SELECT has_edited_once FROM vne_public_profiles WHERE original_handle = :o LIMIT 1");
            $check->execute([':o' => $orig]);
            $existingDb = $check->fetch();
            if ($existingDb && !empty($existingDb['has_edited_once'])) {
                vneJsonError('Bạn đã sử dụng 1/1 lượt đổi URL duy nhất.', 409, 'ALREADY_EDITED_ONCE');
            }

            $dup = $pdo->prepare("SELECT original_handle FROM vne_public_profiles WHERE (custom_handle = :c1 OR original_handle = :c2) AND original_handle != :o LIMIT 1");
            $dup->execute([':c1' => $custom, ':c2' => $custom, ':o' => $orig]);
            if ($dup->fetch()) {
                vneJsonError('URL này đã thuộc về thành viên khác.', 409, 'HANDLE_TAKEN');
            }
        } catch (PDOException $e) {
            error_log('CLAIM check vne_public_profiles error: ' . $e->getMessage());
        }
    }

    $record = [
        'firebase_uid'    => (string)($firebaseUid ?? ($currentRecord['firebase_uid'] ?? '')),
        'original_handle' => $orig,
        'custom_handle'   => $custom,
        'display_name'    => vneSanitizePlainText((string)($input['display_name'] ?? ($baseRecord['display_name'] ?: $custom)), 120),
        'bio'             => array_key_exists('bio', $input)
            ? vneSanitizePlainText((string)$input['bio'], 600)
            : (string)$baseRecord['bio'],
        'location'        => array_key_exists('location', $input)
            ? vneSanitizePlainText((string)$input['location'], 100)
            : (string)($baseRecord['location'] ?: 'Việt Nam'),
        'specialty_tag'   => array_key_exists('specialty_tag', $input)
            ? vneSanitizePlainText((string)$input['specialty_tag'], 120)
            : (string)($baseRecord['specialty_tag'] ?: 'VNEconomics Reader'),
        'role_label'      => array_key_exists('role_label', $input)
            ? vneSanitizePlainText((string)$input['role_label'], 80)
            : (string)($baseRecord['role_label'] ?: 'Sinh viên'),
        'target_goal'     => array_key_exists('target_goal', $input)
            ? vneSanitizePlainText((string)$input['target_goal'], 255)
            : (string)$baseRecord['target_goal'],
        'organization'    => array_key_exists('organization', $input)
            ? vneSanitizePlainText((string)$input['organization'], 160)
            : (string)$baseRecord['organization'],
        'avatar_url'      => $safeAvatar,
        'cover_theme'     => array_key_exists('cover_theme', $input)
            ? vneSanitizeCoverTheme((string)$input['cover_theme'])
            : (string)$baseRecord['cover_theme'],
        'social_links'    => array_key_exists('social_links', $input)
            ? vneSanitizeSocialLinks($input['social_links'])
            : (array)$baseRecord['social_links'],
        'stats'           => array_key_exists('stats', $input)
            ? vneSanitizeProfileStats($input['stats'])
            : (array)$baseRecord['stats'],
        'is_public'       => array_key_exists('is_public', $input)
            ? (bool)$input['is_public']
            : (bool)$baseRecord['is_public'],
        'has_edited_once' => true,
        'edited_at'       => gmdate('Y-m-d'),
        'created_at'      => $baseRecord['created_at'] ?: gmdate('Y-m-d'),
    ];

    // Atomic JSON mirror with exclusive flock — validate lock & uniqueness before committing
    $fp = @fopen($storageFile, 'c+');
    if ($fp && flock($fp, LOCK_EX)) {
        $profiles = readProfilesLocked($fp);
        if (isset($profiles[$orig]) && !empty($profiles[$orig]['has_edited_once'])) {
            flock($fp, LOCK_UN);
            fclose($fp);
            vneJsonError('Bạn đã sử dụng 1/1 lượt đổi URL duy nhất.', 409, 'ALREADY_EDITED_ONCE');
        }
        foreach ($profiles as $key => $cfg) {
            if ($key !== $orig && is_array($cfg) && (
                strtolower((string)($cfg['custom_handle'] ?? '')) === $custom ||
                strtolower((string)($cfg['original_handle'] ?? '')) === $custom
            )) {
                flock($fp, LOCK_UN);
                fclose($fp);
                vneJsonError('URL này đã thuộc về thành viên khác.', 409, 'HANDLE_TAKEN');
            }
        }
        $profiles[$orig] = $record;
        writeProfilesLocked($fp, $profiles);
        flock($fp, LOCK_UN);
        fclose($fp);
    }

    vneSaveRecordToMySql($pdo, $record, $firebaseUid, true);
    vneUpsertFirebaseUser($pdo, $authClaims, $record['display_name'], $record['custom_handle']);

    vneJsonSuccess(['profile' => vneStripPrivateProfileFields($record)]);
}

vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
