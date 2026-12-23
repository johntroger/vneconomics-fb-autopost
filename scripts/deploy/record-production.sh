#!/usr/bin/env bash
# Ghi bản đang chạy vào nhánh production, giữ lịch sử để quay lui được.
#   record-production.sh <thư mục> <replace|overlay> <lời ghi>
# replace: thư mục là toàn bộ trang. overlay: thư mục chỉ có các tệp vừa đổi.
# Cần: GITHUB_REPOSITORY, GH_TOKEN.
set -euo pipefail
SRC=$(realpath "$1"); MODE="$2"; MSG="$3"
URL="${PRODUCTION_REMOTE:-https://x-access-token:${GH_TOKEN:-}@github.com/${GITHUB_REPOSITORY:-}.git}"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
cd "$WORK"
git init -q -b production
git config user.name "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"
if git fetch -q --depth=1 "$URL" production 2>/dev/null; then
  git reset -q --hard FETCH_HEAD
elif [ "$MODE" = overlay ]; then
  echo "Chưa có nhánh production, bỏ qua."; exit 0
fi
[ "$MODE" = overlay ] || find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a "$SRC"/. ./
git add -A -f
git commit -q --allow-empty -m "$MSG"
git push -q "$URL" HEAD:production
echo "Đã ghi: $MSG"
