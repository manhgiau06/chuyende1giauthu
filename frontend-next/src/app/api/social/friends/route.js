import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { formatAssetUrl } from '@/lib/chat';
import { ensureP1Schema } from '@/lib/p1Features';

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const [followingRows, followerRows] = await Promise.all([
      query(
        `SELECT u.id, u.name, u.role, u.avatar_url, u.avatar_frame_url,
                COALESCE(u.level, 1) AS level, u.active_title_name, u.active_title_icon, u.active_title_color,
                uf.created_at AS followed_at,
                EXISTS(SELECT 1 FROM user_follows uf2 WHERE uf2.follower_id = u.id AND uf2.following_id = ?) AS follows_back
         FROM user_follows uf
         JOIN users u ON u.id = uf.following_id
         WHERE uf.follower_id = ? AND u.is_active = 1
         ORDER BY uf.created_at DESC`,
        [user.id, user.id]
      ),
      query(
        `SELECT u.id, u.name, u.role, u.avatar_url, u.avatar_frame_url,
                COALESCE(u.level, 1) AS level, u.active_title_name, u.active_title_icon, u.active_title_color,
                uf.created_at AS followed_at,
                EXISTS(SELECT 1 FROM user_follows uf2 WHERE uf2.follower_id = ? AND uf2.following_id = u.id) AS i_follow
         FROM user_follows uf
         JOIN users u ON u.id = uf.follower_id
         WHERE uf.following_id = ? AND u.is_active = 1
         ORDER BY uf.created_at DESC`,
        [user.id, user.id]
      ),
    ]);

    const formatRow = (r, isMutual) => ({
      id: Number(r.id),
      name: r.name,
      role: r.role,
      level: Number(r.level || 1),
      avatar_url: formatAssetUrl(r.avatar_url),
      avatar_frame_url: formatAssetUrl(r.avatar_frame_url),
      active_title_name: r.active_title_name || null,
      active_title_icon: r.active_title_icon || null,
      active_title_color: r.active_title_color || null,
      is_mutual_friend: Boolean(isMutual),
      followed_at: r.followed_at,
    });

    const following = followingRows.map((r) => formatRow(r, r.follows_back));
    const followers = followerRows.map((r) => formatRow(r, r.i_follow));
    const mutual_friends = following.filter((f) => f.is_mutual_friend);

    return NextResponse.json({
      following,
      followers,
      mutual_friends,
      counts: {
        following: following.length,
        followers: followers.length,
        mutual_friends: mutual_friends.length,
      },
    });
  } catch (err) {
    console.error('Social friends GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách bạn bè: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const { data } = await parseRequestData(request);
    const targetId = Number(data?.target_user_id || 0);

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json({ message: 'ID người dùng không hợp lệ.' }, { status: 422 });
    }
    if (targetId === Number(user.id)) {
      return NextResponse.json({ message: 'Bạn không thể tự theo dõi chính mình.' }, { status: 422 });
    }

    const target = await queryOne('SELECT id, name, is_active FROM users WHERE id = ? LIMIT 1', [targetId]);
    if (!target || !target.is_active) {
      return NextResponse.json({ message: 'Không tìm thấy người dùng này.' }, { status: 404 });
    }

    const existing = await queryOne(
      'SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1',
      [user.id, targetId]
    );

    let isFollowing = false;
    if (existing) {
      await query('DELETE FROM user_follows WHERE id = ?', [existing.id]);
      isFollowing = false;
    } else {
      await query('INSERT INTO user_follows (follower_id, following_id, created_at) VALUES (?, ?, ?)', [
        user.id,
        targetId,
        new Date(),
      ]);
      isFollowing = true;
    }

    const [followsMeRow, followersCntRow] = await Promise.all([
      queryOne('SELECT id FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1', [targetId, user.id]),
      queryOne('SELECT COUNT(*) AS cnt FROM user_follows WHERE following_id = ?', [targetId]),
    ]);

    const followsMe = Boolean(followsMeRow);
    const isMutual = isFollowing && followsMe;

    return NextResponse.json({
      success: true,
      is_following: isFollowing,
      follows_me: followsMe,
      is_mutual_friend: isMutual,
      followers_count: Number(followersCntRow?.cnt || 0),
      message: isFollowing
        ? isMutual
          ? `Bạn và ${target.name} đã trở thành Bạn Bè!`
          : `Đã theo dõi ${target.name}!`
        : `Đã bỏ theo dõi ${target.name}.`,
    });
  } catch (err) {
    console.error('Social friends POST error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật theo dõi: ' + err.message }, { status: 500 });
  }
}
