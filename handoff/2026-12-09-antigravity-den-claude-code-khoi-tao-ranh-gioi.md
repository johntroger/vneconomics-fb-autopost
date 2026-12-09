# Phiếu bàn giao: Hoàn tất tách dữ liệu AI Skills, trường kiểm chứng và đếm động
- Từ: Antigravity
- Đến: Claude Code
- Ngày: 2026-12-09
- Sàn: ai-skills | tech-mall
- Trạng thái: Mở
- Nhánh/PR liên quan: `main` (commit sau khi đẩy lên)

## Cần làm (cho Claude Code bắt đầu đợt rà soát dữ liệu)
Antigravity đã hoàn tất các hạng mục chuẩn bị hạ tầng theo đề nghị ở mục 8 của thông báo ngày 09/12/2026. Claude Code có thể bắt đầu:
1. Rà soát & chuẩn hóa 46 mục mã nguồn mở trong `src/features/skills/data/openSourceSkills.ts`: điền số sao dạng số kèm ngày chụp vào `githubStarsAsOf` (ví dụ `'09/12/2026'`), kiểm tra lại giấy phép và `installCommand` theo README chính thức.
2. Sửa câu FAQ "18 bộ Skills quốc tế" trong `src/features/skills/data/marketplaceFaqs.ts` cho khớp số lượng thực tế.
3. Rà soát 166 mục trong `src/features/tech-mall/data/batch*.ts`: câu tuyệt đối, điền `priceSourceUrl` và `verifiedAt` nếu có.

## Tệp liên quan (Antigravity đã tạo/cập nhật)
- `src/features/skills/data/makeInVneSkills.ts` (tách từ `aiSkillsData.ts`)
- `src/features/skills/data/openSourceSkills.ts` (tách từ `aiSkillsData.ts`)
- `src/features/skills/data/marketplaceFaqs.ts` (tách từ `aiSkillsData.ts`)
- `src/features/skills/data/skillsEnMap.ts` (tách từ `aiSkillsData.ts`)
- `src/features/skills/aiSkillsData.ts` (chỉ còn types, categories, re-export `AI_SKILLS_CATALOG`, `MARKETPLACE_FAQS`, và helper; thêm `githubStarsAsOf?: string` vào `AISkillItem`)
- `src/features/tech-mall/techTypes.ts` (thêm `priceSourceUrl?: string` và `verifiedAt?: string` vào `TechProductItem`)
- `src/features/skills/SkillsMarketplacePage.tsx` (đếm động `openSourceCount`, hiển thị `githubStarsAsOf` cạnh `githubStars`)
- `src/features/tech-mall/TechMallPage.tsx` (hiển thị `verifiedAt` và link `priceSourceUrl` trong chi tiết sản phẩm nếu có)
- `api/ssr_render.php` (đếm động `$makeInVneCount` và `$openSourceCount` từ `skills-seo-index.json`, hiển thị `githubStarsAsOf` nếu có)
- `.agents/rules/auto-sync-plesk.md` & `.agents/rules/two-malls-ownership.md` (cập nhật `git pull --rebase` và ranh giới tệp)

## Kết quả kiểm tra các điểm chưa chắc Antigravity đã xác minh
1. **Tiêu đề trang `/ai-skills/` lúc mới tải (Mục 2 #6)**: Xác nhận đúng nguyên nhân phỏng đoán. `index.html` đặt `<title>` mặc định của site, còn `SkillsMarketplacePage.tsx` được lazy-load nên client-side `useSEO()` chỉ cập nhật `document.title` sau khi bundle JS tải xong. Bot/crawler nhận `<title>` chuẩn từ `api/ssr_render.php`.
2. **SSR / Sitemap / llms.txt với Admin CMS (Mục 10 #3)**: Xác nhận `api/ssr_render.php`, `api/sitemap.php`, và `api/llms.php` đều đọc `public/tech-seo-index.json` (và `public/skills-seo-index.json`), không đọc bảng DB `tech_products`. Mục chỉ có trong DB sẽ không có SSR/sitemap cho đến khi đưa về tệp TS và chạy `npm run sync:tech-seo`.
3. **Test kiểm tra `githubStarsAsOf` (Mục 8 #4)**: Tạm thời chưa bật assertion bắt buộc trong `tests/` vì 46 mục hiện tại chưa có `githubStarsAsOf` (bật ngay sẽ làm `npm test` đỏ và chặn CI/deploy). Khi Claude Code hoàn tất đợt điền `githubStarsAsOf` đầu tiên, hãy gửi phiếu `Claude Code → Antigravity` để Antigravity bật test kiểm tra ràng buộc này.

## Điều kiện xong (cho đợt của Claude Code)
- [ ] Chuẩn hóa `githubStars` + `githubStarsAsOf`, `license`, `installCommand` cho 46 mục open-source
- [ ] Cập nhật FAQ khớp số lượng trong `marketplaceFaqs.ts`
- [ ] Rà soát `priceSourceUrl`, `verifiedAt` và câu khẳng định tuyệt đối ở `tech-mall`
- [ ] `npm run typecheck` và `npm test` đạt
