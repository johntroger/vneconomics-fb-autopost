<?php
/**
 * Lịch kinh tế cho trang /lich-kinh-te/.
 *   - Lịch dài hạn viết tay ở econ_calendar.json (giao diện đọc cùng tệp).
 *   - Lịch tuần này kèm dự báo và số kỳ trước: Forex Factory (nfs.faireconomy.media), tối đa một lần mỗi giờ.
 *
 * Feed: ?feed=econ_calendar. Cần macro_commodities.php và market_pages.php nạp trước.
 */

const VNE_CAL_WEEK_URL = 'https://nfs.faireconomy.media/ff_calendar_thisweek.json';
const VNE_CAL_CURRENCIES = ['USD', 'EUR', 'JPY', 'GBP', 'CNY', 'AUD', 'CAD', 'CHF', 'NZD'];

/** Thuần: JSON của Forex Factory → sự kiện sắp theo giờ, bỏ mục tác động thấp. */
function vneParseCalendarWeek(?string $raw): ?array {
    $rows = json_decode((string)$raw, true);
    if (!is_array($rows) || !array_is_list($rows)) return null;
    $impact = ['Medium' => 2, 'High' => 3, 'Holiday' => 0];
    $out = [];
    foreach ($rows as $r) {
        $at = strtotime((string)($r['date'] ?? ''));
        $title = trim((string)($r['title'] ?? ''));
        if (!$at || $title === '' || !isset($impact[$r['impact'] ?? '']) || !in_array($r['country'] ?? '', VNE_CAL_CURRENCIES, true)) continue;
        $out[] = [
            'title' => mb_substr($title, 0, 90), 'currency' => $r['country'], 't' => $at, 'impact' => $impact[$r['impact']],
            'forecast' => mb_substr((string)($r['forecast'] ?? ''), 0, 20), 'previous' => mb_substr((string)($r['previous'] ?? ''), 0, 20),
        ];
    }
    usort($out, static fn($a, $b) => $a['t'] <=> $b['t']);
    return $rows ? $out : null;
}

function vneGetEconCalendar(bool $allowNetwork = true): array {
    $data = vneMarketCached('econ_calendar_v1', 3600, 8 * 86400, 3600, $allowNetwork, static function () {
        $items = vneParseCalendarWeek(vneMacroHttp(VNE_CAL_WEEK_URL, 10, ['Accept: application/json'])['body']);
        return $items === null ? null : ['items' => $items, 'source' => 'Forex Factory'];
    });
    return $data ?? ['items' => [], 'live' => false, 'updatedAt' => gmdate('c'), 'source' => 'Forex Factory'];
}

/** Thuần: các sự kiện từ hôm nay trở đi theo giờ Việt Nam, gần nhất trước. */
function vneUpcomingEvents(int $now, int $limit = 20): array {
    $vn = new DateTimeZone('Asia/Ho_Chi_Minh');
    $today = (new DateTimeImmutable('@' . $now))->setTimezone($vn)->format('Y-m-d');
    $out = [];
    foreach (json_decode((string)file_get_contents(__DIR__ . '/econ_calendar.json'), true)['kinds'] as $k) {
        foreach ($k['dates'] as $d) {
            // Không có giờ thì giữ nguyên ngày địa phương
            $at = $k['time'] ? (new DateTimeImmutable("$d {$k['time']}", new DateTimeZone($k['tz'])))->setTimezone($vn) : new DateTimeImmutable($d, $vn);
            $end = $k['ends'][$d] ?? $at->format('Y-m-d');
            if ($end < $today) continue;
            $out[] = ['kind' => $k, 'date' => $at->format('Y-m-d'), 'end' => $end, 'time' => $k['time'] ? $at->format('H:i') : null, 'note' => $k['notes'][$d] ?? null];
        }
    }
    usort($out, static fn($a, $b) => [$a['date'], $a['time'] ?? ''] <=> [$b['date'], $b['time'] ?? '']);
    return array_slice($out, 0, $limit);
}

function vneEconCalendarSsr(int $li, string $today, string $marketUrl): array {
    $t = new VneSsrText($li);
    $events = vneUpcomingEvents(time());
    $next = array_values(array_filter($events, static fn($e) => $e['kind']['impact'] === 3))[0] ?? null;
    $desc = ($next ? $t->L('Sự kiện lớn sắp tới: ', 'Next major event: ', '下一项重要事件：') . $t->tri($next['kind']['name']) . $t->L(', ngày ', ', ', '，') . $t->day($next['date']) . $t->L('. ', '. ', '。') : '')
        . $t->L('Lịch họp Fed, ECB, BoJ, CPI và việc làm Mỹ, ngày công bố GDP và CPI Việt Nam, giờ Việt Nam.', 'Fed, ECB and BoJ meetings, US CPI and jobs, and Vietnam GDP and CPI release dates, in Vietnam time.', '美联储、欧洲央行、日本央行会议，美国 CPI 与就业，以及越南 GDP、CPI 发布日期，均为越南时间。');
    $rows = array_map(static fn($e) => [
        $t->day($e['date']) . ($e['end'] !== $e['date'] ? ' - ' . $t->day($e['end']) : ''), $e['time'] ?? '—',
        $t->tri($e['kind']['name']) . ($e['note'] ? $t->L(': ', ': ', '：') . $t->tri($e['note']) : ''), $t->tri($e['kind']['why']),
    ], $events);
    $body = $t->table($t->L('Sự kiện sắp tới (giờ Việt Nam)', 'Upcoming events (Vietnam time)', '即将到来的事件（越南时间）'), [$t->L('Ngày', 'Date', '日期'), $t->L('Giờ', 'Time', '时间'), $t->L('Sự kiện', 'Event', '事件'), $t->L('Vì sao cần biết', 'Why it matters', '为何重要')], $rows);
    return $t->page($t->L('Lịch kinh tế hôm nay ', 'Economic Calendar ', '财经日历 ') . $today, $t->L('Fed, CPI Mỹ, GDP Việt Nam', 'Fed, US CPI, Vietnam GDP', '美联储、美国 CPI、越南 GDP'), $desc, $body, 'federalreserve.gov, bls.gov, bea.gov, ecb.europa.eu, ' . $t->L('Nghị định 13/2026/NĐ-CP', 'Decree 13/2026/ND-CP', '越南第 13/2026/ND-CP 号议定'), $marketUrl);
}
