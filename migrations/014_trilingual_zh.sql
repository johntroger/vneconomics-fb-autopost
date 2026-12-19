-- Migration 014: Trilingual Simplified Chinese (zh-CN) columns for VNEconomics MySQL 8
ALTER TABLE vne_posts
  ADD COLUMN IF NOT EXISTS title_zh VARCHAR(500) DEFAULT NULL AFTER seo_desc_en,
  ADD COLUMN IF NOT EXISTS tldr_summary_zh TEXT DEFAULT NULL AFTER title_zh,
  ADD COLUMN IF NOT EXISTS excerpt_zh TEXT DEFAULT NULL AFTER tldr_summary_zh,
  ADD COLUMN IF NOT EXISTS content_html_zh LONGTEXT DEFAULT NULL AFTER excerpt_zh,
  ADD COLUMN IF NOT EXISTS seo_title_zh VARCHAR(255) DEFAULT NULL AFTER content_html_zh,
  ADD COLUMN IF NOT EXISTS seo_desc_zh VARCHAR(500) DEFAULT NULL AFTER seo_title_zh;

ALTER TABLE vne_products
  ADD COLUMN IF NOT EXISTS title_zh VARCHAR(500) DEFAULT NULL AFTER description_html_en,
  ADD COLUMN IF NOT EXISTS category_name_zh VARCHAR(255) DEFAULT NULL AFTER title_zh,
  ADD COLUMN IF NOT EXISTS short_description_zh TEXT DEFAULT NULL AFTER category_name_zh,
  ADD COLUMN IF NOT EXISTS description_html_zh LONGTEXT DEFAULT NULL AFTER short_description_zh;

ALTER TABLE vne_courses
  ADD COLUMN IF NOT EXISTS title_zh VARCHAR(500) DEFAULT NULL AFTER description_html_en,
  ADD COLUMN IF NOT EXISTS level_label_zh VARCHAR(120) DEFAULT NULL AFTER title_zh,
  ADD COLUMN IF NOT EXISTS description_html_zh LONGTEXT DEFAULT NULL AFTER level_label_zh;

ALTER TABLE vne_glossary_terms
  ADD COLUMN IF NOT EXISTS term_zh VARCHAR(255) DEFAULT NULL AFTER source_label_en,
  ADD COLUMN IF NOT EXISTS short_definition_zh TEXT DEFAULT NULL AFTER term_zh,
  ADD COLUMN IF NOT EXISTS full_explanation_zh LONGTEXT DEFAULT NULL AFTER short_definition_zh,
  ADD COLUMN IF NOT EXISTS source_label_zh VARCHAR(255) DEFAULT NULL AFTER full_explanation_zh;
