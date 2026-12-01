import { NextResponse } from 'next/server';
import { query, getSystemConfig } from '@/lib/db';
import { hydrateBooks, parseRequestData } from '@/lib/helpers';

function normalizeVi(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export async function POST(request) {
  try {
    const { data } = await parseRequestData(request);
    const message = String(data.message || '').trim();

    if (!message) {
      return NextResponse.json(
        { message: 'Vui lòng nhập câu hỏi cho Trợ lý AI.' },
        { status: 422 }
      );
    }

    const rawBooks = await query('SELECT * FROM books ORDER BY id ASC');
    const books = await hydrateBooks(rawBooks);
    const normMsg = normalizeVi(message);

    const lateFee = Number((await getSystemConfig('late_fee_per_day', 5000)) || 5000);
    const maxBorrow = Number((await getSystemConfig('max_borrow_books', 5)) || 5);
    const renewDays = Number((await getSystemConfig('renew_days', 7)) || 7);
    const shipFee = Number((await getSystemConfig('shipping_fee', 30000)) || 30000);

    // 1. Hỏi về Lịch phát hành hôm nay / tuần này
    if (
      normMsg.includes('lich phat hanh') ||
      normMsg.includes('lich ra') ||
      normMsg.includes('hom nay ra') ||
      normMsg.includes('chap moi') ||
      normMsg.includes('tap moi')
    ) {
      const vnDay = new Date().getDay();
      const todayDayId = vnDay === 0 ? 8 : vnDay + 1;
      const dayLabels = { 2: 'Thứ Hai', 3: 'Thứ Ba', 4: 'Thứ Tư', 5: 'Thứ Năm', 6: 'Thứ Sáu', 7: 'Thứ Bảy', 8: 'Chủ Nhật' };
      const todayLabel = dayLabels[todayDayId] || 'Hôm nay';

      let schedRows = [];
      try {
        schedRows = await query(
          `SELECT rs.*, b.title AS book_title
           FROM release_schedules rs
           JOIN books b ON rs.book_id = b.id
           WHERE rs.is_active = 1 AND rs.day_id = ?
           ORDER BY rs.release_time ASC`,
          [todayDayId]
        );
        if (schedRows.length === 0) {
          schedRows = await query(
            `SELECT rs.*, b.title AS book_title
             FROM release_schedules rs
             JOIN books b ON rs.book_id = b.id
             WHERE rs.is_active = 1
             ORDER BY rs.day_id ASC, rs.release_time ASC LIMIT 5`
          );
        }
      } catch {}

      const schedBookIds = new Set(schedRows.map((r) => Number(r.book_id)));
      const schedBooks = books.filter((b) => schedBookIds.has(Number(b.id))).slice(0, 4);

      if (schedRows.length > 0) {
        const lines = schedRows
          .map((r) => `• **${r.book_title}** — ${r.chapter_label} (${r.day_name}, ${r.release_time || '09:00'})`)
          .join('\n');
        return NextResponse.json({
          reply:
            `📅 **Lịch Phát Hành Manga (${todayLabel}):**\n${lines}\n\n` +
            `💡 Bạn có thể mở mục **Lịch Ra Mắt** trên thanh menu để bấm chuông 🔔 nhận thông báo ngay khi tập mới lên kệ!`,
          suggested_books: schedBooks,
        });
      }
    }

    // 2. Hỏi về Linh Thạch, Nhiệm vụ ngày, Vòng Quay Bảo Khố, Shop, Voucher, Cảnh Giới
    if (
      normMsg.includes('linh thach') ||
      normMsg.includes('nhiem vu') ||
      normMsg.includes('diem danh') ||
      normMsg.includes('bao danh') ||
      normMsg.includes('voucher') ||
      normMsg.includes('giam gia') ||
      normMsg.includes('vong quay') ||
      normMsg.includes('gacha') ||
      normMsg.includes('tiem') ||
      normMsg.includes('tu vi') ||
      normMsg.includes('canh gioi')
    ) {
      let voucherLines = '';
      try {
        const vouchers = await query('SELECT name, price_stones FROM shop_vouchers WHERE is_active = 1 ORDER BY price_stones ASC LIMIT 4');
        if (vouchers.length > 0) {
          voucherLines =
            `\n🎫 **Voucher hot đang mở đổi tại Tiệm Linh Thạch:**\n` +
            vouchers.map((v) => `• ${v.name} — Giá **${v.price_stones} 💎**`).join('\n');
        }
      } catch {}

      return NextResponse.json({
        reply:
          `💎 **Cẩm Nang Cày Tu Vi & Linh Thạch 4.0:**\n` +
          `• **Báo Danh Hàng Ngày**: Nhận ngay **+50 EXP & +20 💎** (tăng dần theo chuỗi streak liên tiếp!).\n` +
          `• **Nhiệm Vụ Ngày**: Hoàn thành đọc thử, viết đánh giá, mượn/mua sách để nhận thêm hàng chục Linh Thạch mỗi ngày.\n` +
          `• **🎡 Vòng Quay Bảo Khố**: Mỗi ngày có **1 lượt quay MIỄN PHÍ** (lượt thêm 30 💎) trúng tới **+200 💎**, Voucher 15k hoặc Lệnh Bài Gia Hạn!\n` +
          `• **Xác Nhận Đã Nhận Hàng**: Nhận thêm **+25 EXP & +15 💎** cho mỗi đơn sách hoàn tất.\n` +
          `• **Tiêu Linh Thạch**: Mở **Tiệm Linh Thạch** để sở hữu Avatar Anime độc quyền, Khung Viền động, Danh Hiệu Phát Sáng & Voucher giảm giá!${voucherLines}`,
        suggested_books: books.filter((b) => b.available_copies_count > 0).slice(0, 3),
      });
    }

    // 3. Hỏi về Bảng Phong Thần / Top Cao Thủ / Top Truyện Thịnh Hành
    if (
      normMsg.includes('bang xep hang') ||
      normMsg.includes('phong than') ||
      normMsg.includes('bxh') ||
      normMsg.includes('thinh hanh') ||
      normMsg.includes('hot nhat') ||
      normMsg.includes('noi bat') ||
      normMsg.includes('hay nhat') ||
      normMsg.includes('top ')
    ) {
      let topUsersText = '';
      try {
        const topUsers = await query(
          `SELECT name, level, exp, spirit_stones FROM users WHERE is_active = 1 ORDER BY exp DESC, level DESC LIMIT 3`
        );
        if (topUsers.length > 0) {
          topUsersText =
            `🏆 **Top 3 Cao Thủ Bảng Phong Thần hiện tại:**\n` +
            topUsers
              .map(
                (u, i) =>
                  `${i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'} **${u.name}** — Cấp ${u.level || 1} (${Number(u.exp || 0).toLocaleString('vi-VN')} EXP · ${Number(u.spirit_stones || 0)} 💎)`
              )
              .join('\n') +
            `\n\n`;
        }
      } catch {}

      let topBooks = books.slice(0, 4);
      try {
        const popularRows = await query(
          `SELECT b.id, COUNT(r.id) AS review_cnt, COALESCE(AVG(r.rating), 0) AS avg_rating
           FROM books b
           LEFT JOIN book_reviews r ON r.book_id = b.id
           GROUP BY b.id
           ORDER BY review_cnt DESC, avg_rating DESC, b.id ASC
           LIMIT 4`
        );
        if (popularRows.length > 0) {
          const mapB = Object.fromEntries(books.map((b) => [Number(b.id), b]));
          const ordered = popularRows.map((p) => mapB[Number(p.id)]).filter(Boolean);
          if (ordered.length > 0) topBooks = ordered;
        }
      } catch {}

      return NextResponse.json({
        reply: `${topUsersText}🔥 **Top Manga & Tác Phẩm Thịnh Hành Nhất Thư Viện:**\nBấm trực tiếp vào bìa sách bên dưới để xem chi tiết hoặc mở **Đọc Thử 3D** nhé!`,
        suggested_books: topBooks,
      });
    }

    // 4. Hỏi về quy định mượn trả / phí phạt / gia hạn / vận chuyển / freeship
    if (
      normMsg.includes('quy dinh') ||
      normMsg.includes('phi phat') ||
      normMsg.includes('tre han') ||
      normMsg.includes('qua han') ||
      normMsg.includes('gia han') ||
      normMsg.includes('bao nhieu cuon') ||
      normMsg.includes('phi ship') ||
      normMsg.includes('freeship') ||
      normMsg.includes('van chuyen')
    ) {
      return NextResponse.json({
        reply:
          `📌 **Quy Định Hiện Hành Của Thư Viện Tri Thức Số 4.0:**\n` +
          `• **Hạn mức mượn**: Từ **3 – 10 cuốn** tùy Hạng Thẻ VIP (*Đồng / Bạc / Hoàng Kim / Chí Tôn*, mặc định **${maxBorrow} cuốn / 14 ngày**).\n` +
          `• **Gia hạn trực tuyến**: Miễn phí gia hạn **+${renewDays} ngày** trên web (có thể dùng thêm **Lệnh Bài Gia Hạn** từ Tiệm Linh Thạch).\n` +
          `• **Phí phạt quá hạn**: **${lateFee.toLocaleString('vi-VN')}đ / ngày / cuốn** (quét VietQR thanh toán tự động).\n` +
          `• **Mua sách & Giao hàng**: Phí ship **${shipFee.toLocaleString('vi-VN')}đ** — **MIỄN PHÍ SHIP (Freeship)** cho đơn hàng từ **200.000đ** trở lên!\n` +
          `• **Đơn mua & Vận đơn 1 chạm**: Xem lại đơn hàng, hủy đơn chờ duyệt (tự hoàn kho & Voucher) hoặc bấm *"Đã Nhận Hàng"* để nhận thưởng **+25 EXP & +15 💎**!`,
        suggested_books: books.filter((b) => b.available_copies_count > 0).slice(0, 3),
      });
    }

    // 5. Hỏi về Đọc thử Sách Lật 3D
    if (normMsg.includes('doc thu') || normMsg.includes('sach lat') || normMsg.includes('flipbook') || normMsg.includes('3d')) {
      return NextResponse.json({
        reply:
          `📖 **Tính Năng Sách Lật 3D Như Thật:**\n` +
          `• Bấm nút **"Đọc Thử 3D"** ngay trên bìa truyện để mở sách bìa cứng 3D với trang truyện scan thật độ phân giải cao!\n` +
          `• Hỗ trợ **lật trang 2 mặt 3D**, âm thanh sột soạt trang giấy, **chế độ đọc Nhật Bản Phải → Trái (RTL)**, zoom cận cảnh và tự lưu tiến độ đọc.\n` +
          `• Dưới đây là một số bộ truyện đang có bản Đọc Thử 3D cực nét:`,
        suggested_books: books.slice(0, 4),
      });
    }

    // 6. Tư vấn truyện theo tâm trạng / gu đọc (Mood & Manga Sub-genre Recommender)
    const moodProfiles = [
      {
        label: 'Hành Động Nghẹt Thở & Shonen Chiến Đấu 🔥',
        desc: 'Những siêu phẩm chiến đấu mãn nhãn, tinh thần đồng đội bùng nổ và những pha lật kèo cực cuốn:',
        keys: ['hanh dong', 'chien dau', 'shonen', 'kich tinh', 'nghet tho', 'mau lua', 'hai tac', 'ninja', 'sat quy', 'tu than', 'danh nhau', 'anime'],
        matchWords: ['one piece', 'dragon ball', 'naruto', 'bleach', 'jujutsu', 'chainsaw', 'hunter', 'demon', 'kimetsu', 'attack', 'shonen', 'hanh dong'],
      },
      {
        label: 'Trinh Thám Đấu Trí & Bí Ẩn Hack Não 🕵️',
        desc: 'Nếu bạn mê suy luận phá án, đấu trí nghẹt thở từng khung tranh thì đừng bỏ qua các bộ này:',
        keys: ['trinh tham', 'dau tri', 'hack nao', 'bi an', 'tham tu', 'suy luan', 'kinh di', 'tam ly', 'dark'],
        matchWords: ['conan', 'death note', 'tokyo ghoul', 'trinh tham', 'bi an', 'tam ly', 'monster'],
      },
      {
        label: 'Hài Hước Chữa Lành & Giải Trí Nhẹ Nhàng ✨',
        desc: 'Đọc để xả stress, cười thả ga và cảm nhận sự ấm áp dễ thương sau giờ học/làm việc:',
        keys: ['hai huoc', 'chua lanh', 'nhe nhang', 'gia dinh', 'vui', 'stress', 'thu gian', 'buon', 'de thuong', 'thieu nhi'],
        matchWords: ['spy', 'family', 'hoang tu be', 'doraemon', 'hai', 'gia dinh', 'chua lanh', 'thieu nhi'],
      },
      {
        label: 'Phép Thuật, Kỳ Ảo & Phiêu Lưu Thế Giới Mới 🪄',
        desc: 'Đắm chìm trong thế giới phép thuật huyền bí, giả kim thuật và những chuyến phiêu lưu kỳ diệu:',
        keys: ['phep thuat', 'ky ao', 'fantasy', 'phieu luu', 'phu thuy', 'gia kim', 'ma thuat'],
        matchWords: ['harry potter', 'fullmetal', 'alchemist', 'one piece', 'hunter', 'ky ao', 'phep thuat'],
      },
    ];

    for (const mood of moodProfiles) {
      if (mood.keys.some((k) => normMsg.includes(k))) {
        const matched = books.filter((b) => {
          const hay = normalizeVi(`${b.title} ${b.author} ${b.category?.name || ''} ${b.description || ''}`);
          return mood.matchWords.some((mw) => hay.includes(mw));
        });
        if (matched.length > 0) {
          return NextResponse.json({
            reply: `🎯 **Gợi Ý Gu Đọc: ${mood.label}**\n${mood.desc}`,
            suggested_books: matched.slice(0, 4),
          });
        }
      }
    }

    // 7. Tìm kiếm / Tóm tắt theo tên sách hoặc tác giả khớp trực tiếp
    const directMatches = books.filter((b) => {
      const t = normalizeVi(b.title);
      const a = normalizeVi(b.author);
      const shortTitle = t.split(/[:(-]/)[0].trim();
      return (
        (t.length > 3 && normMsg.includes(t)) ||
        (shortTitle.length > 3 && normMsg.includes(shortTitle)) ||
        (a.length > 3 && normMsg.includes(a))
      );
    });

    if (directMatches.length > 0) {
      const b = directMatches[0];
      return NextResponse.json({
        reply:
          `📖 **Thông Tin & Tóm Tắt "${b.title}":**\n` +
          `• **Tác giả**: ${b.author} (${b.publisher || 'NXB'}, ${b.publish_year || 'N/A'})\n` +
          `• **Thể loại**: ${b.category?.name || 'Manga / Sách'}\n` +
          `• **Nội dung nổi bật**: ${b.description || 'Ấn phẩm đặc sắc có sẵn bản Đọc Thử 3D tại thư viện.'}\n` +
          `• **Tình trạng kho**: Còn **${b.available_copies_count} bản sao** mượn miễn phí & **${b.available_stock_count} cuốn** bán mới (Giá: **${Number(b.sale_price || 0).toLocaleString('vi-VN')}đ**).`,
        suggested_books: directMatches.slice(0, 3),
      });
    }

    // 8. Lọc theo giá tiền (VD: dưới 50k, dưới 100k, rẻ nhất)
    if (normMsg.includes('re') || normMsg.includes('gia') || /\b(\d+)\s*k\b/.test(normMsg) || normMsg.includes('uu dai')) {
      const priceMatch = normMsg.match(/\b(\d+)\s*k\b/);
      const maxPrice = priceMatch ? Number(priceMatch[1]) * 1000 : null;
      let affordable = [...books].filter((b) => b.is_salable && b.available_stock_count > 0);
      if (maxPrice) {
        const under = affordable.filter((b) => Number(b.sale_price || 0) <= maxPrice);
        if (under.length > 0) affordable = under;
      }
      affordable.sort((a, b) => a.sale_price - b.sale_price);

      return NextResponse.json({
        reply: maxPrice
          ? `💰 Dưới đây là các tựa sách có **giá ưu đãi từ ${maxPrice.toLocaleString('vi-VN')}đ trở xuống** (nhớ gom đơn từ **200.000đ** để được **Freeship** nhé!):`
          : `💡 Dưới đây là các đầu sách có **mức giá tốt nhất** đang sẵn hàng tại Thư Viện (đơn từ **200.000đ** được **Freeship**):`,
        suggested_books: affordable.slice(0, 4),
      });
    }

    // 9. Lọc theo từ khóa bất kỳ trong câu hỏi
    const stopWords = new Set(['cho', 'minh', 'toi', 'muon', 'tim', 'goi', 'sach', 'truyen', 'nao', 'hay', 'cua', 'mot', 'voi']);
    const words = normMsg.split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w));
    const scored = books
      .map((b) => {
        const hay = normalizeVi(`${b.title} ${b.author} ${b.category?.name || ''} ${b.description || ''}`);
        let score = 0;
        for (const w of words) {
          if (hay.includes(w)) score += 1;
        }
        return { book: b, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      const topBooks = scored.slice(0, 4).map((x) => x.book);
      return NextResponse.json({
        reply: `🔍 Dựa trên yêu cầu của bạn, Trợ lý AI Manga gợi ý **${topBooks.length} tác phẩm** phù hợp nhất hiện có trên kệ:`,
        suggested_books: topBooks,
      });
    }

    // 10. Mặc định
    const availableBooks = books.filter((b) => b.available_copies_count > 0).slice(0, 4);
    return NextResponse.json({
      reply:
        `👋 Chào bạn! Mình là **Trợ Lý AI Manga 4.0**.\n` +
        `Thư viện hiện có **${books.length} đầu sách & Manga** kèm chế độ **Đọc Thử 3D**. Bạn có thể hỏi mình:\n` +
        `• *"Lịch phát hành manga hôm nay có gì?"*\n` +
        `• *"Gợi ý truyện hành động nghẹt thở / trinh thám đấu trí / hài hước chữa lành"*\n` +
        `• *"Cách cày Linh Thạch, Vòng Quay Bảo Khố & đổi Voucher"*\n` +
        `• *"Quy định mượn trả & Freeship 200k"*\n\n` +
        `Dưới đây là một số tựa nổi bật sẵn sàng mượn đọc ngay:`,
      suggested_books: availableBooks,
    });
  } catch (err) {
    console.error('AI Chat error:', err);
    return NextResponse.json(
      { message: 'Trợ lý AI đang bận, vui lòng thử lại sau.' },
      { status: 500 }
    );
  }
}
