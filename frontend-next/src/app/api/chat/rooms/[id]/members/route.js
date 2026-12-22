import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { getRoomAndPermissions, formatAssetUrl } from '@/lib/chat';

export async function GET(request, { params }) {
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
      return NextResponse.json({ message: 'Bạn không có quyền xem thành viên nhóm này.' }, { status: 403 });
    }

    const membersRows = await query(
      `SELECT m.id, m.room_id, m.user_id, m.member_role, m.can_send, m.is_muted, m.joined_at,
              u.name, u.email, u.role, u.avatar_url, u.avatar_frame_url,
              u.active_title_name, u.active_title_icon, u.active_title_color
       FROM chat_room_members m
       JOIN users u ON u.id = m.user_id
       WHERE m.room_id = ?
       ORDER BY FIELD(m.member_role, 'owner', 'moderator', 'member'), FIELD(u.role, 'admin', 'librarian', 'reader'), u.name ASC`,
      [roomId]
    );

    const isViewerStaff = ['admin', 'librarian'].includes(user.role);
    const members = membersRows.map((r) => ({
      id: Number(r.id),
      user_id: Number(r.user_id),
      name: r.name,
      email: isViewerStaff || Number(r.user_id) === Number(user.id) ? r.email : null,
      role: r.role,
      member_role: r.member_role,
      can_send: Boolean(r.can_send),
      is_muted: Boolean(r.is_muted),
      joined_at: r.joined_at,
      avatar_url: formatAssetUrl(r.avatar_url),
      avatar_frame_url: formatAssetUrl(r.avatar_frame_url),
      active_title_name: r.active_title_name || null,
      active_title_icon: r.active_title_icon || null,
      active_title_color: r.active_title_color || null,
    }));

    let availableUsers = [];
    if (perms.can_manage_room) {
      const existingIds = new Set(members.map((m) => m.user_id));
      const whereRole = room.room_type === 'staff_only' ? "AND role IN ('admin', 'librarian')" : '';
      const allUsers = await query(
        `SELECT id, name, email, role, avatar_url, avatar_frame_url
         FROM users
         WHERE is_active = 1 ${whereRole}
         ORDER BY FIELD(role, 'admin', 'librarian', 'reader'), name ASC`
      );
      availableUsers = allUsers
        .filter((u) => !existingIds.has(Number(u.id)))
        .map((u) => ({
          id: Number(u.id),
          name: u.name,
          email: u.email,
          role: u.role,
          avatar_url: formatAssetUrl(u.avatar_url),
          avatar_frame_url: formatAssetUrl(u.avatar_frame_url),
        }));
    }

    return NextResponse.json({
      room: {
        id: Number(room.id),
        name: room.name,
        room_type: room.room_type,
        who_can_send: room.who_can_send,
        is_locked: Boolean(room.is_locked),
      },
      my_permissions: perms,
      members,
      available_users: availableUsers,
    });
  } catch (err) {
    console.error('Chat members GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách thành viên: ' + err.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const roomId = Number(id);
    const { room, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Nhóm chat không tồn tại.' }, { status: 404 });
    }
    if (!perms.can_manage_room) {
      return NextResponse.json(
        { message: 'Chỉ Quản trị viên hoặc Thủ thư quản lý nhóm mới có quyền thêm, xóa và phân quyền thành viên.' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const action = data?.action;
    const targetUserId = Number(data?.user_id);

    if (!targetUserId) {
      return NextResponse.json({ message: 'Thiếu user_id thành viên.' }, { status: 422 });
    }

    const targetUser = await queryOne('SELECT id, name, role FROM users WHERE id = ? LIMIT 1', [targetUserId]);
    if (!targetUser) {
      return NextResponse.json({ message: 'Không tìm thấy tài khoản người dùng.' }, { status: 404 });
    }

    // Security guard: Librarian cannot mute, demote, or kick System Admin
    if (user.role !== 'admin' && targetUser.role === 'admin' && action !== 'add') {
      return NextResponse.json(
        { message: 'Thủ thư không thể thay đổi quyền hoặc xóa Quản trị viên hệ thống khỏi nhóm.' },
        { status: 403 }
      );
    }

    if (action === 'add') {
      if (room.room_type === 'staff_only' && !['admin', 'librarian'].includes(targetUser.role)) {
        return NextResponse.json(
          { message: 'Nhóm Nội Bộ Staff chỉ chấp nhận tài khoản Quản trị viên và Thủ thư.' },
          { status: 422 }
        );
      }
      const memberRole = ['owner', 'moderator', 'member'].includes(data?.member_role)
        ? data.member_role
        : 'member';
      const canSend = data?.can_send === false || data?.can_send === 0 ? 0 : 1;

      await query(
        `INSERT INTO chat_room_members (room_id, user_id, member_role, can_send, is_muted, joined_at)
         VALUES (?, ?, ?, ?, 0, NOW())
         ON DUPLICATE KEY UPDATE member_role = VALUES(member_role), can_send = VALUES(can_send)`,
        [roomId, targetUserId, memberRole, canSend]
      );

      return NextResponse.json({
        success: true,
        message: `Đã thêm ${targetUser.name} vào nhóm thành công!`,
      });
    }

    if (action === 'update_permission') {
      const existingMem = await queryOne(
        'SELECT * FROM chat_room_members WHERE room_id = ? AND user_id = ? LIMIT 1',
        [roomId, targetUserId]
      );
      if (!existingMem) {
        return NextResponse.json({ message: 'Người dùng này chưa thuộc danh sách thành viên nhóm.' }, { status: 404 });
      }

      const nextRole =
        data?.member_role && ['owner', 'moderator', 'member'].includes(data.member_role)
          ? data.member_role
          : existingMem.member_role;
      const nextCanSend =
        data?.can_send !== undefined ? (data.can_send ? 1 : 0) : Number(existingMem.can_send);
      const nextMuted =
        data?.is_muted !== undefined ? (data.is_muted ? 1 : 0) : Number(existingMem.is_muted);

      // Only admin or room owner can promote someone to owner
      if (nextRole === 'owner' && user.role !== 'admin' && perms.member_role !== 'owner') {
        return NextResponse.json(
          { message: 'Chỉ Quản trị viên hoặc Chủ nhóm mới có quyền chuyển giao vai trò Chủ nhóm.' },
          { status: 403 }
        );
      }

      await query(
        `UPDATE chat_room_members
         SET member_role = ?, can_send = ?, is_muted = ?
         WHERE room_id = ? AND user_id = ?`,
        [nextRole, nextCanSend, nextMuted, roomId, targetUserId]
      );

      return NextResponse.json({
        success: true,
        message: `Đã cập nhật phân quyền cho ${targetUser.name}!`,
      });
    }

    if (action === 'remove') {
      if (targetUserId === Number(room.created_by) && user.role !== 'admin') {
        return NextResponse.json({ message: 'Không thể xóa người tạo nhóm khỏi phòng.' }, { status: 403 });
      }
      await query('DELETE FROM chat_room_members WHERE room_id = ? AND user_id = ?', [roomId, targetUserId]);
      return NextResponse.json({
        success: true,
        message: `Đã mời ${targetUser.name} ra khỏi nhóm.`,
      });
    }

    return NextResponse.json({ message: 'Hành động phân quyền không hợp lệ.' }, { status: 400 });
  } catch (err) {
    console.error('Chat members POST error:', err);
    return NextResponse.json({ message: 'Lỗi phân quyền thành viên: ' + err.message }, { status: 500 });
  }
}
