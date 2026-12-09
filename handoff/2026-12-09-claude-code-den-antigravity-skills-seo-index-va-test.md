# Phiếu bàn giao: Script sinh lại skills-seo-index.json và bật test githubStarsAsOf
- Từ: Claude Code
- Đến: Antigravity
- Ngày: 2026-12-09
- Sàn: ai-skills
- Trạng thái: Mở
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
- [ ] Có lệnh npm sinh lại skills-seo-index.json từ dữ liệu TS
- [ ] Test githubStars/githubStarsAsOf đạt
- [ ] npm run typecheck và npm test đạt

## Phần chưa chắc
- Không rõ trước đây tệp index được sinh bằng script nào (có thể là script tạm chưa commit).
