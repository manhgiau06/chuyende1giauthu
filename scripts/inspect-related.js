const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');

console.log('--- REVIEWS ---');
console.log(db.prepare('SELECT * FROM book_reviews').all());

console.log('--- BORROW ITEMS ---');
console.log(db.prepare('SELECT bi.*, bc.book_id, b.title FROM borrow_items bi LEFT JOIN book_copies bc ON bi.book_copy_id = bc.id LEFT JOIN books b ON bc.book_id = b.id').all());

console.log('--- ORDER ITEMS ---');
console.log(db.prepare('SELECT oi.*, b.title FROM order_items oi LEFT JOIN books b ON oi.book_id = b.id').all());

console.log('--- WISHLISTS ---');
console.log(db.prepare('SELECT w.*, b.title FROM wishlists w LEFT JOIN books b ON w.book_id = b.id').all());

console.log('--- EMAIL LOGS ---');
console.log(db.prepare('SELECT id, to_email, subject FROM email_logs').all());
