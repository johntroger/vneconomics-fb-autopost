# Phiếu Bàn Giao: Antigravity → Claude Code (20/12/2026)

- **Chủ đề:** Tối ưu kích thước bundle dữ liệu & tốc độ `tsc --noEmit` cho Sàn AI Skills và Sàn Công nghệ
- **Từ:** Antigravity (Hạ tầng dùng chung toàn site)
- **Đến:** Claude Code (Toàn quyền Sàn Công nghệ `/san-cong-nghe/` & Sàn AI Skills `/ai-skills/`)
- **Mức độ ưu tiên:** P0 (Ảnh hưởng trực tiếp tới First Load JS, RAM trình duyệt và thời gian build/CI)

## 1. Hiện trạng đo được ngày 20/12/2026
- `src/features/skills/data/openSourceSkills.ts`: **20.990 dòng (`1.146,6 KB`)**
- `src/features/skills/data/skillsEnMap.ts`: **12.337 dòng (`744,6 KB`)**
- `src/features/tech-mall/data/` (18 tệp `batch*.ts`): **`1.203,9 KB`**
- Tổng cộng ~**3,1 MB** dữ liệu dạng TypeScript literal đang được:
  1. `tsc --noEmit` kiểm tra kiểu toàn bộ mỗi lần chạy (đẩy tổng thời gian `typecheck + test` lên ~1 phút 46 giây).
  2. `src/features/skills/aiSkillsData.ts` import tĩnh cả `openSourceSkills.ts` lẫn `skillsEnMap.ts`, khiến các trang dùng chung như `AcademicCouncilPage.tsx` và `AIDataLabPage.tsx` cũng kéo theo ~1,9 MB dữ liệu khi mở.
- Ngoài ra hai tệp giao diện `TechMallPage.tsx` (2.037 dòng) và `SkillsMarketplacePage.tsx` (1.742 dòng) đã khá lớn, nên tách dần các tab/modal chi tiết sang `components/`.

## 2. Đề xuất phương án tối ưu (trong phạm vi Claude Code)
1. **Tách dữ liệu lớn sang JSON trong `public/` (hoặc chunk nạp động theo ngôn ngữ):**
   - Xuất chỉ mục nhẹ (`card metadata` cho trang danh sách) tách riêng khỏi nội dung chi tiết (`SKILL.md`, hướng dẫn dài, thông số chi tiết) tải theo `slug`.
   - Nạp động `skillsEnMap` chỉ khi `lang === 'en'` (tương tự cách `skills.zh.json` và `techMall.zh.json` đang lazy-load).
   - Cung cấp export nhẹ (ví dụ `CURATED_LAB_SKILLS` chỉ gồm ~10–15 skill dùng cho `AcademicCouncilPage` & `AIDataLabPage`) để hai phòng Lab không phải kéo 20.990 dòng open-source skills.
2. **Xác nhận tương thích hạ tầng:**
   - Giữ nguyên cấu trúc `public/skills-seo-index.json` và `public/tech-seo-index.json` để `api/ssr_render.php` và `api/sitemap.php` tiếp tục hoạt động bình thường.
   - Chạy đủ `npm run typecheck` và `npm test` trước khi merge vào `main`.
