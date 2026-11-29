const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve(__dirname, '../frontend-next/database.sqlite');
console.log('Opening database:', dbPath);
const db = new DatabaseSync(dbPath);

const nonMangaIds = [4, 5, 6, 12, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];

console.log('1. Deleting non-truyen copies, inventories, wishlists, reviews...');
db.prepare(`DELETE FROM book_copies WHERE book_id IN (${nonMangaIds.join(',')})`).run();
db.prepare(`DELETE FROM book_inventories WHERE book_id IN (${nonMangaIds.join(',')})`).run();
db.prepare(`DELETE FROM wishlists WHERE book_id IN (${nonMangaIds.join(',')})`).run();
db.prepare(`DELETE FROM book_reviews WHERE book_id IN (${nonMangaIds.join(',')})`).run();

console.log('2. Deleting non-truyen books...');
db.prepare(`DELETE FROM books WHERE id IN (${nonMangaIds.join(',')})`).run();

console.log('3. Updating Conan (17) and Death Note (37) to Category 9 (Truyện Trinh Thám & Đấu Trí)...');
db.prepare('UPDATE books SET category_id = 9 WHERE id IN (17, 37)').run();

console.log('4. Deleting empty/non-manga categories (Cat 2 & 5)...');
db.prepare('DELETE FROM categories WHERE id IN (2, 5)').run();

console.log('5. Updating category names to pure Manga / Comic genres...');
db.prepare(`UPDATE categories SET name = 'Truyện Trinh Thám & Đấu Trí' WHERE id = 9`).run();

console.log('6. Cleaning junk email logs and non-truyen test emails...');
db.prepare(`DELETE FROM email_logs WHERE content LIKE '%memaybeo%' OR content LIKE '%Công nghệ thông tin%' OR subject = 'hello' OR content LIKE '%xxx%' OR content LIKE '%rrr%'`).run();

console.log('7. Cleaning dangling borrow records...');
db.prepare(`DELETE FROM borrow_items WHERE book_copy_id NOT IN (SELECT id FROM book_copies)`).run();
db.prepare(`DELETE FROM borrow_tickets WHERE id NOT IN (SELECT borrow_ticket_id FROM borrow_items)`).run();

console.log('8. Refreshing reviews with genuine manga reviews...');
db.prepare('DELETE FROM book_reviews').run();
const insertReview = db.prepare(`
  INSERT INTO book_reviews (book_id, reader_id, rating, comment, created_at, updated_at)
  VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
`);
insertReview.run(1, 3, 5, 'Bộ manga Shonen kinh điển, kiếm thuật và Bankai của Ichigo quá ngầu!');
insertReview.run(18, 4, 5, 'Bộ truyện tranh số 1 hành tinh! Chuyến ra khơi phiêu lưu của băng Mũ Rơm luôn mang lại cảm xúc mãnh liệt.');
insertReview.run(33, 5, 5, 'Tuổi thơ dữ dội với 7 Viên Ngọc Rồng và Son Goku, hình ảnh in rõ nét, đọc rất thích!');
insertReview.run(17, 3, 5, 'Manga trinh thám đỉnh cao, từng vụ án đều cuốn hút và logic từ đầu đến cuối.');
insertReview.run(7, 4, 5, 'Haikyu!! truyền cảm hứng thanh xuân và nhiệt huyết thể thao bóng chuyền cực đỉnh!');
insertReview.run(34, 5, 5, 'Huyền thoại Làng Lá Naruto, bài học về tình bạn, ý chí kiên định không bao giờ từ bỏ.');

console.log('\n--- VERIFICATION ---');
const remainingBooks = db.prepare('SELECT id, title, author, category_id, cover_image FROM books ORDER BY id ASC').all();
console.log(`Remaining books count: ${remainingBooks.length} (100% Manga & Truyện)`);
remainingBooks.forEach(b => {
  console.log(`- [#${b.id}] "${b.title}" (${b.author}) | Bìa: ${b.cover_image}`);
});

const remainingCats = db.prepare('SELECT id, name, description FROM categories ORDER BY id ASC').all();
console.log(`\nRemaining categories (${remainingCats.length}):`);
remainingCats.forEach(c => {
  const count = db.prepare('SELECT count(*) as count FROM books WHERE category_id = ?').get(c.id).count;
  console.log(`- Cat ${c.id}: ${c.name} (${count} truyện)`);
});
