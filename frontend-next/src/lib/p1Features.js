import { query, queryOne } from '@/lib/db';
import { formatAssetUrl } from '@/lib/chat';

let p1SchemaReadyPromise = null;

export const VALID_SHELF_STATUSES = ['reading', 'plan_to_read', 'completed', 'favorite_collect'];

export const SHELF_STATUS_META = {
  reading: { key: 'reading', label: 'Đang đọc', color: 'blue' },
  plan_to_read: { key: 'plan_to_read', label: 'Muốn đọc', color: 'amber' },
  completed: { key: 'completed', label: 'Đã đọc xong', color: 'emerald' },
  favorite_collect: { key: 'favorite_collect', label: 'Sưu tầm VIP', color: 'violet' },
};

export const ACHIEVEMENT_CATALOG = [
  {
    key: 'first_read',
    title: 'Khởi Hành Đọc Thử',
    description: 'Mở đọc thử ít nhất 1 bộ Manga trong kho sách.',
    category: 'reading',
    rarity: 'common',
    target: 1,
    reward_stones: 20,
    reward_exp: 40,
    metric: 'books_read',
  },
  {
    key: 'bookworm_5',
    title: 'Mọt Sách Chăm Chỉ',
    description: 'Khám phá & đọc thử từ 5 bộ Manga khác nhau.',
    category: 'reading',
    rarity: 'rare',
    target: 5,
    reward_stones: 60,
    reward_exp: 100,
    metric: 'books_read',
  },
  {
    key: 'shelf_curator',
    title: 'Chủ Kệ Truyện Đam Mê',
    description: 'Sắp xếp từ 3 đầu sách vào Tủ Kệ Cá Nhân.',
    category: 'reading',
    rarity: 'common',
    target: 3,
    reward_stones: 35,
    reward_exp: 60,
    metric: 'shelf_count',
  },
  {
    key: 'library_borrower',
    title: 'Khách Quen Thư Viện',
    description: 'Tạo ít nhất 1 phiếu mượn sách giấy tại thư viện.',
    category: 'library',
    rarity: 'common',
    target: 1,
    reward_stones: 40,
    reward_exp: 80,
    metric: 'borrows_count',
  },
  {
    key: 'collector_buyer',
    title: 'Nhà Sưu Tầm Ấn Bản',
    description: 'Đặt mua ít nhất 1 đơn sách Manga sưu tầm.',
    category: 'library',
    rarity: 'rare',
    target: 1,
    reward_stones: 50,
    reward_exp: 90,
    metric: 'orders_count',
  },
  {
    key: 'critic_voice',
    title: 'Nhà Phê Bình Tâm Huyết',
    description: 'Đóng góp từ 2 đánh giá sách cho cộng đồng độc giả.',
    category: 'social',
    rarity: 'rare',
    target: 2,
    reward_stones: 40,
    reward_exp: 70,
    metric: 'reviews_count',
  },
  {
    key: 'social_butterfly',
    title: 'Giao Hữu Bốn Phương',
    description: 'Theo dõi ít nhất 1 bạn đọc trong cộng đồng Tri Thức Số.',
    category: 'social',
    rarity: 'common',
    target: 1,
    reward_stones: 25,
    reward_exp: 40,
    metric: 'following_count',
  },
  {
    key: 'chat_active',
    title: 'Hoạt Náo Viên Sảnh Chat',
    description: 'Gửi từ 5 tin nhắn giao lưu trong các nhóm chat.',
    category: 'social',
    rarity: 'common',
    target: 5,
    reward_stones: 30,
    reward_exp: 50,
    metric: 'messages_count',
  },
  {
    key: 'generous_soul',
    title: 'Hào Phóng Tặng Bảo',
    description: 'Gửi tặng Linh Thạch chúc mừng một bạn đọc khác.',
    category: 'social',
    rarity: 'epic',
    target: 1,
    reward_stones: 35,
    reward_exp: 60,
    metric: 'gifts_sent_count',
  },
  {
    key: 'chibi_stylist',
    title: 'Tín Đồ Thời Trang Chibi',
    description: 'Sở hữu từ 5 vật phẩm Khung, Danh hiệu hoặc Đồ Chibi.',
    category: 'collector',
    rarity: 'epic',
    target: 5,
    reward_stones: 50,
    reward_exp: 80,
    metric: 'treasures_count',
  },
  {
    key: 'streak_warrior',
    title: 'Tu Luyện Kiên Trì',
    description: 'Duy trì chuỗi điểm danh liên tiếp từ 3 ngày trở lên.',
    category: 'cultivation',
    rarity: 'rare',
    target: 3,
    reward_stones: 45,
    reward_exp: 75,
    metric: 'streak_days',
  },
  {
    key: 'realm_master',
    title: 'Đột Phá Cảnh Giới',
    description: 'Đạt Cấp Độ 5 trở lên trên hành trình tu vi đọc sách.',
    category: 'cultivation',
    rarity: 'legendary',
    target: 5,
    reward_stones: 80,
    reward_exp: 120,
    metric: 'level',
  },
];

const GENRE_PALETTE = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#0EA5E9', '#8B5CF6'];

export async function ensureP1Schema() {
  if (p1SchemaReadyPromise) return p1SchemaReadyPromise;
  p1SchemaReadyPromise = (async () => {
    await query(`
      CREATE TABLE IF NOT EXISTS user_bookshelf (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        book_id BIGINT UNSIGNED NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'reading',
        note VARCHAR(255) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_user_bookshelf (user_id, book_id),
        INDEX idx_bookshelf_user_status (user_id, status, updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS user_follows (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        follower_id BIGINT UNSIGNED NOT NULL,
        following_id BIGINT UNSIGNED NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_user_follow (follower_id, following_id),
        INDEX idx_following_id (following_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS stone_gifts (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        sender_id BIGINT UNSIGNED NOT NULL,
        recipient_id BIGINT UNSIGNED NOT NULL,
        amount INT NOT NULL,
        message VARCHAR(200) NULL,
        gift_date VARCHAR(10) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_gift_sender_date (sender_id, gift_date),
        INDEX idx_gift_recipient (recipient_id, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS user_achievements (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        achievement_key VARCHAR(64) NOT NULL,
        unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        reward_claimed TINYINT(1) NOT NULL DEFAULT 0,
        claimed_at DATETIME NULL,
        UNIQUE KEY uniq_user_achievement (user_id, achievement_key),
        INDEX idx_ach_user (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const colCheck = await queryOne(
      `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'chat_messages' AND COLUMN_NAME = 'attached_book_id'`
    );
    if (Number(colCheck?.cnt || 0) === 0) {
      await query(`ALTER TABLE chat_messages ADD COLUMN attached_book_id BIGINT UNSIGNED NULL AFTER content`);
    }
  })().catch((err) => {
    p1SchemaReadyPromise = null;
    throw err;
  });
  return p1SchemaReadyPromise;
}

export async function hydrateAttachedBooksMap(bookIds) {
  const uniqueIds = [...new Set(bookIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0))];
  const map = new Map();
  if (uniqueIds.length === 0) return map;

  const placeholders = uniqueIds.map(() => '?').join(',');
  const rows = await query(
    `SELECT b.id, b.title, b.author, b.cover_image, b.sale_price, b.is_salable, b.is_borrowable,
            c.name AS category_name,
            (SELECT COUNT(*) FROM book_copies bc WHERE bc.book_id = b.id AND bc.status = 'available') AS available_copies_count
     FROM books b
     LEFT JOIN categories c ON c.id = b.category_id
     WHERE b.id IN (${placeholders})`,
    uniqueIds
  );

  for (const r of rows) {
    map.set(Number(r.id), {
      id: Number(r.id),
      title: r.title,
      author: r.author || '',
      cover_image: formatAssetUrl(r.cover_image),
      sale_price: Number(r.sale_price || 0),
      is_salable: Boolean(r.is_salable),
      is_borrowable: Boolean(r.is_borrowable),
      category_name: r.category_name || 'Manga',
      available_copies_count: Number(r.available_copies_count || 0),
    });
  }
  return map;
}

export async function computeUserAchievementsAndStats(userId, persistUnlocks = true) {
  await ensureP1Schema();
  const uid = Number(userId);

  const [
    userRow,
    readRow,
    shelfRow,
    borrowRow,
    orderRow,
    reviewRow,
    followRow,
    followerRow,
    msgRow,
    giftRow,
    treasureRow,
    existingAchRows,
    genreRows,
  ] = await Promise.all([
    queryOne('SELECT id, role, COALESCE(level, 1) AS level, COALESCE(exp, 0) AS exp, COALESCE(streak_days, 0) AS streak_days FROM users WHERE id = ? LIMIT 1', [uid]),
    queryOne('SELECT COUNT(DISTINCT book_id) AS cnt FROM user_reading_progress WHERE user_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM user_bookshelf WHERE user_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM borrow_tickets WHERE reader_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne("SELECT COUNT(*) AS cnt FROM orders WHERE reader_id = ? AND order_status <> 'cancelled'", [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM book_reviews WHERE reader_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM user_follows WHERE follower_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM user_follows WHERE following_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM chat_messages WHERE user_id = ? AND is_deleted = 0', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM stone_gifts WHERE sender_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    queryOne('SELECT COUNT(*) AS cnt FROM user_unlocked_items WHERE user_id = ?', [uid]).catch(() => ({ cnt: 0 })),
    query('SELECT achievement_key, unlocked_at, reward_claimed, claimed_at FROM user_achievements WHERE user_id = ?', [uid]).catch(() => []),
    query(
      `SELECT c.name AS genre_name, COUNT(*) AS score
       FROM (
         SELECT book_id FROM user_reading_progress WHERE user_id = ?
         UNION ALL
         SELECT book_id FROM user_bookshelf WHERE user_id = ?
         UNION ALL
         SELECT book_id FROM wishlists WHERE reader_id = ?
         UNION ALL
         SELECT bc.book_id FROM borrow_items bi
           JOIN borrow_tickets bt ON bt.id = bi.borrow_ticket_id
           JOIN book_copies bc ON bc.id = bi.book_copy_id
           WHERE bt.reader_id = ?
         UNION ALL
         SELECT oi.book_id FROM order_items oi
           JOIN orders o ON o.id = oi.order_id
           WHERE o.reader_id = ? AND o.order_status <> 'cancelled'
       ) activity
       JOIN books b ON b.id = activity.book_id
       JOIN categories c ON c.id = b.category_id
       GROUP BY c.id, c.name
       ORDER BY score DESC
       LIMIT 6`,
      [uid, uid, uid, uid, uid]
    ).catch(() => []),
  ]);

  const metrics = {
    books_read: Number(readRow?.cnt || 0),
    shelf_count: Number(shelfRow?.cnt || 0),
    borrows_count: Number(borrowRow?.cnt || 0),
    orders_count: Number(orderRow?.cnt || 0),
    reviews_count: Number(reviewRow?.cnt || 0),
    following_count: Number(followRow?.cnt || 0),
    followers_count: Number(followerRow?.cnt || 0),
    messages_count: Number(msgRow?.cnt || 0),
    gifts_sent_count: Number(giftRow?.cnt || 0),
    treasures_count: Number(treasureRow?.cnt || 0),
    streak_days: Number(userRow?.streak_days || 0),
    level: Number(userRow?.level || 1),
  };

  const savedMap = new Map(existingAchRows.map((r) => [r.achievement_key, r]));
  const newlyUnlocked = [];
  const now = new Date();

  const achievements = ACHIEVEMENT_CATALOG.map((def) => {
    const current = Number(metrics[def.metric] || 0);
    const saved = savedMap.get(def.key);
    const unlocked = Boolean(saved) || current >= def.target;
    if (unlocked && !saved) {
      newlyUnlocked.push(def.key);
    }
    const percent = Math.min(100, Math.round((Math.min(current, def.target) / def.target) * 100));
    return {
      ...def,
      current: Math.min(current, def.target),
      raw_current: current,
      percent,
      unlocked,
      unlocked_at: saved?.unlocked_at || (unlocked ? now.toISOString() : null),
      reward_claimed: Boolean(saved?.reward_claimed),
      claimed_at: saved?.claimed_at || null,
    };
  });

  if (persistUnlocks && newlyUnlocked.length > 0) {
    for (const key of newlyUnlocked) {
      await query(
        `INSERT IGNORE INTO user_achievements (user_id, achievement_key, unlocked_at, reward_claimed)
         VALUES (?, ?, ?, 0)`,
        [uid, key, now]
      ).catch(() => {});
    }
  }

  const totalGenreScore = genreRows.reduce((s, r) => s + Number(r.score || 0), 0);
  const topGenres = genreRows.map((r, idx) => {
    const score = Number(r.score || 0);
    return {
      name: r.genre_name,
      count: score,
      percent: totalGenreScore > 0 ? Math.max(4, Math.round((score / totalGenreScore) * 100)) : 0,
      color: GENRE_PALETTE[idx % GENRE_PALETTE.length],
    };
  });

  const unlockedList = achievements.filter((a) => a.unlocked);
  const isReader = !userRow || userRow.role === 'reader';
  const unclaimedCount = isReader ? unlockedList.filter((a) => !a.reward_claimed).length : 0;

  return {
    metrics,
    summary: {
      books_read: metrics.books_read,
      shelf_count: metrics.shelf_count,
      borrows_count: metrics.borrows_count,
      orders_count: metrics.orders_count,
      reviews_count: metrics.reviews_count,
      following_count: metrics.following_count,
      followers_count: metrics.followers_count,
      unlocked_count: unlockedList.length,
      total_achievements: achievements.length,
      unclaimed_count: unclaimedCount,
    },
    top_genres: topGenres,
    achievements,
  };
}

export function getVnTodayDate() {
  const vnTime = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().slice(0, 10);
}
