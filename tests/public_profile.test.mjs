import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('Public profile service, page, and PHP API implement /user/:handle URLs with one-time edit lock', () => {
  const svc = fs.readFileSync(path.join(ROOT, 'src/features/account/publicProfileService.ts'), 'utf8');
  assert.match(svc, /export function getUsernameFromEmail/);
  assert.match(svc, /export function deriveHandleFromEmail/);
  assert.match(svc, /export function getPublicProfilePath/);
  assert.match(svc, /export function getPublicProfileUrl/);
  assert.match(svc, /export async function ensureUserProfileRegistered/);
  assert.match(svc, /export async function updatePublicProfileInfo/);
  assert.match(svc, /export async function fetchPublicProfileByHandle/);
  assert.match(svc, /export function saveOneTimeProfileEdit/);
  assert.match(svc, /has_edited_once/);
  assert.match(svc, /RESERVED_VNE_ROUTES/);
  assert.match(svc, /'user'/);
  assert.match(svc, /isArticleSlug\(cleanCustomHandle\)/);
  assert.match(fs.readFileSync(path.join(ROOT, 'src/features/account/ProfileSettingsTab.tsx'), 'utf8'), /getPostBySlug\(slug\)/);
  assert.match(svc, /https:\/\/vneconomics\.com\/user\//);
  assert.match(svc, /json\?\.data\?\.profiles/);

  const page = fs.readFileSync(path.join(ROOT, 'src/features/account/PublicProfilePage.tsx'), 'utf8');
  assert.match(page, /export const PublicProfilePage/);
  assert.match(page, /getPublicProfileUrl/);
  assert.match(page, /ProfileSettingsTab/);
  assert.match(page, /filterOwnerBookNfts/);
  assert.match(page, /resolveUnlockedResource/);

  const settings = fs.readFileSync(path.join(ROOT, 'src/features/account/ProfileSettingsTab.tsx'), 'utf8');
  assert.match(settings, /saveOneTimeProfileEdit/);
  assert.match(settings, /updatePublicProfileInfo/);
  assert.match(settings, /vneconomics\.com\/user\//);

  const php = fs.readFileSync(path.join(ROOT, 'api/profiles.php'), 'utf8');
  assert.match(php, /ALREADY_EDITED_ONCE/);
  assert.match(php, /HANDLE_TAKEN/);
  assert.match(php, /RESERVED_HANDLE/);
  assert.match(php, /\$action === 'ensure'/);
  assert.match(php, /\$action === 'update_info'/);
  assert.match(php, /vneProfileHasExtendedColumns/);
  assert.match(php, /vneUpsertFirebaseUser/);

  const mig017 = fs.readFileSync(path.join(ROOT, 'migrations/017_user_profiles_upgrade.sql'), 'utf8');
  assert.match(mig017, /ALTER TABLE vne_public_profiles/);
  assert.match(mig017, /role_label/);
  assert.match(mig017, /social_links_json/);
  assert.match(mig017, /is_public/);

  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /path="\/user"/);
  assert.match(app, /path="\/user\/:username\/\*"/);
  assert.match(app, /path="\/u\/:username\/\*"/);

  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /\$segments\[0\] === 'user'/);
  assert.match(ssr, /'@type'\s*=>\s*'ProfilePage'/);
  assert.match(ssr, /\/user\//);

  const postDetail = fs.readFileSync(path.join(ROOT, 'src/features/blog/PostDetailPage.tsx'), 'utf8');
  assert.match(postDetail, /PublicProfilePage/);
});

test('profileHelpers, App routes, Header, AuthModal, and AccountPage are properly wired for /user', () => {
  const helpers = fs.readFileSync(path.join(ROOT, 'src/features/account/profileHelpers.ts'), 'utf8');
  assert.match(helpers, /export function resolveUnlockedResource/);
  assert.match(helpers, /export function filterOwnerBookNfts/);
  assert.match(helpers, /export function computeTierProgress/);
  assert.match(helpers, /export function computeProfileBadges/);
  assert.match(helpers, /export function collectLocalProfileStats/);
  assert.match(helpers, /export \{ cleanDisplayName \} from/);
  assert.match(helpers, /\/ai-skills\/\$\{slug\}\//);
  assert.match(helpers, /\/product\/\$\{slug\}\//);
  assert.match(helpers, /\/course\/\$\{slug\}\//);

  const header = fs.readFileSync(path.join(ROOT, 'src/core/ui/Header.tsx'), 'utf8');
  assert.match(header, /getPublicProfilePath/);
  assert.match(header, /ensureUserProfileRegistered/);
  assert.match(header, /location\.pathname\.startsWith\('\/user'\)/);

  const authModal = fs.readFileSync(path.join(ROOT, 'src/features/account/AuthModal.tsx'), 'utf8');
  assert.match(authModal, /vneconomics\.com\/user\//);
  assert.match(authModal, /ensureUserProfileRegistered/);

  const accountPage = fs.readFileSync(path.join(ROOT, 'src/features/account/AccountPage.tsx'), 'utf8');
  assert.match(accountPage, /getPublicProfilePath\(personalHandle\)/);

  const accountSvc = fs.readFileSync(path.join(ROOT, 'src/features/account/accountService.ts'), 'utf8');
  assert.match(accountSvc, /vne_public_profiles_v1/);
  assert.match(accountSvc, /vne_bookshelf_books_v1/);

  const modal = fs.readFileSync(path.join(ROOT, 'src/features/account/UserProfileModal.tsx'), 'utf8');
  assert.match(modal, /getPublicProfilePath/);
  assert.match(modal, /getPublicProfileUrl/);
});
