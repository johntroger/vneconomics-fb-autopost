<?php
/**
 * ĐỌC VÀ CHẠY CÁC TỆP migrations/*.sql (dùng bởi api/migrate.php)
 * Mỗi cột, chỉ mục hay bảng được so với cơ sở dữ liệu thật; phần nào đã có thì bỏ qua,
 * nên chạy lại không lỗi và chạy được trên cả MySQL lẫn MariaDB.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

/** Cắt chuỗi SQL theo $sep, bỏ qua dấu nằm trong nháy, ngoặc và chú thích. */
function vneSqlSplit(string $sql, string $sep): array {
    $parts = [];
    $cur = '';
    $depth = 0;
    $len = strlen($sql);
    for ($i = 0; $i < $len; $i++) {
        $c = $sql[$i];
        if (($c === '-' && substr($sql, $i, 3) === '-- ') || ($c === '-' && substr($sql, $i, 3) === "--\n") || $c === '#') {
            $i = strpos($sql, "\n", $i);
            if ($i === false) break;
            $cur .= "\n";
            continue;
        }
        if ($c === '/' && ($sql[$i + 1] ?? '') === '*') {
            $end = strpos($sql, '*/', $i + 2);
            if ($end === false) break;
            $i = $end + 1;
            continue;
        }
        if ($c === "'" || $c === '"' || $c === '`') {
            $start = $i;
            for ($i++; $i < $len; $i++) {
                if ($sql[$i] === '\\' && $c !== '`') { $i++; continue; }
                if ($sql[$i] === $c) {
                    if (($sql[$i + 1] ?? '') === $c) { $i++; continue; }
                    break;
                }
            }
            $cur .= substr($sql, $start, $i - $start + 1);
            continue;
        }
        if ($c === '(') $depth++;
        if ($c === ')') $depth--;
        if ($c === $sep && $depth === 0) {
            $parts[] = trim($cur);
            $cur = '';
            continue;
        }
        $cur .= $c;
    }
    $parts[] = trim($cur);
    return array_values(array_filter($parts, static fn($p) => $p !== ''));
}

/**
 * Tách một tệp thành từng việc nhỏ:
 * ['sql' => câu lệnh, 'check' => null | ['table', t] | ['column', t, c] | ['index', t, i]]
 */
function vneMigrationSteps(string $sql): array {
    $steps = [];
    foreach (vneSqlSplit($sql, ';') as $stmt) {
        if (preg_match('/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?(\w+)`?/i', $stmt, $m)) {
            $steps[] = ['sql' => $stmt, 'check' => ['table', $m[1]]];
        } elseif (preg_match('/^ALTER\s+TABLE\s+`?(\w+)`?\s+(.*)$/is', $stmt, $m)) {
            foreach (vneSqlSplit($m[2], ',') as $clause) {
                $clause = (string)preg_replace('/^(ADD\s+(?:COLUMN|INDEX|KEY|UNIQUE\s+KEY|UNIQUE\s+INDEX))\s+IF\s+NOT\s+EXISTS\s+/i', '$1 ', $clause);
                $check = null;
                if (preg_match('/^ADD\s+(?:UNIQUE\s+)?(?:INDEX|KEY)\s+`?(\w+)`?/i', $clause, $c)) {
                    $check = ['index', $m[1], $c[1]];
                } elseif (preg_match('/^ADD\s+COLUMN\s+`?(\w+)`?/i', $clause, $c)) {
                    $check = ['column', $m[1], $c[1]];
                }
                $steps[] = ['sql' => "ALTER TABLE `{$m[1]}` {$clause}", 'check' => $check];
            }
        } elseif (!preg_match('/^(SET\s+NAMES|USE\s|INSERT\s+IGNORE\s+INTO\s+migrations_history)/i', $stmt)) {
            $steps[] = ['sql' => $stmt, 'check' => null];
        }
    }
    return $steps;
}

function vneSchemaHas(PDO $pdo, array $check): bool {
    [$kind, $table] = $check;
    $sql = [
        'table'  => 'SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',
        'column' => 'SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
        'index'  => 'SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?',
    ][$kind];
    $stmt = $pdo->prepare($sql);
    $stmt->execute(array_slice($check, 1));
    return (int)$stmt->fetchColumn() > 0;
}

/** Trạng thái từng tệp: recorded (đã ghi nhận), present (đã đủ trong CSDL nhưng chưa ghi nhận), pending (còn thiếu). */
function vneMigrationStatus(PDO $pdo, string $dir): array {
    $recorded = vneSchemaHas($pdo, ['table', 'migrations_history'])
        ? $pdo->query('SELECT migration_name FROM migrations_history')->fetchAll(PDO::FETCH_COLUMN) : [];
    $out = [];
    foreach (glob("{$dir}/[0-9][0-9][0-9]_*.sql") ?: [] as $file) {
        $name = basename($file);
        $steps = vneMigrationSteps((string)file_get_contents($file));
        $missing = [];
        $checked = 0;
        foreach ($steps as $s) {
            if (!$s['check']) continue;
            $checked++;
            if (!vneSchemaHas($pdo, $s['check'])) $missing[] = implode('.', array_slice($s['check'], 1));
        }
        $isRecorded = in_array($name, $recorded, true);
        $out[$name] = [
            'state' => $missing ? 'pending' : ($isRecorded ? 'recorded' : ($checked ? 'present' : 'pending')),
            'recorded' => $isRecorded, 'missing' => $missing, 'steps' => $steps,
        ];
    }
    return $out;
}

function vneRecordMigration(PDO $pdo, string $name): void {
    $pdo->exec('CREATE TABLE IF NOT EXISTS migrations_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        migration_name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
    $pdo->prepare('INSERT IGNORE INTO migrations_history (migration_name) VALUES (?)')->execute([$name]);
}

function vneApplyMigration(PDO $pdo, string $name, array $steps): int {
    $ran = 0;
    foreach ($steps as $s) {
        if ($s['check'] && vneSchemaHas($pdo, $s['check'])) continue;
        $pdo->exec($s['sql']);
        $ran++;
    }
    vneRecordMigration($pdo, $name);
    return $ran;
}
