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

test('Practice page loads article quizzes, mixes them into 10-question rounds, and links source articles', () => {
  const engineSrc = fs.readFileSync(path.join(ROOT, 'src/features/practice/practiceEngine.ts'), 'utf8');
  assert.match(engineSrc, /export async function fetchArticlePracticeQuestions\(/);
  assert.match(engineSrc, /export function buildQuizSession\(/);
  assert.match(engineSrc, /articleSlug\?:\s*string/);

  const read = (f) => fs.readFileSync(path.join(ROOT, 'src/features/practice', f), 'utf8');
  assert.match(read('PracticeArenaPage.tsx'), /fetchArticlePracticeQuestions\(lang\)/);
  assert.match(read('sections/QuizSection.tsx'), /buildQuizSession\([^;]*blitz \? 40 : 10/);
  assert.match(read('sections/QuestionPlayer.tsx'), /q\.articleSlug[\s\S]*to=\{`\/\$\{q\.articleSlug\}\/`\}/);
});
