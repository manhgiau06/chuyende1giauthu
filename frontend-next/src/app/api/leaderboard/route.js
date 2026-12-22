import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { formatUser, formatBookCover } from '@/lib/auth';
import { hydrateCharactersForUsers } from '@/lib/characterDefaults';

export async function GET() {
  try {
    const [cultivatorsRaw, wealthyRaw, mangasRaw] = await Promise.all([
      query(`
        SELECT u.id, u.name, u.role, u.avatar_url, u.avatar_frame_id, u.avatar_frame_url,
               COALESCE(u.level, 1) AS level,
               COALESCE(u.exp, 0) AS exp,
               COALESCE(u.spirit_stones, 0) AS spirit_stones,
               COALESCE(u.streak_days, 0) AS streak_days,
               u.active_title_name, u.active_title_icon, u.active_title_color,
               (SELECT COUNT(*) FROM user_unlocked_items ui WHERE ui.user_id = u.id) AS treasures_count
        FROM users u
        WHERE u.is_active = 1 AND u.role = 'reader'
        ORDER BY COALESCE(u.exp, 0) DESC, COALESCE(u.level, 1) DESC, u.id ASC
        LIMIT 10
      `),
      query(`
        SELECT u.id, u.name, u.role, u.avatar_url, u.avatar_frame_id, u.avatar_frame_url,
               COALESCE(u.level, 1) AS level,
               COALESCE(u.exp, 0) AS exp,
               COALESCE(u.spirit_stones, 0) AS spirit_stones,
               u.active_title_name, u.active_title_icon, u.active_title_color,
               COALESCE((SELECT SUM(price_paid) FROM user_unlocked_items ui WHERE ui.user_id = u.id), 0) AS stones_spent,
               (SELECT COUNT(*) FROM user_unlocked_items ui WHERE ui.user_id = u.id) AS treasures_count
        FROM users u
        WHERE u.is_active = 1 AND u.role = 'reader'
        ORDER BY (COALESCE(u.spirit_stones, 0) + COALESCE((SELECT SUM(price_paid) FROM user_unlocked_items ui WHERE ui.user_id = u.id), 0)) DESC, u.id ASC
        LIMIT 10
      `),
      query(`
        SELECT b.id, b.title, b.author, b.cover_image, b.sale_price, b.publisher, b.publish_year, b.description,
               c.name AS category_name,
               COALESCE((SELECT SUM(views_count) FROM book_chapters bc WHERE bc.book_id = b.id), 0) AS views_count,
               COALESCE((SELECT COUNT(*) FROM wishlists w WHERE w.book_id = b.id), 0) AS wishlist_count,
               COALESCE((SELECT COUNT(*) FROM book_reviews r WHERE r.book_id = b.id), 0) AS reviews_count,
               COALESCE((SELECT AVG(rating) FROM book_reviews r WHERE r.book_id = b.id), 5.0) AS avg_rating,
               COALESCE((SELECT COUNT(*) FROM book_copies cp WHERE cp.book_id = b.id AND cp.status = 'available'), 0) AS available_copies_count
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.id
        ORDER BY (
          COALESCE((SELECT SUM(views_count) FROM book_chapters bc WHERE bc.book_id = b.id), 0) +
          COALESCE((SELECT COUNT(*) FROM wishlists w WHERE w.book_id = b.id), 0) * 20 +
          COALESCE((SELECT COUNT(*) FROM book_reviews r WHERE r.book_id = b.id), 0) * 25
        ) DESC, b.id DESC
        LIMIT 10
      `),
    ]);

    const charMap = await hydrateCharactersForUsers([...cultivatorsRaw, ...wealthyRaw]).catch(() => ({}));

    return NextResponse.json({
      top_cultivators: cultivatorsRaw.map((u, idx) => ({
        rank: idx + 1,
        ...formatUser(u),
        treasures_count: Number(u.treasures_count || 0),
        virtual_character: charMap[Number(u.id)] || null,
      })),
      top_wealthy: wealthyRaw.map((u, idx) => ({
        rank: idx + 1,
        ...formatUser(u),
        stones_spent: Number(u.stones_spent || 0),
        total_wealth: Number(u.spirit_stones || 0) + Number(u.stones_spent || 0),
        treasures_count: Number(u.treasures_count || 0),
        virtual_character: charMap[Number(u.id)] || null,
      })),
      top_mangas: mangasRaw.map((b, idx) => ({
        rank: idx + 1,
        ...b,
        cover_image: formatBookCover(b.cover_image),
        views_count: Number(b.views_count || 0),
        wishlist_count: Number(b.wishlist_count || 0),
        reviews_count: Number(b.reviews_count || 0),
        avg_rating: Math.round(Number(b.avg_rating || 5) * 10) / 10,
        available_copies_count: Number(b.available_copies_count || 0),
        hot_score:
          Number(b.views_count || 0) +
          Number(b.wishlist_count || 0) * 20 +
          Number(b.reviews_count || 0) * 25,
      })),
    });
  } catch (err) {
    console.error('Leaderboard GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải Bảng Phong Thần: ' + err.message }, { status: 500 });
  }
}
