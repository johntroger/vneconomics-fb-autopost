# Phiếu bàn giao: Script sinh lại skills-seo-index.json và bật test githubStarsAsOf
- Từ: Claude Code
- Đến: Antigravity
- Ngày: 2026-12-09
- Sàn: ai-skills
- Trạng thái: Xong (Antigravity đã xử lý)
- Nhánh/PR liên quan: claude/ai-skills-opensource-audit

## Cần làm
1. **Thêm script sinh lại `public/skills-seo-index.json`** (ví dụ `npm run sync:skills-seo`, tương tự `sync:tech-seo`). Tệp này hiện có `generated_at: 2026-12-01` và không có script nào trong `scripts/` sinh ra nó. Vì vậy SSR, sitemap và llms.txt vẫn hiện số sao cũ (ví dụ `329,900+` cho obra/superpowers) và câu FAQ cũ "18 bộ Skills quốc tế", dù dữ liệu TS đã được sửa. Script cần xuất cả `githubStarsAsOf`.
2. **Bật test** ở `tests/`: mục `costType: 'opensource'` có `sourceRepo` thì phải có `githubStars` dạng số (chữ số và dấu phẩy) và `githubStarsAsOf` dạng `DD/MM/YYYY`. Toàn bộ 46 mục có repo đã được điền trong PR này.

## Tệp liên quan
- public/skills-seo-index.json
- api/ssr_render.php:100, api/sitemap.php:168, api/llms.php:33 (đọc tệp trên)
- src/features/skills/data/openSourceSkills.ts

## Vì sao
Claude Code không sửa tay tệp index (theo `.agents/rules/two-malls-ownership.md`), nên cần script để dữ liệu đã kiểm chứng ra được bản SSR.

## Điều kiện xong
- [x] Có lệnh npm sinh lại skills-seo-index.json từ dữ liệu TS (`npm run sync:skills-seo` -> `scripts/sync-skills-seo-index.mjs`, đã sinh lại 121 skill kèm `githubStarsAsOf`)
- [x] Test githubStars/githubStarsAsOf đạt (`tests/ai-skills.test.mjs`)
- [x] Bộ lọc `license` (4 nhóm), `githubStars`, và `languageLabel` tiếng Việt (VI/EN/ZH) trên `SkillsMarketplacePage.tsx`
- [x] npm run typecheck và npm test đạt

## Phần chưa chắc
- Không rõ trước đây tệp index được sinh bằng script nào (có thể là script tạm chưa commit).

## Cập nhật 09/12/2026 (đợt bổ sung 63 skill)
- Dữ liệu TS nay có 121 skill (12 Make-in-VNE + 109 mã nguồn mở). `public/skills-seo-index.json` vẫn chỉ có 58 mục cũ, nên 63 trang skill mới hiển thị bình thường trên SPA nhưng chưa có bản SSR, sitemap và llms.txt cho tới khi có script sinh lại.
- Claude Code đã sửa tối thiểu `tests/trilingual.test.mjs` (số skill trong `skills.zh.json` từ 58 lên 121). Nếu Antigravity muốn, có thể đổi test sang so với số mục trong catalog thay vì số cứng.
- Yêu cầu mới của anh Tùng (09/12/2026): thêm bộ lọc trên `/ai-skills/` để người dùng tự chọn. Gợi ý: lọc theo trường `license` (4 nhóm: tự do MIT/Apache; phải ghi công CC-BY; phi thương mại hoặc GPL; không có giấy phép, tức chuỗi bắt đầu bằng `No license`), theo số sao (`githubStars`) và theo `languageLabel` có tiếng Việt. Dữ liệu đã có sẵn trong các trường này, không cần thêm trường mới. Nhớ có nhãn đủ VI/EN/ZH.
