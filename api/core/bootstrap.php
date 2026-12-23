<?php
/**
 * VNECONOMICS PHP 8 CORE BOOTSTRAP
 * Thiết lập security headers, CORS chuẩn origin, tắt lỗi nhạy cảm trên production,
 * và nạp kết nối DB dùng chung (giữ nguyên api/db.php cho hệ thống Autopost).
 */

defined('VNE_APP') or define('VNE_APP', true);

require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/cache.php';
require_once __DIR__ . '/rate_limit.php';
require_once __DIR__ . '/sanitizer.php';
require_once __DIR__ . '/jwt_verify.php';
require_once __DIR__ . '/ops.php';

vneOpsWatchFatalErrors();

function vneBootstrapApi(): array {
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $isLocal = str_contains($host, 'localhost') || str_contains($host, '127.0.0.1');

    if (!$isLocal) {
        ini_set('display_errors', '0');
        error_reporting(E_ALL & ~E_DEPRECATED & ~E_STRICT);
    }

    // Security Headers tầng ứng dụng
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');

    // Kiểm soát CORS chặt chẽ theo domain cấu hình
    $config = getVneConfig();
    $allowedOrigins = $config['security']['cors_allowed_origins'] ?? [
        'https://vneconomics.com',
        'https://www.vneconomics.com'
    ];
    if ($isLocal) {
        $allowedOrigins[] = 'http://localhost:3000';
        $allowedOrigins[] = 'http://127.0.0.1:3000';
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Admin-Token, X-Turnstile-Token');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }

    return $config;
}

function vneIpInCidr(string $ip, string $cidr): bool {
    if (!str_contains($cidr, '/')) {
        return $ip === $cidr;
    }
    [$subnet, $bits] = explode('/', $cidr, 2);
    $ipBin = @inet_pton($ip);
    $subBin = @inet_pton($subnet);
    if ($ipBin === false || $subBin === false || strlen($ipBin) !== strlen($subBin)) {
        return false;
    }
    $maxBits = strlen($ipBin) * 8;
    $maskBits = max(0, min($maxBits, (int)$bits));
    $fullBytes = intdiv($maskBits, 8);
    $remBits = $maskBits % 8;
    if ($fullBytes > 0 && substr($ipBin, 0, $fullBytes) !== substr($subBin, 0, $fullBytes)) {
        return false;
    }
    if ($remBits > 0) {
        $mask = (0xFF << (8 - $remBits)) & 0xFF;
        if ((ord($ipBin[$fullBytes]) & $mask) !== (ord($subBin[$fullBytes]) & $mask)) {
            return false;
        }
    }
    return true;
}

function vneIsTrustedProxyIp(string $ip): bool {
    if ($ip === '127.0.0.1' || $ip === '::1') {
        return true;
    }
    // Private / loopback reverse-proxy ranges or Cloudflare IPv4/IPv6 ranges
    $trustedCidrs = [
        '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7',
        '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22',
        '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20',
        '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
        '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
        '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32',
        '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32',
    ];
    foreach ($trustedCidrs as $cidr) {
        if (vneIpInCidr($ip, $cidr)) {
            return true;
        }
    }
    return false;
}

function vneGetClientIp(): string {
    $remoteAddr = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $config = function_exists('getVneConfig') ? getVneConfig() : [];
    $trustProxy = !empty($config['security']['trust_proxy_headers']);

    if ($trustProxy && vneIsTrustedProxyIp($remoteAddr)) {
        if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
            $cfIp = trim((string)$_SERVER['HTTP_CF_CONNECTING_IP']);
            if (filter_var($cfIp, FILTER_VALIDATE_IP)) {
                return $cfIp;
            }
        }
        if (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
            $parts = explode(',', (string)$_SERVER['HTTP_X_FORWARDED_FOR']);
            $first = trim($parts[0]);
            if (filter_var($first, FILTER_VALIDATE_IP)) {
                return $first;
            }
        }
    }
    return filter_var($remoteAddr, FILTER_VALIDATE_IP) ? $remoteAddr : '0.0.0.0';
}
