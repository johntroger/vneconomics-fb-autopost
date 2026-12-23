<?php
// Giả lập .htaccess cho `php -S` khi chạy scripts/site-check.mjs
$path = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$root = $_SERVER['DOCUMENT_ROOT'];
if (str_starts_with($path, '/api/cache')) { http_response_code(403); return true; }
if (preg_match('#^/img/w\d+/#', $path)) { chdir("{$root}/api"); require "{$root}/api/img.php"; return true; }
if (str_starts_with($path, '/api/') && str_ends_with($path, '.php') && is_file($root . $path)) {
    chdir("{$root}/api");
    require $root . $path;
    return true;
}
if ($path !== '/' && is_file($root . $path)) return false;
header('Content-Type: text/html; charset=utf-8');
if (str_contains($_SERVER['HTTP_USER_AGENT'] ?? '', 'Googlebot')) {
    $_GET['route'] = ltrim($path, '/');
    chdir("{$root}/api");
    require "{$root}/api/ssr_render.php";
    return true;
}
readfile("{$root}/index.html");
