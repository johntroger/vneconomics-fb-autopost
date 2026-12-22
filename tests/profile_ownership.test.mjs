import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const hasPhp = spawnSync('php', ['-v']).status === 0;

test('A profile belongs to its Firebase UID, not to the part of the e-mail before @', { skip: !hasPhp && 'php not installed' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-owner-'));
  try {
    fs.mkdirSync(path.join(dir, 'api/core'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'data'));
    fs.copyFileSync(path.join(ROOT, 'api/core/profile_identity.php'), path.join(dir, 'api/core/profile_identity.php'));
    fs.writeFileSync(path.join(dir, 'data/public_profiles.json'), JSON.stringify({
      annguyen: { original_handle: 'annguyen', custom_handle: 'an-kinh-te', firebase_uid: 'uidA' },
      hoso_cu: { original_handle: 'hoso_cu', custom_handle: 'hoso_cu' },
    }));
    const php = `define('VNE_APP', true); require 'api/core/profile_identity.php';
      $a = ['sub'=>'uidA','email'=>'an.nguyen@gmail.com','email_verified'=>true];
      $b = ['sub'=>'uidB','email'=>'an.nguyen@khac.example','email_verified'=>true];
      $old = ['sub'=>'uidC','email'=>'hoso_cu@gmail.com','email_verified'=>false];
      $rowA = vneFindProfileByHandle(null, 'an-kinh-te'); $rowOld = vneFindProfileByHandle(null, 'hoso_cu');
      echo json_encode([
        'a' => vneResolveOwnHandle(null, $a, ''), 'b' => vneResolveOwnHandle(null, $b, 'annguyen'),
        'noEmail' => vneResolveOwnHandle(null, ['sub'=>'uidD'], 'annguyen'),
        'takesCustom' => vneResolveOwnHandle(null, ['sub'=>'uidE','email'=>'an-kinh-te@x.vn'], ''),
        'free' => vneResolveOwnHandle(null, ['sub'=>'uidF','email'=>'moi.toanh@x.vn'], ''),
        'aOwns' => vneClaimsOwnProfile(null, $a, $rowA), 'bOwns' => vneClaimsOwnProfile(null, $b, $rowA),
        'anon' => vneClaimsOwnProfile(null, null, $rowA),
        'oldUnverified' => vneClaimsOwnProfile(null, $old, $rowOld),
        'oldVerified' => vneClaimsOwnProfile(null, ['email_verified'=>true] + $old, $rowOld),
      ]);`;
    const run = spawnSync('php', ['-r', php], { cwd: dir, encoding: 'utf8' });
    const r = JSON.parse(run.stdout || `"${run.stderr}"`);
    assert.equal(r.a, 'annguyen');
    assert.match(r.b, /^annguyen-[0-9a-f]{6}$/);
    assert.match(r.noEmail, /^annguyen-[0-9a-f]{6}$/);
    assert.match(r.takesCustom, /^an-kinh-te-[0-9a-f]{6}$/);
    assert.equal(r.free, 'moitoanh');
    assert.deepEqual([r.aOwns, r.bOwns, r.anon, r.oldUnverified, r.oldVerified], [true, false, false, false, true]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Profile and bookshelf APIs go through the ownership rules', () => {
  const profiles = fs.readFileSync(path.join(ROOT, 'api/profiles.php'), 'utf8');
  assert.equal(profiles.match(/= vneResolveOwnHandleOrFail\(/g)?.length, 2);
  const shelf = fs.readFileSync(path.join(ROOT, 'api/bookshelf.php'), 'utf8');
  assert.match(shelf, /empty\(\$ownerProfile\['is_public'\]\)/);
  assert.doesNotMatch(shelf, /SUBSTRING_INDEX/);
});
