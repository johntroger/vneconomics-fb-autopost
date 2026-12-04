# Quy tắc Chuẩn hóa SEO • AEO • GEO • E-E-A-T cho Sàn Công nghệ (`/san-cong-nghe/`)

Mỗi khi thêm mới hoặc cập nhật một lô sản phẩm Phần cứng thương mại hóa / Công nghệ giải pháp vào thư mục `src/features/tech-mall/data/` (nối vào `src/features/tech-mall/techCatalogData.ts`, hoặc qua Admin CMS `/admin/?tab=tech-mall`), **BẮT BUỘC** tuân thủ đầy đủ 5 nhóm chuẩn dưới đây:

## 1. Chuẩn E-E-A-T (Tin cậy, Minh bạch & Khách quan)
- **Giá tham khảo tại thời điểm đăng**: Với phần cứng thương mại hóa, `priceNoteVi` / `priceNoteEn` phải ghi rõ *"Giá tham khảo tại thời điểm đăng bài T<tháng>/<năm>"* (không ghi giá như báo giá cố định). Với công nghệ giải pháp, ghi rõ mô hình cấp phép (`Mã nguồn mở`, `Cloud Pay-as-you-go`, `Enterprise SaaS`).
- **Liên kết chính thức thuần túy**: `referenceUrl` phải trỏ tới trang chủ sản phẩm hoặc tài liệu chính hãng (`target="_blank" rel="noopener noreferrer"`). Không gắn link affiliate hay nhãn tài trợ nếu chưa có thỏa thuận hợp tác chính thức.
- **Đánh giá khách quan 2 chiều**: Mọi mục bắt buộc phải có cả `prosVi/En` (**Ưu điểm**) và `considerationsVi/En` (**Rào cản & Lưu ý triển khai**) — tuyệt đối không viết quảng cáo một chiều.
- **Tác động Kinh tế số**: `economicImpactVi/En` phải nêu rõ giá trị kinh tế, tối ưu chi phí/ROI hoặc ứng dụng thực tiễn tại doanh nghiệp.

## 2. Chuẩn AEO (Answer Engine Optimization)
- Mọi mục bắt buộc phải có `tldrVi` và `tldrEn` súc tích (1–2 câu trả lời thẳng công nghệ này là gì, giải quyết bài toán gì) để AI Overviews & `FAQPage` Schema trích xuất trực tiếp.
- Giữ bảng `specs` có ít nhất 3–5 thông số định lượng rõ ràng (`labelVi/En`, `valueVi/En`).

## 3. Chuẩn Song ngữ VI / EN
- Nhập đầy đủ cả trường tiếng Việt (`*Vi`) và tiếng Anh (`*En`); tuyệt đối không để lẫn tiếng Việt trong các trường `*En`.

## 4. Đồng bộ Chỉ mục SEO / GEO / SSR (Bắt buộc chạy trước khi commit)
Sau khi thêm lô công nghệ mới vào `src/features/tech-mall/techCatalogData.ts`, **BẮT BUỘC** chạy lệnh:
```bash
npm run sync:tech-seo
```
Lệnh này tái tạo `public/tech-seo-index.json` để:
1. `api/ssr_render.php` xuất đầy đủ HTML + JSON-LD (`TechArticle` + `FAQPage`) cho Googlebot và AI crawlers.
2. `api/sitemap.php` cập nhật đủ URL `/san-cong-nghe/<slug>/` vào `pages-sitemap.xml`.
3. `api/llms.php` cập nhật danh mục mới vào `/llms.txt` và `/llms-full.txt` (GEO).

## 5. Kiểm thử & Đồng bộ Plesk
- Chạy `npm run typecheck` và `npm test` đạt 100% trước khi commit và `git push origin main`.
