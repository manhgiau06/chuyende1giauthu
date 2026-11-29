import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, requireRole, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const bookId = Number(id);
    const user = await getAuthUser(request);

    const rows = await query(
      'SELECT * FROM book_chapters WHERE book_id = ? ORDER BY chapter_number ASC',
      [bookId]
    );

    let progress = null;
    if (user) {
      progress = await queryOne(
        'SELECT chapter_number, page_index, updated_at FROM user_reading_progress WHERE user_id = ? AND book_id = ? LIMIT 1',
        [user.id, bookId]
      );
    }

    const chapters = rows.map((r) => {
      let pages = [];
      try {
        pages = JSON.parse(r.pages_json || '[]');
      } catch {
        pages = [];
      }
      return {
        id: r.id,
        book_id: r.book_id,
        chapter_number: Number(r.chapter_number),
        title: r.title,
        views_count: Number(r.views_count || 0),
        pages,
      };
    });

    return NextResponse.json({
      chapters,
      progress,
    });
  } catch (err) {
    console.error('Chapters GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách chương truyện: ' + err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const bookId = Number(id);
    const { data } = await parseRequestData(request);
    const action = data?.action || 'progress';

    if (action === 'create_chapter') {
      const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
      if (errorResponse) return errorResponse;

      const chapNum = Math.max(1, Number(data?.chapter_number || 1));
      const title = (data?.title || `Chương ${chapNum}`).trim();
      const pages = Array.isArray(data?.pages) ? data.pages : [];
      const now = new Date().toISOString();

      await query(
        `INSERT INTO book_chapters (book_id, chapter_number, title, pages_json, views_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
        [bookId, chapNum, title, JSON.stringify(pages), now, now]
      );

      return NextResponse.json({
        success: true,
        message: `Đã đăng [${title}] thành công!`,
      });
    }

    // Default: record reading progress + views + reward once/day
    const chapNum = Math.max(1, Number(data?.chapter_number || 1));
    const pageIdx = Math.max(0, Number(data?.page_index || 0));

    await query(
      'UPDATE book_chapters SET views_count = COALESCE(views_count, 0) + 1 WHERE book_id = ? AND chapter_number = ?',
      [bookId, chapNum]
    );

    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ success: true });
    }

    const nowStr = new Date().toISOString();
    const todayStr = nowStr.slice(0, 10);

    // Check if user already read any chapter today for daily reading bonus
    const readTodayRow = await queryOne(
      `SELECT COUNT(*) AS cnt FROM user_reading_progress WHERE user_id = ? AND DATE_FORMAT(updated_at, '%Y-%m-%d') = ?`,
      [user.id, todayStr]
    );
    const isFirstReadToday = Number(readTodayRow?.cnt || 0) === 0;

    const existingProg = await queryOne(
      'SELECT id FROM user_reading_progress WHERE user_id = ? AND book_id = ? LIMIT 1',
      [user.id, bookId]
    );

    if (existingProg) {
      await query(
        'UPDATE user_reading_progress SET chapter_number = ?, page_index = ?, updated_at = ? WHERE id = ?',
        [chapNum, pageIdx, nowStr, existingProg.id]
      );
    } else {
      await query(
        'INSERT INTO user_reading_progress (user_id, book_id, chapter_number, page_index, updated_at) VALUES (?, ?, ?, ?, ?)',
        [user.id, bookId, chapNum, pageIdx, nowStr]
      );
    }

    let rewardMsg = null;
    let updatedUser = null;
    if (isFirstReadToday) {
      const dbUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
      if (dbUser) {
        const newExp = Number(dbUser.exp || 0) + 15;
        const newLvl = Math.max(Number(dbUser.level || 1), Math.floor(newExp / 100) + 1);
        const newStones = Number(dbUser.spirit_stones || 0) + 5;
        await query(
          'UPDATE users SET exp = ?, level = ?, spirit_stones = ?, updated_at = ? WHERE id = ?',
          [newExp, newLvl, newStones, nowStr, user.id]
        );
        const refreshed = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
        updatedUser = formatUser(refreshed);
        rewardMsg = '✨ Thưởng đọc chương đầu trong ngày: +15 EXP, +5 💎 (Đã mở khóa Nhiệm Vụ Đọc Chương!)';
      }
    }

    return NextResponse.json({
      success: true,
      reward_message: rewardMsg,
      user: updatedUser,
    });
  } catch (err) {
    console.error('Chapters POST error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật chương đọc: ' + err.message }, { status: 500 });
  }
}
