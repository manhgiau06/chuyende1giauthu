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
