-- ============================================================================
-- MIGRATION 016: DIGITAL ASSET NEWS PILLAR (BẢN TIN TÀI SẢN SỐ)
-- Project: VNEconomics.com v2 (PHP 8 + MySQL 8)
-- ============================================================================

INSERT IGNORE INTO pillars (slug, name, short_label, description, seo_title, seo_desc, accent_color, sort_order) VALUES
(
  'tin-tai-san-so',
  'Bản tin Tài sản số',
  'Tài sản số',
  'Tổng hợp và phân tích thị trường tài sản số, dòng tiền ETF, on-chain, DeFi, RWA và pháp lý theo Ngày, Tuần, Tháng, Năm kèm biểu đồ chuẩn hóa.',
  'Bản tin Tài sản số — Tổng hợp Ngày, Tuần, Tháng, Năm | VNEconomics',
  'Chuyên mục Bản tin Tài sản số: tổng hợp diễn biến BTC, ETH, dòng tiền ETF, on-chain, DeFi TVL, stablecoin, RWA và chính sách pháp lý theo Ngày, Tuần, Tháng, Năm.',
  '#0284C7',
  7
);

INSERT IGNORE INTO migrations_history (migration_name) VALUES ('016_digital_asset_news.sql');
