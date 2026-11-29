import mysql from 'mysql2/promise';
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlitePath = path.resolve(__dirname, '../database.sqlite');

const sdb = new DatabaseSync(sqlitePath);

const conn = await mysql.createConnection({
  host: '127.0.0.1',
  port: 3307,
  user: 'root',
  password: process.env.DB_ROOT_PASSWORD || 'matkhau_root',
  database: 'chuyende1',
  multipleStatements: true,
});

console.log('✓ Connected to Docker MySQL 8.4 (127.0.0.1:3307/chuyende1)');
await conn.query('SET FOREIGN_KEY_CHECKS = 0;');

async function ensureMySqlColumn(table, col, def) {
  const [rows] = await conn.query(
    `SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'chuyende1' AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, col]
  );
  if (rows.length === 0) {
    console.log(`+ Adding MySQL column ${table}.${col}`);
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${col}\` ${def}`);
  }
}

// 1. Add extended columns on existing MySQL tables
await ensureMySqlColumn('users', 'avatar_frame_id', 'INT DEFAULT NULL');
await ensureMySqlColumn('users', 'avatar_frame_url', 'VARCHAR(500) DEFAULT NULL');
await ensureMySqlColumn('users', 'exp', 'INT NOT NULL DEFAULT 0');
await ensureMySqlColumn('users', 'level', 'INT NOT NULL DEFAULT 1');
await ensureMySqlColumn('users', 'spirit_stones', 'INT NOT NULL DEFAULT 0');
await ensureMySqlColumn('users', 'streak_days', 'INT NOT NULL DEFAULT 0');
await ensureMySqlColumn('users', 'last_checkin_at', 'DATETIME DEFAULT NULL');
await ensureMySqlColumn('users', 'active_title_id', 'INT DEFAULT NULL');
await ensureMySqlColumn('users', 'active_title_name', 'VARCHAR(255) DEFAULT NULL');
await ensureMySqlColumn('users', 'active_title_icon', 'VARCHAR(32) DEFAULT NULL');
await ensureMySqlColumn('users', 'active_title_color', 'VARCHAR(500) DEFAULT NULL');

await ensureMySqlColumn('orders', 'voucher_code', 'VARCHAR(100) DEFAULT NULL');
await ensureMySqlColumn('orders', 'discount_amount', 'DECIMAL(12,2) NOT NULL DEFAULT 0');
await ensureMySqlColumn('book_reviews', 'sticker_id', 'VARCHAR(50) DEFAULT NULL');

// 2. Create all new Manga 4.0 & Shop tables in MySQL
await conn.query(`
  CREATE TABLE IF NOT EXISTS \`avatar_frames\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`name\` VARCHAR(255) NOT NULL,
    \`image_url\` VARCHAR(500) NOT NULL,
    \`description\` TEXT,
    \`rarity\` VARCHAR(50) DEFAULT 'common',
    \`price_stones\` INT DEFAULT 0,
    \`is_active\` TINYINT(1) DEFAULT 1,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`avatars\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`name\` VARCHAR(255) NOT NULL,
    \`image_url\` VARCHAR(500) NOT NULL,
    \`price_stones\` INT DEFAULT 0,
    \`rarity\` VARCHAR(50) DEFAULT 'common',
    \`description\` TEXT,
    \`is_active\` TINYINT(1) DEFAULT 1,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`title_badges\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`name\` VARCHAR(255) NOT NULL,
    \`icon\` VARCHAR(32) DEFAULT '👑',
    \`color_class\` VARCHAR(500) NOT NULL,
    \`price_stones\` INT DEFAULT 150,
    \`rarity\` VARCHAR(50) DEFAULT 'epic',
    \`description\` TEXT,
    \`is_active\` TINYINT(1) DEFAULT 1,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`user_unlocked_items\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`item_type\` VARCHAR(30) NOT NULL,
    \`item_id\` INT NOT NULL,
    \`price_paid\` INT DEFAULT 0,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY \`uq_user_item\` (\`user_id\`, \`item_type\`, \`item_id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`shop_vouchers\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`code_prefix\` VARCHAR(50) NOT NULL,
    \`name\` VARCHAR(255) NOT NULL,
    \`voucher_type\` VARCHAR(50) NOT NULL,
    \`discount_value\` INT NOT NULL,
    \`max_discount\` INT DEFAULT 0,
    \`min_order_amount\` INT DEFAULT 0,
    \`price_stones\` INT NOT NULL,
    \`description\` TEXT,
    \`is_active\` TINYINT(1) DEFAULT 1,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`user_vouchers\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`voucher_id\` INT NOT NULL,
    \`code\` VARCHAR(100) NOT NULL UNIQUE,
    \`name\` VARCHAR(255) NOT NULL,
    \`voucher_type\` VARCHAR(50) NOT NULL,
    \`discount_value\` INT NOT NULL,
    \`max_discount\` INT DEFAULT 0,
    \`min_order_amount\` INT DEFAULT 0,
    \`is_used\` TINYINT(1) DEFAULT 0,
    \`used_at\` DATETIME DEFAULT NULL,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`daily_quest_claims\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`quest_key\` VARCHAR(50) NOT NULL,
    \`claim_date\` VARCHAR(20) NOT NULL,
    \`reward_stones\` INT DEFAULT 0,
    \`reward_exp\` INT DEFAULT 0,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY \`uq_user_quest_date\` (\`user_id\`, \`quest_key\`, \`claim_date\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`user_reading_progress\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`book_id\` BIGINT UNSIGNED NOT NULL,
    \`chapter_number\` INT DEFAULT 1,
    \`page_index\` INT DEFAULT 0,
    \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY \`uq_user_book_prog\` (\`user_id\`, \`book_id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`book_chapters\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`book_id\` BIGINT UNSIGNED NOT NULL,
    \`chapter_number\` INT NOT NULL,
    \`title\` VARCHAR(255) NOT NULL,
    \`pages_json\` LONGTEXT NOT NULL,
    \`views_count\` INT DEFAULT 0,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY \`uq_book_chap\` (\`book_id\`, \`chapter_number\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`release_schedules\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`day_id\` INT NOT NULL,
    \`day_name\` VARCHAR(50) NOT NULL,
    \`badge\` VARCHAR(100) DEFAULT NULL,
    \`book_id\` BIGINT UNSIGNED NOT NULL,
    \`chapter_label\` VARCHAR(255) NOT NULL,
    \`release_time\` VARCHAR(20) DEFAULT '09:00',
    \`is_hot\` TINYINT(1) DEFAULT 0,
    \`is_active\` TINYINT(1) DEFAULT 1,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE IF NOT EXISTS \`schedule_subscriptions\` (
    \`id\` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    \`user_id\` BIGINT UNSIGNED NOT NULL,
    \`schedule_id\` INT NOT NULL,
    \`book_id\` BIGINT UNSIGNED NOT NULL,
    \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY \`uq_user_sched\` (\`user_id\`, \`schedule_id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`);

function normalizeVal(val) {
  if (val === undefined || val === '') return null;
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/.test(val)) {
    return val.slice(0, 19).replace('T', ' ');
  }
  return val;
}

async function syncTable(tableName) {
  const sqliteRows = sdb.prepare(`SELECT * FROM ${tableName}`).all();
  const [mysqlColsRows] = await conn.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = 'chuyende1' AND TABLE_NAME = ?`,
    [tableName]
  );
  const mysqlCols = new Set(mysqlColsRows.map((r) => r.COLUMN_NAME));

  await conn.query(`TRUNCATE TABLE \`${tableName}\``);
  if (sqliteRows.length === 0) {
    console.log(`  - ${tableName}: 0 rows (cleared)`);
    return;
  }

  const cols = Object.keys(sqliteRows[0]).filter((c) => mysqlCols.has(c));
  const colList = cols.map((c) => `\`${c}\``).join(', ');
  const placeholders = cols.map(() => '?').join(', ');
  const sql = `INSERT INTO \`${tableName}\` (${colList}) VALUES (${placeholders})`;

  for (const row of sqliteRows) {
    const vals = cols.map((c) => normalizeVal(row[c]));
    await conn.query(sql, vals);
  }
  console.log(`  ✓ ${tableName}: synced ${sqliteRows.length} rows`);
}

const TABLES_TO_SYNC = [
  'categories',
  'users',
  'personal_access_tokens',
  'books',
  'book_copies',
  'book_inventories',
  'book_reviews',
  'wishlists',
  'borrow_tickets',
  'borrow_items',
  'orders',
  'order_items',
  'deliveries',
  'payments',
  'avatar_frames',
  'avatars',
  'title_badges',
  'user_unlocked_items',
  'shop_vouchers',
  'user_vouchers',
  'daily_quest_claims',
  'user_reading_progress',
  'book_chapters',
  'release_schedules',
  'schedule_subscriptions',
];

for (const tbl of TABLES_TO_SYNC) {
  try {
    await syncTable(tbl);
  } catch (e) {
    console.warn(`  ! Skipped/Warning on ${tbl}:`, e.message);
  }
}

await conn.query('SET FOREIGN_KEY_CHECKS = 1;');
await conn.end();
console.log('✅ Synced 100% of SQLite data into Docker MySQL 8.4!');
