import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { formatAssetUrl } from '@/lib/chat';
import { ensureP1Schema, VALID_SHELF_STATUSES, SHELF_STATUS_META } from '@/lib/p1Features';

const MAX_PREVIEW_PAGES = 20;

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const { searchParams } = new URL(request.url);
    const filterBookId = Number(searchParams.get('book_id') || 0);

    if (filterBookId > 0) {
      const [shelfRow, histRow] = await Promise.all([
        queryOne('SELECT status, note, updated_at FROM user_bookshelf WHERE user_id = ? AND book_id = ? LIMIT 1', [
          user.id,
          filterBookId,
        ]),
        queryOne(
          'SELECT chapter_number, page_index, updated_at FROM user_reading_progress WHERE user_id = ? AND book_id = ? LIMIT 1',
          [user.id, filterBookId]
        ),
      ]);
      return NextResponse.json({
        book_id: filterBookId,
        status: shelfRow?.status || null,
        note: shelfRow?.note || '',
        progress: histRow
          ? {
              chapter_number: Number(histRow.chapter_number || 1),
              page_index: Number(histRow.page_index || 0),
              updated_at: histRow.updated_at,
            }
          : null,
      });
    }

    const [shelfRows, historyRows] = await Promise.all([
      query(
        `SELECT ub.id, ub.book_id, ub.status, ub.note, ub.updated_at,
                b.title, b.author, b.cover_image, b.sale_price, b.is_salable, b.is_borrowable,
                c.name AS category_name,
                urp.chapter_number, urp.page_index
         FROM user_bookshelf ub
         JOIN books b ON b.id = ub.book_id
         LEFT JOIN categories c ON c.id = b.category_id
         LEFT JOIN user_reading_progress urp ON urp.user_id = ub.user_id AND urp.book_id = ub.book_id
         WHERE ub.user_id = ?
         ORDER BY ub.updated_at DESC, ub.id DESC`,
        [user.id]
      ),
      query(
        `SELECT urp.id, urp.book_id, urp.chapter_number, urp.page_index, urp.updated_at,
                b.title, b.author, b.cover_image, b.sale_price,
                c.name AS category_name,
                ub.status AS shelf_status
         FROM user_reading_progress urp
         JOIN books b ON b.id = urp.book_id
         LEFT JOIN categories c ON c.id = b.category_id
         LEFT JOIN user_bookshelf ub ON ub.user_id = urp.user_id AND ub.book_id = urp.book_id
         WHERE urp.user_id = ?
         ORDER BY urp.updated_at DESC, urp.id DESC
         LIMIT 30`,
        [user.id]
      ),
    ]);

    const shelf_items = shelfRows.map((r) => {
      const pageIdx = r.page_index !== null && r.page_index !== undefined ? Number(r.page_index) : null;
      return {
        id: Number(r.id),
        book_id: Number(r.book_id),
        status: r.status,
        note: r.note || '',
        updated_at: r.updated_at,
        title: r.title,
        author: r.author || '',
        cover_image: formatAssetUrl(r.cover_image),
        sale_price: Number(r.sale_price || 0),
        is_salable: Boolean(r.is_salable),
        is_borrowable: Boolean(r.is_borrowable),
        category_name: r.category_name || 'Manga',
        chapter_number: Number(r.chapter_number || 1),
        page_index: pageIdx,
        progress_percent:
          pageIdx !== null ? Math.min(100, Math.round(((pageIdx + 1) / MAX_PREVIEW_PAGES) * 100)) : 0,
      };
    });

    const reading_history = historyRows.map((r) => {
      const pageIdx = Math.max(0, Number(r.page_index || 0));
      return {
        id: Number(r.id),
        book_id: Number(r.book_id),
        title: r.title,
        author: r.author || '',
        cover_image: formatAssetUrl(r.cover_image),
        sale_price: Number(r.sale_price || 0),
        category_name: r.category_name || 'Manga',
        chapter_number: Number(r.chapter_number || 1),
        page_index: pageIdx,
        total_pages: MAX_PREVIEW_PAGES,
        progress_percent: Math.min(100, Math.round(((pageIdx + 1) / MAX_PREVIEW_PAGES) * 100)),
        shelf_status: r.shelf_status || null,
        updated_at: r.updated_at,
      };
    });

    const counts = {
      all: shelf_items.length,
      reading: shelf_items.filter((i) => i.status === 'reading').length,
      plan_to_read: shelf_items.filter((i) => i.status === 'plan_to_read').length,
      completed: shelf_items.filter((i) => i.status === 'completed').length,
      favorite_collect: shelf_items.filter((i) => i.status === 'favorite_collect').length,
    };

    return NextResponse.json({
      statuses: SHELF_STATUS_META,
      counts,
      shelf_items,
      reading_history,
      latest_reading: reading_history[0] || null,
    });
  } catch (err) {
    console.error('Bookshelf GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải tủ kệ và lịch sử đọc: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const { data } = await parseRequestData(request);
    const bookId = Number(data?.book_id || 0);
    const status = String(data?.status || '').trim();
    const note = data?.note !== undefined ? String(data.note || '').trim().slice(0, 255) : null;

    if (!Number.isInteger(bookId) || bookId <= 0) {
      return NextResponse.json({ message: 'Mã đầu sách không hợp lệ.' }, { status: 422 });
    }

    if (status === 'none' || status === '') {
      await query('DELETE FROM user_bookshelf WHERE user_id = ? AND book_id = ?', [user.id, bookId]);
      return NextResponse.json({
        success: true,
        book_id: bookId,
        status: null,
        message: 'Đã gỡ truyện khỏi Tủ Kệ Cá Nhân.',
      });
    }

    if (!VALID_SHELF_STATUSES.includes(status)) {
      return NextResponse.json({ message: 'Trạng thái kệ không hợp lệ.' }, { status: 422 });
    }

    const book = await queryOne('SELECT id, title FROM books WHERE id = ? LIMIT 1', [bookId]);
    if (!book) {
      return NextResponse.json({ message: 'Không tìm thấy đầu sách.' }, { status: 404 });
    }

    const now = new Date();
    await query(
      `INSERT INTO user_bookshelf (user_id, book_id, status, note, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE status = VALUES(status), note = COALESCE(VALUES(note), note), updated_at = VALUES(updated_at)`,
      [user.id, bookId, status, note, now, now]
    );

    const meta = SHELF_STATUS_META[status];
    return NextResponse.json({
      success: true,
      book_id: bookId,
      status,
      message: `Đã xếp "${book.title}" vào kệ [${meta.label}]!`,
    });
  } catch (err) {
    console.error('Bookshelf POST error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật tủ kệ: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const { searchParams } = new URL(request.url);
    const bookId = Number(searchParams.get('book_id') || 0);
    const historyBookId = Number(searchParams.get('history_book_id') || 0);

    if (historyBookId > 0) {
      await query('DELETE FROM user_reading_progress WHERE user_id = ? AND book_id = ?', [user.id, historyBookId]);
      return NextResponse.json({ success: true, message: 'Đã xóa mục khỏi lịch sử đọc.' });
    }

    if (bookId > 0) {
      await query('DELETE FROM user_bookshelf WHERE user_id = ? AND book_id = ?', [user.id, bookId]);
      return NextResponse.json({ success: true, message: 'Đã gỡ sách khỏi Tủ Kệ.' });
    }

    return NextResponse.json({ message: 'Thiếu tham số book_id hoặc history_book_id.' }, { status: 400 });
  } catch (err) {
    console.error('Bookshelf DELETE error:', err);
    return NextResponse.json({ message: 'Lỗi xóa dữ liệu kệ sách: ' + err.message }, { status: 500 });
  }
}
