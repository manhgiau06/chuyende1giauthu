const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
console.log('Tables:', tables.map(t => t.name));

for (const t of tables) {
  const count = db.prepare(`SELECT count(*) as c FROM "${t.name}"`).get();
  console.log(`Table ${t.name}: ${count.c} rows`);
}
