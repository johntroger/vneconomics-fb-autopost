---
trigger: always_on
---

# Ranh giới Phân công Hai Sàn (Sàn Công nghệ & Sàn AI Skills)

Theo phê duyệt mở rộng quyền của anh Trần Thanh Tùng ngày 09/12/2026 (Mức 1 + Mức 2, chi tiết trong `handoff/2026-12-09-antigravity-den-claude-code-mo-rong-toan-quyen-hai-san.md`):

1. **Claude Code được toàn quyền trọn gói** với Sàn Công nghệ (`/san-cong-nghe/`) và Sàn AI Skills (`/ai-skills/`):
   - Toàn bộ `src/features/tech-mall/**` (dữ liệu `data/batch*.ts`, `techTypes.ts`, `techCatalogData.ts`, giao diện `TechMallPage.tsx`, bộ lọc, hiển thị).
   - Toàn bộ `src/features/skills/**` (dữ liệu `data/*.ts`, `aiSkillsData.ts`, giao diện `SkillsMarketplacePage.tsx`, bộ lọc, hiển thị).
   - `tests/tech-mall.test.mjs`, `tests/ai-skills.test.mjs`.
   - `src/data/techMall.zh.json`, `src/data/skills.zh.json`, `src/data/tech-search-index.json`. Không chạy lại `scripts/translate-skills-tech-zh.mjs` đè lên mục của Claude Code khi chưa có phiếu bàn giao.
   - `public/skill-packs/*.zip`, `public/tech-seo-index.json`, `public/skills-seo-index.json` (CI `.github/workflows/deploy-plesk.yml` cũng tự chạy `npm run sync:tech-seo` và `npm run sync:skills-seo` trước khi build & deploy).

2. **Antigravity giữ quyền đối với hạ tầng dùng chung toàn site**:
   - `api/` (SSR, sitemap, llms.txt, `tech_products.php`, game/points, admin), `scripts/`, `.github/`, `.agents/`, VNE Points, Admin CMS (`AdminTechMallManager.tsx`), các trang ngoài hai sàn, và deploy Plesk.

3. **Nguyên tắc phối hợp**:
   - Antigravity không tự ý sửa các tệp trong `src/features/tech-mall/**`, `src/features/skills/**`, `tests/tech-mall.test.mjs`, `tests/ai-skills.test.mjs` khi chưa có phiếu bàn giao (trừ trường hợp lỗi làm build/CI đỏ thì sửa tối thiểu và ghi rõ trong commit).
   - Khi Claude Code cần thay đổi ở `api/`, VNE Points, Admin CMS, hoặc hạ tầng dùng chung toàn site, gửi phiếu vào `handoff/` theo mẫu `YYYY-MM-DD-<tu-ai>-den-<ai>-<chu-de>.md`.
   - Claude Code vẫn bắt buộc chạy `npm run typecheck` và `npm test` đạt trước khi merge vào `main`.
