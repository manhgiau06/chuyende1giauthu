const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Connecting to database:', dbPath);
const db = new DatabaseSync(dbPath);

const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);

const newCols = [
  { name: 'exp', type: 'INTEGER DEFAULT 150' },
  { name: 'level', type: 'INTEGER DEFAULT 1' },
  { name: 'spirit_stones', type: 'INTEGER DEFAULT 100' },
  { name: 'streak_days', type: 'INTEGER DEFAULT 1' },
  { name: 'last_checkin_at', type: 'TEXT DEFAULT NULL' },
];

newCols.forEach(col => {
  if (!userCols.includes(col.name)) {
    console.log(`Adding ${col.name} to users table...`);
    db.prepare(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`).run();
  }
});

// Update initial exp/level for users
db.prepare(`
  UPDATE users 
  SET exp = CASE 
    WHEN role = 'admin' THEN 2500 
    WHEN role = 'librarian' THEN 1600 
    ELSE 350 
  END,
  level = CASE 
    WHEN role = 'admin' THEN 25 
    WHEN role = 'librarian' THEN 16 
    ELSE 3 
  END,
  spirit_stones = CASE 
    WHEN role = 'admin' THEN 888 
    WHEN role = 'librarian' THEN 500 
    ELSE 150 
  END
`).run();

console.log('Users updated with gamification columns:');
console.log(db.prepare('SELECT id, name, role, exp, level, spirit_stones, streak_days, last_checkin_at FROM users').all());
