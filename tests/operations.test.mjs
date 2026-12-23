import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const skip = spawnSync('php', ['-v']).status !== 0 && 'php not installed';

function sandbox(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-ops-'));
  const web = path.join(dir, 'httpdocs');
  fs.cpSync(path.join(ROOT, 'api'), path.join(web, 'api'), { recursive: true, filter: (s) => !/[\\/]api[\\/](cache|config\.php)/.test(s) });
  fs.cpSync(path.join(ROOT, 'migrations'), path.join(web, 'migrations'), { recursive: true });
  const php = (code) => JSON.parse(execFileSync('php', ['-r', code], { cwd: web, encoding: 'utf8' }));
  try {
    return fn({ dir, web, php });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('Error log merges repeats, hides emails, secrets and query strings', { skip }, () => sandbox(({ php }) => {
  const errors = php(`require 'api/core/bootstrap.php';
    foreach ([1, 2, 3] as $i) vneOpsRecordError('client', "TypeError: hỏng dòng $i của an.nguyen@example.test", "/assets/Trang-abcd123$i.js:1:$i", '/gia-vang/?token=abc');
    vneOpsRecordError('server', 'khóa ' . str_repeat('a1', 30));
    echo json_encode(array_values(vneOpsRecentErrors(1)));`);
  assert.equal(errors.length, 2);
  assert.equal(errors[0].count, 3);
  assert.equal(errors[0].url, '/gia-vang/');
  assert.doesNotMatch(JSON.stringify(errors), /an\.nguyen|token|a1a1a1/);
}));

test('A PHP fatal error is recorded for alerting', { skip }, () => sandbox(({ web, php }) => {
  spawnSync('php', ['-r', "require 'api/core/bootstrap.php'; ham_khong_co();"], { cwd: web });
  const errors = php("require 'api/core/bootstrap.php'; echo json_encode(array_values(vneOpsRecentErrors(1)));");
  assert.equal(errors.length, 1);
  assert.equal(errors[0].kind, 'server');
  assert.match(errors[0].message, /ham_khong_co/);
}));

test('Alerts are sent once, repeated after their interval, and closed when solved', { skip }, () => sandbox(({ php }) => {
  const r = php(`require 'api/ops_check.php';
    $p = ['db' => ['Mất CSDL', 3600], 'err:x' => ['Lỗi trang', 604800]];
    [$a, $s] = vneOpsDecide($p, [], 1000000);
    [$b, $s] = vneOpsDecide($p, $s, 1000900);
    [$c, $s] = vneOpsDecide($p, $s, 1004000);
    [$d, $s] = vneOpsDecide([], $s, 1005000);
    [$e, $s] = vneOpsDecide(['err:x' => ['Lỗi trang', 604800]], $s, 1100000);
    echo json_encode([$a, $b, $c, $d, $e]);`);
  assert.deepEqual(r, [['[MỚI] Mất CSDL', '[MỚI] Lỗi trang'], [], ['[VẪN CÒN] Mất CSDL'], ['[ĐÃ HẾT] Mất CSDL'], []]);
}));

test('Hand-written data has review dates and every listed file exists', () => {
  const { items } = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/core/data_review.json'), 'utf8'));
  assert.ok(items.length > 10);
  for (const r of items) {
    assert.match(r.due, /^20\d\d-\d\d-\d\d$/);
    assert.ok(fs.existsSync(path.join(ROOT, r.file)), r.file);
    assert.ok(r.page.startsWith('/') && r.what.length > 10);
  }
});

test('Backups keep 14 recent copies plus 8 weeks of Sundays, outside the web folder', { skip }, () => sandbox(({ dir, php }) => {
  const r = php(`require 'api/core/bootstrap.php'; require 'api/core/db_backup.php';
    $d = vneBackupDir(); $now = strtotime('2026-12-23 00:00:00 UTC');
    for ($i = 0; $i < 90; $i++) touch($d . '/db-' . gmdate('Ymd', $now - $i * 86400) . '-190000.sql.gz');
    vneBackupPrune($d, $now);
    echo json_encode(['dir' => realpath($d), 'left' => array_map('basename', glob("$d/*"))]);`);
  assert.equal(r.dir, fs.realpathSync(path.join(dir, 'vne-backups')));
  assert.equal(r.left.length, 14 + 6);
  assert.ok(r.left.includes('db-20261101-190000.sql.gz'));
}));

test('A truncated backup is rejected', { skip }, () => sandbox(({ php }) => {
  const r = php(`require 'api/core/bootstrap.php'; require 'api/core/db_backup.php';
    file_put_contents('compress.zlib://x.sql.gz', "SET NAMES utf8mb4;\\n");
    try { vneBackupReadCounts('x.sql.gz'); echo '"đọc được"'; } catch (RuntimeException $e) { echo '"từ chối"'; }`);
  assert.equal(r, 'từ chối');
}));

test('Migrations split into checkable steps and target tables that exist', { skip }, () => sandbox(({ php }) => {
  const steps = php(`require 'api/core/bootstrap.php'; require 'api/core/migrations.php';
    $o = []; foreach (glob('migrations/*.sql') as $f) $o[basename($f)] = vneMigrationSteps(file_get_contents($f)); echo json_encode($o);`);
  const created = new Set();
  for (const [file, list] of Object.entries(steps)) {
    assert.ok(list.length, file);
    for (const { sql, check } of list) {
      if (check?.[0] === 'table') created.add(check[1]);
      const altered = sql.match(/^ALTER TABLE `(\w+)`/)?.[1];
      if (altered) assert.ok(created.has(altered), `${file} sửa bảng không tồn tại: ${altered}`);
      assert.doesNotMatch(sql, /^ALTER TABLE.*IF NOT EXISTS/s, 'MySQL không hiểu ADD COLUMN IF NOT EXISTS');
    }
  }
  assert.deepEqual(steps['015_vn_economic_news.sql'].filter((s) => s.check).map((s) => s.check), [['column', 'posts', 'news_meta_json'], ['column', 'posts', 'charts_json']]);
}));

test('Maintenance scripts cannot be run from the web', () => {
  for (const f of ['backup', 'restore', 'migrate', 'ops_check']) {
    const src = fs.readFileSync(path.join(ROOT, `api/${f}.php`), 'utf8');
    assert.match(src.slice(0, src.indexOf('require_once')), /PHP_SAPI !== 'cli'[\s\S]*404[\s\S]*exit;/, f);
  }
});

test('Browser error reporter only reports errors from this site', async () => {
  const { describeError } = await import('../src/core/utils/errorReporter.ts');
  const make = (message, stack) => Object.assign(new TypeError(message), { stack });
  const own = 'TypeError: x\n    at f (https://vneconomics.com/assets/a-1.js:1:20)\n    at g';
  assert.deepEqual(describeError(make('x is undefined', own), 'https://vneconomics.com'), { message: 'TypeError: x is undefined', where: '/assets/a-1.js:1:20' });
  assert.equal(describeError(make('Failed to fetch', own), 'https://vneconomics.com'), null);
  assert.equal(describeError(make('x', 'at chrome-extension://abc/x.js:1:1'), 'https://vneconomics.com'), null);
  assert.equal(describeError('chuỗi', 'https://vneconomics.com'), null);
});

test('Each release is kept on the production branch so a rollback has something to return to', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-prod-'));
  try {
    const git = (...a) => execFileSync('git', ['-C', path.join(dir, 'remote'), ...a], { encoding: 'utf8' }).trim();
    execFileSync('git', ['init', '-q', '--bare', path.join(dir, 'remote')]);
    const release = (files, mode, msg) => {
      const src = path.join(dir, 'src');
      fs.rmSync(src, { recursive: true, force: true });
      for (const [f, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true });
        fs.writeFileSync(path.join(src, f), text);
      }
      execFileSync(path.join(ROOT, 'scripts/deploy/record-production.sh'), [src, mode, msg], { env: { ...process.env, PRODUCTION_REMOTE: `file://${dir}/remote` } });
    };
    release({ 'index.html': '1', 'cu.js': 'x', '.htaccess': 'h' }, 'replace', 'bản 1');
    release({ 'api/a.php': 'php' }, 'overlay', 'bản 2');
    release({ 'index.html': '3' }, 'replace', 'bản 3');
    assert.equal(git('log', '--format=%s', 'production'), 'bản 3\nbản 2\nbản 1');
    assert.equal(git('ls-tree', '-r', '--name-only', 'production~1'), '.htaccess\napi/a.php\ncu.js\nindex.html');
    assert.equal(git('ls-tree', '-r', '--name-only', 'production'), 'index.html');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Deploy never sends the FTPS password without a verified certificate', () => {
  const sh = fs.readFileSync(path.join(ROOT, 'scripts/deploy/ftps-upload.sh'), 'utf8');
  assert.doesNotMatch(sh, /--insecure|verify-certificate false|curl[^\n]* -k/);
  // Máy chủ không có chứng chỉ được tin: dừng, không gọi curl
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-tls-'));
  try {
    for (const [name, body] of [['openssl', 'exit 1'], ['sleep', 'exit 0'], ['curl', `touch ${dir}/curl-da-chay`]]) {
      fs.writeFileSync(path.join(dir, name), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
    }
    const r = spawnSync('bash', [path.join(ROOT, 'scripts/deploy/ftps-upload.sh'), 'true'], {
      cwd: dir, encoding: 'utf8', env: { PATH: `${dir}:${process.env.PATH}`, PLESK_FTP_SERVER: 'may-chu.test', PLESK_FTP_USERNAME: 'u', PLESK_FTP_PASSWORD: 'p' },
    });
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stdout, /dừng trước khi gửi mật khẩu/);
    assert.ok(!fs.existsSync(path.join(dir, 'curl-da-chay')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
