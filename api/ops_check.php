<?php
/**
 * KIỂM TRA VÀ CẢNH BÁO (tác vụ định kỳ Plesk 15 phút một lần, Notify: Errors only)
 * Chỉ ghi ra stderr khi có chuyện mới, nhắc lại sau 24 giờ hoặc khi đã hết lỗi.
 * Plesk gửi phần stderr qua email cho chủ tài khoản. Không có chuyện gì thì không có email.
 *   --status   in mọi vấn đề hiện có, không gửi, không ghi trạng thái
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/core/bootstrap.php';
require_once __DIR__ . '/core/migrations.php';

/** @return array<string, array{0: string, 1: int}> mã vấn đề => [câu mô tả, số giây giữa hai lần nhắc] */
function vneOpsProblems(?PDO $pdo, int $now): array {
    $p = [];
    $day = 86400;

    if (!$pdo) $p['db'] = ['Trang không kết nối được cơ sở dữ liệu.', 3600];

    $warm = vneOpsReadJson('warm.json');
    if (($warm['at'] ?? 0) < $now - 1800) {
        $p['warm'] = ['Tác vụ làm mới dữ liệu thị trường không chạy trong 30 phút qua.', $day];
    }
    foreach ($warm['failingSince'] ?? [] as $feed => $since) {
        if ($since < $now - 6 * 3600) $p["feed:{$feed}"] = ["Nguồn dữ liệu {$feed} hỏng từ " . vneOpsTime($since) . '.', 3 * $day];
    }

    $backup = vneOpsReadJson('backup.json');
    if (($backup['at'] ?? 0) < $now - 26 * 3600) {
        $why = vneOpsReadJson('backup_error.json')['message'] ?? '';
        $p['backup'] = ['Chưa có bản sao lưu nào trong 26 giờ qua.' . ($why !== '' ? " Lỗi gần nhất: {$why}" : ''), $day];
    }

    // Lỗi máy chủ báo ngay; lỗi trình duyệt chờ đủ 5 lần để bỏ qua máy lẻ
    foreach (vneOpsRecentErrors(2) as $key => $e) {
        if ($e['last'] < $now - $day || $e['count'] < ($e['kind'] === 'server' ? 1 : 5)) continue;
        $who = $e['kind'] === 'server' ? 'Lỗi máy chủ' : 'Lỗi trên trình duyệt của khách';
        $p["err:{$key}"] = ["{$who} ({$e['count']} lần): {$e['message']} | tại {$e['where']} | trang {$e['url']}", 7 * $day];
    }

    if ($pdo) {
        $missing = array_keys(array_filter(vneMigrationStatus($pdo, dirname(__DIR__) . '/migrations'), static fn($s) => $s['state'] === 'pending'));
        if ($missing) $p['migrate'] = ['Thay đổi cơ sở dữ liệu chưa chạy: ' . implode(', ', $missing), 7 * $day];
    }

    $review = json_decode((string)file_get_contents(__DIR__ . '/core/data_review.json'), true);
    foreach ($review['items'] ?? [] as $r) {
        $due = strtotime($r['due'] . ' 00:00:00 +0700');
        if ($due - 3 * $day <= $now) {
            $p['review:' . substr(md5($r['due'] . $r['what']), 0, 10)] = ['Đến hạn rà số liệu ' . date('d/m/Y', $due + 7 * 3600) . ", trang {$r['page']}: {$r['what']} ({$r['file']})", 14 * $day];
        }
    }
    return $p;
}

function vneOpsTime(int $t): string {
    return gmdate('H:i d/m/Y', $t + 7 * 3600);
}

/** So với lần trước: trả các dòng cần báo và trạng thái mới. */
function vneOpsDecide(array $problems, array $state, int $now): array {
    $lines = [];
    $next = [];
    foreach ($problems as $key => [$text, $repeat]) {
        $sent = $state[$key]['sent'] ?? null;
        if ($sent === null || $now - $sent >= $repeat) {
            $lines[] = ($sent === null ? '[MỚI] ' : '[VẪN CÒN] ') . $text;
            $sent = $now;
        }
        $next[$key] = ['sent' => $sent, 'text' => $text];
    }
    foreach ($state as $key => $old) {
        if (!isset($problems[$key]) && !preg_match('/^(err|review):/', $key)) $lines[] = '[ĐÃ HẾT] ' . $old['text'];
        // Lỗi trang im một ngày rồi quay lại thì không coi là lỗi mới trong 7 ngày
        if (!isset($problems[$key]) && str_starts_with($key, 'err:') && $now - $old['sent'] < 7 * 86400) $next[$key] = $old;
    }
    return [$lines, $next];
}

if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    date_default_timezone_set('UTC');
    $problems = vneOpsProblems(getDbConnection(), time());
    if (in_array('--status', $argv, true)) {
        echo $problems ? implode("\n", array_column($problems, 0)) . "\n" : "Mọi thứ bình thường.\n";
        exit;
    }
    [$lines, $next] = vneOpsDecide($problems, vneOpsReadJson('alerts.json'), time());
    vneOpsUpdateJson('alerts.json', static fn() => $next);
    echo json_encode(['ok' => true, 'open' => count($problems), 'sent' => count($lines)]) . "\n";
    if ($lines) fwrite(STDERR, "VNEconomics, " . vneOpsTime(time()) . "\n\n" . implode("\n\n", $lines) . "\n");
}
