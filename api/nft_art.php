<?php
/**
 * Ảnh NFT vẽ từ dấu vân tay SHA-256: cùng dấu vân tay luôn ra cùng một hoa văn.
 *   GET ?t=passport|certificate|proof|book&s=1..4&h=<16 đến 64 ký tự hex>
 */
$type = in_array($_GET['t'] ?? '', ['passport', 'certificate', 'proof', 'book'], true) ? $_GET['t'] : 'passport';
$stage = max(1, min(4, (int)($_GET['s'] ?? 1)));
$h = strtolower((string)($_GET['h'] ?? ''));
if (!preg_match('/^[0-9a-f]{16,64}$/', $h)) $h = str_repeat('0', 16);
$b = array_map('hexdec', str_split(substr($h, 0, 16), 2));

$hue = ['passport' => 215, 'certificate' => 168, 'proof' => 268, 'book' => 28][$type];
$hue2 = ($hue + 25 + $b[0] % 50) % 360;
$label = ['passport' => 'DIGITAL PASSPORT', 'certificate' => 'LEARNING CERTIFICATE', 'proof' => 'DOCUMENT PROOF', 'book' => 'BOOK EDITION'][$type];

// Hoa văn guilloche: đường cong khép kín, tần số và biên độ lấy từ dấu vân tay
$curve = static function (float $r, float $amp, int $k, float $phase): string {
    $p = '';
    for ($i = 0; $i <= 240; $i++) {
        $a = 2 * M_PI * $i / 240;
        $q = $r + $amp * sin($k * $a + $phase);
        $p .= ($i ? 'L' : 'M') . round(300 + $q * cos($a), 1) . ',' . round(285 + $q * sin($a), 1);
    }
    return $p . 'Z';
};
$paths = '';
$k = 5 + $b[1] % 9;
$amp = 14 + $b[2] % 26;
for ($i = 0; $i < 14; $i++) {
    $paths .= '<path d="' . $curve(62 + $i * 7.5, $amp, $k, $i * (0.12 + ($b[3] % 20) / 100)) . '" fill="none" stroke="hsl(' . (($hue2 + $i * 4) % 360) . ' 85% 76%)" stroke-opacity="' . round(0.25 + $i * 0.045, 2) . '" stroke-width="1.4"/>';
}
$bits = '';
for ($i = 0; $i < 64; $i++) {
    $on = ($b[intdiv($i, 8)] >> (7 - $i % 8)) & 1;
    $bits .= '<rect x="' . (60 + $i * 7.5) . '" y="520" width="4.5" height="' . ($on ? 22 : 8) . '" fill="#fff" fill-opacity="' . ($on ? '0.9' : '0.35') . '"/>';
}
$dots = '';
for ($i = 1; $i <= 4; $i++) $dots .= '<circle cx="' . (448 + $i * 22) . '" cy="67" r="7" fill="' . ($i <= $stage ? '#FCD34D' : 'none') . '" stroke="#FCD34D" stroke-width="1.5"/>';

header('Content-Type: image/svg+xml; charset=utf-8');
header('Cache-Control: public, max-age=31536000, immutable');
header('X-Content-Type-Options: nosniff');
echo '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" font-family="Arial, Helvetica, sans-serif">'
    . '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' . $hue . ' 62% 13%)"/><stop offset="1" stop-color="hsl(' . $hue2 . ' 62% 30%)"/></linearGradient></defs>'
    . '<rect width="600" height="600" fill="url(#g)"/>' . $paths
    . '<circle cx="300" cy="285" r="46" fill="hsl(' . $hue . ' 62% 13%)" stroke="#fff" stroke-opacity=".7"/>'
    . '<text x="300" y="296" text-anchor="middle" fill="#fff" font-size="30" font-weight="700">VNE</text>'
    . '<text x="60" y="76" fill="#fff" font-size="25" font-weight="700">VNEconomics</text>' . $dots
    . '<text x="60" y="500" fill="#fff" font-size="21" font-weight="700" letter-spacing="1">' . $label . '</text>' . $bits
    . '<text x="60" y="566" fill="#fff" fill-opacity=".8" font-size="15" font-family="Consolas, Menlo, monospace">' . substr($h, 0, 16) . '  TESTNET</text></svg>';
