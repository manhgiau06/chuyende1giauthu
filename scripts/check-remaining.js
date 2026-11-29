const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');

const nonMangaIds = [4, 5, 6, 12, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
const remaining = db.prepare(`SELECT id, title, author, category_id, cover_image FROM books WHERE id NOT IN (${nonMangaIds.join(',')})`).all();

console.log('Remaining books count:', remaining.length);
console.log(remaining);
