<?php
/**
 * Ảnh bìa thu nhỏ theo bề rộng: /img/w400/wp-content/uploads/2026/11/anh.webp
 *
 * Ảnh gốc rộng 1600 px nhưng thẻ bài chỉ hiển thị 250-400 px. Tệp này tạo bản nhỏ một lần, giữ trong
 * api/cache/img, và cho Cloudflare giữ 30 ngày. Không thu nhỏ được thì chuyển về ảnh gốc, không báo lỗi.
 */
declare(strict_types=1);

const VNE_IMG_WIDTHS = [400, 800, 1200];
const VNE_IMG_MAX_BYTES = 20 * 1024 * 1024;
const VNE_IMG_MAX_PIXELS = 40_000_000;

/** @return array{int, string}|null [bề rộng, đường dẫn ảnh gốc bắt đầu bằng "/"] */
function vneImgParse(string $uri): ?array {
    $path = rawurldecode((string)parse_url($uri, PHP_URL_PATH));
    if (!preg_match('#^/img/w(\d{3,4})(/(?:wp-content/uploads|book-covers)/.+\.(?:webp|jpe?g|png))$#iu', $path, $m)) return null;
    // Bản -300x169 do WordPress cắt sẵn đã nhỏ, tạo thêm chỉ tốn chỗ
    if (preg_match('/-\d+x\d+\.\w+$/', $m[2]) || str_contains($m[2], '..') || str_contains($m[2], "\0")) return null;
    return in_array((int)$m[1], VNE_IMG_WIDTHS, true) ? [(int)$m[1], $m[2]] : null;
}

/** Trả nội dung WebP đã thu nhỏ, hoặc null khi nên dùng ảnh gốc. */
function vneImgResize(string $file, int $width): ?string {
    if (!function_exists('imagewebp') || (int)filesize($file) > VNE_IMG_MAX_BYTES) return null;
    $info = @getimagesize($file);
    if (!$info || $info[0] <= $width || $info[0] * $info[1] > VNE_IMG_MAX_PIXELS) return null;
    $src = match ($info[2]) {
        IMAGETYPE_WEBP => @imagecreatefromwebp($file),
        IMAGETYPE_JPEG => @imagecreatefromjpeg($file),
        IMAGETYPE_PNG => @imagecreatefrompng($file),
        default => false,
    };
    if (!$src) return null;
    $height = max(1, (int)round($info[1] * $width / $info[0]));
    $dst = imagecreatetruecolor($width, $height);
    imagealphablending($dst, false);
    imagesavealpha($dst, true);
    imagecopyresampled($dst, $src, 0, 0, 0, 0, $width, $height, $info[0], $info[1]);
    ob_start();
    $ok = imagewebp($dst, null, 80);
    $out = (string)ob_get_clean();
    return $ok && $out !== '' && strlen($out) < (int)filesize($file) ? $out : null;
}

if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) !== __FILE__) return;

$parsed = vneImgParse((string)($_SERVER['REQUEST_URI'] ?? ''));
if ($parsed === null) {
    http_response_code(404);
    header('Cache-Control: public, max-age=300');
    exit;
}
[$width, $path] = $parsed;
$root = (string)realpath(dirname(__DIR__));
$file = realpath($root . $path);
$allowed = $file !== false && is_file($file)
    && (str_starts_with($file, $root . '/wp-content/uploads/') || str_starts_with($file, $root . '/book-covers/'));
if (!$allowed) {
    http_response_code(404);
    header('Cache-Control: public, max-age=300');
    exit;
}

$cacheDir = __DIR__ . '/cache/img';
$cacheFile = $cacheDir . '/' . sha1($path . '|' . filemtime($file) . '|' . $width) . '.webp';
$body = is_file($cacheFile) ? (string)file_get_contents($cacheFile) : vneImgResize($file, $width);
if ($body === null || $body === '') {
    header('Cache-Control: public, max-age=86400');
    header('Location: ' . implode('/', array_map('rawurlencode', explode('/', $path))), true, 302);
    exit;
}
if (!is_file($cacheFile)) {
    if (!is_dir($cacheDir)) @mkdir($cacheDir, 0755, true);
    $tmp = $cacheFile . '.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, $body) !== false) @rename($tmp, $cacheFile);
}
header('Content-Type: image/webp');
header('Content-Length: ' . strlen($body));
header('Cache-Control: public, max-age=2592000');
echo $body;
