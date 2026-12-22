import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import {
  buildDirectPairKey,
  computeRoomPermissions,
  ensureDirectChatSchema,
  formatAssetUrl,
} from '@/lib/chat';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    await ensureDirectChatSchema();

    const { data } = await parseRequestData(request);
    const targetUserId = Number(data?.target_user_id);

    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return NextResponse.json({ message: 'Thiếu ID người nhận tin nhắn riêng.' }, { status: 422 });
    }
    if (targetUserId === Number(user.id)) {
      return NextResponse.json({ message: 'Bạn không thể tự nhắn tin riêng cho chính mình.' }, { status: 422 });
    }

    const targetUser = await queryOne(
      `SELECT id, name, role, is_active, COALESCE(level, 1) AS level,
              avatar_url, avatar_frame_url,
              active_title_name, active_title_icon, active_title_color
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [targetUserId]
    );
    if (!targetUser || !targetUser.is_active) {
      return NextResponse.json({ message: 'Không tìm thấy tài khoản người nhận.' }, { status: 404 });
    }

    const pairKey = buildDirectPairKey(user.id, targetUserId);
    let room = await queryOne('SELECT * FROM chat_rooms WHERE direct_pair_key = ? LIMIT 1', [pairKey]);
    let createdNew = false;

    if (!room) {
      const now = new Date();
      try {
        const res = await query(
          `INSERT INTO chat_rooms (name, description, icon, room_type, who_can_send, is_locked, created_by, direct_pair_key, created_at, updated_at)
           VALUES (?, ?, '💌', 'direct', 'all_members', 0, ?, ?, ?, ?)`,
          [
            `Tin nhắn riêng`,
            `Trò chuyện riêng tư 1-1`,
            user.id,
            pairKey,
            now,
            now,
          ]
        );
        const newRoomId = Number(res.insertId);
        room = await queryOne('SELECT * FROM chat_rooms WHERE id = ? LIMIT 1', [newRoomId]);
        createdNew = true;
      } catch (insertErr) {
        // Handle race condition on unique direct_pair_key gracefully
        room = await queryOne('SELECT * FROM chat_rooms WHERE direct_pair_key = ? LIMIT 1', [pairKey]);
        if (!room) throw insertErr;
      }
    }

    const roomId = Number(room.id);
    const now = new Date();
    // Ensure both participants exist in chat_room_members
    await query(
      `INSERT IGNORE INTO chat_room_members (room_id, user_id, member_role, can_send, is_muted, joined_at)
       VALUES (?, ?, 'member', 1, 0, ?), (?, ?, 'member', 1, 0, ?)`,
      [roomId, user.id, now, roomId, targetUserId, now]
    );

    const myMembership = await queryOne(
      'SELECT * FROM chat_room_members WHERE room_id = ? AND user_id = ? LIMIT 1',
      [roomId, user.id]
    );

    const peerUser = {
      id: Number(targetUser.id),
      name: targetUser.name,
      role: targetUser.role,
      level: Number(targetUser.level || 1),
      avatar_url: formatAssetUrl(targetUser.avatar_url),
      avatar_frame_url: formatAssetUrl(targetUser.avatar_frame_url),
      active_title_name: targetUser.active_title_name || null,
      active_title_icon: targetUser.active_title_icon || null,
      active_title_color: targetUser.active_title_color || null,
    };

    return NextResponse.json(
      {
        success: true,
        created: createdNew,
        message: createdNew
          ? `Đã mở cuộc trò chuyện riêng với ${targetUser.name}!`
          : `Đã mở lại hộp thư riêng với ${targetUser.name}.`,
        room: {
          id: roomId,
          name: peerUser.name,
          description: 'Tin nhắn riêng tư 1-1',
          icon: '💌',
          room_type: 'direct',
          who_can_send: 'all_members',
          is_locked: Boolean(room.is_locked),
          created_by: Number(room.created_by),
          members_count: 2,
          peer_user: peerUser,
          my_permissions: computeRoomPermissions(room, user, myMembership),
        },
      },
      { status: createdNew ? 201 : 200 }
    );
  } catch (err) {
    console.error('Chat direct POST error:', err);
    return NextResponse.json({ message: 'Lỗi khởi tạo tin nhắn riêng: ' + err.message }, { status: 500 });
  }
}
