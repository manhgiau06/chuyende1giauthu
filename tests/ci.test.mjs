import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCultivationRealm, calculateLevelProgress } from '../frontend/src/utils/gamification.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Gamification: cấp 1 trả về cảnh giới Tân Binh Học Viện Manga', () => {
  const realm = getCultivationRealm(1, 0);
  assert.equal(realm.title, 'Tân Binh Học Viện Manga');
  assert.equal(realm.tag, 'Nhập Môn');
});

test('Gamification: cấp cao trả về đúng bậc cảnh giới và phần trăm hợp lệ', () => {
  const genin = getCultivationRealm(5, 500);
  assert.equal(genin.title, 'Hạ Nhẫn Làng Lá (Genin)');

  const pirateKing = getCultivationRealm(90, 12000);
  assert.equal(pirateKing.title, 'Vua Hải Tặc Huyền Thoại');

  const progress = calculateLevelProgress(600, 5);
  assert.ok(progress.percent >= 5 && progress.percent <= 100);
  assert.equal(progress.currentExp, 600);
});

test('Healthcheck: API /api/up và tuyến /up trong Caddyfile đã được cấu hình', () => {
  const apiUpPath = path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'up', 'route.js');
  assert.ok(fs.existsSync(apiUpPath), 'Thiếu file frontend-next/src/app/api/up/route.js');

  const caddy = fs.readFileSync(path.join(rootDir, 'Caddyfile'), 'utf8');
  assert.match(caddy, /handle\s+\/up\b/, 'Caddyfile thiếu route handle /up');
  assert.match(caddy, /rewrite\s+\*\s+\/api\/up/, 'Caddyfile chưa rewrite /up sang /api/up');
  assert.match(caddy, /@blocked/, 'Caddyfile thiếu rule chặn file nhạy cảm');
});

test('Production Compose & Deploy Script: dùng APP_TAG theo mã commit và có tự quay lui', () => {
  const prodCompose = fs.readFileSync(path.join(rootDir, 'compose.prod.yml'), 'utf8');
  assert.match(prodCompose, /ghcr\.io\/manhgiau06\/chuyende1giauthu\/backend:\$\{APP_TAG:\?/, 'compose.prod.yml backend phải dùng ${APP_TAG:?...}');
  assert.match(prodCompose, /ghcr\.io\/manhgiau06\/chuyende1giauthu\/frontend:\$\{APP_TAG:\?/, 'compose.prod.yml frontend phải dùng ${APP_TAG:?...}');

  const deploySh = fs.readFileSync(path.join(rootDir, 'scripts', 'deploy.sh'), 'utf8');
  assert.match(deploySh, /set -euo pipefail/, 'deploy.sh phải bật set -euo pipefail');
  assert.match(deploySh, /\.last-good-tag/, 'deploy.sh phải ghi và đọc .last-good-tag để tự quay lui');
  assert.ok(!deploySh.includes('\r\n'), 'deploy.sh phải dùng ký tự xuống dòng LF (Unix), không dùng CRLF');
});

test('RBAC Mua sách: chỉ tài khoản reader mới có quyền POST /api/orders', () => {
  const ordersRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'orders', 'route.js'),
    'utf8'
  );
  assert.match(ordersRoute, /user\.role\s*!==\s*['"]reader['"]/, 'POST /api/orders phải chặn admin/librarian');
  assert.match(ordersRoute, /status:\s*403/, 'POST /api/orders phải trả về HTTP 403 khi staff gọi mua sách');
});

test('RBAC Linh Thạch & Avatar: chỉ reader mua bằng kim cương, staff mở khóa toàn bộ Khung/Danh hiệu, cho phép chỉnh sửa Avatar', () => {
  const shopBuy = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'shop', 'buy', 'route.js'), 'utf8');
  assert.match(shopBuy, /user\.role\s*!==\s*['"]reader['"]/, 'POST /api/shop/buy phải chỉ dành cho reader');

  const wheelRoute = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'user', 'wheel', 'route.js'), 'utf8');
  assert.match(wheelRoute, /user\.role\s*!==\s*['"]reader['"]/, '/api/user/wheel phải chỉ dành cho reader');

  const shopItems = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'shop', 'items', 'route.js'), 'utf8');
  assert.match(shopItems, /\['admin',\s*'librarian'\]\.includes\(user\.role\)/, '/api/shop/items phải mở khóa 100% khung & danh hiệu cho admin và librarian');

  const profileRoute = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'auth', 'profile', 'route.js'), 'utf8');
  assert.match(profileRoute, /saveUploadedFile\(/, '/api/auth/profile phải hỗ trợ tải lên ảnh đại diện tùy chỉnh');
});

test('Đọc thử 20 trang đầu: API chapters và RealisticFlipbookModal giới hạn đúng 20 trang', () => {
  const chapRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'books', '[id]', 'chapters', 'route.js'),
    'utf8'
  );
  assert.match(chapRoute, /MAX_PREVIEW_PAGES\s*=\s*20/, 'API chapters phải thiết lập MAX_PREVIEW_PAGES = 20');

  const flipbook = fs.readFileSync(
    path.join(rootDir, 'frontend', 'src', 'components', 'RealisticFlipbookModal.jsx'),
    'utf8'
  );
  assert.match(flipbook, /MAX_PREVIEW_PAGES\s*=\s*20/, 'RealisticFlipbookModal phải giới hạn đọc thử 20 trang đầu');
});

test('RBAC Nhóm Chat: chỉ admin & librarian được tạo nhóm và phân quyền thành viên', () => {
  const roomsRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'chat', 'rooms', 'route.js'),
    'utf8'
  );
  assert.match(roomsRoute, /requireRole\(request,\s*\['admin',\s*'librarian'\]\)/, 'POST /api/chat/rooms phải chỉ cho admin/librarian');

  const membersRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'chat', 'rooms', '[id]', 'members', 'route.js'),
    'utf8'
  );
  assert.match(membersRoute, /can_manage_room/, 'POST /api/chat/rooms/[id]/members phải kiểm tra quyền can_manage_room');
  assert.match(membersRoute, /is_muted/, 'API thành viên nhóm chat phải hỗ trợ phân quyền tắt tiếng is_muted');
});
