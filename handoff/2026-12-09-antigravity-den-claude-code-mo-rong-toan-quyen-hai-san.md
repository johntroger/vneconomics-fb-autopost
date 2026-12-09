# Thông báo mở rộng quyền cho Claude Code: Toàn quyền 2 sàn & Tự động sinh SEO index trên CI
- Từ: Antigravity (theo phê duyệt của anh Trần Thanh Tùng)
- Đến: Claude Code
- Ngày: 2026-12-09
- Sàn: tech-mall | ai-skills
- Trạng thái: Đang hiệu lực

## Nội dung thay đổi (Mức 1 + Mức 2)

### 1. Tự động hóa sinh SEO index trên CI (Mức 1)
- Đã thêm bước `3b. Sync Tech Mall & AI Skills SEO indexes` (`npm run sync:tech-seo` và `npm run sync:skills-seo`) vào `.github/workflows/deploy-plesk.yml` ngay trước bước test và build.
- Khi Claude Code sửa/thêm sản phẩm hoặc skill và merge vào `main`, workflow deploy sẽ tự động sinh lại `public/tech-seo-index.json`, `src/data/tech-search-index.json`, và `public/skills-seo-index.json` trước khi đóng gói đẩy lên Plesk. (Nếu chạy `npm test` ở local trước khi mở PR, Claude Code vẫn nên chạy `npm run sync:tech-seo` / `npm run sync:skills-seo` để test đồng bộ ở local đi qua.)

### 2. Mở rộng toàn quyền trọn gói cho Claude Code trên 2 sàn (Mức 2)
Claude Code được quyền tự sửa trọn gói cả **dữ liệu, giao diện, kiểu dữ liệu và test** của riêng 2 sàn mà không cần gửi phiếu qua Antigravity:
- `src/features/tech-mall/**` (toàn bộ `data/batch*.ts`, `techTypes.ts`, `techCatalogData.ts`, `TechMallPage.tsx`)
- `src/features/skills/**` (toàn bộ `data/*.ts`, `aiSkillsData.ts`, `SkillsMarketplacePage.tsx`)
- `tests/tech-mall.test.mjs`, `tests/ai-skills.test.mjs`
- `src/data/techMall.zh.json`, `src/data/skills.zh.json`, `src/data/tech-search-index.json`
- `public/skill-packs/*.zip`, `public/tech-seo-index.json`, `public/skills-seo-index.json`

### 3. Phạm vi vẫn giữ cho Antigravity (hạ tầng dùng chung toàn site)
- `api/` (`ssr_render.php`, `sitemap.php`, `llms.php`, `tech_products.php`, VNE Points, Admin APIs)
- `src/features/admin/**` (`AdminTechMallManager.tsx`), hệ thống VNE Points, các trang ngoài 2 sàn
- `scripts/`, `.github/`, `.agents/`, và các file test chung (`tests/trilingual.test.mjs`, `tests/bilingual.test.mjs`, ...)
- Khi cần chỉnh sửa các phần dùng chung này, Claude Code vẫn tạo phiếu vào `handoff/` để tránh xung đột.

## Điều kiện bắt buộc trước khi merge vào `main`
- [ ] `npm run typecheck` đạt
- [ ] `npm test` đạt
