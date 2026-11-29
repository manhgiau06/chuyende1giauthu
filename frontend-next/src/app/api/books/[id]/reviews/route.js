import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const bookId = Number(id);

    const reviews = await query(
      `SELECT r.*, u.name AS reader_name, u.avatar_url AS reader_avatar, u.avatar_frame_url AS reader_frame,
              COALESCE(u.level, 1) AS reader_level,
              u.active_title_name AS reader_title_name,
              u.active_title_icon AS reader_title_icon,
              u.active_title_color AS reader_title_color
       FROM book_reviews r
       LEFT JOIN users u ON r.reader_id = u.id
       WHERE r.book_id = ?
       ORDER BY r.created_at DESC`,
      [bookId]
    );

    const formatted = reviews.map((r) => ({
      ...r,
      rating: Number(r.rating || 5),
      sticker_id: r.sticker_id || null,
      reader: {
        id: r.reader_id,
        name: r.reader_name || 'Độc giả',
        avatar_url: r.reader_avatar || null,
        avatar_frame_url: r.reader_frame || null,
        level: Number(r.reader_level || 1),
        active_title_name: r.reader_title_name || null,
        active_title_icon: r.reader_title_icon || null,
        active_title_color: r.reader_title_color || null,
      },
    }));

    const totalReviews = formatted.length;
    const avgRating =
      totalReviews > 0
        ? Math.round((formatted.reduce((sum, r) => sum + r.rating, 0) / totalReviews) * 10) / 10
        : 0;

    return NextResponse.json({
      reviews: formatted,
      avg_rating: avgRating,
      total_reviews: totalReviews,
    });
  } catch (err) {
    console.error('Reviews GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải đánh giá' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
    }

    const { id } = await params;
    const bookId = Number(id);
    const { data } = await parseRequestData(request);
    const rating = Math.min(5, Math.max(1, Number(data.rating || 5)));
    const comment = data.comment || null;
    const stickerId = data.sticker_id || null;
    const now = new Date();

    const existing = await queryOne(
      'SELECT id FROM book_reviews WHERE book_id = ? AND reader_id = ? LIMIT 1',
      [bookId, user.id]
    );

    let reviewId;
    let bonusMsg = '';
    if (existing) {
      await query(
        'UPDATE book_reviews SET rating = ?, comment = ?, sticker_id = ?, updated_at = ? WHERE id = ?',
        [rating, comment, stickerId, now, existing.id]
      );
      reviewId = existing.id;
    } else {
      const res = await query(
        `INSERT INTO book_reviews (book_id, reader_id, rating, comment, sticker_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [bookId, user.id, rating, comment, stickerId, now, now]
      );
      reviewId = res.insertId;

      // Award +20 EXP & +5 Spirit Stones for first review on a book
      const dbUser = await queryOne('SELECT exp, level, spirit_stones FROM users WHERE id = ? LIMIT 1', [user.id]);
      if (dbUser) {
        const newExp = Number(dbUser.exp || 0) + 20;
        const newLvl = Math.max(Number(dbUser.level || 1), Math.floor(newExp / 100) + 1);
        const newStones = Number(dbUser.spirit_stones || 0) + 5;
        await query('UPDATE users SET exp = ?, level = ?, spirit_stones = ?, updated_at = ? WHERE id = ?', [
          newExp,
          newLvl,
          newStones,
          now,
          user.id,
        ]);
        bonusMsg = ' (+20 EXP, +5 💎)';
      }
    }

    const review = await queryOne('SELECT * FROM book_reviews WHERE id = ? LIMIT 1', [reviewId]);
    const updatedUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);

    return NextResponse.json({
      message: `Cảm ơn bạn đã đánh giá truyện!${bonusMsg}`,
      user: formatUser(updatedUser),
      review: {
        ...review,
        reader: {
          id: user.id,
          name: user.name,
          avatar_url: user.avatar_url,
          avatar_frame_url: user.avatar_frame_url,
          level: updatedUser?.level || 1,
          active_title_name: updatedUser?.active_title_name || null,
          active_title_icon: updatedUser?.active_title_icon || null,
          active_title_color: updatedUser?.active_title_color || null,
        },
      },
    });
  } catch (err) {
    console.error('Reviews POST error:', err);
    return NextResponse.json({ message: 'Lỗi gửi đánh giá' }, { status: 500 });
  }
}
