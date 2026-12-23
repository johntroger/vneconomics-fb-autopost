#!/usr/bin/env bash
# Tải dist-delta/ (và dist/index.html sau cùng) lên Plesk qua FTPS. Dùng chung cho deploy và quay lui.
#   ftps-upload.sh <co-index: true|false>
# Cần: PLESK_FTP_SERVER, PLESK_FTP_USERNAME, PLESK_FTP_PASSWORD.
set -uo pipefail
WITH_INDEX="${1:-true}"
FTP_HOST="${PLESK_FTP_SERVER#ftp://}"
FTP_HOST="${FTP_HOST#ftps://}"
FTP_HOST="${FTP_HOST%/}"

# Tên máy chủ được tin, lưu dạng SHA-256 vì kho mã công khai. Đổi hosting thì thêm: printf 'ten.may.chu' | sha256sum
TRUSTED="262cfd1c48c1df5bb7648ca18ebf8f3f8932177c4e9e7c6bbea6a60a5189dcbf a5d255c8c61f0798fcdfe179ca5724cf8a40a87f56aa51dbc47945f1655e7ad1"

# Tìm tên được tin trong chứng chỉ, rồi bắt tay lại và buộc chứng chỉ hợp lệ với đúng tên đó (chưa đăng nhập)
FTP_NAME=""
NAMES=$(timeout 30 openssl s_client -starttls ftp -connect "$FTP_HOST:21" </dev/null 2>/dev/null \
  | openssl x509 -noout -ext subjectAltName 2>/dev/null | grep -o 'DNS:[^, ]*' | cut -d: -f2)
for name in $NAMES; do
  case " $TRUSTED " in *" $(printf '%s' "$name" | sha256sum | cut -d' ' -f1) "*) ;; *) continue ;; esac
  name="${name/#\*/ftp}"
  if timeout 30 openssl s_client -starttls ftp -connect "$FTP_HOST:21" -servername "$name" \
      -verify_hostname "$name" -verify_return_error </dev/null >/dev/null 2>&1; then
    FTP_NAME="$name"; break
  fi
done
if [ -n "$FTP_NAME" ]; then
  echo "::add-mask::$FTP_NAME"
  echo "Chứng chỉ FTPS hợp lệ, tên máy chủ khớp."
  TLS=(--ssl-reqd --connect-to "$FTP_NAME:21:$FTP_HOST:21")
  LFTP_VERIFY=true
else
  echo "::warning::Chưa xác minh được chứng chỉ FTPS của máy chủ ($(echo "$NAMES" | grep -c .) tên trong chứng chỉ)."
  FTP_NAME="$FTP_HOST"
  TLS=(--ssl-reqd --insecure)
  LFTP_VERIFY=false
fi

EXCLUDE='^(api/config\.php|api/cache/|api/data/|data/|uploads/|\.well-known/)'
COUNT=$(find ./dist-delta -type f | wc -l)
echo "Tải $COUNT tệp lên Plesk (index.html: $WITH_INDEX)..."

put_file() { # <tệp trên máy> <đường dẫn đích>
  curl --silent --show-error --fail "${TLS[@]}" --ftp-create-dirs --connect-timeout 20 --max-time 60 \
    --retry 3 --retry-delay 3 -u "$PLESK_FTP_USERNAME:$PLESK_FTP_PASSWORD" -T "$1" "ftp://$FTP_NAME/$2"
}

upload_curl() {
  local list pids=() fail=0
  list=$(cd ./dist-delta && find . -type f -printf '%P\n' | grep -Ev "$EXCLUDE" || true)
  while IFS= read -r rel; do
    [ -z "$rel" ] && continue
    put_file "./dist-delta/$rel" "$rel" &
    pids+=($!)
    if [ "${#pids[@]}" -ge 4 ]; then
      wait "${pids[0]}" || fail=1
      pids=("${pids[@]:1}")
    fi
  done <<< "$list"
  for p in "${pids[@]}"; do wait "$p" || fail=1; done
  [ "$fail" = 0 ] || return 1
  [ "$WITH_INDEX" != true ] || put_file ./dist/index.html index.html
}

upload_lftp() {
  command -v lftp >/dev/null 2>&1 || sudo apt-get install -y -qq --no-install-recommends lftp || (sudo apt-get update -qq && sudo apt-get install -y -qq --no-install-recommends lftp)
  if [ "$FTP_NAME" != "$FTP_HOST" ]; then
    # lftp không có --connect-to: trỏ tên trên chứng chỉ về đúng máy chủ
    ip=$(getent ahostsv4 "$FTP_HOST" | awk 'NR==1{print $1}')
    grep -q "^$ip $FTP_NAME\$" /etc/hosts || echo "$ip $FTP_NAME" | sudo tee -a /etc/hosts >/dev/null
  fi
  lftp -u "$PLESK_FTP_USERNAME","$PLESK_FTP_PASSWORD" "ftp://$FTP_NAME" <<LFTP_EOF
set cmd:fail-exit true
set ftp:ssl-allow true
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate $LFTP_VERIFY
set net:timeout 30
set net:max-retries 5
set net:reconnect-interval-base 3
mirror --reverse --no-perms --parallel=4 --verbose --exclude ^api/config\.php$ --exclude ^api/cache/ --exclude ^api/data/ --exclude ^data/ --exclude ^uploads/ --exclude ^\.well-known/ ./dist-delta /
$( [ "$WITH_INDEX" = true ] && echo "put ./dist/index.html -o /index.html" )
bye
LFTP_EOF
}

for attempt in 1 2 3; do
  if [ "$COUNT" -le 120 ]; then upload_curl && exit 0; else upload_lftp && exit 0; fi
  echo "FTPS lượt $attempt/3 không xong."
  [ "$attempt" -lt 3 ] && sleep $((attempt * 15))
done
echo "::error::Không tải được lên Plesk qua FTPS sau 3 lượt."
exit 1
