const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');
const books = db.prepare('SELECT id, title, author, category_id, cover_image FROM books').all();
console.log('Total books:', books.length);
books.forEach(b => {
  const isManga = b.cover_image && b.cover_image.startsWith('/covers/');
  console.log(`${b.id}: [${isManga ? 'MANGA/ANIME' : 'TEXT/UNSPLASH'}] "${b.title}" (Cat ${b.category_id})`);
});
