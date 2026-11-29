const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Connecting to database:', dbPath);
const db = new DatabaseSync(dbPath);

// 1. Create avatars table
db.prepare(`
  CREATE TABLE IF NOT EXISTS avatars (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    image_url TEXT NOT NULL,
    price_stones INTEGER DEFAULT 0,
    rarity TEXT DEFAULT 'common',
    description TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT,
    updated_at TEXT
  )
`).run();

// 2. Create user_unlocked_items table
db.prepare(`
  CREATE TABLE IF NOT EXISTS user_unlocked_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    item_type TEXT NOT NULL, -- 'frame' or 'avatar'
    item_id INTEGER NOT NULL,
    price_paid INTEGER DEFAULT 0,
    created_at TEXT,
    UNIQUE(user_id, item_type, item_id)
  )
`).run();

// 3. Add price_stones to avatar_frames if not exists
const frameCols = db.prepare('PRAGMA table_info(avatar_frames)').all().map(c => c.name);
if (!frameCols.includes('price_stones')) {
  console.log('Adding price_stones to avatar_frames...');
  db.prepare('ALTER TABLE avatar_frames ADD COLUMN price_stones INTEGER DEFAULT 150').run();
}

// 4. Update prices for frames
db.prepare("UPDATE avatar_frames SET price_stones = 350 WHERE id = 1").run(); // Thỏ Ngọc Cung Trăng
db.prepare("UPDATE avatar_frames SET price_stones = 500 WHERE id = 2").run(); // Kim Long Hoàng Gia
db.prepare("UPDATE avatar_frames SET price_stones = 250 WHERE id = 3").run(); // Haki Lửa
db.prepare("UPDATE avatar_frames SET price_stones = 150 WHERE id = 4").run(); // Phép Thuật Tinh Tú
db.prepare("UPDATE avatar_frames SET price_stones = 120 WHERE id = 5").run(); // Hoa Anh Đào Sakura

// 5. Seed avatars
db.prepare('DELETE FROM avatars').run();
const insertAvatar = db.prepare(`
  INSERT INTO avatars (id, name, image_url, price_stones, rarity, description, is_active, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))
`);

const AVATARS = [
  // Free / Default starters
  { id: 1, name: 'Độc Giả Thư Viện (Nam)', image: '/avatars/avatar-default-male.svg', price: 0, rarity: 'common', desc: 'Avatar mặc định cho thành viên thư viện yêu thích tri thức' },
  { id: 2, name: 'Độc Giả Thư Viện (Nữ)', image: '/avatars/avatar-default-female.svg', price: 0, rarity: 'common', desc: 'Avatar mặc định xinh xắn cho độc giả nữ chăm chỉ' },
  { id: 3, name: 'Mèo Thần Tri Thức', image: '/avatars/avatar-default-cat.svg', price: 0, rarity: 'common', desc: 'Linh vật mèo thư viện mang lại may mắn và thông thái' },

  // Premium Manga / Anime Avatars
  { id: 4, name: 'Monkey D. Luffy - Gear 5', image: '/covers/one-piece-1.jpg', price: 500, rarity: 'mythic', desc: 'Thần Mặt Trời Nika giải phóng tự do tuyệt đối, Vua Hải Tặc tương lai' },
  { id: 5, name: 'Son Goku - Bản Năng Vô Cực', image: '/covers/dragon-ball-1.png', price: 450, rarity: 'mythic', desc: 'Chiến binh Saiyan huyền thoại bảo vệ địa cầu và toàn thể vũ trụ' },
  { id: 6, name: 'Gojo Satoru - Vô Hạ Hạn', image: '/covers/jujutsu-kaisen-1.jpg', price: 400, rarity: 'mythic', desc: 'Chú thuật sư mạnh nhất thời hiện đại, Lục Nhãn vô tiền khoáng hậu' },
  { id: 7, name: 'Naruto Uzumaki - Lục Đạo', image: '/covers/naruto-1.jpg', price: 350, rarity: 'legendary', desc: 'Hokage Đệ Thất, anh hùng Làng Lá mang ý chí của Lửa bất diệt' },
  { id: 8, name: 'Ichigo Kurosaki - Bankai Tensa', image: '/covers/bleach-1.png', price: 300, rarity: 'legendary', desc: 'Đại diện Tử thần sở hữu thanh Zangetsu uy lực kinh hoàng' },
  { id: 9, name: 'Levi Ackerman - Binh Trưởng', image: '/covers/attack-on-titan-1.jpg', price: 300, rarity: 'legendary', desc: 'Chiến binh mạnh nhất nhân loại, lưỡi kiếm sắc bén hạ gục Titan' },
  { id: 10, name: 'Tanjiro Kamado - Hơi Thở Mặt Trời', image: '/covers/demon-slayer-1.jpg', price: 250, rarity: 'epic', desc: 'Kiếm sĩ diệt quỷ giàu lòng nhân ái, ngọn lửa kế thừa Hỏa Thần' },
  { id: 11, name: 'Denji - Quỷ Cưa Chainsaw', image: '/covers/chainsaw-man-1.jpg', price: 250, rarity: 'epic', desc: 'Thợ săn quỷ hoang dã với trái tim của Pochita kiêu hãnh' },
  { id: 12, name: 'Anya Forger - Siêu Năng Lực', image: '/covers/spy-family-1.jpg', price: 200, rarity: 'epic', desc: 'Cô bé đọc suy nghĩ siêu dễ thương với biểu cảm Waku Waku' },
  { id: 13, name: 'Edogawa Conan - Thám Tử Teeny', image: '/covers/conan-1.png', price: 180, rarity: 'rare', desc: 'Sự thật chỉ có một! Thám tử nhí lừng danh phá án bách phát bách trúng' },
  { id: 14, name: 'Doraemon - Chú Mèo Máy Diệu Kỳ', image: '/covers/doraemon-1.jpg', price: 180, rarity: 'rare', desc: 'Chú mèo máy thế kỷ 22 với chiếc túi thần kỳ chứa vạn bảo bối' },
  { id: 15, name: 'Hanamichi Sakuragi - Thiên Tài Bóng Rổ', image: '/covers/slam-dunk-1.png', price: 150, rarity: 'rare', desc: 'Vua bắt bóng bật bảng Shohoku với mái tóc đỏ rực lửa' },
  { id: 16, name: 'L Lawliet - Thám Tử Đấu Trí', image: '/covers/death-note-1.jpg', price: 200, rarity: 'epic', desc: 'Bộ óc thiên tài suy luận tối cao đối đầu với Cuốn Sổ Tử Thần' },
  { id: 17, name: 'Edward Elric - Giả Kim Thuật Sư Thép', image: '/covers/fullmetal-alchemist-1.jpg', price: 220, rarity: 'epic', desc: 'Thuật giả kim không cần vòng tròn ma thuật, tìm kiếm Hòn Đá Triết Gia' }
];

AVATARS.forEach(a => {
  insertAvatar.run(a.id, a.name, a.image, a.price, a.rarity, a.desc);
});

// 6. Give free items (price = 0) and the Moon Rabbit frame (sample) to admin and users
const users = db.prepare('SELECT id FROM users').all();
const insertUnlocked = db.prepare(`
  INSERT OR IGNORE INTO user_unlocked_items (user_id, item_type, item_id, price_paid, created_at)
  VALUES (?, ?, ?, 0, datetime('now'))
`);

users.forEach(u => {
  // Unlock free starter avatars (1, 2, 3)
  insertUnlocked.run(u.id, 'avatar', 1);
  insertUnlocked.run(u.id, 'avatar', 2);
  insertUnlocked.run(u.id, 'avatar', 3);
  // Unlock frame 1 (Moon rabbit) for admin & librarian
  insertUnlocked.run(u.id, 'frame', 1);
});

console.log('✅ Avatars and Shop tables successfully set up and seeded!');
console.log('Avatars count:', db.prepare('SELECT count(*) as c FROM avatars').get().c);
console.log('Frames count:', db.prepare('SELECT count(*) as c FROM avatar_frames').get().c);
