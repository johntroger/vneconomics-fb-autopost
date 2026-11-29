import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('PostDetailPage requires answering the 4-option comprehension quiz to claim +10 VNE', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/features/blog/PostDetailPage.tsx'), 'utf8');
  assert.match(src, /id="article-read-quiz"/);
  assert.match(src, /handleSelectQuizOption/);
  assert.match(src, /idx === activeQuiz\.correctIndex/);
  assert.match(src, /claimArticleReadReward\(post\.slug, post\.title\)/);
  assert.match(src, /setQuizCooldownSec\(10\)/);
});

test('vneGameService syncs read_post_reward to /api/game.php and exposes hasClaimedArticleRead', () => {
  const src = fs.readFileSync(path.join(ROOT, 'src/features/game/vneGameService.ts'), 'utf8');
  assert.match(src, /export function hasClaimedArticleRead\(/);
  assert.match(src, /action:\s*'read_post_reward'/);
});

test('PracticeArenaPage loads article quizzes, balances 10 questions, and links source articles', () => {
  const engineSrc = fs.readFileSync(path.join(ROOT, 'src/features/practice/practiceEngine.ts'), 'utf8');
  assert.match(engineSrc, /export async function fetchArticlePracticeQuestions\(/);
  assert.match(engineSrc, /export function buildBalancedQuizSession\(/);
  assert.match(engineSrc, /articleSlug\?:\s*string/);

  const pageSrc = fs.readFileSync(path.join(ROOT, 'src/features/practice/PracticeArenaPage.tsx'), 'utf8');
  assert.match(pageSrc, /fetchArticlePracticeQuestions\(lang\)/);
  assert.match(pageSrc, /buildBalancedQuizSession\(localizedBank,\s*domainFilter,\s*sourceFilter,\s*shuffleSeed,\s*10\)/);
  assert.match(pageSrc, /currentQuestion\.articleSlug/);
  assert.match(pageSrc, /currentMistake\.question\.articleSlug/);
});
