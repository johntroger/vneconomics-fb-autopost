#!/usr/bin/env bash
# VNEconomics Subscription — Monthly Safe Plesk Cleanup Script
# Phạm vi: Toàn bộ gói hosting (vneconomics.com + 5 website còn lại)
# An toàn: KHÔNG xóa mã nguồn, KHÔNG xóa uploads/, wp-content/uploads/, assets/, hay database.
#
# Cách chạy trên Plesk Scheduled Tasks (Run a command):
#   Lịch đề xuất: Monthly (ngày 1 hàng tháng, 03:30)
#   Lệnh: bash ~/httpdocs/scripts/plesk-monthly-cleanup.sh
#   (hoặc sao chép vào ~/deploy-tools/plesk-monthly-cleanup.sh)

set -u

HOME_DIR="${HOME:-/var/www/vhosts/vneconomics.com}"
echo "=== [Plesk Cleanup] Start: $(date -u '+%Y-%m-%d %H:%M:%S UTC') ==="

# 1. Nén gọn toàn bộ Git bare repositories (nguồn phình dung lượng lớn nhất)
if [ -d "$HOME_DIR/git" ]; then
  for repo in "$HOME_DIR"/git/*.git; do
    [ -d "$repo" ] || continue
    echo "[git gc] $(basename "$repo") before: $(du -sh "$repo" 2>/dev/null | cut -f1)"
    git --git-dir="$repo" gc --prune=now --quiet 2>/dev/null || true
    echo "[git gc] $(basename "$repo") after:  $(du -sh "$repo" 2>/dev/null | cut -f1)"
  done
fi

# 2. Dọn cache & tệp .lock 0-byte quá hạn của vneconomics.com
CACHE_DIR="$HOME_DIR/httpdocs/api/cache"
if [ -d "$CACHE_DIR" ]; then
  [ -d "$CACHE_DIR/ssr" ] && find "$CACHE_DIR/ssr" -type f -name '*.json' -mmin +360 -delete 2>/dev/null || true
  [ -d "$CACHE_DIR/data" ] && find "$CACHE_DIR/data" -type f -name '*.lock' -size 0 -mtime +1 -delete 2>/dev/null || true
  [ -d "$CACHE_DIR/market" ] && find "$CACHE_DIR/market" -type f -name '*.lock' -size 0 -mtime +1 -delete 2>/dev/null || true
  [ -d "$CACHE_DIR/market" ] && find "$CACHE_DIR/market" -type f -name '*.json' -mtime +3 -delete 2>/dev/null || true
  [ -d "$CACHE_DIR/data" ] && find "$CACHE_DIR/data" -type f -name '*.json' -mtime +3 -delete 2>/dev/null || true
fi

# 3. Xóa tệp log xoay vòng nén (.gz) cũ hơn 30 ngày
if [ -d "$HOME_DIR/logs" ]; then
  find "$HOME_DIR/logs" -maxdepth 2 -type f -name '*.gz' -mtime +30 -delete 2>/dev/null || true
fi

# 4. Giữ tối đa 2 bản dump DB thủ công mới nhất trong ~/vne-backups/
BACKUP_DIR="$HOME_DIR/vne-backups"
if [ -d "$BACKUP_DIR" ]; then
  ls -1t "$BACKUP_DIR"/db-*.sql.gz 2>/dev/null | tail -n +3 | xargs -r rm -f
fi

# 5. Dọn thùng rác Plesk & các tệp .lock/tmp rỗng quá hạn ở docroot phụ (nếu có)
for site in marketing2student.com yeutrongcay.com store.vneconomics.com staging-store.vneconomics.com automation.vneconomics.com; do
  SITE_CACHE="$HOME_DIR/$site/api/cache"
  if [ -d "$SITE_CACHE" ]; then
    find "$SITE_CACHE" -type f -name '*.lock' -size 0 -mtime +1 -delete 2>/dev/null || true
  fi
done

echo "=== Summary after cleanup ==="
du -sh "$HOME_DIR/git" "$HOME_DIR/httpdocs/api/cache" "$HOME_DIR/logs" "$HOME_DIR/vne-backups" 2>/dev/null || true
du -sh "$HOME_DIR/httpdocs" "$HOME_DIR/marketing2student.com" "$HOME_DIR/yeutrongcay.com" "$HOME_DIR/store.vneconomics.com" "$HOME_DIR/staging-store.vneconomics.com" "$HOME_DIR/automation.vneconomics.com" 2>/dev/null || true
echo "=== [Plesk Cleanup] Done ==="
