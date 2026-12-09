import { queryOne } from '@/lib/db';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';

export function formatAssetUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return BACKEND_URL
    ? `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`
    : url.startsWith('/')
      ? url
      : `/${url}`;
}

export function computeRoomPermissions(room, user, membership) {
  const isSystemAdmin = user.role === 'admin';
  const isSystemStaff = ['admin', 'librarian'].includes(user.role);
  const memberRole = membership?.member_role || null;
  const isCreator = Number(room.created_by) === Number(user.id);

  let canView = false;
  if (isSystemAdmin) {
    canView = true;
  } else if (room.room_type === 'public') {
    canView = true;
  } else if (room.room_type === 'staff_only') {
    canView = isSystemStaff;
  } else if (room.room_type === 'private') {
    canView = isCreator || Boolean(membership);
  }

  const canManageRoom =
    isSystemAdmin ||
    (isSystemStaff && (isCreator || ['owner', 'moderator'].includes(memberRole)));

  const canDeleteRoom =
    isSystemAdmin ||
    (isSystemStaff && (isCreator || memberRole === 'owner'));

  const canModerateMessages =
    canManageRoom || memberRole === 'moderator' || memberRole === 'owner';

  const isMuted = Boolean(membership?.is_muted) && !isSystemAdmin;
  const memberCanSend = membership ? Boolean(membership.can_send) : true;
  const isLocked = Boolean(room.is_locked);

  let canSend = canView;
  let sendBlockReason = null;

  if (!canView) {
    canSend = false;
    sendBlockReason = 'Bạn không có quyền truy cập nhóm chat này.';
  } else if (isMuted) {
    canSend = false;
    sendBlockReason = 'Tài khoản của bạn đang bị tắt tiếng (cấm chat) trong nhóm này.';
  } else if (!memberCanSend && !isSystemAdmin) {
    canSend = false;
    sendBlockReason = 'Bạn được phân quyền Chỉ Đọc (không gửi tin nhắn) trong nhóm này.';
  } else if (isLocked && !canManageRoom) {
    canSend = false;
    sendBlockReason = 'Nhóm chat hiện đang tạm khóa gửi tin nhắn.';
  } else if (room.who_can_send === 'staff_only' && !isSystemStaff) {
    canSend = false;
    sendBlockReason = 'Kênh thông báo: chỉ Thủ thư và Quản trị viên mới được phép gửi tin nhắn.';
  } else if (room.who_can_send === 'moderators_only' && !canModerateMessages) {
    canSend = false;
    sendBlockReason = 'Nhóm này hiện chỉ cho phép Chủ nhóm & Phó nhóm gửi tin nhắn.';
  }

  return {
    can_view: canView,
    can_manage_room: canManageRoom,
    can_delete_room: canDeleteRoom,
    can_moderate_messages: canModerateMessages,
    can_send: canSend,
    send_block_reason: sendBlockReason,
    is_muted: isMuted,
    member_role: memberRole,
    is_member: Boolean(membership),
  };
}

export async function getRoomAndPermissions(roomId, user) {
  const room = await queryOne(
    `SELECT r.*, u.name AS creator_name, u.role AS creator_role
     FROM chat_rooms r
     LEFT JOIN users u ON u.id = r.created_by
     WHERE r.id = ? LIMIT 1`,
    [roomId]
  );
  if (!room) return { room: null, membership: null, perms: null };

  const membership = await queryOne(
    'SELECT * FROM chat_room_members WHERE room_id = ? AND user_id = ? LIMIT 1',
    [roomId, user.id]
  );

  const perms = computeRoomPermissions(room, user, membership);
  return { room, membership, perms };
}
