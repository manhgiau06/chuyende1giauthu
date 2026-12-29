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

test('Mobile Flipbook: hỗ trợ vuốt cảm ứng (Touch Swipe) & chế độ 1 trang tối ưu điện thoại', () => {
  const flipbook = fs.readFileSync(
    path.join(rootDir, 'frontend', 'src', 'components', 'RealisticFlipbookModal.jsx'),
    'utf8'
  );
  assert.match(flipbook, /onTouchStart=/, 'RealisticFlipbookModal phải xử lý onTouchStart để vuốt trên mobile');
  assert.match(flipbook, /onTouchMove=/, 'RealisticFlipbookModal phải xử lý onTouchMove kéo trang theo ngón tay');
  assert.match(flipbook, /onTouchEnd=/, 'RealisticFlipbookModal phải xử lý onTouchEnd để lật trang khi thả tay');
  assert.match(flipbook, /singlePageMode/, 'RealisticFlipbookModal phải có chế độ 1 trang cho màn hình điện thoại');
});

test('Giao diện Sáng / Tối: có nút chuyển đổi ở Navbar & LoginGate, lưu localStorage và CSS theme-light đồng bộ', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf8');
  assert.match(appSrc, /library_theme/, 'App.jsx phải lưu lựa chọn giao diện vào localStorage (library_theme)');
  assert.match(appSrc, /data-theme/, 'App.jsx phải gắn thuộc tính data-theme lên documentElement');

  const navbarSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Navbar.jsx'), 'utf8');
  assert.match(navbarSrc, /onToggleTheme/, 'Navbar phải có nút chuyển đổi giao diện Sáng/Tối');
  assert.match(navbarSrc, /theme-toggle-btn/, 'Navbar phải gắn data-testid theme-toggle-btn');

  const loginGateSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'LoginGate.jsx'), 'utf8');
  assert.match(loginGateSrc, /onToggleTheme/, 'LoginGate phải có nút chuyển đổi giao diện Sáng/Tối');

  const indexCss = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'index.css'), 'utf8');
  const nextCss = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'globals.css'), 'utf8');
  assert.match(indexCss, /html\[data-theme="light"\]/, 'index.css phải định nghĩa bộ quy tắc giao diện Sáng');
  assert.match(nextCss, /html\[data-theme="light"\]/, 'globals.css phải được đồng bộ bộ quy tắc giao diện Sáng');
});

test('Tối ưu hóa hệ thống: dọn code chết, lazy-load modal, lọc SQL & bỏ polling dư thừa', () => {
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend', 'src', 'components', 'AuthModal.jsx')),
    false,
    'AuthModal.jsx (code chết) phải được xóa'
  );
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend', 'src', 'components', 'MoMoPaymentModal.jsx')),
    false,
    'MoMoPaymentModal.jsx (code chết) phải được xóa'
  );
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'admin', 'avatars')),
    false,
    'API thừa /api/admin/avatars phải được xóa'
  );

  const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf8');
  assert.match(appSrc, /lazy\(\(\)\s*=>\s*import\('\.\/components\/RealisticFlipbookModal'\)\)/, 'RealisticFlipbookModal phải được lazy-load');
  assert.match(appSrc, /lazy\(\(\)\s*=>\s*import\('\.\/components\/ChatGroupsModal'\)\)/, 'ChatGroupsModal phải được lazy-load');
  assert.match(appSrc, /price_range/, 'App.jsx phải gửi bộ lọc price_range xuống API SQL');
  assert.match(appSrc, /catalogPool/, 'App.jsx phải nạp catalogPool đủ kho sách cho gợi ý tìm kiếm');

  const booksRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'books', 'route.js'),
    'utf8'
  );
  assert.match(booksRoute, /price_range/, 'API /api/books phải hỗ trợ lọc SQL theo price_range');
  assert.match(booksRoute, /publisher LIKE/, 'API /api/books phải hỗ trợ lọc SQL theo publisher');

  const crbSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ContinueReadingBar.jsx'), 'utf8');
  assert.doesNotMatch(crbSrc, /setInterval/, 'ContinueReadingBar không được chạy setInterval polling mỗi 3s');
  assert.match(crbSrc, /reading-history-updated/, 'ContinueReadingBar phải lắng nghe sự kiện reading-history-updated');
});

test('Đăng nhập Google (GIS): xác thực chữ ký RS256 JWKS ở backend & tích hợp nút Google ở LoginGate', () => {
  const verifier = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'lib', 'googleAuth.js'),
    'utf8'
  );
  assert.match(verifier, /googleapis\.com\/oauth2\/v3\/certs/, 'googleAuth phải tải JWKS từ Google');
  assert.match(verifier, /RSA-SHA256/, 'googleAuth phải xác thực chữ ký RSA-SHA256');
  assert.match(verifier, /email_verified !== true/, 'googleAuth phải yêu cầu email_verified === true');

  const route = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'auth', 'google', 'route.js'),
    'utf8'
  );
  assert.match(route, /verifyGoogleIdToken/, 'POST /api/auth/google phải verify ID token ở server');
  assert.match(route, /createAuthToken/, 'POST /api/auth/google phải cấp Bearer token chuẩn');

  const loginGate = fs.readFileSync(
    path.join(rootDir, 'frontend', 'src', 'components', 'LoginGate.jsx'),
    'utf8'
  );
  assert.match(loginGate, /\/auth\/google\/config/, 'LoginGate phải lấy GOOGLE_CLIENT_ID từ /api/auth/google/config');
  assert.match(loginGate, /accounts\.google\.com\/gsi\/client/, 'LoginGate phải nạp Google Identity Services SDK');
});

test('Banner Trình Chiếu Tự Động (Ảnh & Video): Carousel tự chạy, băng chuyền marquee & API RBAC', () => {
  const carousel = fs.readFileSync(
    path.join(rootDir, 'frontend', 'src', 'components', 'HeroBannerCarousel.jsx'),
    'utf8'
  );
  assert.match(carousel, /<video/, 'HeroBannerCarousel phải hỗ trợ trình chiếu thẻ <video>');
  assert.match(carousel, /hero-marquee-track-left/, 'HeroBannerCarousel phải có băng chuyền bìa tự chạy ngang');
  assert.match(carousel, /onTouchStart=/, 'HeroBannerCarousel phải hỗ trợ vuốt cảm ứng mobile');
  assert.match(carousel, /BannerManagerModal/, 'HeroBannerCarousel phải tích hợp BannerManagerModal lazy-load');

  const bannerApi = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'banner-slides', 'route.js'),
    'utf8'
  );
  assert.match(bannerApi, /requireRole\(request,\s*\['admin',\s*'librarian'\]\)/, 'POST /api/banner-slides phải giới hạn quyền admin/librarian');
  assert.match(bannerApi, /saveUploadedBannerMedia/, 'POST /api/banner-slides phải hỗ trợ tải lên ảnh/video');
  assert.match(bannerApi, /DEFAULT_BANNER_SLIDES/, 'API /api/banner-slides phải có 3 video trailer mặc định');

  for (const file of ['trailer-shonen-legends.mp4', 'trailer-seinen-classics.mp4', 'trailer-fantasy-collection.mp4']) {
    assert.ok(
      fs.existsSync(path.join(rootDir, 'frontend', 'public', 'banners', file)),
      `Thiếu video mẫu frontend/public/banners/${file}`
    );
    assert.ok(
      fs.existsSync(path.join(rootDir, 'frontend-next', 'public', 'banners', file)),
      `Thiếu video mẫu frontend-next/public/banners/${file}`
    );
  }
});

test('Nhân Vật Ảo Chibi 7 lớp & Tiệm Đồ Linh Thạch: đủ 70 vật phẩm, nhân vật đi dạo góc phải, RBAC mua đồ & tích hợp Hồ Sơ / BXH', () => {
  const defaults = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'lib', 'characterDefaults.js'),
    'utf8'
  );
  assert.match(defaults, /virtual_character_items/, 'characterDefaults phải tạo bảng virtual_character_items');
  assert.match(defaults, /user_virtual_characters/, 'characterDefaults phải tạo bảng user_virtual_characters');
  for (const slot of ['background', 'aura', 'hair', 'outfit', 'accessory', 'weapon', 'pet']) {
    assert.match(defaults, new RegExp(`'${slot}'`), `characterDefaults phải hỗ trợ đủ slot ${slot}`);
  }
  const assetMatches = defaults.match(/asset_key:\s*'/g) || [];
  assert.ok(assetMatches.length >= 105, `Kho đồ nhân vật ảo phải có tối thiểu 105 vật phẩm, hiện có ${assetMatches.length}`);

  const buyRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'character', 'buy', 'route.js'),
    'utf8'
  );
  assert.match(buyRoute, /user\.role\s*!==\s*'reader'/, 'POST /api/character/buy phải chỉ dành cho độc giả (reader)');
  assert.match(buyRoute, /status:\s*403/, 'POST /api/character/buy phải trả 403 với admin/librarian');

  const adminRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'admin', 'character-items', 'route.js'),
    'utf8'
  );
  assert.match(adminRoute, /requireRole\(request,\s*\['admin'\]\)/, 'API /api/admin/character-items phải yêu cầu quyền admin');

  const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf8');
  assert.match(appSrc, /lazy\(\(\)\s*=>\s*import\('\.\/components\/VirtualCharacterModal'\)\)/, 'VirtualCharacterModal phải được lazy-load');
  assert.match(appSrc, /VirtualCompanionWalker/, 'App.jsx phải gắn VirtualCompanionWalker đi qua lại góc dưới phải');

  const profileSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'UserProfileModal.jsx'), 'utf8');
  assert.match(profileSrc, /VirtualCharacterStage/, 'UserProfileModal phải hiển thị VirtualCharacterStage');

  const lbSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'LeaderboardModal.jsx'), 'utf8');
  assert.match(lbSrc, /VirtualCharacterStage/, 'LeaderboardModal Top 1-2-3 phải hiển thị VirtualCharacterStage');

  const walkerSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'VirtualCompanionWalker.jsx'), 'utf8');
  assert.match(walkerSrc, /onPointerDown/, 'VirtualCompanionWalker phải hỗ trợ kéo thả lên trên (onPointerDown)');
  assert.match(walkerSrc, /setMood\('picked'\)/, 'VirtualCompanionWalker phải chuyển biểu cảm picked khi bị nhấc lên');
  assert.match(walkerSrc, /setMood\('dizzy'\)/, 'VirtualCompanionWalker phải có phản ứng chóng mặt khi bị lắc');
  assert.match(defaults, /bg_cosmos_throne/, 'Kho đồ nhân vật ảo phải được mở rộng đủ 105 món (có bộ mở rộng)');
  assert.match(defaults, /pet_shadow_wolf/, 'Kho thú cưng nhân vật ảo phải có đủ thú cưng');
  assert.match(defaults, /pet_nine_tail_fox/, 'Kho đồ nhân vật ảo đợt 3 phải có Tiểu Cửu Vĩ Hồ Ly');
  assert.ok(
    fs.existsSync(path.join(rootDir, 'frontend', 'public', 'frames', 'frame-celestial-infinity.svg')),
    'Thiếu khung viền phát sáng mới frame-celestial-infinity.svg'
  );
  assert.match(defaults, /NULL,\s*NULL,\s*NULL,\s*NULL,\s*NULL,\s*NULL,\s*NULL/, 'Người dùng mới phải khởi tạo mặc Bộ Đồ Mặc Định Tân Thủ');

  const stageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'VirtualCharacterStage.jsx'), 'utf8');
  assert.match(stageSrc, /data-default-layer="outfit"/, 'VirtualCharacterStage phải có trang phục mặc định khi tháo hết đồ');
  assert.match(stageSrc, /data-default-layer="front-hair"/, 'VirtualCharacterStage phải có tóc mặc định khi tháo hết tóc');

  const charModalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'VirtualCharacterModal.jsx'), 'utf8');
  assert.match(charModalSrc, /unequip-all-btn/, 'VirtualCharacterModal phải có nút Tháo hết để về đồ mặc định');
});

test('Khách vãng lai xem truyện tự do: không khóa màn hình đăng nhập ban đầu, bật modal đăng nhập khi bấm chức năng cần tài khoản', () => {
  const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf8');
  assert.doesNotMatch(
    appSrc,
    /if\s*\(\s*!user\s*\)\s*\{\s*return\s*\(\s*<LoginGate/,
    'App.jsx không được chặn toàn màn hình bằng LoginGate khi chưa đăng nhập'
  );
  assert.match(appSrc, /const\s+requireLogin\s*=/, 'App.jsx phải có hàm requireLogin bảo vệ các chức năng cần đăng nhập');
  assert.match(appSrc, /<LoginGate[\s\S]*?isModal/, 'App.jsx phải hiển thị LoginGate ở chế độ isModal khi khách bấm chức năng cần đăng nhập');

  const loginGate = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'LoginGate.jsx'), 'utf8');
  assert.match(loginGate, /isModal/, 'LoginGate phải hỗ trợ chế độ isModal');
  assert.match(loginGate, /onClose/, 'LoginGate modal phải có nút đóng onClose');
  assert.match(loginGate, /promptMessage/, 'LoginGate modal phải hiển thị thông báo ngữ cảnh promptMessage');
});

test('Chat Cộng Đồng: bấm xem trang cá nhân người khác & nhắn tin riêng 1-1 riêng tư', () => {
  const chatLib = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'lib', 'chat.js'), 'utf8');
  assert.match(chatLib, /buildDirectPairKey/, 'chat.js phải sinh khóa cặp direct_pair_key duy nhất cho chat 1-1');
  assert.match(chatLib, /if\s*\(\s*isDirect\s*\)\s*\{[\s\S]*?canView\s*=\s*Boolean\(membership\)/, 'Tin nhắn riêng 1-1 phải chỉ cho phép 2 thành viên tham gia xem');

  const profileRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'chat', 'users', '[id]', 'profile', 'route.js'),
    'utf8'
  );
  assert.match(profileRoute, /requireAuth/, 'GET /api/chat/users/[id]/profile phải yêu cầu đăng nhập');
  assert.match(profileRoute, /hydrateCharactersForUsers/, 'Trang cá nhân công khai phải hiển thị nhân vật ảo Chibi');
  assert.doesNotMatch(profileRoute, /password/, 'Trang cá nhân công khai tuyệt đối không được truy vấn hoặc lộ mật khẩu');

  const directRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'chat', 'direct', 'route.js'),
    'utf8'
  );
  assert.match(directRoute, /requireAuth/, 'POST /api/chat/direct phải cho mọi tài khoản đã đăng nhập nhắn tin riêng');
  assert.match(directRoute, /direct_pair_key/, 'POST /api/chat/direct phải chống tạo trùng phòng chat 1-1');

  const chatModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ChatGroupsModal.jsx'), 'utf8');
  assert.match(chatModal, /PublicUserProfileModal/, 'ChatGroupsModal phải tích hợp PublicUserProfileModal');
  assert.match(chatModal, /\/chat\/direct/, 'ChatGroupsModal phải gọi API /chat/direct khi nhắn tin riêng');

  const publicProfileModal = fs.readFileSync(
    path.join(rootDir, 'frontend', 'src', 'components', 'PublicUserProfileModal.jsx'),
    'utf8'
  );
  assert.match(publicProfileModal, /VirtualCharacterStage/, 'PublicUserProfileModal phải hiển thị nhân vật ảo của người dùng');
  assert.match(publicProfileModal, /start-direct-message-btn/, 'PublicUserProfileModal phải có nút Nhắn Tin Riêng');
});

test('Gỡ bỏ phần đổi Voucher: không còn panel/tab/API voucher trong giao diện và backend', () => {
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminVouchersPanel.jsx')),
    false,
    'AdminVouchersPanel.jsx phải được xóa'
  );
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend-next', 'src', 'components', 'AdminVouchersPanel.jsx')),
    false,
    'Mirror frontend-next/src/components/AdminVouchersPanel.jsx phải được dọn sạch'
  );
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'user', 'vouchers')),
    false,
    'API /api/user/vouchers phải được xóa'
  );
  assert.equal(
    fs.existsSync(path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'admin', 'vouchers')),
    false,
    'API /api/admin/vouchers phải được xóa'
  );

  const shopModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'LinhThachShopModal.jsx'), 'utf8');
  assert.doesNotMatch(shopModal, /handleRedeemVoucher|shopVouchers|Đổi Voucher/i, 'LinhThachShopModal không còn tab đổi Voucher');

  const cartModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'CartModal.jsx'), 'utf8');
  assert.doesNotMatch(cartModal, /\/user\/vouchers|selectedVoucherCode/i, 'CartModal không còn khung chọn Voucher');

  const adminShop = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminShopPanel.jsx'), 'utf8');
  assert.doesNotMatch(adminShop, /AdminVouchersPanel|Kho Voucher/i, 'AdminShopPanel không còn tab Kho Voucher');
});

test('Gói P1 (A1): Kệ Sách Cá Nhân & Đồng Bộ Lịch Sử Đọc DB hoạt động xuyên suốt API và UI', () => {
  const shelfRoutePath = path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'user', 'bookshelf', 'route.js');
  assert.ok(fs.existsSync(shelfRoutePath), 'Phải có API /api/user/bookshelf');
  const shelfRoute = fs.readFileSync(shelfRoutePath, 'utf8');
  assert.match(shelfRoute, /user_bookshelf/, 'API bookshelf phải thao tác bảng user_bookshelf');
  assert.match(shelfRoute, /user_reading_progress/, 'API bookshelf phải đồng bộ bảng user_reading_progress');

  const bookDetail = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'BookDetailModal.jsx'), 'utf8');
  assert.match(bookDetail, /book-shelf-picker/, 'BookDetailModal phải có bộ chọn Xếp vào Kệ Truyện Cá Nhân');
  assert.match(bookDetail, /\/user\/bookshelf/, 'BookDetailModal phải gọi API /user/bookshelf');

  const myBorrows = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'MyBorrowsModal.jsx'), 'utf8');
  assert.match(myBorrows, /tab-bookshelf/, 'MyBorrowsModal phải có tab Kệ & Lịch Sử');
  assert.match(myBorrows, /readingHistory/, 'MyBorrowsModal phải hiển thị lịch sử đọc đồng bộ');

  const continueBar = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ContinueReadingBar.jsx'), 'utf8');
  assert.match(continueBar, /\/user\/bookshelf/, 'ContinueReadingBar phải đồng bộ tiến độ đọc từ Cloud DB');
});

test('Gói P1 (B1): Chia sẻ Thẻ Truyện trong Chat, Theo dõi/Bạn bè & Tặng Linh Thạch chuẩn phân quyền', () => {
  const msgRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'chat', 'rooms', '[id]', 'messages', 'route.js'),
    'utf8'
  );
  assert.match(msgRoute, /attached_book_id/, 'Chat messages API phải hỗ trợ đính kèm attached_book_id');

  const friendsRoutePath = path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'social', 'friends', 'route.js');
  const giftRoutePath = path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'social', 'gift-stones', 'route.js');
  assert.ok(fs.existsSync(friendsRoutePath), 'Phải có API /api/social/friends');
  assert.ok(fs.existsSync(giftRoutePath), 'Phải có API /api/social/gift-stones');

  const giftRoute = fs.readFileSync(giftRoutePath, 'utf8');
  assert.match(giftRoute, /user\.role !== 'reader'/, 'API tặng Linh Thạch chỉ cho phép Độc giả');
  assert.match(giftRoute, /MAX_DAILY_GIFTS/, 'API tặng Linh Thạch phải giới hạn số lượt/ngày');
  assert.match(giftRoute, /withTransaction/, 'API tặng Linh Thạch phải chạy transaction atomic');

  const chatModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ChatGroupsModal.jsx'), 'utf8');
  assert.match(chatModal, /chat-attach-book-btn/, 'ChatGroupsModal phải có nút đính kèm thẻ truyện');
  assert.match(chatModal, /chat-attached-book-card/, 'ChatGroupsModal phải render Manga Card bấm mở được');

  const pubProfile = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'PublicUserProfileModal.jsx'), 'utf8');
  assert.match(pubProfile, /toggle-follow-btn/, 'PublicUserProfileModal phải có nút Theo dõi / Bạn bè');
  assert.match(pubProfile, /open-gift-stones-btn/, 'PublicUserProfileModal phải có nút Tặng Linh Thạch cho Độc giả');
});

test('Gói P1 (C2): Hồ Sơ 12 Thành Tựu & Biểu Đồ Gu Đọc SVG tích hợp đầy đủ', () => {
  const p1Lib = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'lib', 'p1Features.js'), 'utf8');
  const catalogBlock = p1Lib.split('export const ACHIEVEMENT_CATALOG = [')[1]?.split('];')[0] || '';
  const achMatches = catalogBlock.match(/key:\s*'[a-z0-9_]+'/g) || [];
  assert.equal(achMatches.length, 12, 'ACHIEVEMENT_CATALOG phải có đủ 12 huy hiệu thành tựu');

  const achRoutePath = path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'user', 'achievements', 'route.js');
  assert.ok(fs.existsSync(achRoutePath), 'Phải có API /api/user/achievements');
  const achRoute = fs.readFileSync(achRoutePath, 'utf8');
  assert.match(achRoute, /reward_claimed/, 'API achievements phải chống nhận trùng phần thưởng');

  const profileModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'UserProfileModal.jsx'), 'utf8');
  assert.match(profileModal, /profile-tab-achievements/, 'UserProfileModal phải có tab Thành Tựu');
  assert.match(profileModal, /genre-donut-svg/, 'UserProfileModal phải có biểu đồ SVG Gu Đọc Cá Nhân');
});

test('Giới thiệu sách mới: bỏ Gmail SMTP, gửi trực tiếp qua thông báo trên web', () => {
  const modal = fs.readFileSync(
    path.join(rootDir, 'frontend', 'src', 'components', 'BookBroadcastEmailModal.jsx'),
    'utf8'
  );
  assert.doesNotMatch(modal, /Cài Đặt Gmail SMTP|gmail-config|App Password/i, 'Modal giới thiệu sách không còn tab Cài Đặt Gmail SMTP');
  assert.match(modal, /Gửi Thông Báo Trên Web/, 'Modal giới thiệu sách phải dùng nút Gửi Thông Báo Trên Web');

  const emailLib = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'lib', 'email.js'), 'utf8');
  assert.match(emailLib, /mode:\s*'web_notification'/, 'sendBookShowcaseEmail phải phát thông báo trực tiếp trên web');
});

test('Khóa tài khoản Admin: thu hồi token ngay lập tức, trả 403 ACCOUNT_LOCKED & tự đăng xuất trên frontend', () => {
  const authLib = fs.readFileSync(path.join(rootDir, 'frontend-next', 'src', 'lib', 'auth.js'), 'utf8');
  assert.match(authLib, /revoked:locked/, 'auth.js phải kiểm tra token bị thu hồi do khóa tài khoản');
  assert.match(authLib, /ACCOUNT_LOCKED/, 'auth.js phải trả mã lỗi ACCOUNT_LOCKED');

  const statusRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'admin', 'users', '[id]', 'status', 'route.js'),
    'utf8'
  );
  assert.match(statusRoute, /revoked:locked/, 'Khóa tài khoản phải đánh dấu revoked:locked toàn bộ token của user');

  const apiClient = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'api.js'), 'utf8');
  assert.match(apiClient, /auth-session-revoked/, 'api.js phải có response interceptor bắt 403 ACCOUNT_LOCKED / 401');

  const appFile = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf8');
  assert.match(appFile, /auth-session-revoked/, 'App.jsx phải tự động đăng xuất và bật thông báo khóa tài khoản');
  assert.match(appFile, /verifyActiveSession/, 'App.jsx phải kiểm tra phiên hoạt động định kỳ và khi focus tab');
});

test('Đặt hàng & Giỏ hàng: chưa bấm Xác Nhận Đã Chuyển Khoản thì chưa tạo đơn và vẫn giữ nguyên giỏ hàng', () => {
  const cartModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'CartModal.jsx'), 'utf8');
  assert.match(cartModal, /cart_checkout/, 'CartModal phải gọi /payments/create dạng cart_checkout trước khi tạo đơn');
  assert.doesNotMatch(cartModal, /onClearCart\(\)/, 'CartModal không được xóa giỏ hàng trước khi khách bấm xác nhận chuyển khoản');

  const bankModal = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'BankPaymentModal.jsx'), 'utf8');
  assert.match(bankModal, /confirm_transfer:\s*true/, 'BankPaymentModal chỉ tạo đơn khi khách bấm Tôi Đã Chuyển Khoản Xong');
  assert.match(bankModal, /clearCart:\s*true/, 'BankPaymentModal chỉ xóa giỏ hàng sau khi gửi xác nhận chuyển khoản thành công');
  assert.match(bankModal, /view-pending-orders-btn/, 'BankPaymentModal phải có nút Xem Đơn Chờ Duyệt sau khi gửi xác nhận');
  assert.doesNotMatch(bankModal, /Tự Động Đối Soát VietQR/, 'BankPaymentModal không còn nút tự động đối soát webhook');

  const myBorrows = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'MyBorrowsModal.jsx'), 'utf8');
  assert.match(myBorrows, /awaiting_approval/, 'MyBorrowsModal phải có bộ lọc đơn Chờ Thủ thư duyệt');
  assert.match(myBorrows, /continue-transfer-btn/, 'MyBorrowsModal phải có nút Tiếp Tục Chuyển / Xem QR cho đơn chờ duyệt');

  const payCreate = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'payments', 'create', 'route.js'),
    'utf8'
  );
  assert.match(payCreate, /reused_existing/, 'POST /api/payments/create phải tái sử dụng mã VietQR pending cũ khi khách tiếp tục chuyển khoản');

  const statusRoute = fs.readFileSync(
    path.join(rootDir, 'frontend-next', 'src', 'app', 'api', 'orders', '[id]', 'status', 'route.js'),
    'utf8'
  );
  assert.match(statusRoute, /ALLOWED_TRANSITIONS/, 'API cập nhật trạng thái đơn phải ép quy trình 1 chiều không cho quay lùi');
});
