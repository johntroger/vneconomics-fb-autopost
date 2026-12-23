<?php
/**
 * SAO LƯU VÀ KHÔI PHỤC (dùng bởi api/backup.php, api/restore.php, api/migrate.php)
 * Tệp .sql.gz nhập được bằng phpMyAdmin hoặc lệnh mysql. Dòng cuối ghi số dòng từng bảng để kiểm tra tệp đủ.
 */

defined('VNE_APP') or die('Truy cập trực tiếp bị từ chối.');

const VNE_BACKUP_END = '-- VNE-BACKUP-END ';

/** Nằm ngoài thư mục web. Đổi bằng config ops.backup_dir. */
function vneBackupDir(): string {
    $dir = (string)(getVneConfig()['ops']['backup_dir'] ?? '') ?: dirname(__DIR__, 3) . '/vne-backups';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true)) {
        throw new RuntimeException("Không tạo được thư mục sao lưu {$dir}");
    }
    if (!is_writable($dir)) {
        throw new RuntimeException("Không ghi được vào {$dir}");
    }
    return $dir;
}

function vneBackupConnect(): PDO {
    $pdo = getDbConnection();
    if (!$pdo) throw new RuntimeException('Không kết nối được cơ sở dữ liệu.');
    return $pdo;
}

function vneDumpDatabase(PDO $pdo, string $file): array {
    $tmp = $file . '.tmp';
    $gz = gzopen($tmp, 'wb6');
    if (!$gz) throw new RuntimeException("Không mở được {$tmp}");
    @chmod($tmp, 0600);
    $write = static function (string $s) use ($gz): void {
        if (gzwrite($gz, $s) !== strlen($s)) throw new RuntimeException('Ghi tệp sao lưu bị thiếu, có thể đã hết dung lượng.');
    };

    $pdo->exec('SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    $pdo->exec('START TRANSACTION WITH CONSISTENT SNAPSHOT');
    $counts = [];
    try {
        $tables = [];
        foreach ($pdo->query('SHOW FULL TABLES')->fetchAll(PDO::FETCH_NUM) as [$name, $type]) {
            if ($type === 'BASE TABLE') $tables[] = $name;
        }
        $write("-- VNEconomics " . gmdate('c') . "\nSET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS=0;\nSET SQL_MODE='NO_AUTO_VALUE_ON_ZERO';\nSET TIME_ZONE='+00:00';\n");
        $pdo->exec("SET TIME_ZONE='+00:00'");
        foreach ($tables as $table) {
            $q = '`' . str_replace('`', '``', $table) . '`';
            $create = $pdo->query("SHOW CREATE TABLE {$q}")->fetch(PDO::FETCH_NUM)[1];
            $write("\nDROP TABLE IF EXISTS {$q};\n{$create};\n");

            $cols = [];
            $binary = [];
            foreach ($pdo->query("SHOW COLUMNS FROM {$q}")->fetchAll() as $c) {
                if (stripos($c['Extra'], 'GENERATED') !== false && stripos($c['Extra'], 'DEFAULT_GENERATED') === false) continue;
                $cols[] = '`' . str_replace('`', '``', $c['Field']) . '`';
                $binary[] = (bool)preg_match('/^(tiny|medium|long)?blob|binary|^bit/i', $c['Type']);
            }
            $list = implode(',', $cols);
            $pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, false);
            $stmt = $pdo->query("SELECT {$list} FROM {$q}");
            $n = 0;
            $batch = '';
            while ($row = $stmt->fetch(PDO::FETCH_NUM)) {
                $vals = [];
                foreach ($row as $i => $v) {
                    $vals[] = $v === null ? 'NULL' : ($binary[$i] ? ($v === '' ? "''" : '0x' . bin2hex((string)$v)) : $pdo->quote((string)$v));
                }
                $batch .= ($batch === '' ? "INSERT INTO {$q} ({$list}) VALUES\n(" : ",\n(") . implode(',', $vals) . ')';
                $n++;
                if (strlen($batch) > 500000) {
                    $write($batch . ";\n");
                    $batch = '';
                }
            }
            $stmt->closeCursor();
            $pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, true);
            if ($batch !== '') $write($batch . ";\n");
            $counts[$table] = $n;
        }
        $write("\nSET FOREIGN_KEY_CHECKS=1;\n" . VNE_BACKUP_END . json_encode($counts, JSON_FORCE_OBJECT) . "\n");
    } finally {
        $pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, true);
        $pdo->exec('ROLLBACK');
        gzclose($gz);
    }
    if (!rename($tmp, $file)) throw new RuntimeException("Không đổi tên được {$tmp}");
    return $counts;
}

/** Số dòng từng bảng ghi ở cuối tệp; báo lỗi khi tệp bị cắt cụt hoặc hỏng. */
function vneBackupReadCounts(string $file): array {
    $gz = @gzopen($file, 'rb');
    if (!$gz) throw new RuntimeException("Không mở được {$file}");
    $last = '';
    while (($line = gzgets($gz)) !== false) {
        if (str_starts_with($line, VNE_BACKUP_END)) $last = $line;
    }
    gzclose($gz);
    $counts = json_decode(substr($last, strlen(VNE_BACKUP_END)), true);
    if (!is_array($counts)) throw new RuntimeException("Tệp sao lưu bị thiếu phần cuối: {$file}");
    return $counts;
}

/**
 * Đọc từng câu lệnh. PDO::quote đổi xuống dòng trong dữ liệu thành \n, nên dấu ";" cuối dòng luôn là hết câu.
 */
function vneBackupStatements(string $file): Generator {
    $gz = gzopen($file, 'rb');
    if (!$gz) throw new RuntimeException("Không mở được {$file}");
    $sql = '';
    while (($line = gzgets($gz)) !== false) {
        if ($sql === '' && (trim($line) === '' || str_starts_with($line, '--'))) continue;
        $sql .= $line;
        if (str_ends_with(rtrim($line, "\r\n"), ';')) {
            yield rtrim($sql, ";\r\n");
            $sql = '';
        }
    }
    gzclose($gz);
}

/** Khôi phục thật: thay toàn bộ các bảng có trong tệp. */
function vneRestoreDatabase(PDO $pdo, string $file): array {
    $expected = vneBackupReadCounts($file);
    foreach (vneBackupStatements($file) as $sql) $pdo->exec($sql);
    return vneCompareCounts($pdo, $expected, static fn(string $t) => $t);
}

/**
 * Diễn tập: nạp tệp vào bảng tạm (chỉ kết nối này thấy, tự mất khi xong) rồi đếm lại. Không đụng bảng thật.
 */
function vneRestoreDrill(PDO $pdo, string $file): array {
    $expected = vneBackupReadCounts($file);
    foreach (vneBackupStatements($file) as $sql) {
        if (preg_match('/^DROP TABLE/', $sql)) continue;
        if (preg_match('/^CREATE TABLE `((?:[^`]|``)+)`/', $sql, $m)) {
            // Bảng tạm không nhận khóa ngoại và chỉ mục toàn văn
            $lines = array_filter(explode("\n", $sql), static fn($l) => !preg_match('/^\s*(CONSTRAINT `.*FOREIGN KEY|FULLTEXT KEY)/', $l));
            $sql = preg_replace('/,\s*\n\)/', "\n)", implode("\n", $lines));
            $sql = 'CREATE TEMPORARY TABLE `vnedrill_' . $m[1] . '`' . substr($sql, strlen('CREATE TABLE `' . $m[1] . '`'));
        } elseif (preg_match('/^INSERT INTO `/', $sql)) {
            $sql = 'INSERT INTO `vnedrill_' . substr($sql, 13);
        } elseif (!preg_match('/^SET /', $sql)) {
            throw new RuntimeException('Câu lệnh lạ trong tệp sao lưu: ' . substr($sql, 0, 60));
        }
        $pdo->exec($sql);
    }
    return vneCompareCounts($pdo, $expected, static fn(string $t) => 'vnedrill_' . $t);
}

function vneCompareCounts(PDO $pdo, array $expected, callable $name): array {
    $bad = [];
    foreach ($expected as $table => $n) {
        $real = (int)$pdo->query('SELECT COUNT(*) FROM `' . $name((string)$table) . '`')->fetchColumn();
        if ($real !== $n) $bad[] = "{$table}: cần {$n} dòng, có {$real}";
    }
    return $bad;
}

/** Dữ liệu chỉ có trên máy chủ: lịch sử giá, hồ sơ, sổ NFT, kèo dự báo, ảnh người dùng tải lên. */
function vneBackupFiles(string $file): array {
    if (!class_exists('ZipArchive')) throw new RuntimeException('PHP thiếu ZipArchive.');
    $root = dirname(__DIR__, 2);
    $found = [];
    foreach (['api/cache/history', 'data', 'uploads'] as $dir) {
        if (!is_dir("{$root}/{$dir}")) continue;
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator("{$root}/{$dir}", FilesystemIterator::SKIP_DOTS));
        foreach ($it as $f) {
            $rel = str_replace('\\', '/', substr($f->getPathname(), strlen($root) + 1));
            if ($f->isFile() && !$f->isLink() && !str_starts_with($rel, 'uploads/og_cache/') && !preg_match('/\.(php|lock|tmp)$/', $rel)) $found[$rel] = $f->getSize();
        }
    }
    // Nhỏ trước, để dữ liệu JSON luôn vào kịp nếu ảnh vượt trần
    asort($found);
    $zip = new ZipArchive();
    $tmp = $file . '.tmp';
    if ($zip->open($tmp, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) throw new RuntimeException("Không mở được {$tmp}");
    $total = 0;
    $n = 0;
    $skipped = 0;
    foreach ($found as $rel => $size) {
        if ($total + $size > 200 * 1048576) {
            $skipped++;
            continue;
        }
        $zip->addFile("{$root}/{$rel}", $rel);
        $total += $size;
        $n++;
    }
    if ($n === 0) $zip->addFromString('TRONG.txt', 'Không có tệp nào.');
    if (!$zip->close()) throw new RuntimeException('Không đóng được tệp zip, có thể đã hết dung lượng.');
    @chmod($tmp, 0600);
    if (!rename($tmp, $file)) throw new RuntimeException("Không đổi tên được {$tmp}");
    return ['files' => $n, 'skipped' => $skipped];
}

/** Giữ 14 bản mới nhất, cộng bản Chủ nhật của 8 tuần. */
function vneBackupPrune(string $dir, ?int $now = null): int {
    $now ??= time();
    $removed = 0;
    foreach (['db-*.sql.gz', 'files-*.zip'] as $pattern) {
        $files = glob("{$dir}/{$pattern}") ?: [];
        rsort($files);
        foreach (array_slice($files, 14) as $f) {
            if (!preg_match('/-(\d{8})-\d{6}(?:-[a-z]+)?\./', basename($f), $m)) continue;
            $day = strtotime($m[1] . ' UTC');
            if (gmdate('w', $day) === '0' && $now - $day < 57 * 86400) continue;
            if (@unlink($f)) $removed++;
        }
    }
    foreach (glob("{$dir}/*.tmp") ?: [] as $f) {
        if (filemtime($f) < $now - 86400) @unlink($f);
    }
    return $removed;
}
