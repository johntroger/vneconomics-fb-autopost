-- ============================================================================
-- MIGRATION 010: ARTICLE COMPREHENSION QUIZZES (4-OPTION QUIZ + READ-TO-EARN)
-- Project: VNEconomics.com v2 (PHP 8 + MySQL 8)
-- ============================================================================

ALTER TABLE posts
  ADD COLUMN IF NOT EXISTS quiz_json JSON DEFAULT NULL
  COMMENT 'Câu hỏi trắc nghiệm 4 đáp án song ngữ {vi:{...}, en:{...}} gắn với bài viết'
  AFTER citations_json;

INSERT IGNORE INTO migrations_history (migration_name) VALUES ('010_article_quizzes.sql');
