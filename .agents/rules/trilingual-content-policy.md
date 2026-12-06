# Quy tắc Đa ngôn ngữ Bắt buộc — 3 Phiên bản VI / EN / ZH (Strict Trilingual Content & Routing Policy)

Áp dụng vĩnh viễn cho toàn bộ mã nguồn, giao diện, SEO/SSR và mọi nội dung mới tạo trên dự án **VNEconomics**:

## 1. Cấu trúc Đường dẫn Ba Ngôn ngữ Đồng bộ
- **Tiếng Việt (`vi` — mặc định)**: Đường dẫn gốc `https://vneconomics.com/<slug>/` (`<html lang="vi">`).
- **Tiếng Anh (`en`)**: Nhánh riêng `https://vneconomics.com/en/<slug>/` (`<html lang="en">`).
- **Tiếng Trung Giản thể (`zh` — Mainland China)**: Nhánh riêng `https://vneconomics.com/zh/<slug>/` (`<html lang="zh-CN">`, không tải tài nguyên Google Fonts / GA4 bị chặn tại Đại lục).
- Mọi trang phải khai báo đủ `hreflang="vi"`, `hreflang="en"`, `hreflang="zh-Hans"` và `hreflang="x-default"` trỏ về đúng URL tương ứng.

## 2. Nguyên tắc Tinh khiết Ngôn ngữ (Language Purity Matrix)
1. **Phiên bản Tiếng Việt (`lang === 'vi'`)**:
   - **ĐƯỢC PHÉP** xuất hiện thuật ngữ chuyên ngành Tiếng Anh (*Blockchain*, *Smart Contract*, *RAG*, *MCP*, *SEO/GEO/AEO*, *DeFi*, *AI Agent*...).
   - **TUYỆT ĐỐI KHÔNG** xuất hiện chữ Hán / ký tự CJK (`[\u4e00-\u9fff]`).
2. **Phiên bản Tiếng Anh (`lang === 'en'`)**:
   - **CHỈ CÓ TIẾNG ANH 100%** — **TUYỆT ĐỐI KHÔNG** xuất hiện bất kỳ ký tự/dấu tiếng Việt nào (kể cả `đ/Đ`, `0đ`) và **TUYỆT ĐỐI KHÔNG** xuất hiện chữ Hán / ký tự CJK (`[\u4e00-\u9fff]`).
   - Đơn vị tiền tệ `0đ` phải chuyển thành `$0` hoặc `Free`. Tên riêng tiếng Việt chuyển sang dạng không dấu chuẩn quốc tế (ví dụ: `Tran Thanh Tung`, `YeuTrongCay`).
3. **Phiên bản Tiếng Trung Giản thể (`lang === 'zh'`)**:
   - Sử dụng **Chữ Hán Giản thể (`简体中文`)**, **ĐƯỢC PHÉP** xuất hiện thuật ngữ chuyên ngành hoặc tên riêng Tiếng Anh (*AI*, *Blockchain*, *Cardano*, *NIST*, *DeFi*, *VNE*...).
   - **TUYỆT ĐỐI KHÔNG** xuất hiện bất kỳ ký tự có dấu tiếng Việt nào (kể cả `đ/Đ`).

## 3. Bắt buộc Đủ 3 Phiên bản Khi Tạo Nội dung & Tính năng Mới
- **Bài viết mới (`content/incoming/<slug>/`)**: Bắt buộc có đủ `vi`, `en`, `zh` trong `meta.json` (`title`, `excerpt`, `tldr`, `seo.title`, `seo.description`, `featured_image.alt`, `featured_image.caption`, `faq`, `citations`, `quiz`) và đủ 3 tệp thân bài `body.vi.html`, `body.en.html`, `body.zh.html`. Pipeline `node scripts/publish-incoming.mjs --check` tự động chặn xuất bản nếu thiếu bất kỳ ngôn ngữ nào hoặc vi phạm nguyên tắc tinh khiết ở mục 2.
- **Sách, Khóa học, Thuật ngữ, Trang tĩnh**: Bắt buộc cập nhật đồng thời `catalog.json` (`vi`), `catalog.en.json` (`en`) và `catalog.zh.json` (`zh`) (hoặc các trường `*Vi`, `*En`, `*Zh` trong `staticPages.json`).
- **Sàn AI Skills & Sàn Công nghệ**: Khi thêm mới kỹ năng hoặc sản phẩm công nghệ, bắt buộc có đủ dữ liệu `vi` + `en` và bản dịch tiếng Trung trong `src/data/skills.zh.json` / `src/data/techMall.zh.json`.
- **Giao diện UI (`src/`)**: Mọi chuỗi hiển thị mới bắt buộc dùng từ điển `locales/{vi,en,zh}.ts` hoặc `tx({ vi, en, zh })` đầy đủ 3 ngôn ngữ. Luôn chạy `npm test` (gồm `tests/bilingual.test.mjs`, `tests/trilingual.test.mjs`, `tests/content_pipeline.test.mjs`) trước khi commit.
