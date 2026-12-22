import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('Sim ecosystem configures official EVM & Cardano Testnet treasury wallets and anti-replay swap', () => {
  const svc = fs.readFileSync(path.join(ROOT, 'src/features/sim/simLabsService.ts'), 'utf8');
  assert.ok(svc.includes('0x1A81221CF769d8C3398b168Dc974D945ef9F0C26'));
  assert.ok(svc.includes('addr_test1qqseqvzja43nym3lgx5axlan8vx6s4eefrz49d4j5058up88qycgf9g0klaaf4v02hg2neq4njqp8u670hg27nel52eql9d023'));
  assert.match(fs.readFileSync(path.join(ROOT, 'src/features/sim/testnet/tnService.ts'), 'utf8'), /creditSwap/);
  assert.match(fs.readFileSync(path.join(ROOT, 'src/features/sim/testnet/tnModels.ts'), 'utf8'), /DAILY_CAP = 500/);

  const gamePhp = fs.readFileSync(path.join(ROOT, 'api/game.php'), 'utf8');
  assert.match(gamePhp, /action === 'testnet_swap'/);
  assert.match(gamePhp, /TX_ALREADY_REDEEMED/);

  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /path="\/mo-phong\/testnet-swap\/\*"/);
  assert.match(app, /path="\/mo-phong\/:labSlug\/\*"/);

  const header = fs.readFileSync(path.join(ROOT, 'src/core/ui/Header.tsx'), 'utf8');
  assert.match(header, /SIM_MENU_ITEMS/);
  assert.match(header, /simOpen/);
});

test('DeFi Staking and DAO Voting enforce on-chain Testnet execution with bonus VNE Points', () => {
  const svc = fs.readFileSync(path.join(ROOT, 'src/features/sim/simLabsService.ts'), 'utf8');
  assert.match(svc, /recordOnChainDefiStake/);
  assert.match(svc, /harvestOnChainDefiStake/);
  assert.match(svc, /recordOnChainDaoVote/);
  assert.match(svc, /recordOnChainDaoProposal/);

  const walletSvc = fs.readFileSync(path.join(ROOT, 'src/features/web3/multiChainWalletService.ts'), 'utf8');
  assert.match(walletSvc, /executeEvmTestnetOnChainAction/);
  assert.match(walletSvc, /executeCardanoTestnetOnChainAction/);
});

test('Sim & NFT mega menu groups cover every SIM_MENU_ITEMS slug exactly once, in VI/EN/ZH', () => {
  const svc = fs.readFileSync(path.join(ROOT, 'src/features/sim/simLabsService.ts'), 'utf8');
  const itemsBlock = svc.slice(svc.indexOf('export const SIM_MENU_ITEMS'), svc.indexOf('export interface SimMenuGroup'));
  const groupsBlock = svc.slice(svc.indexOf('export const SIM_MENU_GROUPS'), svc.indexOf('export function getSimMenuGroups'));
  const itemSlugs = [...itemsBlock.matchAll(/slug: '([^']+)'/g)].map((m) => m[1]);
  const grouped = [...groupsBlock.matchAll(/slugs: \[([^\]]+)\]/g)].flatMap((m) =>
    [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]),
  );
  assert.ok(itemSlugs.length >= 16);
  assert.deepEqual([...grouped].sort(), [...itemSlugs].sort());
  const groupCount = [...groupsBlock.matchAll(/id: '/g)].length;
  for (const key of ['titleVi', 'titleEn', 'titleZh']) {
    assert.equal([...groupsBlock.matchAll(new RegExp(`${key}: '`, 'g'))].length, groupCount);
  }

  const header = fs.readFileSync(path.join(ROOT, 'src/core/ui/Header.tsx'), 'utf8');
  assert.match(header, /getSimMenuColumns\(\)/);
  const columns = svc.slice(svc.indexOf('const SIM_MENU_COLUMNS'), svc.indexOf('export function getSimMenuGroups'));
  assert.deepEqual(
    [...columns.matchAll(/'([a-z]+)'/g)].map((m) => m[1]).sort(),
    [...groupsBlock.matchAll(/^    id: '([^']+)'/gm)].map((m) => m[1]).sort(),
  );
  assert.match(header, /xl:grid-cols-4/);
  const drawer = fs.readFileSync(path.join(ROOT, 'src/core/ui/MobileMenuDrawer.tsx'), 'utf8');
  assert.match(drawer, /getSimMenuGroups\(\)/);
});

test('Topics menu splits into Knowledge and News columns in VI/EN/ZH', () => {
  const pillars = fs.readFileSync(path.join(ROOT, 'src/core/config/pillars.ts'), 'utf8');
  const newsBlock = pillars.slice(pillars.indexOf('export const NEWS_MENU_LINKS'), pillars.indexOf('export const TOPIC_MENU_COLUMN_TITLES'));
  for (const slug of ['tin-kinh-te-viet-nam', 'tin-tai-san-so', 'tin-tri-tue-nhan-tao', 'tin-quoc-te']) {
    assert.match(newsBlock, new RegExp(`'/${slug}/'`));
  }
  for (const key of ['vi', 'en', 'zh']) {
    assert.equal([...newsBlock.matchAll(new RegExp(`\\b${key}: '`, 'g'))].length, 4);
  }
  assert.match(pillars, /knowledge: \{ vi: 'Kiến thức', en: 'Knowledge', zh: '[^']+' \}/);
  assert.match(pillars, /news: \{ vi: 'Tin tức', en: 'News', zh: '[^']+' \}/);
  for (const file of ['src/core/ui/Header.tsx', 'src/core/ui/MobileMenuDrawer.tsx']) {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    assert.match(src, /NEWS_MENU_LINKS/);
    assert.match(src, /TOPIC_MENU_COLUMN_TITLES\.knowledge/);
  }
});
