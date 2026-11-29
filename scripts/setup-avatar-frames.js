const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Opening database:', dbPath);
const db = new DatabaseSync(dbPath);

// 1. Create avatar_frames table
db.prepare(`
  CREATE TABLE IF NOT EXISTS avatar_frames (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    image_url TEXT NOT NULL,
    description TEXT,
    rarity TEXT DEFAULT 'common',
    is_active INTEGER DEFAULT 1,
    created_at TEXT,
    updated_at TEXT
  )
`).run();

// 2. Add columns to users table if not exist
const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
if (!userCols.includes('avatar_frame_id')) {
  console.log('Adding avatar_frame_id to users...');
  db.prepare('ALTER TABLE users ADD COLUMN avatar_frame_id INTEGER DEFAULT NULL').run();
}
if (!userCols.includes('avatar_frame_url')) {
  console.log('Adding avatar_frame_url to users...');
  db.prepare('ALTER TABLE users ADD COLUMN avatar_frame_url TEXT DEFAULT NULL').run();
}

// 3. Clear existing frames and seed default frames
db.prepare('DELETE FROM avatar_frames').run();
const insertFrame = db.prepare(`
  INSERT INTO avatar_frames (id, name, image_url, description, rarity, is_active, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
`);

insertFrame.run(
  1,
  'Thỏ Ngọc Cung Trăng',
  '/frames/frame-moon-rabbit.webp',
  'Mẫu khung viền Thỏ Ngọc ngắm trăng rằm, mây lành và hoa cúc vàng kim may mắn',
  'legendary',
  1
);

insertFrame.run(
  2,
  'Kim Long Hoàng Gia (Golden Dragon)',
  '/frames/frame-golden-dragon.svg',
  'Long uy hộ thể, ánh kim tỏa sáng quyền uy bậc nhất thư viện',
  'mythic',
  1
);

insertFrame.run(
  3,
  'Hào Quang Haki Lửa (Flame Aura)',
  '/frames/frame-flame-aura.svg',
  'Ngọn lửa chiến binh rực cháy nhiệt huyết manga Shonen',
  'epic',
  1
);

insertFrame.run(
  4,
  'Phép Thuật Tinh Tú (Celestial Magic)',
  '/frames/frame-celestial.svg',
  'Vòng tròn ma thuật ngàn sao của các phù thủy tối cao Hogwarts',
  'rare',
  1
);

insertFrame.run(
  5,
  'Hoa Anh Đào Sakura (Sakura Blossom)',
  '/frames/frame-sakura.svg',
  'Cánh hoa anh đào mùa xuân Nhật Bản lãng mạn thanh tao',
  'rare',
  1
);

// 4. Set the sample frame (Thỏ Ngọc Cung Trăng) for admin and thuthu by default so it shows immediately!
db.prepare(`
  UPDATE users 
  SET avatar_frame_id = 1, avatar_frame_url = '/frames/frame-moon-rabbit.webp'
  WHERE role IN ('admin', 'librarian')
`).run();

console.log('✅ Avatar frames table created and seeded successfully!');
console.log(db.prepare('SELECT * FROM avatar_frames').all());
