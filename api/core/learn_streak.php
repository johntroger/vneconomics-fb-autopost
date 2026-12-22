<?php
/**
 * Chuỗi học của trang Learn & Earn. Luật giống computeStreak trong src/features/game/hubModels.ts
 * (tests/learn_earn_hub.test.mjs so hai bản): mỗi 7 ngày liên tiếp được 1 thẻ giữ chuỗi, giữ tối đa 2.
 */

/** Ngày theo giờ Việt Nam (UTC+7). */
function vneLearnToday(?int $ts = null): string {
    return gmdate('Y-m-d', ($ts ?? time()) + 7 * 3600);
}

function vneLearnDayDiff(string $from, string $to): int {
    return (int)round((strtotime($to . ' 00:00:00 UTC') - strtotime($from . ' 00:00:00 UTC')) / 86400);
}

/** @param string[] $dates */
function vneLearnStreak(array $dates, string $today): int {
    $days = array_values(array_unique(array_filter($dates, static fn($d) => preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$d) && $d <= $today)));
    sort($days);
    $current = 0;
    $freezes = 0;
    $prev = '';
    $miss = static function (int $gap) use (&$current, &$freezes): void {
        if ($gap <= 0) return;
        if ($gap <= $freezes) {
            $freezes -= $gap;
        } else {
            $current = 0;
            $freezes = 0;
        }
    };
    foreach ($days as $d) {
        if ($prev !== '') $miss(vneLearnDayDiff($prev, $d) - 1);
        $current++;
        if ($current % 7 === 0) $freezes = min(2, $freezes + 1);
        $prev = $d;
    }
    if ($prev !== '') $miss(vneLearnDayDiff($prev, $today) - 1);
    return $current;
}
