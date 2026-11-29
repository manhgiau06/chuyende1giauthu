const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');
console.log(db.prepare('PRAGMA table_info(users)').all());
