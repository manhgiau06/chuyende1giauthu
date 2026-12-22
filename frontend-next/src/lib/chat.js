import { query, queryOne } from '@/lib/db';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';
const globalForChatSchema = globalThis;

export function formatAssetUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return BACKEND_URL
    ? `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`
    : url.startsWith('/')
      ? url
      : `/${url}`;
}

export function buildDirectPairKey(userA, userB) {
  const a = Number(userA);
  const b = Number(userB);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return `dm:${lo}:${hi}`;
}

export async function ensureDirectChatSchema() {
  if (globalForChatSchema.__directChatSchemaReady) return;
  try {
    const col = await queryOne(
      `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'chat_rooms' AND COLUMN_NAME = 'room_type' LIMIT 1`
    );
    if (col && col.COLUMN_TYPE && !String(col.COLUMN_TYPE).includes("'direct'")) {
      await query(
        `ALTER TABLE chat_rooms
         MODIFY COLUMN room_type ENUM('public','staff_only','private','direct') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'public'`
      );
    }

    const pairCol = await queryOne(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'chat_rooms' AND COLUMN_NAME = 'direct_pair_key' LIMIT 1`
    );
    if (!pairCol) {
      await query(
        `ALTER TABLE chat_rooms
         ADD COLUMN direct_pair_key VARCHAR(64) COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL AFTER created_by,
         ADD UNIQUE KEY uq_chat_rooms_direct_pair (direct_pair_key)`
      );
    }
    globalForChatSchema.__directChatSchemaReady = true;
  } catch (err) {
    console.warn('ensureDirectChatSchema notice:', err.message);
  }
}

export async function getDirectPeersMap(roomIds, currentUserId) {
  const ids = (roomIds || []).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (ids.length === 0) return new Map();

  const placeholders = ids.map(() => '?').join(',');
  const rows = await query(
    `SELECT m.room_id, u.id, u.name, u.role, COALESCE(u.level, 1) AS level,
            u.avatar_url, u.avatar_frame_url,
            u.active_title_name, u.active_title_icon, u.active_title_color
     FROM chat_room_members m
     JOIN users u ON u.id = m.user_id
     WHERE m.room_id IN (${placeholders}) AND m.user_id <> ?`,
    [...ids, Number(currentUserId)]
  );

  const map = new Map();
  for (const r of rows) {
    map.set(Number(r.room_id), {
      id: Number(r.id),
      name: r.name,
      role: r.role,
      level: Number(r.level || 1),
      avatar_url: formatAssetUrl(r.avatar_url),
      avatar_frame_url: formatAssetUrl(r.avatar_frame_url),
      active_title_name: r.active_title_name || null,
      active_title_icon: r.active_title_icon || null,
      active_title_color: r.active_title_color || null,
    });
  }
  return map;
}

export function computeRoomPermissions(room, user, membership) {
  const isSystemAdmin = user.role === 'admin';
  const isSystemStaff = ['admin', 'librarian'].includes(user.role);
  const memberRole = membership?.member_role || null;
  const isCreator = Number(room.created_by) === Number(user.id);
  const isDirect = room.room_type === 'direct';

  let canView = false;
  if (isDirect) {
    // Direct 1-on-1 messages are strictly private to the two participants
    canView = Boolean(membership);
  } else if (isSystemAdmin) {
    canView = true;
  } else if (room.room_type === 'public') {
    canView = true;
  } else if (room.room_type === 'staff_only') {
    canView = isSystemStaff;
  } else if (room.room_type === 'private') {
    canView = isCreator || Boolean(membership);
  }

  const canManageRoom = isDirect
    ? false
    : isSystemAdmin ||
      (isSystemStaff && (isCreator || ['owner', 'moderator'].includes(memberRole)));

  const canDeleteRoom = isDirect
    ? false
    : isSystemAdmin ||
      (isSystemStaff && (isCreator || memberRole === 'owner'));

  const canModerateMessages = isDirect
    ? false
    : canManageRoom || memberRole === 'moderator' || memberRole === 'owner';

  const isMuted = Boolean(membership?.is_muted) && !isSystemAdmin;
  const memberCanSend = membership ? Boolean(membership.can_send) : true;
  const isLocked = Boolean(room.is_locked);

  let canSend = canView;
  let sendBlockReason = null;

  if (!canView) {
    canSend = false;
    sendBlockReason = isDirect
      ? 'Bạn không có quyền xem cuộc trò chuyện riêng này.'
      : 'Bạn không có quyền truy cập nhóm chat này.';
  } else if (isMuted) {
    canSend = false;
    sendBlockReason = 'Tài khoản của bạn đang bị tắt tiếng (cấm chat) trong nhóm này.';
  } else if (!memberCanSend && !isSystemAdmin) {
    canSend = false;
    sendBlockReason = 'Bạn được phân quyền Chỉ Đọc (không gửi tin nhắn) trong nhóm này.';
  } else if (isLocked && !canManageRoom) {
    canSend = false;
    sendBlockReason = 'Nhóm chat hiện đang tạm khóa gửi tin nhắn.';
  } else if (!isDirect && room.who_can_send === 'staff_only' && !isSystemStaff) {
    canSend = false;
    sendBlockReason = 'Kênh thông báo: chỉ Thủ thư và Quản trị viên mới được phép gửi tin nhắn.';
  } else if (!isDirect && room.who_can_send === 'moderators_only' && !canModerateMessages) {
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
