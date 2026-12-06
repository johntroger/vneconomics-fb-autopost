-- ============================================================================
-- MIGRATION 015: VIETNAM ECONOMIC NEWS PILLAR & DECLARATIVE CHARTS
-- Project: VNEconomics.com v2 (PHP 8 + MySQL 8)
-- ============================================================================

INSERT IGNORE INTO pillars (slug, name, short_label, description, seo_title, seo_desc, accent_color, sort_order) VALUES
(
  'tin-kinh-te-viet-nam',
  'Tin tức Kinh tế Việt Nam',
  'Kinh tế VN',
  'Tổng hợp và phân tích kinh tế vĩ mô Việt Nam theo Ngày, Tuần, Tháng, Năm kèm biểu đồ số liệu chuẩn hóa.',
  'Tin tức Kinh tế Việt Nam — Tổng hợp Ngày, Tuần, Tháng, Năm | VNEconomics',
  'Chuyên mục Tin tức Kinh tế Việt Nam: tổng hợp diễn biến vĩ mô, tiền tệ, tỷ giá, thương mại, FDI và chính sách theo Ngày, Tuần, Tháng, Năm.',
  '#DC2626',
  6
);

ALTER TABLE posts
  ADD COLUMN IF NOT EXISTS news_meta_json JSON DEFAULT NULL
  COMMENT 'Siêu dữ liệu chu kỳ (cadence, period_key, period_range, focus_tags, kpi_strip)'
  AFTER quiz_json,
  ADD COLUMN IF NOT EXISTS charts_json JSON DEFAULT NULL
  COMMENT 'Đặc tả biểu đồ khai báo JSON {id, type, title, unit, x_labels, series, source, as_of}'
  AFTER news_meta_json;

INSERT IGNORE INTO migrations_history (migration_name) VALUES ('015_vn_economic_news.sql');
