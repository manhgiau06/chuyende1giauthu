import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { formatAssetUrl } from '@/lib/chat';
import { hydrateCharactersForUsers } from '@/lib/characterDefaults';
import { ensureP1Schema, computeUserAchievementsAndStats } from '@/lib/p1Features';

export async function GET(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const { id } = await params;
    const targetId = Number(id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json({ message: 'ID người dùng không hợp lệ.' }, { status: 400 });
    }

    const target = await queryOne(
      `SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at,
              u.avatar_url, u.avatar_frame_id, u.avatar_frame_url,
              COALESCE(u.level, 1) AS level,
              COALESCE(u.exp, 0) AS exp,
              COALESCE(u.spirit_stones, 0) AS spirit_stones,
              COALESCE(u.streak_days, 0) AS streak_days,
              u.active_title_name, u.active_title_icon, u.active_title_color,
              (SELECT COUNT(*) FROM user_unlocked_items ui WHERE ui.user_id = u.id) AS treasures_count,
              (SELECT COUNT(*) FROM book_reviews br WHERE br.reader_id = u.id) AS reviews_count,
              (SELECT COUNT(*) FROM chat_messages cm
                 JOIN chat_rooms cr ON cr.id = cm.room_id
                 WHERE cm.user_id = u.id AND cm.is_deleted = 0 AND cr.room_type = 'public') AS public_messages_count
       FROM users u
       WHERE u.id = ?
       LIMIT 1`,
      [targetId]
    );

    if (!target || !target.is_active) {
      return NextResponse.json({ message: 'Không tìm thấy tài khoản người dùng này.' }, { status: 404 });
    }

    const [recentReviews, charMap, followRelRows, achData] = await Promise.all([
      query(
        `SELECT br.id, br.book_id, br.rating, br.comment, br.created_at,
                b.title AS book_title, b.cover_image AS book_cover
         FROM book_reviews br
         JOIN books b ON b.id = br.book_id
         WHERE br.reader_id = ?
         ORDER BY br.created_at DESC, br.id DESC
         LIMIT 3`,
        [targetId]
      ).catch(() => []),
      hydrateCharactersForUsers([target]).catch(() => ({})),
      Promise.all([
        queryOne('SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1', [user.id, targetId]),
        queryOne('SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1', [targetId, user.id]),
        queryOne('SELECT COUNT(*) AS cnt FROM user_follows WHERE following_id = ?', [targetId]),
        queryOne('SELECT COUNT(*) AS cnt FROM user_follows WHERE follower_id = ?', [targetId]),
      ]).catch(() => [null, null, { cnt: 0 }, { cnt: 0 }]),
      computeUserAchievementsAndStats(targetId, false).catch(() => ({ achievements: [], summary: {} })),
    ]);

    const [iFollowRow, followsMeRow, followersCntRow, followingCntRow] = followRelRows;
    const isFollowing = Boolean(iFollowRow);
    const followsMe = Boolean(followsMeRow);

    const isSelf = Number(target.id) === Number(user.id);
    const isViewerStaff = ['admin', 'librarian'].includes(user.role);
    const canGiftStones = !isSelf && user.role === 'reader' && target.role === 'reader';
    const unlockedAchievements = (achData.achievements || [])
      .filter((a) => a.unlocked)
      .slice(0, 6)
      .map((a) => ({ key: a.key, title: a.title, rarity: a.rarity, category: a.category }));

    return NextResponse.json({
      profile: {
        id: Number(target.id),
        name: target.name,
        email: isSelf || isViewerStaff ? target.email : null,
        role: target.role,
        created_at: target.created_at,
        avatar_url: formatAssetUrl(target.avatar_url),
        avatar_frame_url: formatAssetUrl(target.avatar_frame_url),
        level: Number(target.level || 1),
        exp: Number(target.exp || 0),
        spirit_stones: Number(target.spirit_stones || 0),
        streak_days: Number(target.streak_days || 0),
        active_title_name: target.active_title_name || null,
        active_title_icon: target.active_title_icon || null,
        active_title_color: target.active_title_color || null,
        treasures_count: Number(target.treasures_count || 0),
        reviews_count: Number(target.reviews_count || 0),
        public_messages_count: Number(target.public_messages_count || 0),
        virtual_character: charMap[Number(target.id)] || null,
        recent_reviews: recentReviews.map((rv) => ({
          id: Number(rv.id),
          book_id: Number(rv.book_id),
          book_title: rv.book_title,
          book_cover: formatAssetUrl(rv.book_cover),
          rating: Number(rv.rating || 5),
          comment: rv.comment || '',
          created_at: rv.created_at,
        })),
        is_self: isSelf,
        can_direct_message: !isSelf,
        is_following: isFollowing,
        follows_me: followsMe,
        is_mutual_friend: isFollowing && followsMe,
        followers_count: Number(followersCntRow?.cnt || 0),
        following_count: Number(followingCntRow?.cnt || 0),
        can_gift_stones: canGiftStones,
        unlocked_achievements: unlockedAchievements,
        unlocked_achievements_count: Number(achData.summary?.unlocked_count || unlockedAchievements.length),
      },
    });
  } catch (err) {
    console.error('Public user profile GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải trang cá nhân: ' + err.message }, { status: 500 });
  }
}
