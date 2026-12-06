# Quy tắc Đa ngôn ngữ Bắt buộc — 3 Phiên bản VI / EN / ZH (Strict Trilingual Policy)

Áp dụng vĩnh viễn cho toàn bộ mã nguồn, giao diện và mọi nội dung mới tạo trên dự án **VNEconomics**:

1. **Nguyên tắc Tinh khiết Ngôn ngữ (Language Purity Matrix)**:
   - **Tiếng Việt (`lang === 'vi'`, nhánh `/`)**: Được phép xuất hiện thuật ngữ Tiếng Anh; **tuyệt đối không** xuất hiện chữ Hán / ký tự CJK (`[\u4e00-\u9fff]`).
   - **Tiếng Anh (`lang === 'en'`, nhánh `/en/...`)**: **Chỉ có Tiếng Anh 100%** — **tuyệt đối không** xuất hiện ký tự tiếng Việt (bao gồm `đ/Đ` và mọi nguyên âm có dấu) và **tuyệt đối không** xuất hiện chữ Hán / ký tự CJK. Ký hiệu `0đ` phải đổi thành `$0` hoặc `Free`.
   - **Tiếng Trung Giản thể (`lang === 'zh'`, nhánh `/zh/...`)**: Dùng chữ Hán Giản thể (`简体中文`), được phép xuất hiện thuật ngữ Tiếng Anh; **tuyệt đối không** xuất hiện bất kỳ ký tự tiếng Việt nào.

2. **Bắt buộc Đủ 3 Phiên bản (`vi`, `en`, `zh`) cho Mọi Nội dung Mới**:
   - Mọi gói bài viết mới trong `content/incoming/<slug>/` bắt buộc có đủ `{ vi, en, zh }` trong `meta.json` và đủ 3 file `body.vi.html`, `body.en.html`, `body.zh.html`.
   - Mọi thành phần UI, sách, khóa học, AI Skill, sản phẩm Sàn Công nghệ, thuật ngữ từ điển hoặc câu hỏi luyện tập tạo mới bắt buộc có đủ 3 phiên bản `vi`, `en`, `zh`.
   - Luôn chạy `npm test` (`tests/bilingual.test.mjs`, `tests/trilingual.test.mjs`, `tests/content_pipeline.test.mjs`) để kiểm duyệt tự động trước khi hoàn tất.
