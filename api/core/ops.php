<?php
/**
 * THEO DÕI VẬN HÀNH: ghi lỗi máy chủ và trình duyệt, trạng thái các tác vụ định kỳ.
 * Dữ liệu nằm ở api/cache/ops (web không đọc được). api/ops_check.php đọc để cảnh báo.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_OPS_ERROR_DAYS = 14;
const VNE_OPS_MAX_PER_DAY = 200;

/** Bỏ email, chuỗi dài giống mã bí mật và phần ?query trước khi lưu. */
function vneOpsClean(string $text, int $max): string {
    $text = (string)preg_replace('/[\x00-\x1F\x7F]+/', ' ', mb_scrub($text, 'UTF-8'));
    $text = (string)preg_replace('/[\w.+-]+@[\w-]+\.[\w.]+/u', '[email]', $text);
    $text = (string)preg_replace('/\?[^\s"\')]*/', '', $text);
    $text = (string)preg_replace('/\b[A-Za-z0-9_-]{40,}\b/', '[mã]', $text);
    return trim(mb_substr($text, 0, $max));
}

function vneOpsPath(string $name): string {
    return vneGetCacheDir('ops') . '/' . $name;
}

/** Sửa một tệp JSON dưới khóa để hai yêu cầu không ghi đè nhau. */
function vneOpsUpdateJson(string $name, callable $change): bool {
    $fp = @fopen(vneOpsPath($name), 'c+');
    if (!$fp || !flock($fp, LOCK_EX)) return false;
    $data = json_decode((string)stream_get_contents($fp), true);
    $json = json_encode($change(is_array($data) ? $data : []), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    if ($json !== false) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, $json);
        fflush($fp);
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return $json !== false;
}

function vneOpsReadJson(string $name): array {
    $data = json_decode((string)@file_get_contents(vneOpsPath($name)), true);
    return is_array($data) ? $data : [];
}

/** Gộp lỗi giống nhau thành một dòng có số lần, mỗi ngày một tệp. $kind: server | client */
function vneOpsRecordError(string $kind, string $message, string $where = '', string $url = ''): void {
    $message = vneOpsClean($message, 300);
    if ($message === '') return;
    $where = vneOpsClean($where, 200);
    $url = vneOpsClean($url, 200);
    // Số và mã băm tên tệp đổi theo lần triển khai, nên không dùng để phân biệt lỗi
    $key = substr(hash('sha256', $kind . '|' . preg_replace(['/-[\w-]{8}\.js/', '/\d+/'], ['.js', '#'], $message . '|' . $where)), 0, 16);
    $now = time();
    vneOpsUpdateJson('errors-' . gmdate('Y-m-d') . '.json', static function (array $all) use ($key, $kind, $message, $where, $url, $now): array {
        if (!isset($all[$key])) {
            if (count($all) >= VNE_OPS_MAX_PER_DAY) return $all;
            $all[$key] = ['kind' => $kind, 'message' => $message, 'where' => $where, 'url' => $url, 'count' => 0, 'first' => $now];
        }
        $all[$key]['count']++;
        $all[$key]['last'] = $now;
        return $all;
    });
    foreach (glob(vneOpsPath('errors-*.json')) ?: [] as $old) {
        if (substr(basename($old), 7, 10) < gmdate('Y-m-d', $now - VNE_OPS_ERROR_DAYS * 86400)) @unlink($old);
    }
}

/** Lỗi của $days ngày gần nhất, đã cộng dồn theo từng loại lỗi. */
function vneOpsRecentErrors(int $days = 1): array {
    $out = [];
    for ($d = 0; $d < $days; $d++) {
        foreach (vneOpsReadJson('errors-' . gmdate('Y-m-d', time() - $d * 86400) . '.json') as $key => $e) {
            if (isset($out[$key])) {
                $out[$key]['count'] += $e['count'];
                $out[$key]['first'] = min($out[$key]['first'], $e['first']);
            } else {
                $out[$key] = $e;
            }
        }
    }
    return $out;
}

/** Ghi lại lỗi làm dừng trang (HTTP 500), kể cả ngoại lệ không ai bắt. */
function vneOpsWatchFatalErrors(): void {
    static $on = false;
    if ($on) return;
    $on = true;
    register_shutdown_function(static function (): void {
        $e = error_get_last();
        if (!$e || !in_array($e['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR, E_USER_ERROR, E_RECOVERABLE_ERROR], true)) return;
        $root = dirname(__DIR__, 2) . '/';
        vneOpsRecordError(
            'server',
            str_replace($root, '', explode("\n", $e['message'])[0]),
            str_replace($root, '', $e['file']) . ':' . $e['line'],
            (string)($_SERVER['REQUEST_URI'] ?? 'dòng lệnh')
        );
    });
}

/** Tác vụ định kỳ ghi kết quả lần chạy gần nhất. */
function vneOpsMark(string $job, array $info): void {
    vneOpsUpdateJson($job . '.json', static fn() => ['at' => time()] + $info);
}
