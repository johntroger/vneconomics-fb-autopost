# Quy tắc Giữ Hosting Plesk Gọn Nhẹ & Tự Động Dọn Rác

Áp dụng để ngăn dung lượng và số tệp (inode) trên Plesk phình to theo thời gian:

1. **Quản lý `/git/*.git` trên Plesk (Nguồn phình lớn nhất):**
   - Mỗi repository Git bare trên Plesk cần chạy `git gc --prune=now` định kỳ hàng tháng (qua Scheduled Tasks trên Plesk hoặc khi chuyển hẳn sang deploy FTPS thì gỡ bỏ kết nối repo cũ không còn dùng trong mục **Git**).
   - Không lưu trữ trùng lặp cùng một repo cả trên Plesk Git lẫn GitHub Actions FTPS nếu không còn dùng webhook Git của Plesk.

2. **Tài nguyên build `httpdocs/assets/`:**
   - Vì deploy FTPS delta mặc định không dùng `--delete` (để bảo vệ `uploads/` và `wp-content/uploads/`), các tệp JS/CSS có hash cũ sẽ tích tụ dần sau mỗi lần build.
   - **Quy tắc dọn an toàn:** Tuyệt đối **không** xóa file theo ngày sửa đổi (vì delta SHA-256 giữ lại file cũ không đổi nội dung). Chỉ xóa các tệp trong `assets/` **không còn nằm trong manifest build mới nhất (`dist/assets/` / nhánh `production`)** mỗi 2–4 tuần.

3. **Giới hạn Cache & Inode (`api/cache/`):**
   - `api/core/cache.php` tự động dọn rác định kỳ (xác suất `1/150`):
     - `api/cache/ssr/`: xóa tệp quá **6 giờ**.
     - `api/cache/data/` & `api/cache/market/`: xóa tệp quá **24 giờ**.
     - Tệp `.lock` cũ quá **1 giờ**: tự động xóa.

4. **Sao lưu & Log (`vne-backups/`, `logs/`):**
   - Chỉ giữ lại **1–2 bản dump DB thủ công gần nhất** trong `~/vne-backups/` (bản backup tự động cấp máy chủ do hosting quản lý đã nằm ngoài hạn mức 18 GB).
   - Xóa các tệp log nén `.gz` cũ hơn 30 ngày.

5. **Ảnh tải lên & Media (`wp-content/uploads/`, `uploads/`):**
   - Không để tồn tại thư mục plugin WordPress cũ không còn dùng.
   - Ảnh bài viết mới đưa qua `content/incoming/<slug>/images/` (định dạng WebP tối ưu); định kỳ kiểm tra bằng `api/media_audit.php` để lọc thumbnail thừa.
