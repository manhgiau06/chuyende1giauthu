const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Migrating & seeding advanced features in:', dbPath);
const db = new DatabaseSync(dbPath);

function addColumnIfMissing(table, col, colDef) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(col)) {
    console.log(`+ Adding ${table}.${col}`);
    db.prepare(`ALTER TABLE ${table} ADD COLUMN ${col} ${colDef}`).run();
  }
}

// 1. Add Title Badge columns to users
addColumnIfMissing('users', 'active_title_id', 'INTEGER DEFAULT NULL');
addColumnIfMissing('users', 'active_title_name', 'TEXT DEFAULT NULL');
addColumnIfMissing('users', 'active_title_icon', 'TEXT DEFAULT NULL');
addColumnIfMissing('users', 'active_title_color', 'TEXT DEFAULT NULL');

// 2. Add Voucher columns to orders & sticker to book_reviews
addColumnIfMissing('orders', 'voucher_code', 'TEXT DEFAULT NULL');
addColumnIfMissing('orders', 'discount_amount', 'INTEGER DEFAULT 0');
addColumnIfMissing('book_reviews', 'sticker_id', 'TEXT DEFAULT NULL');

// 3. Create title_badges table
db.prepare(`
  CREATE TABLE IF NOT EXISTS title_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    icon TEXT DEFAULT '👑',
    color_class TEXT NOT NULL,
    price_stones INTEGER DEFAULT 150,
    rarity TEXT DEFAULT 'epic',
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT,
    updated_at TEXT
  )
`).run();

const TITLE_BADGES = [
  {
    id: 1,
    name: 'Độc Giả Tân Tinh',
    icon: '🌱',
    color_class: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50',
    price: 0,
    rarity: 'common',
    desc: 'Danh hiệu khởi đầu dành cho mọi thành viên yêu truyện tranh',
  },
  {
    id: 2,
    name: 'Thợ Săn Manga',
    icon: '⚡',
    color_class: 'bg-sky-950/90 text-sky-300 border-sky-400/60 shadow-[0_0_10px_rgba(56,189,248,0.25)]',
    price: 120,
    rarity: 'rare',
    desc: 'Dành cho độc giả đam mê sưu tầm các bộ Shonen kinh điển',
  },
  {
    id: 3,
    name: 'Trụ Cột Diệt Quỷ',
    icon: '⚔️',
    color_class: 'bg-gradient-to-r from-orange-600/30 to-rose-600/30 text-orange-200 border-orange-400/60 shadow-[0_0_12px_rgba(251,146,60,0.3)]',
    price: 200,
    rarity: 'epic',
    desc: 'Hơi thở rực cháy của kiếm sĩ bảo vệ công lý',
  },
  {
    id: 4,
    name: 'Chú Thuật Sư Đặc Cấp',
    icon: '🔮',
    color_class: 'bg-gradient-to-r from-purple-700/40 to-indigo-600/40 text-purple-200 border-purple-400/70 shadow-[0_0_14px_rgba(168,85,247,0.35)]',
    price: 280,
    rarity: 'epic',
    desc: 'Làm chủ Lãnh Địa Vô Lượng Không Xứ tối thượng',
  },
  {
    id: 5,
    name: 'Tử Thần Đội Trưởng',
    icon: '🌙',
    color_class: 'bg-gradient-to-r from-cyan-700/40 to-blue-700/40 text-cyan-200 border-cyan-400/70 shadow-[0_0_14px_rgba(34,211,238,0.35)]',
    price: 320,
    rarity: 'legendary',
    desc: 'Khai mở Bankai thống lĩnh Gotei 13 cõi Linh Giới',
  },
  {
    id: 6,
    name: 'Siêu Saiyan Huyền Thoại',
    icon: '🔥',
    color_class: 'bg-gradient-to-r from-amber-500/30 via-yellow-500/30 to-orange-500/30 text-yellow-200 border-yellow-400/80 shadow-[0_0_16px_rgba(250,204,21,0.4)]',
    price: 400,
    rarity: 'legendary',
    desc: 'Hào quang Bản Năng Vô Cực vượt qua mọi giới hạn chiến binh',
  },
  {
    id: 7,
    name: 'Vua Hải Tặc Đại Hải Trình',
    icon: '👑',
    color_class: 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white border-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.5)]',
    price: 500,
    rarity: 'mythic',
    desc: 'Danh hiệu Thần Thoại tối cao thống trị Tân Thế Giới',
  },
  {
    id: 8,
    name: 'Đế Tôn Tàng Kinh Các',
    icon: '🐉',
    color_class: 'bg-gradient-to-r from-yellow-400 via-amber-500 to-red-500 text-slate-950 font-black border-yellow-200 shadow-[0_0_20px_rgba(251,191,36,0.6)]',
    price: 650,
    rarity: 'mythic',
    desc: 'Chí tôn bảo hộ vạn quyển bí tịch Manga toàn thư viện',
  },
];

const existingTitlesCount = db.prepare('SELECT COUNT(*) AS cnt FROM title_badges').get().cnt;
if (existingTitlesCount === 0) {
  const insTitle = db.prepare(`
    INSERT INTO title_badges (id, name, icon, color_class, price_stones, rarity, description, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))
  `);
  for (const t of TITLE_BADGES) {
    insTitle.run(t.id, t.name, t.icon, t.color_class, t.price, t.rarity, t.desc);
  }
  console.log(`✓ Seeded ${TITLE_BADGES.length} glowing title badges.`);
}

// Equip titles & realistic gamification stats for demo users so Leaderboard looks awesome
db.prepare(`UPDATE users SET active_title_id = 8, active_title_name = 'Đế Tôn Tàng Kinh Các', active_title_icon = '🐉', active_title_color = ?, level = CASE WHEN COALESCE(level,0) < 26 THEN 26 ELSE level END, exp = CASE WHEN COALESCE(exp,0) < 3200 THEN 3200 ELSE exp END WHERE id = 1`).run(TITLE_BADGES[7].color_class);
db.prepare(`UPDATE users SET active_title_id = 5, active_title_name = 'Tử Thần Đội Trưởng', active_title_icon = '🌙', active_title_color = ?, level = CASE WHEN COALESCE(level,0) < 15 THEN 15 ELSE level END, exp = CASE WHEN COALESCE(exp,0) < 1650 THEN 1650 ELSE exp END, avatar_url = COALESCE(avatar_url, '/covers/bleach-1.png'), avatar_frame_id = COALESCE(avatar_frame_id, 2), avatar_frame_url = COALESCE(avatar_frame_url, '/frames/frame-golden-dragon.svg') WHERE id = 2`).run(TITLE_BADGES[4].color_class);
db.prepare(`UPDATE users SET active_title_id = 3, active_title_name = 'Trụ Cột Diệt Quỷ', active_title_icon = '⚔️', active_title_color = ?, level = CASE WHEN COALESCE(level,0) < 8 THEN 8 ELSE level END, exp = CASE WHEN COALESCE(exp,0) < 680 THEN 680 ELSE exp END WHERE id = 3`).run(TITLE_BADGES[2].color_class);
db.prepare(`UPDATE users SET active_title_id = 2, active_title_name = 'Thợ Săn Manga', active_title_icon = '⚡', active_title_color = ?, level = CASE WHEN COALESCE(level,0) < 6 THEN 6 ELSE level END, exp = CASE WHEN COALESCE(exp,0) < 450 THEN 450 ELSE exp END, spirit_stones = CASE WHEN COALESCE(spirit_stones,0) < 240 THEN 240 ELSE spirit_stones END, avatar_url = COALESCE(avatar_url, '/covers/hunter-x-hunter-1.png'), avatar_frame_id = COALESCE(avatar_frame_id, 3), avatar_frame_url = COALESCE(avatar_frame_url, '/frames/frame-flame-aura.svg') WHERE id = 4`).run(TITLE_BADGES[1].color_class);
db.prepare(`UPDATE users SET active_title_id = 1, active_title_name = 'Độc Giả Tân Tinh', active_title_icon = '🌱', active_title_color = ?, level = CASE WHEN COALESCE(level,0) < 4 THEN 4 ELSE level END, exp = CASE WHEN COALESCE(exp,0) < 260 THEN 260 ELSE exp END, avatar_url = COALESCE(avatar_url, '/covers/naruto-1.jpg') WHERE id >= 5 AND active_title_id IS NULL`).run(TITLE_BADGES[0].color_class);

// 4. Create shop_vouchers & user_vouchers tables
db.prepare(`
  CREATE TABLE IF NOT EXISTS shop_vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code_prefix TEXT NOT NULL,
    name TEXT NOT NULL,
    voucher_type TEXT NOT NULL,
    discount_value INTEGER NOT NULL,
    max_discount INTEGER DEFAULT 0,
    min_order_amount INTEGER DEFAULT 0,
    price_stones INTEGER NOT NULL,
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS user_vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    voucher_id INTEGER NOT NULL,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    voucher_type TEXT NOT NULL,
    discount_value INTEGER NOT NULL,
    max_discount INTEGER DEFAULT 0,
    min_order_amount INTEGER DEFAULT 0,
    is_used INTEGER DEFAULT 0,
    used_at TEXT,
    created_at TEXT
  )
`).run();

const VOUCHERS = [
  {
    id: 1,
    prefix: 'MANGA15K',
    name: 'Voucher Giảm 15.000đ Mua Truyện',
    type: 'discount_fixed',
    val: 15000,
    maxD: 15000,
    minOrd: 40000,
    stones: 100,
    desc: 'Giảm trực tiếp 15.000đ cho đơn mua truyện tranh từ 40.000đ trong Giỏ hàng',
  },
  {
    id: 2,
    prefix: 'MANGA35K',
    name: 'Voucher Giảm 35.000đ Đơn Từ 120k',
    type: 'discount_fixed',
    val: 35000,
    maxD: 35000,
    minOrd: 120000,
    stones: 200,
    desc: 'Giảm ngay 35.000đ khi mua combo từ 2–3 cuốn Manga trở lên',
  },
  {
    id: 3,
    prefix: 'VIP20PCT',
    name: 'Thẻ Hoàng Kim Giảm 20% (Tối đa 60k)',
    type: 'discount_percent',
    val: 20,
    maxD: 60000,
    minOrd: 80000,
    stones: 260,
    desc: 'Ưu đãi giảm 20% tổng giá trị đơn hàng mua sách truyện (tối đa 60.000đ)',
  },
  {
    id: 4,
    prefix: 'GIAHAN7D',
    name: 'Lệnh Bài Gia Hạn Mượn Truyện +7 Ngày',
    type: 'extend_borrow',
    val: 7,
    maxD: 0,
    minOrd: 0,
    stones: 80,
    desc: 'Cộng thêm 7 ngày hạn trả cho bất kỳ phiếu mượn truyện đang mượn nào',
  },
];

if (db.prepare('SELECT COUNT(*) AS cnt FROM shop_vouchers').get().cnt === 0) {
  const insV = db.prepare(`
    INSERT INTO shop_vouchers (id, code_prefix, name, voucher_type, discount_value, max_discount, min_order_amount, price_stones, description, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `);
  for (const v of VOUCHERS) {
    insV.run(v.id, v.prefix, v.name, v.type, v.val, v.maxD, v.minOrd, v.stones, v.desc);
  }
  console.log(`✓ Seeded ${VOUCHERS.length} shop vouchers.`);
}

// 5. Create daily_quest_claims & user_reading_progress
db.prepare(`
  CREATE TABLE IF NOT EXISTS daily_quest_claims (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    quest_key TEXT NOT NULL,
    claim_date TEXT NOT NULL,
    reward_stones INTEGER DEFAULT 0,
    reward_exp INTEGER DEFAULT 0,
    created_at TEXT,
    UNIQUE(user_id, quest_key, claim_date)
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS user_reading_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL,
    chapter_number INTEGER DEFAULT 1,
    page_index INTEGER DEFAULT 0,
    updated_at TEXT,
    UNIQUE(user_id, book_id)
  )
`).run();

// 6. Create & Seed book_chapters for all Manga books
db.prepare(`
  CREATE TABLE IF NOT EXISTS book_chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    chapter_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    pages_json TEXT NOT NULL,
    views_count INTEGER DEFAULT 0,
    created_at TEXT,
    updated_at TEXT,
    UNIQUE(book_id, chapter_number)
  )
`).run();

const allBooks = db.prepare('SELECT id, title, author, cover_image, description FROM books').all();
if (db.prepare('SELECT COUNT(*) AS cnt FROM book_chapters').get().cnt === 0) {
  const insChap = db.prepare(`
    INSERT INTO book_chapters (book_id, chapter_number, title, pages_json, views_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);

  for (const b of allBooks) {
    const shortTitle = (b.title || 'Manga').split('(')[0].trim();
    const chapters = [
      {
        num: 1,
        title: `Chương 1: Khởi Đầu Định Mệnh — ${shortTitle}`,
        views: 120 + (b.id * 17) % 300,
        pages: [
          {
            panelTitle: 'Trang Bìa Màu Ấn Bản Đặc Biệt',
            sfx: 'ドドド (RỀN VANG)',
            image: b.cover_image,
            caption: `Tác phẩm: ${b.title} • Nguyên tác: ${b.author}`,
            dialogue: `“Mọi huyền thoại vĩ đại đều bắt đầu từ một khoảnh khắc tưởng chừng bình dị nhất...”`,
            narration: b.description || 'Bối cảnh thế giới mở ra đầy kịch tính với những bí ẩn chưa lời giải.',
          },
          {
            panelTitle: 'Khung Tranh 02 — Cuộc Gặp Gỡ Bất Ngờ',
            sfx: 'ザッ! (VỤT QUA)',
            image: b.cover_image,
            caption: 'Góc máy cận cảnh ánh mắt kiên định của nhân vật chính',
            dialogue: `“Dù phía trước có là thử thách khắc nghiệt đến đâu, ta cũng tuyệt đối không lùi bước!”`,
            narration: 'Bầu không khí đột ngột căng thẳng khi luồng áp lực vô hình bao trùm toàn bộ khu vực.',
          },
          {
            panelTitle: 'Khung Tranh 03 — Lời Thề Khởi Hành',
            sfx: 'ゴゴゴ (UY ÁP)',
            image: b.cover_image,
            caption: 'Đại cảnh chân trời rực sáng mở ra hành trình mới',
            dialogue: `“Hãy nhớ lấy tên ta! Từ hôm nay, bánh xe vận mệnh chính thức chuyển động!”`,
            narration: 'Kết thúc Chương 1 — Hãy chuyển sang Chương 2 hoặc đặt mượn/mua bản in giấy sắc nét tại thư viện!',
          },
        ],
      },
      {
        num: 2,
        title: `Chương 2: Thức Tỉnh Sức Mạnh Tiềm Ẩn`,
        views: 85 + (b.id * 13) % 220,
        pages: [
          {
            panelTitle: 'Khung Tranh 01 — Đối Đầu Kẻ Mạnh',
            sfx: 'バキッ! (CHẤN ĐỘNG)',
            image: b.cover_image,
            caption: 'Đòn chạm trán đầu tiên làm rung chuyển mặt đất',
            dialogue: `“Tốc độ này... Không thể nào! Hắn đã vượt qua giới hạn của người thường rồi sao?!”`,
            narration: 'Từng đường nét mực đen trắng sắc sảo khắc họa pha giao tranh nghẹt thở.',
          },
          {
            panelTitle: 'Khung Tranh 02 — Khoảnh Khắc Bứt Phá',
            sfx: 'カッ!! (BÙNG NỔ)',
            image: b.cover_image,
            caption: 'Luồng năng lượng bộc phát trong thời khắc sinh tử',
            dialogue: `“Vì đồng đội đang đặt trọn niềm tin... Ta không được phép ngã xuống tại đây!”`,
            narration: 'Một sức mạnh cổ xưa thức tỉnh, đảo ngược hoàn toàn cục diện trận đấu.',
          },
          {
            panelTitle: 'Khung Tranh 03 — Dư Âm Chiến Thắng',
            sfx: 'フッ... (TĨNH LẶNG)',
            image: b.cover_image,
            caption: 'Ánh bình minh chiếu rọi sau cơn bão lớn',
            dialogue: `“Đây mới chỉ là khởi đầu thôi. Kẻ đứng sau màn đêm vẫn đang chờ chúng ta.”`,
            narration: 'Kết thúc Chương 2 — Đọc tiếp Chương 3 để khám phá cao trào!',
          },
        ],
      },
      {
        num: 3,
        title: `Chương 3: Cao Trào Đại Chiến (Bản Đọc Thử Cuối)`,
        views: 64 + (b.id * 11) % 180,
        pages: [
          {
            panelTitle: 'Khung Tranh 01 — Tập Hợp Chiến Tuyến',
            sfx: 'ズズズ (HỘI TỤ)',
            image: b.cover_image,
            caption: 'Những gương mặt chủ chốt cùng xuất hiện trên khung tranh đôi (Double Spread)',
            dialogue: `“Tất cả đã sẵn sàng chưa? Trận chiến này sẽ quyết định vận mệnh của cả thế giới!”`,
            narration: 'Khung tranh đôi hoành tráng nhất tập truyện với chi tiết cực kỳ tỉ mỉ từ tác giả ' + (b.author || ''),
          },
          {
            panelTitle: 'Khung Tranh 02 — Tuyệt Kỹ Tối Thượng',
            sfx: 'ドォォン!! (ĐẠI BẠO PHÁT)',
            image: b.cover_image,
            caption: 'Chiêu thức đặc trưng làm nên thương hiệu của bộ Manga',
            dialogue: `“HÃY ĐÓN NHẬN ĐÒN TẤN CÔNG TOÀN LỰC CỦA TA — KẾT THÚC ĐI!!”`,
            narration: 'Bạn vừa đọc hết 3 chương đọc thử trực tuyến! Hãy Mượn Sách hoặc Mua Bản Giấy Bìa Rời để thưởng thức trọn bộ.',
          },
        ],
      },
    ];

    for (const c of chapters) {
      insChap.run(b.id, c.num, c.title, JSON.stringify(c.pages), c.views);
    }
  }
  console.log(`✓ Seeded ${allBooks.length * 3} Manga chapters across ${allBooks.length} books.`);
}

// 7. Create & Seed Dynamic Release Schedules
db.prepare(`
  CREATE TABLE IF NOT EXISTS release_schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_id INTEGER NOT NULL,
    day_name TEXT NOT NULL,
    badge TEXT,
    book_id INTEGER NOT NULL,
    chapter_label TEXT NOT NULL,
    release_time TEXT DEFAULT '09:00',
    is_hot INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT,
    updated_at TEXT
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS schedule_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    schedule_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL,
    created_at TEXT,
    UNIQUE(user_id, schedule_id)
  )
`).run();

if (db.prepare('SELECT COUNT(*) AS cnt FROM release_schedules').get().cnt === 0) {
  const INITIAL_SCHEDULES = [
    { day_id: 2, day_name: 'Thứ Hai', badge: 'Đại Hải Trình', book_id: 18, chapter_label: 'Chap Mới & Tập Tái Bản', time: '09:00', hot: 1 },
    { day_id: 2, day_name: 'Thứ Hai', badge: 'Đại Hải Trình', book_id: 2, chapter_label: 'Tập Đặc Biệt Bóng Rổ', time: '14:30', hot: 0 },
    { day_id: 3, day_name: 'Thứ Ba', badge: 'Chiến Binh Quỷ', book_id: 10, chapter_label: 'Chương Mới - Quỷ Cưa', time: '10:00', hot: 1 },
    { day_id: 3, day_name: 'Thứ Ba', badge: 'Chiến Binh Quỷ', book_id: 39, chapter_label: 'Lãnh Địa Sukuna', time: '16:00', hot: 1 },
    { day_id: 4, day_name: 'Thứ Tư', badge: 'Đấu Trí Siêu Nhiên', book_id: 37, chapter_label: 'Cuốn Sổ Thiên Mệnh', time: '11:00', hot: 1 },
    { day_id: 4, day_name: 'Thứ Tư', badge: 'Đấu Trí Siêu Nhiên', book_id: 8, chapter_label: 'Ngạ Quỷ Tokyo Tái Bản', time: '15:00', hot: 0 },
    { day_id: 5, day_name: 'Thứ Năm', badge: 'Huyền Thoại Shonen', book_id: 34, chapter_label: 'Đại Chiến Nhẫn Giả', time: '08:30', hot: 1 },
    { day_id: 5, day_name: 'Thứ Năm', badge: 'Huyền Thoại Shonen', book_id: 1, chapter_label: 'Huyết Chiến Ngàn Năm', time: '14:00', hot: 1 },
    { day_id: 5, day_name: 'Thứ Năm', badge: 'Huyền Thoại Shonen', book_id: 11, chapter_label: 'Giả Kim Thuật Fullcolor', time: '19:00', hot: 0 },
    { day_id: 6, day_name: 'Thứ Sáu', badge: 'Siêu Anh Hùng & Thể Thao', book_id: 9, chapter_label: 'Học Viện Anh Hùng Plus Ultra', time: '10:30', hot: 1 },
    { day_id: 6, day_name: 'Thứ Sáu', badge: 'Siêu Anh Hùng & Thể Thao', book_id: 7, chapter_label: 'Trận Quyết Đấu Karasuno', time: '16:30', hot: 0 },
    { day_id: 6, day_name: 'Thứ Sáu', badge: 'Siêu Anh Hùng & Thể Thao', book_id: 3, chapter_label: 'Lục Địa Đen Trở Lại', time: '20:00', hot: 1 },
    { day_id: 7, day_name: 'Thứ Bảy', badge: 'Kỳ Ảo & Gia Đình', book_id: 38, chapter_label: 'Gia Đình Forger Đi Học', time: '09:00', hot: 1 },
    { day_id: 7, day_name: 'Thứ Bảy', badge: 'Kỳ Ảo & Gia Đình', book_id: 35, chapter_label: 'Vô Hạn Thành Đại Chiến', time: '15:00', hot: 1 },
    { day_id: 7, day_name: 'Thứ Bảy', badge: 'Kỳ Ảo & Gia Đình', book_id: 13, chapter_label: 'Ấn Bản Minh Họa Màu', time: '19:30', hot: 0 },
    { day_id: 8, day_name: 'Chủ Nhật', badge: 'Kinh Điển Mọi Thời Đại', book_id: 33, chapter_label: 'Dragon Ball Super Tập Mới', time: '09:30', hot: 1 },
    { day_id: 8, day_name: 'Chủ Nhật', badge: 'Kinh Điển Mọi Thời Đại', book_id: 17, chapter_label: 'Hồ Sơ Áo Đen Đặc Biệt', time: '14:00', hot: 1 },
    { day_id: 8, day_name: 'Chủ Nhật', badge: 'Kinh Điển Mọi Thời Đại', book_id: 16, chapter_label: 'Bảo Bối Tương Lai Tuyển Tập', time: '17:00', hot: 0 },
    { day_id: 8, day_name: 'Chủ Nhật', badge: 'Kinh Điển Mọi Thời Đại', book_id: 36, chapter_label: 'Đại Địa Chấn Kết Cục', time: '21:00', hot: 1 },
  ];

  const insSched = db.prepare(`
    INSERT INTO release_schedules (day_id, day_name, badge, book_id, chapter_label, release_time, is_hot, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))
  `);
  for (const s of INITIAL_SCHEDULES) {
    insSched.run(s.day_id, s.day_name, s.badge, s.book_id, s.chapter_label, s.time, s.hot);
  }
  console.log(`✓ Seeded ${INITIAL_SCHEDULES.length} dynamic release schedule entries.`);
}

console.log('✅ Advanced features database migration & seeding completed successfully!');
