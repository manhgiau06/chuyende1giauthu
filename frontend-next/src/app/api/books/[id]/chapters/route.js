import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, requireRole, formatUser } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';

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
    const { data, formData } = await parseRequestData(request);
    const action = data?.action || 'progress';

    if (action === 'save_chapter' || action === 'create_chapter') {
      const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
      if (errorResponse) return errorResponse;

      const chapNum = Math.max(1, Number(data?.chapter_number || 1));
      const title = (data?.title || `Chương ${chapNum}`).trim();

      let finalPages = [];
      if (data?.existing_pages_json) {
        try {
          const parsed = JSON.parse(data.existing_pages_json);
          if (Array.isArray(parsed)) finalPages = parsed;
        } catch {}
      } else if (Array.isArray(data?.pages)) {
        finalPages = data.pages;
      }

      // Handle newly uploaded page images (multiple files)
      if (formData) {
        const files = formData.getAll('page_files');
        for (const file of files) {
          if (file && typeof file !== 'string' && file.size > 0) {
            const savedUrl = await saveUploadedFile(file, 'chapters');
            if (savedUrl) {
              finalPages.push({
                pageType: 'manga_scan',
                pageNumber: finalPages.length + 1,
                panelTitle: `Trang ${finalPages.length + 1}`,
                image: savedUrl,
                caption: '',
              });
            }
          }
        }
      }

      // Re-index page numbers cleanly
      finalPages = finalPages.map((p, idx) => ({
        ...p,
        pageNumber: idx + 1,
      }));

      const now = new Date();
      const existing = await queryOne(
        'SELECT id, views_count FROM book_chapters WHERE book_id = ? AND chapter_number = ? LIMIT 1',
        [bookId, chapNum]
      );

      if (existing) {
        await query(
          'UPDATE book_chapters SET title = ?, pages_json = ?, updated_at = ? WHERE id = ?',
          [title, JSON.stringify(finalPages), now, existing.id]
        );
      } else {
        await query(
          `INSERT INTO book_chapters (book_id, chapter_number, title, pages_json, views_count, created_at, updated_at)
           VALUES (?, ?, ?, ?, 1, ?, ?)`,
          [bookId, chapNum, title, JSON.stringify(finalPages), now, now]
        );
      }

      return NextResponse.json({
        success: true,
        message: `Đã lưu [${title}] gồm ${finalPages.length} trang đọc thử thành công!`,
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

    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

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
        [chapNum, pageIdx, now, existingProg.id]
      );
    } else {
      await query(
        'INSERT INTO user_reading_progress (user_id, book_id, chapter_number, page_index, updated_at) VALUES (?, ?, ?, ?, ?)',
        [user.id, bookId, chapNum, pageIdx, now]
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
          [newExp, newLvl, newStones, now, user.id]
        );
        const refreshed = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
        updatedUser = formatUser(refreshed);
        rewardMsg = '✨ Thưởng đọc sách lật 3D đầu ngày: +15 EXP, +5 💎!';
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

export async function DELETE(request, { params }) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const bookId = Number(id);
    const { searchParams } = new URL(request.url);
    const chapNum = Number(searchParams.get('chapter_number') || 1);

    await query('DELETE FROM book_chapters WHERE book_id = ? AND chapter_number = ?', [bookId, chapNum]);
    return NextResponse.json({ success: true, message: `Đã xóa Chương ${chapNum}!` });
  } catch (err) {
    return NextResponse.json({ message: 'Lỗi xóa chương: ' + err.message }, { status: 500 });
  }
}
