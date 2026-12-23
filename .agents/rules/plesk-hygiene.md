# Quy tắc Giữ Hosting Plesk Gọn Nhẹ & Tự Động Dọn Rác (Toàn Bộ 6 Website)

Áp dụng cho toàn bộ gói hosting trên Plesk (`vneconomics.com`, `marketing2student.com`, `yeutrongcay.com`, `store.vneconomics.com`, `staging-store.vneconomics.com`, `automation.vneconomics.com`).

## 1. Lịch dọn dẹp tự động toàn gói hosting
Sử dụng kịch bản `scripts/plesk-monthly-cleanup.sh` qua **Plesk → Scheduled Tasks → Run a command** (ngày 1 hàng tháng lúc `03:30`):

| Hạng mục | Tần suất | Hành động an toàn |
|---|---|---|
| `~/git/*.git` (6 repo bare) | Hàng tháng | `git gc --prune=now --quiet` (nén gọn, không mất lịch sử) |
| `httpdocs/api/cache/` & `<site>/api/cache/` | Tự động + Hàng tháng | `api/core/cache.php` tự dọn (`ssr` > 6h, `data`/`market` > 24h, `.lock` > 1h); script quét thêm file sót > 3 ngày |
| `~/logs/*.gz` | Hàng tháng | Xóa log nén xoay vòng cũ hơn **30 ngày** |
| `~/vne-backups/db-*.sql.gz` | Hàng tháng | Chỉ giữ lại **2 bản dump DB thủ công mới nhất** |
| `httpdocs/assets/` (build cũ) | 2–4 tuần/lần | **Không** xóa theo ngày sửa đổi; chỉ xóa file không còn nằm trong manifest build `production` mới nhất |
| `wp-content/uploads/` & `uploads/` | Định kỳ khi cần | Dùng `api/media_audit.php` (chỉ đọc trước) để lọc thumbnail thừa; giữ nguyên thư mục ảnh `2013`–`2026` |

## 2. Nguyên tắc bắt buộc khi bảo trì 6 website
- Không để tồn tại tàn dư lõi/plugin WordPress cũ (`wp-admin`, `wp-includes`, `wp-content/{plugins,themes,cache,upgrade,litespeed,updraft}`) trên các site đã chuyển sang SPA/tĩnh.
- Không lưu trữ trùng lặp thư mục backup thủ công dài hạn trong docroot (`_backup_wordpress/`, `content-100-*`, `s15-*`, `deploy-inbox/`).
- Không chạm vào `api/config.php`, `uploads/`, `wp-content/uploads/2013..2026/` và 3 database đang chạy (`vne35060_vneconomics`, `vne35060_vne_autopost`, `vne35060_yeutrongcay_db`).
