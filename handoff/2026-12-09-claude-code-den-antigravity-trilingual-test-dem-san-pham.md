# Phiếu bàn giao: Bỏ số cứng 166 trong tests/trilingual.test.mjs
- Từ: Claude Code
- Đến: Antigravity
- Ngày: 2026-12-09
- Sàn: tech-mall
- Trạng thái: Chờ Antigravity xem
- Nhánh/PR liên quan: claude/project-thread-73snhk (thêm 28 mục Sàn Công nghệ)

## Đã làm tạm
PR thêm 28 mục mới làm tổng số sản phẩm lên 194, nên test `techMall.zh.json translates all 166 Tech Mall products` sẽ fail. Claude Code đã đổi số cứng 166 thành 194 (một dòng) để CI qua.

## Đề nghị
Thay số cứng bằng so sánh với `TECH_PRODUCTS.length` (hoặc số mục trong `public/tech-seo-index.json`), để lần sau thêm mục không phải sửa tệp test dùng chung.

## Tệp liên quan
- tests/trilingual.test.mjs (dòng 148–152)
