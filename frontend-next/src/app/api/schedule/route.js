import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, requireAuth, requireRole, formatBookCover } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

const DAYS_META = [
  { day_id: 2, day_name: 'Thứ Hai', default_badge: 'Đại Hải Trình' },
  { day_id: 3, day_name: 'Thứ Ba', default_badge: 'Chiến Binh Quỷ' },
  { day_id: 4, day_name: 'Thứ Tư', default_badge: 'Đấu Trí Siêu Nhiên' },
  { day_id: 5, day_name: 'Thứ Năm', default_badge: 'Huyền Thoại Shonen' },
  { day_id: 6, day_name: 'Thứ Sáu', default_badge: 'Siêu Anh Hùng & Thể Thao' },
  { day_id: 7, day_name: 'Thứ Bảy', default_badge: 'Kỳ Ảo & Gia Đình' },
  { day_id: 8, day_name: 'Chủ Nhật', default_badge: 'Kinh Điển Mọi Thời Đại' },
];

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    const vnDay = new Date().getDay();
    const currentDayId = vnDay === 0 ? 8 : vnDay + 1;

    const rows = await query(`
      SELECT rs.*, b.title AS book_title, b.author AS book_author, b.cover_image, b.sale_price, b.description AS book_desc,
             COALESCE((SELECT COUNT(*) FROM book_copies cp WHERE cp.book_id = b.id AND cp.status = 'available'), 0) AS available_copies_count
      FROM release_schedules rs
      JOIN books b ON rs.book_id = b.id
      WHERE rs.is_active = 1
      ORDER BY rs.day_id ASC, rs.release_time ASC, rs.id ASC
    `);

    let subscribedIds = [];
    if (user) {
      const subs = await query('SELECT schedule_id FROM schedule_subscriptions WHERE user_id = ?', [user.id]);
      subscribedIds = subs.map((s) => Number(s.schedule_id));
    }

    const schedule = DAYS_META.map((dm) => {
      const dayRows = rows.filter((r) => Number(r.day_id) === dm.day_id);
      return {
        day_id: dm.day_id,
        day_name: dm.day_name,
        badge: dayRows[0]?.badge || dm.default_badge,
        mangas: dayRows.map((r) => ({
          schedule_id: r.id,
          id: r.book_id,
          title: r.book_title,
          author: r.book_author,
          sale_price: r.sale_price,
          description: r.book_desc,
          available_copies_count: Number(r.available_copies_count || 0),
          chapter: r.chapter_label,
          time: r.release_time || '09:00',
          hot: Boolean(r.is_hot),
          cover: formatBookCover(r.cover_image),
          cover_image: formatBookCover(r.cover_image),
          is_subscribed: subscribedIds.includes(Number(r.id)),
        })),
      };
    });

    return NextResponse.json({
      current_day_id: currentDayId,
      schedule,
    });
  } catch (err) {
    console.error('Schedule GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải lịch phát hành: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { data } = await parseRequestData(request);
    const action = data?.action || 'subscribe';

    if (action === 'subscribe') {
      const { user, errorResponse } = await requireAuth(request);
      if (errorResponse) return errorResponse;

      const scheduleId = Number(data?.schedule_id);
      const sched = await queryOne(
        `SELECT rs.*, b.title AS book_title FROM release_schedules rs JOIN books b ON rs.book_id = b.id WHERE rs.id = ? LIMIT 1`,
        [scheduleId]
      );
      if (!sched) {
        return NextResponse.json({ message: 'Lịch phát hành không tồn tại.' }, { status: 404 });
      }

      const existing = await queryOne(
        'SELECT id FROM schedule_subscriptions WHERE user_id = ? AND schedule_id = ? LIMIT 1',
        [user.id, scheduleId]
      );

      if (existing) {
        await query('DELETE FROM schedule_subscriptions WHERE id = ?', [existing.id]);
        return NextResponse.json({
          subscribed: false,
          message: `Đã tắt nhận thông báo cho [${sched.book_title}].`,
        });
      }

      const now = new Date().toISOString();
      await query(
        'INSERT INTO schedule_subscriptions (user_id, schedule_id, book_id, created_at) VALUES (?, ?, ?, ?)',
        [user.id, scheduleId, sched.book_id, now]
      );

      // Also push a confirmation system notification into notification_logs if table exists
      try {
        await query(
          `INSERT INTO notification_logs (recipient_id, recipient_email, subject, message, type, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'release_alert', 'sent', ?, ?)`,
          [
            user.id,
            user.email,
            `🔔 Đã bật nhắc lịch ra mắt: ${sched.book_title}`,
            `Hệ thống sẽ thông báo ngay khi [${sched.book_title} — ${sched.chapter_label}] lên kệ vào lúc ${sched.release_time} (${sched.day_name})!`,
            now,
            now,
          ]
        );
      } catch {}

      return NextResponse.json({
        subscribed: true,
        message: `🔔 Đã bật chuông báo ra mắt [${sched.book_title}] vào ${sched.release_time} ${sched.day_name}!`,
      });
    }

    if (action === 'create') {
      const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
      if (errorResponse) return errorResponse;

      const dayId = Math.min(8, Math.max(2, Number(data?.day_id || 2)));
      const dayMeta = DAYS_META.find((d) => d.day_id === dayId) || DAYS_META[0];
      const bookId = Number(data?.book_id);
      const chapterLabel = (data?.chapter_label || 'Tập Mới Ra Mắt').trim();
      const releaseTime = (data?.release_time || '09:00').trim();
      const isHot = data?.is_hot ? 1 : 0;
      const badge = (data?.badge || dayMeta.default_badge).trim();
      const now = new Date().toISOString();

      if (!bookId) {
        return NextResponse.json({ message: 'Vui lòng chọn bộ truyện.' }, { status: 422 });
      }

      await query(
        `INSERT INTO release_schedules (day_id, day_name, badge, book_id, chapter_label, release_time, is_hot, is_active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [dayId, dayMeta.day_name, badge, bookId, chapterLabel, releaseTime, isHot, now, now]
      );

      return NextResponse.json({
        success: true,
        message: 'Đã thêm lịch phát hành mới thành công!',
      });
    }

    if (action === 'delete') {
      const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
      if (errorResponse) return errorResponse;

      const scheduleId = Number(data?.schedule_id);
      await query('DELETE FROM schedule_subscriptions WHERE schedule_id = ?', [scheduleId]);
      await query('DELETE FROM release_schedules WHERE id = ?', [scheduleId]);

      return NextResponse.json({
        success: true,
        message: 'Đã xóa lịch phát hành!',
      });
    }

    return NextResponse.json({ message: 'Hành động không hợp lệ.' }, { status: 400 });
  } catch (err) {
    console.error('Schedule POST error:', err);
    return NextResponse.json({ message: 'Lỗi xử lý lịch phát hành: ' + err.message }, { status: 500 });
  }
}
