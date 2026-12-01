#!/usr/bin/env bash
# Cách dùng: /opt/chuyende1/scripts/deploy.sh <tag-image>
# Script triển khai tự động trên VPS: pull image mới -> khởi động lại backend & frontend -> kiểm tra /up -> tự quay lui nếu hỏng
set -euo pipefail

TAG=${1:?Thiếu tag image (mã commit)}
TEN_MIEN=${TEN_MIEN:-giauthu.duckdns.org}
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

DC="docker compose -f compose.prod.yml"

log() { echo "[$(date +%T)] $*"; }

dat_tag() {
  # Ghi hoặc cập nhật APP_TAG vào .env để mọi lệnh compose sau đều dùng đúng phiên bản
  if [ ! -f .env ]; then
    log "LỖI: Không tìm thấy file $APP_DIR/.env"
    return 1
  fi
  if grep -q '^APP_TAG=' .env; then
    sed -i "s/^APP_TAG=.*/APP_TAG=$1/" .env
  else
    printf '\nAPP_TAG=%s\n' "$1" >> .env
  fi
}

trien_khai() {
  dat_tag "$1"
  $DC pull backend frontend                    || return 1   # 1. Kéo đồng bộ 2 image mới theo đúng mã commit
  $DC up -d --no-deps backend frontend         || return 1   # 2. Thay thế container backend & frontend (giữ db & proxy chạy liên tục)
}

kiem_tra() {
  # Kiểm tra /up đi qua Caddy ngay trên máy chủ (tối đa ~60 giây: 12 lần x 5 giây)
  for _ in $(seq 1 12); do
    if curl -fsS -m 5 --resolve "$TEN_MIEN:443:127.0.0.1" "https://$TEN_MIEN/up" > /dev/null 2>&1; then
      return 0
    fi
    if curl -fsS -m 5 "http://127.0.0.1/up" > /dev/null 2>&1; then
      return 0
    fi
    sleep 5
  done
  return 1
}

# Tùy chọn backup trước khi triển khai nếu đã có script backup.sh từ Module 3
# [ -x "$APP_DIR/backup.sh" ] && "$APP_DIR/backup.sh"

log "Bắt đầu triển khai phiên bản $TAG tại $APP_DIR"
if trien_khai "$TAG" && kiem_tra; then
  echo "$TAG" > .last-good-tag   # Chỉ ghi nhận bản tốt SAU khi /up đã trả về HTTP 200
  log "OK: website https://$TEN_MIEN đang chạy phiên bản $TAG"
else
  CU=$(cat .last-good-tag 2>/dev/null || true)
  log "HỎNG: kiểm tra sức khỏe thất bại, quay về bản tốt gần nhất: ${CU:-<chưa có>}"
  if [ -n "$CU" ]; then
    dat_tag "$CU"
    $DC up -d --no-deps backend frontend || true
  fi
  exit 1   # Trả mã lỗi khác 0 để job deploy trên GitHub Actions hiện đỏ
fi
