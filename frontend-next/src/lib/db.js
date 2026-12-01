import mysql from 'mysql2/promise';
import path from 'path';
import fs from 'fs';

const globalForDb = globalThis;

export class HttpError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.status = status;
  }
}

const resolvedHost =
  !process.env.DB_HOST || process.env.DB_HOST === 'localhost' || process.env.DB_HOST === '::1'
    ? '127.0.0.1'
    : process.env.DB_HOST;

// MySQL connection pool
export const pool =
  globalForDb.mysqlPoolV3 ||
  mysql.createPool({
    host: resolvedHost,
    port: Number(process.env.DB_PORT || 3307),
    user: process.env.DB_USER || process.env.DB_USERNAME || 'chuyende1_user',
    password: process.env.DB_PASSWORD ?? 'Matkhau@123',
    database: process.env.DB_NAME || process.env.DB_DATABASE || 'chuyende1',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true,
    connectTimeout: 2000,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.mysqlPoolV3 = pool;
}

// Fallback SQLite instance for environments without running MySQL (like Windows without Docker)
let sqliteDb = null;
let useSqliteFallback = false;

function getSqliteDb() {
  if (sqliteDb) return sqliteDb;

  const sqliteModule = eval("require('node:sqlite')");
  const { DatabaseSync } = sqliteModule;
  const dbPath = path.resolve(process.cwd(), 'database.sqlite');
  
  if (!fs.existsSync(dbPath)) {
    // If database.sqlite doesn't exist yet, run init-sqlite
    try {
      require(path.resolve(process.cwd(), 'scripts/init-sqlite.js'));
    } catch (e) {
      console.warn('Could not auto-run init-sqlite:', e.message);
    }
  }

  sqliteDb = new DatabaseSync(dbPath);
  
  // Register MySQL custom functions in SQLite
  try {
    sqliteDb.function('now', () => new Date().toISOString().slice(0, 19).replace('T', ' '));
    sqliteDb.function('concat', (...args) => args.join(''));
  } catch {}

  // Ensure new feature tables exist in SQLite fallback
  try {
    sqliteDb.exec(`
      CREATE TABLE IF NOT EXISTS book_maintenance_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_copy_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        librarian_id INTEGER DEFAULT NULL,
        action_type TEXT NOT NULL DEFAULT 'recover_cover',
        cover_type TEXT DEFAULT 'plastic_glossy',
        condition_before TEXT DEFAULT 'good',
        condition_after TEXT DEFAULT 'new',
        cost REAL NOT NULL DEFAULT 5000.00,
        notes TEXT,
        status TEXT NOT NULL DEFAULT 'in_progress',
        started_at TEXT DEFAULT CURRENT_TIMESTAMP,
        completed_at TEXT DEFAULT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS book_find_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reader_id INTEGER NOT NULL,
        book_title TEXT NOT NULL,
        author_or_publisher TEXT DEFAULT NULL,
        purpose TEXT NOT NULL DEFAULT 'both',
        description TEXT,
        contact_phone TEXT DEFAULT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        matched_book_id INTEGER DEFAULT NULL,
        librarian_id INTEGER DEFAULT NULL,
        librarian_note TEXT,
        notified_at TEXT DEFAULT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS password_otps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        email TEXT NOT NULL,
        otp_code TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        used_at TEXT DEFAULT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS lucky_wheel_spins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        spin_date TEXT NOT NULL,
        is_free INTEGER NOT NULL DEFAULT 1,
        cost_stones INTEGER NOT NULL DEFAULT 0,
        prize_key TEXT NOT NULL,
        prize_label TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch {}

  return sqliteDb;
}

let innoDbChecked = globalForDb.innoDbCheckedV3 || false;

async function checkDatabaseBackend() {
  if (useSqliteFallback) return;
  try {
    // Test MySQL connection with a quick ping
    const conn = await pool.getConnection();
    conn.release();
  } catch (err) {
    if (!useSqliteFallback) {
      console.log('>> MySQL server khong kha dung (ECONNREFUSED). Tu dong su dung co so du lieu SQLite noi bo (database.sqlite)!');
      useSqliteFallback = true;
    }
    return;
  }

  if (innoDbChecked) return;
  innoDbChecked = true;
  globalForDb.innoDbCheckedV3 = true;

  try {
    const dbName = process.env.DB_NAME || process.env.DB_DATABASE || 'chuyende1';

    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`book_maintenance_logs\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`book_copy_id\` bigint unsigned NOT NULL,
        \`book_id\` bigint unsigned NOT NULL,
        \`librarian_id\` bigint unsigned DEFAULT NULL,
        \`action_type\` varchar(50) NOT NULL DEFAULT 'recover_cover',
        \`cover_type\` varchar(50) DEFAULT 'plastic_glossy',
        \`condition_before\` varchar(30) DEFAULT 'good',
        \`condition_after\` varchar(30) DEFAULT 'new',
        \`cost\` decimal(12,2) NOT NULL DEFAULT '5000.00',
        \`notes\` text,
        \`status\` enum('in_progress','completed') NOT NULL DEFAULT 'in_progress',
        \`started_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
        \`completed_at\` timestamp NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        KEY \`idx_maint_copy\` (\`book_copy_id\`),
        KEY \`idx_maint_book\` (\`book_id\`),
        KEY \`idx_maint_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).catch(() => {});

    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`book_find_requests\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`reader_id\` bigint unsigned NOT NULL,
        \`book_title\` varchar(255) NOT NULL,
        \`author_or_publisher\` varchar(255) DEFAULT NULL,
        \`purpose\` enum('borrow','buy','both') NOT NULL DEFAULT 'both',
        \`description\` text,
        \`contact_phone\` varchar(50) DEFAULT NULL,
        \`status\` enum('pending','searching','found','unavailable') NOT NULL DEFAULT 'pending',
        \`matched_book_id\` bigint unsigned DEFAULT NULL,
        \`librarian_id\` bigint unsigned DEFAULT NULL,
        \`librarian_note\` text,
        \`notified_at\` timestamp NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        KEY \`idx_find_reader\` (\`reader_id\`),
        KEY \`idx_find_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).catch(() => {});

    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`password_otps\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`user_id\` bigint unsigned NOT NULL,
        \`email\` varchar(255) NOT NULL,
        \`otp_code\` varchar(12) NOT NULL,
        \`expires_at\` datetime NOT NULL,
        \`used_at\` datetime NULL DEFAULT NULL,
        \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        KEY \`idx_otp_email\` (\`email\`),
        KEY \`idx_otp_user\` (\`user_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).catch(() => {});

    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`lucky_wheel_spins\` (
        \`id\` bigint unsigned NOT NULL AUTO_INCREMENT,
        \`user_id\` bigint unsigned NOT NULL,
        \`spin_date\` varchar(20) NOT NULL,
        \`is_free\` tinyint(1) NOT NULL DEFAULT 1,
        \`cost_stones\` int NOT NULL DEFAULT 0,
        \`prize_key\` varchar(64) NOT NULL,
        \`prize_label\` varchar(180) NOT NULL,
        \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        KEY \`idx_wheel_user_date\` (\`user_id\`, \`spin_date\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).catch(() => {});

    const compositeIndexes = [
      ['book_copies', 'idx_book_copies_book_status', '(book_id, status)'],
      ['books', 'idx_books_cat_price', '(category_id, sale_price)'],
      ['borrow_tickets', 'idx_borrow_tickets_reader_status', '(reader_id, status)'],
      ['orders', 'idx_orders_reader_status', '(reader_id, order_status)'],
    ];
    for (const [table, idxName, cols] of compositeIndexes) {
      const [existing] = await pool.query(
        `SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ? LIMIT 1`,
        [dbName, table, idxName]
      );
      if (!existing || existing.length === 0) {
        await pool.query(`CREATE INDEX ${idxName} ON ${table} ${cols}`).catch(() => {});
      }
    }
  } catch {
    innoDbChecked = false;
    globalForDb.innoDbCheckedV3 = false;
  }
}

function normalizeSqlForSqlite(sql) {
  let s = sql.trim();
  // 1. Strip MySQL row-level lock clauses unsupported by SQLite
  s = s.replace(/\s+FOR\s+UPDATE\b/gi, '');
  s = s.replace(/\s+LOCK\s+IN\s+SHARE\s+MODE\b/gi, '');
  // 2. Translate DATE_FORMAT(col, 'fmt') -> strftime('fmt', col)
  s = s.replace(/DATE_FORMAT\(\s*([^,]+?)\s*,\s*'([^']+)'\s*\)/gi, (_, col, fmt) => {
    const sqliteFmt = fmt.replace(/%i/g, '%M').replace(/%s/g, '%S');
    return `strftime('${sqliteFmt}', ${col.trim()})`;
  });
  // 3. Translate NOW(), CURDATE() and GREATEST()
  s = s.replace(/\bNOW\(\)/gi, "datetime('now')");
  s = s.replace(/\bCURDATE\(\)/gi, "date('now')");
  s = s.replace(/\bGREATEST\(/gi, 'MAX(');
  return s;
}

function normalizeMysqlParams(params = []) {
  return params.map((p) => {
    if (p === undefined) return null;
    if (typeof p === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(p)) {
      return p.slice(0, 19).replace('T', ' ');
    }
    return p;
  });
}

let sqliteTxDepth = 0;

export async function query(sql, params = []) {
  await checkDatabaseBackend();

  if (useSqliteFallback) {
    const sdb = getSqliteDb();
    const cleanSql = normalizeSqlForSqlite(sql);
    const isSelect = /^SELECT\b/i.test(cleanSql) || /^PRAGMA\b/i.test(cleanSql);

    // Format params: replace undefined with null, convert Date to string
    const safeParams = params.map(p => {
      if (p === undefined) return null;
      if (p instanceof Date) return p.toISOString().slice(0, 19).replace('T', ' ');
      if (typeof p === 'boolean') return p ? 1 : 0;
      return p;
    });

    if (isSelect) {
      const stmt = sdb.prepare(cleanSql);
      const rows = stmt.all(...safeParams);
      return rows;
    } else {
      const stmt = sdb.prepare(cleanSql);
      const info = stmt.run(...safeParams);
      const res = [{
        insertId: Number(info.lastInsertRowid || 0),
        affectedRows: Number(info.changes || 0),
      }];
      res.insertId = Number(info.lastInsertRowid || 0);
      res.affectedRows = Number(info.changes || 0);
      return res;
    }
  }

  // MySQL query (normalize ISO string dates & undefined for MySQL 8.4 strict mode)
  const [rows] = await pool.query(sql, normalizeMysqlParams(params));
  return rows;
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}

export async function withTransaction(callback) {
  await checkDatabaseBackend();

  if (useSqliteFallback) {
    const sdb = getSqliteDb();
    const spName = `sp_${++sqliteTxDepth}`;
    const isOuter = sqliteTxDepth === 1;
    sdb.exec(isOuter ? 'BEGIN TRANSACTION;' : `SAVEPOINT ${spName};`);
    try {
      const tx = {
        query: async (sql, params = []) => query(sql, params),
        queryOne: async (sql, params = []) => queryOne(sql, params),
      };
      const result = await callback(tx);
      sdb.exec(isOuter ? 'COMMIT;' : `RELEASE SAVEPOINT ${spName};`);
      return result;
    } catch (err) {
      try {
        sdb.exec(isOuter ? 'ROLLBACK;' : `ROLLBACK TO SAVEPOINT ${spName};`);
      } catch {}
      throw err;
    } finally {
      sqliteTxDepth = Math.max(0, sqliteTxDepth - 1);
    }
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const tx = {
      query: async (sql, params = []) => {
        const [rows] = await conn.query(sql, normalizeMysqlParams(params));
        return rows;
      },
      queryOne: async (sql, params = []) => {
        const [rows] = await conn.query(sql, normalizeMysqlParams(params));
        return rows[0] || null;
      },
    };
    const result = await callback(tx);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getSystemConfig(key, defaultVal = null) {
  try {
    const row = await queryOne('SELECT `value` FROM system_configs WHERE `key` = ? LIMIT 1', [key]);
    return row ? row.value : defaultVal;
  } catch {
    return defaultVal;
  }
}

export default pool;
