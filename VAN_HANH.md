# Vận hành vneconomics.com

Các lệnh `php api/...` chạy trên máy chủ, trong thư mục gốc của trang (Plesk → Scheduled Tasks → Run Now, hoặc SSH). Chúng không mở được từ trình duyệt.

## Tác vụ định kỳ trên Plesk

| Tệp | Lịch | Việc |
| --- | --- | --- |
| `api/warm_cache.php` | 5 phút một lần | Làm mới dữ liệu thị trường |
| `api/backup.php` | Mỗi đêm | Sao lưu cơ sở dữ liệu và dữ liệu chỉ có trên máy chủ, rồi nạp thử bản vừa tạo |
| `api/ops_check.php` | 15 phút một lần, Notify: Errors only | Gửi email khi có chuyện mới |

`ops_check.php` báo khi: mất kết nối cơ sở dữ liệu, dữ liệu thị trường ngừng làm mới 30 phút, một nguồn hỏng quá 6 giờ, quá 26 giờ chưa có bản sao lưu, có lỗi PHP mới, một lỗi trình duyệt lặp từ 5 lần, còn thay đổi cơ sở dữ liệu chưa chạy, hoặc đến hạn rà số liệu viết tay. Xem ngay: `php api/ops_check.php --status`.

`/api/health.php` trả 200 khi trang phục vụ được, 503 khi mất cơ sở dữ liệu. `status: degraded` nghĩa là làm mới dữ liệu hoặc sao lưu đang trễ.

## Sao lưu và khôi phục

Bản sao lưu nằm trong `vne-backups`, cạnh thư mục web nên không tải được qua internet. Giữ 14 bản gần nhất và bản Chủ nhật của 8 tuần. Bản này cứu được khi xóa nhầm hoặc hỏng dữ liệu; nếu mất cả máy chủ thì phải dùng bản sao lưu của nhà cung cấp.

- Xem các bản: `php api/restore.php --list`
- Nạp thử, không đụng dữ liệu thật: `php api/restore.php --drill latest`
- Khôi phục thật (tự sao lưu hiện trạng trước): `php api/restore.php --apply <tên tệp>`
- Tệp `files-*.zip` chứa lịch sử giá, `data/` và `uploads/`: giải nén vào thư mục gốc của trang.

## Thay đổi cơ sở dữ liệu

1. Thêm tệp `migrations/0NN_ten.sql` (không sửa tệp đã chạy).
2. Sau khi deploy, xem: `php api/migrate.php`
3. Chạy: `php api/migrate.php --apply`. Công cụ sao lưu trước, bỏ qua phần đã có, rồi ghi vào `migrations_history`.

## Triển khai

Đẩy lên `main` là tự triển khai. Trước khi gửi mật khẩu, `scripts/deploy/ftps-upload.sh` kiểm tra chứng chỉ FTPS. Nếu lượt chạy đỏ vì chứng chỉ: chứng chỉ của nhà cung cấp hết hạn (báo họ gia hạn), hoặc đã đổi máy chủ (thêm SHA-256 của tên máy chủ mới vào `TRUSTED`).

## Quay lui

GitHub → Actions → **Quay lui trang thật** → Run workflow. Để `dry_run` bật để xem trước, tắt để làm thật. Cơ sở dữ liệu không đổi. Sau đó revert thay đổi gây lỗi trên `main`, nếu không lần deploy kế tiếp sẽ đưa lỗi trở lại.

## Bản thử

Mỗi pull request dựng cả trang với MySQL thật, mở các trang chính bằng trình duyệt, sao lưu, phá dữ liệu và khôi phục (`scripts/site-check.mjs`). Chạy trên máy: `npm run build`, rồi `DB_USER=root DB_PASS=... node scripts/site-check.mjs`. Lệnh này xóa và tạo lại cơ sở dữ liệu tên `vne_site_check`.

## Số liệu viết tay

Danh sách và ngày hẹn ở `api/core/data_review.json`. Rà xong thì đổi `due` sang lần kế tiếp.
