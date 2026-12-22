import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { computeRoomPermissions, ensureDirectChatSchema, getDirectPeersMap } from '@/lib/chat';

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    await ensureDirectChatSchema();

    const roomsRaw = await query(
      `SELECT r.*,
              u.name AS creator_name,
              u.role AS creator_role,
              (SELECT COUNT(*) FROM chat_room_members m WHERE m.room_id = r.id) AS members_count,
              (SELECT COUNT(*) FROM chat_messages msg WHERE msg.room_id = r.id AND msg.is_deleted = 0) AS messages_count,
              (SELECT msg.content FROM chat_messages msg WHERE msg.room_id = r.id AND msg.is_deleted = 0 ORDER BY msg.created_at DESC, msg.id DESC LIMIT 1) AS last_message,
              (SELECT msg.created_at FROM chat_messages msg WHERE msg.room_id = r.id AND msg.is_deleted = 0 ORDER BY msg.created_at DESC, msg.id DESC LIMIT 1) AS last_message_at,
              (SELECT su.name FROM chat_messages msg JOIN users su ON su.id = msg.user_id WHERE msg.room_id = r.id AND msg.is_deleted = 0 ORDER BY msg.created_at DESC, msg.id DESC LIMIT 1) AS last_sender_name
       FROM chat_rooms r
       LEFT JOIN users u ON u.id = r.created_by
       ORDER BY COALESCE(last_message_at, r.created_at) DESC, r.id ASC`
    );

    const myMemberships = await query(
      'SELECT * FROM chat_room_members WHERE user_id = ?',
      [user.id]
    );
    const membershipMap = new Map(myMemberships.map((m) => [Number(m.room_id), m]));

    const directRoomIds = roomsRaw
      .filter((r) => r.room_type === 'direct' && membershipMap.has(Number(r.id)))
      .map((r) => Number(r.id));
    const directPeersMap = await getDirectPeersMap(directRoomIds, user.id);

    const visibleRooms = [];
    for (const r of roomsRaw) {
      const mem = membershipMap.get(Number(r.id)) || null;
      const perms = computeRoomPermissions(r, user, mem);
      if (!perms.can_view) continue;

      const isDirect = r.room_type === 'direct';
      const peerUser = isDirect ? directPeersMap.get(Number(r.id)) || null : null;

      visibleRooms.push({
        id: Number(r.id),
        name: isDirect && peerUser ? peerUser.name : r.name,
        description: isDirect ? 'Tin nhắn riêng tư 1-1' : r.description || '',
        icon: r.icon || (isDirect ? '💌' : '💬'),
        room_type: r.room_type,
        who_can_send: r.who_can_send,
        is_locked: Boolean(r.is_locked),
        created_by: Number(r.created_by),
        creator_name: r.creator_name || 'Hệ thống',
        creator_role: r.creator_role || 'admin',
        members_count: Number(r.members_count || 0),
        messages_count: Number(r.messages_count || 0),
        last_message: r.last_message || null,
        last_message_at: r.last_message_at || null,
        last_sender_name: r.last_sender_name || null,
        created_at: r.created_at,
        peer_user: peerUser,
        my_permissions: perms,
      });
    }

    return NextResponse.json({
      rooms: visibleRooms,
      can_create_room: ['admin', 'librarian'].includes(user.role),
    });
  } catch (err) {
    console.error('Chat rooms GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách nhóm chat: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const name = String(data?.name || '').trim();
    const description = String(data?.description || '').trim();
    const icon = String(data?.icon || '💬').trim().slice(0, 12) || '💬';
    const roomType = ['public', 'staff_only', 'private'].includes(data?.room_type)
      ? data.room_type
      : 'public';
    const whoCanSend = ['all_members', 'staff_only', 'moderators_only'].includes(data?.who_can_send)
      ? data.who_can_send
      : roomType === 'staff_only'
        ? 'staff_only'
        : 'all_members';
    const memberIds = Array.isArray(data?.member_ids)
      ? data.member_ids.map((v) => Number(v)).filter((v) => Number.isInteger(v) && v > 0)
      : [];

    if (!name || name.length < 2) {
      return NextResponse.json({ message: 'Vui lòng nhập tên nhóm chat (tối thiểu 2 ký tự).' }, { status: 422 });
    }

    const now = new Date();
    const result = await query(
      `INSERT INTO chat_rooms (name, description, icon, room_type, who_can_send, is_locked, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [name, description, icon, roomType, whoCanSend, user.id, now, now]
    );
    const roomId = Number(result.insertId);

    // Creator becomes room owner
    await query(
      `INSERT IGNORE INTO chat_room_members (room_id, user_id, member_role, can_send, is_muted, joined_at)
       VALUES (?, ?, 'owner', 1, 0, ?)`,
      [roomId, user.id, now]
    );

    // Add initial selected members (respecting staff_only constraint)
    for (const uid of memberIds) {
      if (uid === Number(user.id)) continue;
      const targetUser = await queryOne('SELECT id, role FROM users WHERE id = ? LIMIT 1', [uid]);
      if (!targetUser) continue;
      if (roomType === 'staff_only' && !['admin', 'librarian'].includes(targetUser.role)) continue;

      const initRole = targetUser.role === 'admin' ? 'moderator' : 'member';
      await query(
        `INSERT IGNORE INTO chat_room_members (room_id, user_id, member_role, can_send, is_muted, joined_at)
         VALUES (?, ?, ?, 1, 0, ?)`,
        [roomId, uid, initRole, now]
      );
    }

    // Welcome system message from creator
    await query(
      `INSERT INTO chat_messages (room_id, user_id, content, is_pinned, is_deleted, created_at)
       VALUES (?, ?, ?, 1, 0, ?)`,
      [
        roomId,
        user.id,
        `🎉 Nhóm "${name}" vừa được khởi tạo bởi ${user.role === 'admin' ? 'Quản trị viên' : 'Thủ thư'} ${user.name}!`,
        now,
      ]
    );

    const createdRoom = await queryOne('SELECT * FROM chat_rooms WHERE id = ? LIMIT 1', [roomId]);
    const ownerMem = await queryOne('SELECT * FROM chat_room_members WHERE room_id = ? AND user_id = ? LIMIT 1', [roomId, user.id]);

    return NextResponse.json(
      {
        success: true,
        message: `Đã tạo nhóm chat "${name}" thành công!`,
        room: {
          ...createdRoom,
          id: Number(createdRoom.id),
          is_locked: Boolean(createdRoom.is_locked),
          my_permissions: computeRoomPermissions(createdRoom, user, ownerMem),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Chat rooms POST error:', err);
    return NextResponse.json({ message: 'Lỗi tạo nhóm chat: ' + err.message }, { status: 500 });
  }
}
