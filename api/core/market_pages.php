<?php
/**
 * Danh sách trang thị trường (api/core/market_pages.json) cho SSR, sitemap và tên hồ sơ bị giữ chỗ.
 * Giao diện đọc cùng tệp đó qua src/features/market/marketPages.ts.
 */

function vneMarketPages(): array {
    static $pages = null;
    if ($pages === null) {
        $json = json_decode((string)file_get_contents(__DIR__ . '/market_pages.json'), true);
        $pages = is_array($json['pages'] ?? null) ? $json['pages'] : [];
    }
    return $pages;
}

/** Đường dẫn các trang; $withAliases kèm cả đường dẫn phụ (mô phỏng khoản vay). */
function vneMarketPaths(bool $withAliases = false): array {
    $out = [];
    foreach (vneMarketPages() as $p) {
        $out[] = $p['path'];
        if ($withAliases) array_push($out, ...($p['aliases'] ?? []));
    }
    return $out;
}

/** Phần đầu đường dẫn: thi-truong, gia-vang, gia-bac... */
function vneMarketRootSlugs(): array {
    return array_values(array_unique(array_map(static fn($p) => explode('/', $p)[1], vneMarketPaths(true))));
}

function vneMarketPageByPath(string $path): ?array {
    foreach (vneMarketPages() as $p) {
        if ($p['path'] === $path || in_array($path, $p['aliases'] ?? [], true)) return $p;
    }
    return null;
}

/** Các trang con (bỏ trang Tổng quan): [đường dẫn => ['name', 'desc']] theo ngôn ngữ 0 vi, 1 en, 2 zh. */
function vneMarketSubpages(int $li = 0): array {
    $k = ['Vi', 'En', 'Zh'][$li];
    $out = [];
    foreach (vneMarketPages() as $p) {
        if ($p['type'] !== 'overview') $out[$p['path']] = ['name' => $p['title' . $k], 'desc' => $p['desc' . $k]];
    }
    return $out;
}

/**
 * Công cụ viết HTML cho bot, dùng chung cho các trang có hàm SSR riêng:
 * esc, num, pct, day, tri (chọn ngôn ngữ), table, page.
 */
final class VneSsrText {
    public function __construct(public readonly int $li) {}

    public function L(string $vi, string $en, string $zh): string {
        return [$vi, $en, $zh][$this->li];
    }

    /** Chọn ngôn ngữ từ mảng ['vi' => , 'en' => , 'zh' => ]. */
    public function tri(array $t): string {
        return (string)($t[['vi', 'en', 'zh'][$this->li]] ?? $t['vi'] ?? '');
    }

    public function esc($v): string {
        return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
    }

    public function num($v, int $dec = 0): string {
        return $this->li === 0 ? number_format((float)$v, $dec, ',', '.') : number_format((float)$v, $dec, '.', ',');
    }

    public function pct($v, int $dec = 2): string {
        if ($v === null) return '—';
        return ((float)$v > 0 ? '+' : ((float)$v < 0 ? '−' : '')) . $this->num(abs((float)$v), $dec) . '%';
    }

    /** 2026-12-23 → 23/12/2026 (vi), giữ nguyên ở ngôn ngữ khác. */
    public function day(string $iso): string {
        return $this->li === 0 ? implode('/', array_reverse(explode('-', substr($iso, 0, 10)))) : substr($iso, 0, 10);
    }

    /** Bảng HTML; ô là chữ thường, được mã hóa ở đây. */
    public function table(string $caption, array $head, array $rows): string {
        if (!$rows) return '';
        $cells = fn(array $r, string $tag) => '<tr>' . implode('', array_map(fn($c) => "<$tag>" . $this->esc($c) . "</$tag>", $r)) . '</tr>';
        return '<table><caption>' . $this->esc($caption) . '</caption><thead>' . $cells($head, 'th') . '</thead><tbody>'
            . implode('', array_map(static fn($r) => $cells($r, 'td'), $rows)) . '</tbody></table>';
    }

    /** Khung trang: h1, mô tả, nội dung, nguồn, đường về trang Tổng quan. */
    public function page(string $h1, string $titleTail, string $desc, string $body, string $sources, string $marketUrl): array {
        $html = '<section><h1>' . $this->esc($h1) . '</h1><p>' . $this->esc($desc) . '</p>' . $body
            . '<p>' . $this->esc($this->L('Nguồn: ', 'Sources: ', '来源：') . $sources) . '</p>'
            . '<p><a href="' . $this->esc($marketUrl) . '">' . $this->esc($this->L('← Quay về Tổng quan Thị trường VNEconomics', '← Back to Market Hub', '← 返回市场全景')) . '</a></p></section>';
        return ['h1' => $h1, 'title' => $h1 . $this->L(': ', ': ', '：') . $titleTail . ' | VNEconomics', 'desc' => $desc, 'html' => $html];
    }
}

/**
 * Lấy dữ liệu theo thứ tự: đệm còn hạn, gọi nguồn, bản tốt gần nhất.
 * $build trả null khi nguồn hỏng; khi đó nghỉ $failTtl giây trước lần gọi sau.
 * $allowNetwork = false (SSR) thì chỉ đọc đệm. Trả null khi chưa từng có dữ liệu.
 */
function vneMarketCached(string $key, int $ttl, int $lastGoodTtl, int $failTtl, bool $allowNetwork, callable $build): ?array {
    $hit = vneCacheGet($key, $ttl, 'market');
    if (is_array($hit)) return $hit;
    if ($allowNetwork && !is_array(vneCacheGet($key . '_fail', $failTtl, 'market'))) {
        $out = $build();
        if (is_array($out)) {
            $out += ['live' => true, 'updatedAt' => gmdate('c')];
            vneCacheSet($key, $out, 'market', $ttl);
            vneCacheSet($key . '_last_good', $out, 'market', $lastGoodTtl);
            return $out;
        }
        vneCacheSet($key . '_fail', ['at' => gmdate('c')], 'market', $failTtl);
    }
    $last = vneCacheGet($key . '_last_good', $lastGoodTtl, 'market');
    return is_array($last) ? ['live' => false] + $last : null;
}
