<?php
declare(strict_types=1);

/**
 * MY BOOKSHELF, PERSONAL REFLECTIONS & READER DISCUSSIONS API (/tu-sach-cua-toi/)
 * - Public GET (?handle=<handle>): returns public shelf books, reflections, likes & reader discussions.
 * - Authenticated GET/POST (Firebase JWT RS256): syncs books, reflections, ratings, likes & reader discussions.
 */

require_once __DIR__ . '/core/bootstrap.php';

vneBootstrapApi();
vneEnforceRateLimit('bookshelf', 45, 60);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

function ensureBookshelfSocialTables(PDO $pdo): void {
    static $ensured = false;
    if ($ensured) {
        return;
    }
    try {
        $pdo->exec("ALTER TABLE user_bookshelf_notes ADD COLUMN IF NOT EXISTS rating TINYINT UNSIGNED NULL DEFAULT NULL AFTER tag");
    } catch (PDOException $e) {
        // Older MySQL versions without ADD COLUMN IF NOT EXISTS or already exists
        try {
            $col = $pdo->query("SHOW COLUMNS FROM user_bookshelf_notes LIKE 'rating'")->fetch();
            if (!$col) {
                $pdo->exec("ALTER TABLE user_bookshelf_notes ADD COLUMN rating TINYINT UNSIGNED NULL DEFAULT NULL AFTER tag");
            }
        } catch (PDOException $ignored) {}
    }

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS vne_bookshelf_discussions (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            owner_handle VARCHAR(64) NOT NULL,
            note_ref VARCHAR(96) NOT NULL,
            author_user_id INT NOT NULL,
            author_handle VARCHAR(64) NOT NULL,
            author_name VARCHAR(120) NOT NULL,
            author_avatar VARCHAR(512) NULL,
            body VARCHAR(1200) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_bs_disc_owner_note (owner_handle, note_ref, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS vne_bookshelf_note_likes (
            owner_handle VARCHAR(64) NOT NULL,
            note_ref VARCHAR(96) NOT NULL,
            user_id INT NOT NULL,
            user_handle VARCHAR(64) NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (owner_handle, note_ref, user_id),
            INDEX idx_bs_likes_owner (owner_handle, note_ref)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
    $ensured = true;
}

function resolveUserPublicHandle(PDO $pdo, array $userRow): array {
    $email = (string)($userRow['email'] ?? '');
    $origHandle = '';
    if ($email !== '' && str_contains($email, '@')) {
        $origHandle = strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', explode('@', $email)[0]));
    }
    if ($origHandle === '') {
        $origHandle = strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', (string)($userRow['slug'] ?? 'reader-' . $userRow['id'])));
    }

    $customHandle = $origHandle;
    $displayName = (string)($userRow['display_name'] ?? 'Độc giả VNEconomics');
    $avatarUrl = (string)($userRow['avatar_url'] ?? '');

    try {
        $pStmt = $pdo->prepare(
            "SELECT custom_handle, display_name, avatar_url FROM vne_public_profiles WHERE original_handle = :oh LIMIT 1"
        );
        $pStmt->execute([':oh' => $origHandle]);
        $pRow = $pStmt->fetch();
        if ($pRow) {
            if (!empty($pRow['custom_handle'])) {
                $customHandle = strtolower((string)$pRow['custom_handle']);
            }
            if (!empty($pRow['display_name'])) {
                $displayName = (string)$pRow['display_name'];
            }
            if (!empty($pRow['avatar_url'])) {
                $avatarUrl = (string)$pRow['avatar_url'];
            }
        }
    } catch (PDOException $e) {}

    return [
        'handle' => $customHandle ?: $origHandle,
        'originalHandle' => $origHandle,
        'displayName' => $displayName,
        'avatarUrl' => $avatarUrl,
    ];
}

function loadShelfDiscussionsAndLikes(PDO $pdo, array $handles): array {
    $cleanHandles = array_values(array_unique(array_filter(array_map('strtolower', $handles))));
    if (empty($cleanHandles)) {
        return ['discussionsByNote' => [], 'likesByNote' => []];
    }
    ensureBookshelfSocialTables($pdo);

    $placeholders = implode(',', array_fill(0, count($cleanHandles), '?'));
    $discussionsByNote = [];
    $likesByNote = [];

    try {
        $dStmt = $pdo->prepare(
            "SELECT id, owner_handle, note_ref, author_handle, author_name, author_avatar, body, created_at
             FROM vne_bookshelf_discussions
             WHERE owner_handle IN ($placeholders)
             ORDER BY created_at ASC LIMIT 500"
        );
        $dStmt->execute($cleanHandles);
        while ($row = $dStmt->fetch()) {
            $nref = (string)$row['note_ref'];
            $discussionsByNote[$nref][] = [
                'id' => 'disc_' . $row['id'],
                'noteId' => $nref,
                'ownerHandle' => (string)$row['owner_handle'],
                'authorHandle' => (string)$row['author_handle'],
                'authorName' => (string)$row['author_name'],
                'authorAvatar' => (string)($row['author_avatar'] ?? ''),
                'body' => (string)$row['body'],
                'createdAt' => gmdate('c', strtotime((string)$row['created_at']) ?: time()),
            ];
        }

        $lStmt = $pdo->prepare(
            "SELECT note_ref, user_handle FROM vne_bookshelf_note_likes WHERE owner_handle IN ($placeholders) LIMIT 1000"
        );
        $lStmt->execute($cleanHandles);
        while ($row = $lStmt->fetch()) {
            $nref = (string)$row['note_ref'];
            if (!isset($likesByNote[$nref])) {
                $likesByNote[$nref] = ['count' => 0, 'likedHandles' => []];
            }
            $likesByNote[$nref]['count']++;
            $likesByNote[$nref]['likedHandles'][] = (string)$row['user_handle'];
        }
    } catch (PDOException $e) {
        error_log('loadShelfDiscussionsAndLikes error: ' . $e->getMessage());
    }

    return [
        'discussionsByNote' => $discussionsByNote,
        'likesByNote' => $likesByNote,
    ];
}

// Public Read-Only Bookshelf Endpoint: GET /api/bookshelf.php?handle=<handle>
if ($method === 'GET' && isset($_GET['handle']) && trim((string)$_GET['handle']) !== '') {
    $handle = strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', (string)$_GET['handle']));
    if (strlen($handle) < 2 || strlen($handle) > 64) {
        vneJsonError('Handle không hợp lệ.', 400, 'INVALID_HANDLE');
    }

    $ownerProfile = null;
    if ($pdo) {
        try {
            $pStmt = $pdo->prepare(
                "SELECT original_handle, custom_handle, display_name, bio, location, specialty_tag, avatar_url
                 FROM vne_public_profiles
                 WHERE custom_handle = :h1 OR original_handle = :h2 LIMIT 1"
            );
            $pStmt->execute([':h1' => $handle, ':h2' => $handle]);
            $pRow = $pStmt->fetch();
            if ($pRow) {
                $ownerProfile = $pRow;
            }
        } catch (PDOException $e) {
            error_log('Public bookshelf profile lookup error: ' . $e->getMessage());
        }
    }

    if (!$ownerProfile) {
        $profilesFile = dirname(__DIR__) . '/data/public_profiles.json';
        if (file_exists($profilesFile)) {
            $decoded = json_decode((string)@file_get_contents($profilesFile), true);
            if (is_array($decoded)) {
                foreach ($decoded as $cfg) {
                    if (
                        strtolower((string)($cfg['custom_handle'] ?? '')) === $handle ||
                        strtolower((string)($cfg['original_handle'] ?? '')) === $handle
                    ) {
                        $ownerProfile = $cfg;
                        break;
                    }
                }
            }
        }
    }

    $origHandle = strtolower((string)($ownerProfile['original_handle'] ?? $handle));
    $effectiveHandle = strtolower((string)($ownerProfile['custom_handle'] ?? $origHandle));
    $books = [];
    $notes = [];
    $social = ['discussionsByNote' => [], 'likesByNote' => []];
    $userRow = null;

    if ($pdo) {
        try {
            ensureBookshelfSocialTables($pdo);
            $uStmt = $pdo->prepare(
                "SELECT id, display_name, avatar_url, bio
                 FROM users
                 WHERE slug = :slug
                    OR LOWER(SUBSTRING_INDEX(COALESCE(email, ''), '@', 1)) = :orig
                 LIMIT 1"
            );
            $uStmt->execute([':slug' => $handle, ':orig' => $origHandle]);
            $userRow = $uStmt->fetch() ?: null;

            if ($userRow) {
                $uidInt = (int)$userRow['id'];
                $bStmt = $pdo->prepare(
                    "SELECT book_key AS id, book_slug AS bookSlug, title, author_or_category AS authorOrCategory,
                            cover_image AS coverImage, status, progress_pct AS progressPct, reading_exp AS readingExp,
                            personal_goal AS personalGoal, added_at AS addedAt, last_read_at AS lastReadAt
                     FROM user_bookshelf WHERE user_id = :u ORDER BY COALESCE(last_read_at, added_at) DESC LIMIT 200"
                );
                $bStmt->execute([':u' => $uidInt]);
                $books = $bStmt->fetchAll() ?: [];

                $nStmt = $pdo->prepare(
                    "SELECT CONCAT('note_', id) AS id, book_key AS bookId, book_title AS bookTitle,
                            tag, rating, note, page_or_chapter AS pageOrChapter, created_at AS createdAt
                     FROM user_bookshelf_notes WHERE user_id = :u ORDER BY created_at DESC LIMIT 100"
                );
                $nStmt->execute([':u' => $uidInt]);
                $notes = $nStmt->fetchAll() ?: [];
            }

            $social = loadShelfDiscussionsAndLikes($pdo, [$effectiveHandle, $origHandle, $handle]);
        } catch (PDOException $e) {
            error_log('Public bookshelf fetch error: ' . $e->getMessage());
        }
    }

    $found = ($ownerProfile !== null) || ($userRow !== null);
    vneJsonSuccess([
        'found' => $found,
        'owner' => [
            'handle' => $effectiveHandle,
            'originalHandle' => $origHandle,
            'displayName' => (string)($ownerProfile['display_name'] ?? $userRow['display_name'] ?? '@' . $effectiveHandle),
            'bio' => (string)($ownerProfile['bio'] ?? $userRow['bio'] ?? ''),
            'location' => (string)($ownerProfile['location'] ?? 'Việt Nam'),
            'specialtyTag' => (string)($ownerProfile['specialty_tag'] ?? 'VNEconomics Reader'),
            'avatarUrl' => (string)($ownerProfile['avatar_url'] ?? $userRow['avatar_url'] ?? ''),
        ],
        'books' => $books,
        'notes' => $notes,
        'discussionsByNote' => $social['discussionsByNote'],
        'likesByNote' => $social['likesByNote'],
    ]);
}

$claims = vneRequireAuth();
if (!$pdo) {
    vneJsonError('Không thể kết nối cơ sở dữ liệu.', 503, 'DB_UNAVAILABLE');
}

ensureBookshelfSocialTables($pdo);

$uid = (string)$claims['sub'];
$userStmt = $pdo->prepare("SELECT id, email, slug, display_name, avatar_url FROM users WHERE firebase_uid = :uid LIMIT 1");
$userStmt->execute([':uid' => $uid]);
$user = $userStmt->fetch();
if (!$user) {
    vneJsonError('Tài khoản chưa tồn tại trong hệ thống.', 403, 'USER_NOT_SYNCED');
}
$userId = (int)$user['id'];
$actorIdentity = resolveUserPublicHandle($pdo, $user);

if ($method === 'GET') {
    $bStmt = $pdo->prepare(
        "SELECT book_key AS id, book_slug AS bookSlug, title, author_or_category AS authorOrCategory,
                cover_image AS coverImage, status, progress_pct AS progressPct, reading_exp AS readingExp,
                personal_goal AS personalGoal, added_at AS addedAt, last_read_at AS lastReadAt
         FROM user_bookshelf WHERE user_id = :u ORDER BY COALESCE(last_read_at, added_at) DESC"
    );
    $bStmt->execute([':u' => $userId]);
    $books = $bStmt->fetchAll();

    $nStmt = $pdo->prepare(
        "SELECT CONCAT('note_', id) AS id, book_key AS bookId, book_title AS bookTitle,
                tag, rating, note, page_or_chapter AS pageOrChapter, created_at AS createdAt
         FROM user_bookshelf_notes WHERE user_id = :u ORDER BY created_at DESC LIMIT 200"
    );
    $nStmt->execute([':u' => $userId]);
    $notes = $nStmt->fetchAll();

    $social = loadShelfDiscussionsAndLikes($pdo, [$actorIdentity['handle'], $actorIdentity['originalHandle']]);

    vneJsonSuccess([
        'books' => $books,
        'notes' => $notes,
        'discussionsByNote' => $social['discussionsByNote'],
        'likesByNote' => $social['likesByNote'],
    ]);
}

if ($method === 'POST') {
    $body = vneReadJsonBody();
    $action = (string)($body['action'] ?? '');

    if ($action === 'sync_book' && isset($body['book']) && is_array($body['book'])) {
        $b = $body['book'];
        $bookKey = vneSanitizePlainText((string)($b['id'] ?? ''), 190);
        $title = vneSanitizePlainText((string)($b['title'] ?? ''), 255);
        if ($bookKey === '' || $title === '') {
            vneJsonError('Thiếu thông tin sách.', 400, 'INVALID_BOOK');
        }
        $status = in_array($b['status'] ?? '', ['want_to_read', 'reading', 'completed'], true)
            ? (string)$b['status']
            : 'reading';
        $progress = max(0, min(100, (int)($b['progressPct'] ?? 0)));
        $exp = max(0, min(100000, (int)($b['readingExp'] ?? 10)));

        $stmt = $pdo->prepare("
            INSERT INTO user_bookshelf (user_id, book_key, book_slug, title, author_or_category, cover_image, status, progress_pct, reading_exp, personal_goal, last_read_at)
            VALUES (:u, :bk, :slug, :t, :ac, :cov, :st, :pr, :exp, :goal, NOW())
            ON DUPLICATE KEY UPDATE
                title = VALUES(title),
                status = VALUES(status),
                progress_pct = VALUES(progress_pct),
                reading_exp = GREATEST(reading_exp, VALUES(reading_exp)),
                personal_goal = VALUES(personal_goal),
                last_read_at = NOW()
        ");
        $stmt->execute([
            ':u'    => $userId,
            ':bk'   => $bookKey,
            ':slug' => vneSanitizePlainText((string)($b['bookSlug'] ?? ''), 190) ?: null,
            ':t'    => $title,
            ':ac'   => vneSanitizePlainText((string)($b['authorOrCategory'] ?? ''), 160),
            ':cov'  => vneSanitizePlainText((string)($b['coverImage'] ?? ''), 512) ?: null,
            ':st'   => $status,
            ':pr'   => $progress,
            ':exp'  => $exp,
            ':goal' => vneSanitizePlainText((string)($b['personalGoal'] ?? ''), 255) ?: null,
        ]);
        vneJsonSuccess(['synced' => true]);
    }

    if ($action === 'delete_book') {
        $bookKey = vneSanitizePlainText((string)($body['book_id'] ?? ''), 190);
        if ($bookKey !== '') {
            $pdo->prepare("DELETE FROM user_bookshelf WHERE user_id = :u AND book_key = :bk")
                ->execute([':u' => $userId, ':bk' => $bookKey]);
        }
        vneJsonSuccess(['deleted' => true]);
    }

    if ($action === 'add_note' && isset($body['note']) && is_array($body['note'])) {
        $n = $body['note'];
        $text = vneSanitizePlainText((string)($n['note'] ?? ''), 2000);
        if ($text === '') {
            vneJsonError('Nội dung cảm nhận không được trống.', 400, 'INVALID_NOTE');
        }
        $tag = in_array($n['tag'] ?? '', ['quote', 'insight', 'summary', 'question'], true)
            ? (string)$n['tag']
            : 'insight';
        $rawRating = isset($n['rating']) ? (int)$n['rating'] : 0;
        $rating = ($rawRating >= 1 && $rawRating <= 5) ? $rawRating : null;

        $stmt = $pdo->prepare("
            INSERT INTO user_bookshelf_notes (user_id, book_key, book_title, tag, rating, note, page_or_chapter)
            VALUES (:u, :bk, :bt, :tag, :rating, :note, :pc)
        ");
        $stmt->execute([
            ':u'      => $userId,
            ':bk'     => vneSanitizePlainText((string)($n['bookId'] ?? 'general'), 190),
            ':bt'     => vneSanitizePlainText((string)($n['bookTitle'] ?? 'Cảm nhận đọc sách'), 255),
            ':tag'    => $tag,
            ':rating' => $rating,
            ':note'   => $text,
            ':pc'     => vneSanitizePlainText((string)($n['pageOrChapter'] ?? ''), 120) ?: null,
        ]);
        vneJsonSuccess(['saved' => true, 'id' => 'note_' . (int)$pdo->lastInsertId()]);
    }

    if ($action === 'delete_note') {
        $noteId = vneSanitizePlainText((string)($body['note_id'] ?? ''), 96);
        if (str_starts_with($noteId, 'note_')) {
            $numericId = (int)substr($noteId, 5);
            if ($numericId > 0) {
                $pdo->prepare("DELETE FROM user_bookshelf_notes WHERE id = :id AND user_id = :u")
                    ->execute([':id' => $numericId, ':u' => $userId]);
            }
        }
        vneJsonSuccess(['deleted' => true]);
    }

    if ($action === 'add_discussion') {
        vneEnforceRateLimit('bookshelf_discuss', 15, 60);
        $ownerHandle = strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', (string)($body['owner_handle'] ?? '')));
        $noteRef = vneSanitizePlainText((string)($body['note_id'] ?? ''), 96);
        $commentText = vneSanitizePlainText((string)($body['body'] ?? ''), 1200);

        if ($ownerHandle === '' || $noteRef === '' || strlen($commentText) < 2) {
            vneJsonError('Nội dung trao đổi cần tối thiểu 2 ký tự.', 400, 'INVALID_DISCUSSION');
        }

        $stmt = $pdo->prepare(
            "INSERT INTO vne_bookshelf_discussions (owner_handle, note_ref, author_user_id, author_handle, author_name, author_avatar, body)
             VALUES (:oh, :nr, :au, :ah, :an, :aa, :body)"
        );
        $stmt->execute([
            ':oh'   => $ownerHandle,
            ':nr'   => $noteRef,
            ':au'   => $userId,
            ':ah'   => $actorIdentity['handle'],
            ':an'   => $actorIdentity['displayName'],
            ':aa'   => $actorIdentity['avatarUrl'] ?: null,
            ':body' => $commentText,
        ]);

        $newId = (int)$pdo->lastInsertId();
        vneJsonSuccess([
            'discussion' => [
                'id' => 'disc_' . $newId,
                'noteId' => $noteRef,
                'ownerHandle' => $ownerHandle,
                'authorHandle' => $actorIdentity['handle'],
                'authorName' => $actorIdentity['displayName'],
                'authorAvatar' => $actorIdentity['avatarUrl'],
                'body' => $commentText,
                'createdAt' => gmdate('c'),
            ],
        ], 201);
    }

    if ($action === 'delete_discussion') {
        $rawDiscId = vneSanitizePlainText((string)($body['discussion_id'] ?? ''), 64);
        $discId = str_starts_with($rawDiscId, 'disc_') ? (int)substr($rawDiscId, 5) : (int)$rawDiscId;
        if ($discId > 0) {
            $pdo->prepare(
                "DELETE FROM vne_bookshelf_discussions
                 WHERE id = :id AND (author_user_id = :u OR owner_handle IN (:h1, :h2))"
            )->execute([
                ':id' => $discId,
                ':u'  => $userId,
                ':h1' => $actorIdentity['handle'],
                ':h2' => $actorIdentity['originalHandle'],
            ]);
        }
        vneJsonSuccess(['deleted' => true]);
    }

    if ($action === 'toggle_note_like') {
        $ownerHandle = strtolower((string)preg_replace('/[^a-z0-9_-]/i', '', (string)($body['owner_handle'] ?? '')));
        $noteRef = vneSanitizePlainText((string)($body['note_id'] ?? ''), 96);
        if ($ownerHandle === '' || $noteRef === '') {
            vneJsonError('Thiếu thông tin cảm nhận.', 400, 'INVALID_LIKE');
        }

        $chk = $pdo->prepare(
            "SELECT 1 FROM vne_bookshelf_note_likes WHERE owner_handle = :oh AND note_ref = :nr AND user_id = :u LIMIT 1"
        );
        $chk->execute([':oh' => $ownerHandle, ':nr' => $noteRef, ':u' => $userId]);
        if ($chk->fetch()) {
            $pdo->prepare(
                "DELETE FROM vne_bookshelf_note_likes WHERE owner_handle = :oh AND note_ref = :nr AND user_id = :u"
            )->execute([':oh' => $ownerHandle, ':nr' => $noteRef, ':u' => $userId]);
            $liked = false;
        } else {
            $pdo->prepare(
                "INSERT IGNORE INTO vne_bookshelf_note_likes (owner_handle, note_ref, user_id, user_handle)
                 VALUES (:oh, :nr, :u, :uh)"
            )->execute([
                ':oh' => $ownerHandle,
                ':nr' => $noteRef,
                ':u'  => $userId,
                ':uh' => $actorIdentity['handle'],
            ]);
            $liked = true;
        }

        $cntStmt = $pdo->prepare(
            "SELECT COUNT(*) FROM vne_bookshelf_note_likes WHERE owner_handle = :oh AND note_ref = :nr"
        );
        $cntStmt->execute([':oh' => $ownerHandle, ':nr' => $noteRef]);
        $count = (int)$cntStmt->fetchColumn();

        vneJsonSuccess(['liked' => $liked, 'count' => $count]);
    }

    vneJsonError('Hành động không được hỗ trợ.', 400, 'INVALID_ACTION');
}

vneJsonError('Method not allowed', 405, 'METHOD_NOT_ALLOWED');
