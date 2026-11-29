const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('frontend-next/database.sqlite');

const nonMangaIds = [4, 5, 6, 12, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
const borrows = db.prepare(`
  SELECT bi.id, bi.borrow_ticket_id, bi.book_copy_id, bc.book_id
  FROM borrow_items bi
  JOIN book_copies bc ON bi.book_copy_id = bc.id
  WHERE bc.book_id IN (${nonMangaIds.join(',')})
`).all();
console.log('Borrows referencing non-manga:', borrows);

const danglingBorrows = db.prepare(`
  SELECT bi.id, bi.book_copy_id, bc.id as copy_exists
  FROM borrow_items bi
  LEFT JOIN book_copies bc ON bi.book_copy_id = bc.id
  WHERE bc.id IS NULL
`).all();
console.log('Dangling borrows:', danglingBorrows);
