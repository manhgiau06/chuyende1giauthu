const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');

console.log('--- ALL BOOKS ---');
const books = db.prepare('SELECT id, title, author, category_id, cover_image FROM books ORDER BY id ASC').all();
books.forEach(b => console.log(`${b.id}: [Cat ${b.category_id}] "${b.title}" - ${b.author}`));

console.log('\n--- ALL CATEGORIES ---');
const cats = db.prepare('SELECT id, name, description FROM categories ORDER BY id ASC').all();
cats.forEach(c => console.log(`${c.id}: "${c.name}"`));
