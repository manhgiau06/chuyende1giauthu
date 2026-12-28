import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { getRoomAndPermissions, formatAssetUrl, getDirectPeersMap } from '@/lib/chat';
import { ensureP1Schema, hydrateAttachedBooksMap } from '@/lib/p1Features';

export async function GET(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    const { id } = await params;
    const roomId = Number(id);
    const { room, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Nhóm chat không tồn tại.' }, { status: 404 });
    }
    if (!perms.can_view) {
      return NextResponse.json({ message: 'Bạn không có quyền xem tin nhắn trong nhóm chat này.' }, { status: 403 });
    }

    const rows = await query(
      `SELECT msg.id, msg.room_id, msg.user_id, msg.content, msg.attached_book_id, msg.is_pinned, msg.created_at,
              u.name AS sender_name,
              u.role AS sender_role,
              u.avatar_url AS sender_avatar_url,
              u.avatar_frame_url AS sender_avatar_frame_url,
              u.active_title_name AS sender_title_name,
              u.active_title_icon AS sender_title_icon,
              u.active_title_color AS sender_title_color,
              m.member_role AS sender_member_role
       FROM chat_messages msg
       JOIN users u ON u.id = msg.user_id
       LEFT JOIN chat_room_members m ON m.room_id = msg.room_id AND m.user_id = msg.user_id
       WHERE msg.room_id = ? AND msg.is_deleted = 0
       ORDER BY msg.created_at ASC, msg.id ASC
       LIMIT 150`,
      [roomId]
    );

    const attachedBookMap = await hydrateAttachedBooksMap(rows.map((r) => r.attached_book_id));

    const messages = rows.map((r) => ({
      id: Number(r.id),
      room_id: Number(r.room_id),
      user_id: Number(r.user_id),
      content: r.content,
      attached_book_id: r.attached_book_id ? Number(r.attached_book_id) : null,
      attached_book: r.attached_book_id ? attachedBookMap.get(Number(r.attached_book_id)) || null : null,
      is_pinned: Boolean(r.is_pinned),
      created_at: r.created_at,
      sender: {
        id: Number(r.user_id),
        name: r.sender_name,
        role: r.sender_role,
        member_role: r.sender_member_role || null,
        avatar_url: formatAssetUrl(r.sender_avatar_url),
        avatar_frame_url: formatAssetUrl(r.sender_avatar_frame_url),
        active_title_name: r.sender_title_name || null,
        active_title_icon: r.sender_title_icon || null,
        active_title_color: r.sender_title_color || null,
      },
    }));

    const pinnedMessages = messages.filter((m) => m.is_pinned);
    const isDirect = room.room_type === 'direct';
    const peerUser = isDirect
      ? (await getDirectPeersMap([roomId], user.id)).get(roomId) || null
      : null;

    return NextResponse.json({
      room: {
        id: Number(room.id),
        name: isDirect && peerUser ? peerUser.name : room.name,
        description: isDirect ? 'Tin nhắn riêng tư 1-1' : room.description || '',
        icon: room.icon || (isDirect ? '💌' : '💬'),
        room_type: room.room_type,
        who_can_send: room.who_can_send,
        is_locked: Boolean(room.is_locked),
        created_by: Number(room.created_by),
        peer_user: peerUser,
      },
      my_permissions: perms,
      pinned_messages: pinnedMessages,
      messages,
    });
  } catch (err) {
    console.error('Chat messages GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải tin nhắn: ' + err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const roomId = Number(id);
    const { room, membership, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Nhóm chat không tồn tại.' }, { status: 404 });
    }
    if (!perms.can_send) {
      return NextResponse.json(
        { message: perms.send_block_reason || 'Bạn không có quyền gửi tin nhắn vào nhóm này.' },
        { status: 403 }
      );
    }

    await ensureP1Schema();
    const { data } = await parseRequestData(request);
    const rawContent = String(data?.content || '').trim();
    const rawAttachedBookId = data?.attached_book_id ? Number(data.attached_book_id) : null;
    let attachedBookId = null;

    if (rawAttachedBookId && Number.isInteger(rawAttachedBookId) && rawAttachedBookId > 0) {
      const bookExists = await queryOne('SELECT id FROM books WHERE id = ? LIMIT 1', [rawAttachedBookId]);
      if (!bookExists) {
        return NextResponse.json({ message: 'Đầu sách đính kèm không tồn tại.' }, { status: 404 });
      }
      attachedBookId = rawAttachedBookId;
    }

    const content = rawContent || (attachedBookId ? 'Đã chia sẻ một bộ truyện hay!' : '');
    if (!content) {
      return NextResponse.json({ message: 'Nội dung tin nhắn không được để trống.' }, { status: 422 });
    }
    if (content.length > 2000) {
      return NextResponse.json({ message: 'Tin nhắn tối đa 2000 ký tự.' }, { status: 422 });
    }

    const now = new Date();
    // Auto-register participant into chat_room_members if sending in a public/staff_only room
    if (!membership) {
      const autoRole = user.role === 'admin' ? 'moderator' : 'member';
      await query(
        `INSERT IGNORE INTO chat_room_members (room_id, user_id, member_role, can_send, is_muted, joined_at)
         VALUES (?, ?, ?, 1, 0, ?)`,
        [roomId, user.id, autoRole, now]
      );
    }

    const res = await query(
      `INSERT INTO chat_messages (room_id, user_id, content, attached_book_id, is_pinned, is_deleted, created_at)
       VALUES (?, ?, ?, ?, 0, 0, ?)`,
      [roomId, user.id, content, attachedBookId, now]
    );
    const msgId = Number(res.insertId);

    const row = await queryOne(
      `SELECT msg.id, msg.room_id, msg.user_id, msg.content, msg.attached_book_id, msg.is_pinned, msg.created_at,
              u.name AS sender_name, u.role AS sender_role,
              u.avatar_url AS sender_avatar_url, u.avatar_frame_url AS sender_avatar_frame_url,
              u.active_title_name AS sender_title_name, u.active_title_icon AS sender_title_icon, u.active_title_color AS sender_title_color,
              m.member_role AS sender_member_role
       FROM chat_messages msg
       JOIN users u ON u.id = msg.user_id
       LEFT JOIN chat_room_members m ON m.room_id = msg.room_id AND m.user_id = msg.user_id
       WHERE msg.id = ? LIMIT 1`,
      [msgId]
    );

    const attachedBookMap = await hydrateAttachedBooksMap(row?.attached_book_id ? [row.attached_book_id] : []);

    return NextResponse.json(
      {
        success: true,
        message_item: {
          id: Number(row.id),
          room_id: Number(row.room_id),
          user_id: Number(row.user_id),
          content: row.content,
          attached_book_id: row.attached_book_id ? Number(row.attached_book_id) : null,
          attached_book: row.attached_book_id ? attachedBookMap.get(Number(row.attached_book_id)) || null : null,
          is_pinned: Boolean(row.is_pinned),
          created_at: row.created_at,
          sender: {
            id: Number(row.user_id),
            name: row.sender_name,
            role: row.sender_role,
            member_role: row.sender_member_role || null,
            avatar_url: formatAssetUrl(row.sender_avatar_url),
            avatar_frame_url: formatAssetUrl(row.sender_avatar_frame_url),
            active_title_name: row.sender_title_name || null,
            active_title_icon: row.sender_title_icon || null,
            active_title_color: row.sender_title_color || null,
          },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Chat messages POST error:', err);
    return NextResponse.json({ message: 'Lỗi gửi tin nhắn: ' + err.message }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const roomId = Number(id);
    const { room, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Nhóm chat không tồn tại.' }, { status: 404 });
    }
    if (!perms.can_view) {
      return NextResponse.json({ message: 'Bạn không có quyền truy cập nhóm này.' }, { status: 403 });
    }

    const { data } = await parseRequestData(request);
    const action = data?.action;
    const messageId = Number(data?.message_id);

    const targetMsg = await queryOne(
      'SELECT * FROM chat_messages WHERE id = ? AND room_id = ? AND is_deleted = 0 LIMIT 1',
      [messageId, roomId]
    );
    if (!targetMsg) {
      return NextResponse.json({ message: 'Không tìm thấy tin nhắn.' }, { status: 404 });
    }

    if (action === 'toggle_pin') {
      if (!perms.can_moderate_messages) {
        return NextResponse.json(
          { message: 'Chỉ Quản trị viên, Thủ thư hoặc Phó nhóm mới có quyền ghim tin nhắn.' },
          { status: 403 }
        );
      }
      const nextPin = targetMsg.is_pinned ? 0 : 1;
      await query('UPDATE chat_messages SET is_pinned = ? WHERE id = ?', [nextPin, messageId]);
      return NextResponse.json({
        success: true,
        is_pinned: Boolean(nextPin),
        message: nextPin ? '📌 Đã ghim tin nhắn lên đầu phòng!' : 'Đã bỏ ghim tin nhắn.',
      });
    }

    if (action === 'delete') {
      const isAuthor = Number(targetMsg.user_id) === Number(user.id);
      if (!isAuthor && !perms.can_moderate_messages) {
        return NextResponse.json(
          { message: 'Bạn không có quyền xóa tin nhắn của thành viên khác.' },
          { status: 403 }
        );
      }
      await query('UPDATE chat_messages SET is_deleted = 1, is_pinned = 0 WHERE id = ?', [messageId]);
      return NextResponse.json({
        success: true,
        message: 'Đã xóa tin nhắn.',
      });
    }

    return NextResponse.json({ message: 'Hành động không hợp lệ.' }, { status: 400 });
  } catch (err) {
    console.error('Chat messages PATCH error:', err);
    return NextResponse.json({ message: 'Lỗi xử lý tin nhắn: ' + err.message }, { status: 500 });
  }
}
