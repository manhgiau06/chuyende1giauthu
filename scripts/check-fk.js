const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');

const nonMangaIds = [4, 5, 6, 12, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
console.log('Non-manga book IDs to check:', nonMangaIds);

for (const id of nonMangaIds) {
  const copies = db.prepare('SELECT count(*) as c FROM book_copies WHERE book_id = ?').get(id).c;
  const inv = db.prepare('SELECT count(*) as c FROM book_inventories WHERE book_id = ?').get(id).c;
  const reviews = db.prepare('SELECT count(*) as c FROM book_reviews WHERE book_id = ?').get(id).c;
  const wish = db.prepare('SELECT count(*) as c FROM wishlists WHERE book_id = ?').get(id).c;
  const orders = db.prepare('SELECT count(*) as c FROM order_items WHERE book_id = ?').get(id).c;
  console.log(`Book ${id}: copies=${copies}, inv=${inv}, reviews=${reviews}, wish=${wish}, orders=${orders}`);
}
