import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { getRoomAndPermissions } from '@/lib/chat';

export async function GET(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const roomId = Number(id);
    const { room, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Không tìm thấy nhóm chat.' }, { status: 404 });
    }
    if (!perms.can_view) {
      return NextResponse.json({ message: 'Bạn không có quyền truy cập nhóm chat này.' }, { status: 403 });
    }

    return NextResponse.json({
      room: {
        ...room,
        id: Number(room.id),
        is_locked: Boolean(room.is_locked),
      },
      my_permissions: perms,
    });
  } catch (err) {
    return NextResponse.json({ message: 'Lỗi tải nhóm chat: ' + err.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const roomId = Number(id);
    const { room, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Không tìm thấy nhóm chat.' }, { status: 404 });
    }
    if (!perms.can_manage_room) {
      return NextResponse.json(
        { message: 'Chỉ Quản trị viên hoặc Thủ thư quản lý nhóm mới có quyền chỉnh sửa cấu hình & phân quyền phòng.' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const name = data?.name !== undefined ? String(data.name).trim() : room.name;
    const description = data?.description !== undefined ? String(data.description).trim() : room.description;
    const icon = data?.icon !== undefined ? (String(data.icon).trim().slice(0, 12) || room.icon) : room.icon;
    const roomType =
      data?.room_type && ['public', 'staff_only', 'private'].includes(data.room_type)
        ? data.room_type
        : room.room_type;
    const whoCanSend =
      data?.who_can_send && ['all_members', 'staff_only', 'moderators_only'].includes(data.who_can_send)
        ? data.who_can_send
        : room.who_can_send;
    const isLocked =
      data?.is_locked !== undefined ? (data.is_locked ? 1 : 0) : Number(room.is_locked || 0);

    if (!name || name.length < 2) {
      return NextResponse.json({ message: 'Tên nhóm chat không được để trống.' }, { status: 422 });
    }

    await query(
      `UPDATE chat_rooms
       SET name = ?, description = ?, icon = ?, room_type = ?, who_can_send = ?, is_locked = ?, updated_at = NOW()
       WHERE id = ?`,
      [name, description, icon, roomType, whoCanSend, isLocked, roomId]
    );

    // If room switched to staff_only, remove non-staff members cleanly
    if (roomType === 'staff_only') {
      await query(
        `DELETE m FROM chat_room_members m
         JOIN users u ON u.id = m.user_id
         WHERE m.room_id = ? AND u.role NOT IN ('admin', 'librarian')`,
        [roomId]
      );
    }

    const updated = await getRoomAndPermissions(roomId, user);

    return NextResponse.json({
      success: true,
      message: 'Đã cập nhật cấu hình và phân quyền nhóm chat thành công!',
      room: {
        ...updated.room,
        id: Number(updated.room.id),
        is_locked: Boolean(updated.room.is_locked),
        my_permissions: updated.perms,
      },
    });
  } catch (err) {
    console.error('Chat room PUT error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật nhóm chat: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const roomId = Number(id);
    const { room, perms } = await getRoomAndPermissions(roomId, user);

    if (!room) {
      return NextResponse.json({ message: 'Không tìm thấy nhóm chat.' }, { status: 404 });
    }
    if (!perms.can_delete_room) {
      return NextResponse.json(
        { message: 'Chỉ Quản trị viên hoặc Chủ nhóm (Thủ thư tạo nhóm) mới có quyền xóa nhóm chat.' },
        { status: 403 }
      );
    }

    await query('DELETE FROM chat_rooms WHERE id = ?', [roomId]);

    return NextResponse.json({
      success: true,
      message: `Đã xóa nhóm chat "${room.name}" thành công!`,
    });
  } catch (err) {
    console.error('Chat room DELETE error:', err);
    return NextResponse.json({ message: 'Lỗi xóa nhóm chat: ' + err.message }, { status: 500 });
  }
}
