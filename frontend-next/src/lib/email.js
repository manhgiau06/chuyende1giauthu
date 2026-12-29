import { query, queryOne, getSystemConfig } from './db';

function getNodemailer() {
  try {
    const mod = eval("require('nodemailer')");
    return mod?.default || mod;
  } catch {
    return null;
  }
}

/**
 * Lấy cấu hình Gmail SMTP từ system_configs hoặc biến môi trường
 */
export async function getGmailConfig() {
  try {
    const userRow = await queryOne("SELECT value FROM system_configs WHERE `key` = 'gmail_user' LIMIT 1");
    const passRow = await queryOne("SELECT value FROM system_configs WHERE `key` = 'gmail_app_password' LIMIT 1");
    const nameRow = await queryOne("SELECT value FROM system_configs WHERE `key` = 'gmail_sender_name' LIMIT 1");

    return {
      gmail_user: userRow?.value || process.env.GMAIL_USER || '',
      gmail_app_password: passRow?.value || process.env.GMAIL_APP_PASSWORD || '',
      gmail_sender_name: nameRow?.value || process.env.GMAIL_SENDER_NAME || 'Thư Viện Online 4.0 - Tri Thức Số',
      is_configured: Boolean((userRow?.value || process.env.GMAIL_USER) && (passRow?.value || process.env.GMAIL_APP_PASSWORD)),
    };
  } catch (err) {
    console.error('Error fetching gmail config:', err);
    return {
      gmail_user: process.env.GMAIL_USER || '',
      gmail_app_password: process.env.GMAIL_APP_PASSWORD || '',
      gmail_sender_name: process.env.GMAIL_SENDER_NAME || 'Thư Viện Online 4.0 - Tri Thức Số',
      is_configured: Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD),
    };
  }
}

/**
 * Lưu cấu hình Gmail SMTP vào system_configs
 */
export async function saveGmailConfig({ gmail_user, gmail_app_password, gmail_sender_name }) {
  const configs = [
    { key: 'gmail_user', value: (gmail_user || '').trim(), desc: 'Tài khoản Gmail gửi thông báo' },
    { key: 'gmail_app_password', value: (gmail_app_password || '').trim(), desc: 'Mật khẩu ứng dụng Gmail (16 ký tự)' },
    { key: 'gmail_sender_name', value: (gmail_sender_name || 'Thư Viện Online 4.0 - Tri Thức Số').trim(), desc: 'Tên hiển thị người gửi email' },
  ];

  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  for (const cfg of configs) {
    const existing = await queryOne("SELECT id FROM system_configs WHERE `key` = ? LIMIT 1", [cfg.key]);
    if (existing) {
      await query(
        "UPDATE system_configs SET `value` = ?, `description` = ?, `updated_at` = ? WHERE `key` = ?",
        [cfg.value, cfg.desc, now, cfg.key]
      );
    } else {
      await query(
        "INSERT INTO system_configs (`key`, `value`, `description`, `created_at`, `updated_at`) VALUES (?, ?, ?, ?, ?)",
        [cfg.key, cfg.value, cfg.desc, now, now]
      );
    }
  }

  return getGmailConfig();
}

/**
 * Kiểm tra kết nối tới máy chủ Gmail SMTP
 */
export async function verifyGmailConnection(customConfig = null) {
  const config = customConfig || (await getGmailConfig());

  if (!config.gmail_user || !config.gmail_app_password) {
    return {
      success: false,
      message: 'Chưa cấu hình tài khoản Gmail hoặc Mật khẩu ứng dụng (App Password).',
    };
  }

  try {
    const nodemailer = getNodemailer();
    if (!nodemailer) {
      return {
        success: false,
        message: 'Thư viện nodemailer chưa được cài đặt trong container backend.',
      };
    }
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.gmail_user,
        pass: config.gmail_app_password.replace(/\s+/g, ''), // Loại bỏ khoảng trắng thừa
      },
    });

    await transporter.verify();
    return {
      success: true,
      message: `Kết nối thành công đến máy chủ Gmail (${config.gmail_user})! Sẵn sàng gửi thư.`,
    };
  } catch (err) {
    console.error('Gmail SMTP Verification error:', err);
    return {
      success: false,
      message: `Không thể kết nối đến Gmail: ${err.message || 'Sai thông tin đăng nhập hoặc mật khẩu ứng dụng'}. Hãy chắc chắn bạn dùng Mật Khẩu Ứng Dụng (App Password 16 chữ cái).`,
    };
  }
}

/**
 * Tạo mẫu HTML thư điện tử giới thiệu sách mới chuẩn Responsive & Visual sang trọng
 */
export function buildBookShowcaseEmailHtml({ books = [], greetingMessage = '', recipientName = 'Độc giả mến thương', appUrl = 'http://127.0.0.1:5173' }) {
  const formattedBooks = books.map((b) => {
    const priceVnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(b.sale_price || 0);
    const coverUrl = b.cover_image?.startsWith('http')
      ? b.cover_image
      : 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';

    return `
      <div style="background: #ffffff; border: 1px solid #e7ded5; border-radius: 16px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
          <tr>
            <td width="130" valign="top" style="padding-right: 18px;">
              <img src="${coverUrl}" alt="${b.title}" width="120" style="width: 120px; max-height: 175px; object-fit: contain; border-radius: 10px; border: 1px solid #eae3d9; display: block; box-shadow: 0 4px 10px rgba(0,0,0,0.08);" />
            </td>
            <td valign="top">
              <span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; border-radius: 20px; letter-spacing: 0.5px; margin-bottom: 8px;">
                ${b.category_name || b.category?.name || 'Sách Mới'}
              </span>
              <h3 style="margin: 0 0 6px 0; font-family: 'Georgia', serif; font-size: 18px; line-height: 1.35; color: #0f172a; font-weight: bold;">
                ${b.title}
              </h3>
              <p style="margin: 0 0 8px 0; font-size: 13px; color: #64748b;">
                Tác giả: <strong style="color: #334155;">${b.author || 'Đang cập nhật'}</strong> ${b.publisher ? `• NXB ${b.publisher}` : ''} ${b.publish_year ? `(${b.publish_year})` : ''}
              </p>
              <div style="font-size: 13px; color: #475569; line-height: 1.5; margin-bottom: 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                ${b.description || 'Tác phẩm đặc sắc vừa cập bến Thư viện với nội dung hấp dẫn, giàu giá trị tri thức.'}
              </div>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle">
                    <span style="font-size: 15px; font-weight: 800; color: #e11d48; margin-right: 10px;">
                      ${priceVnd}
                    </span>
                    <span style="font-size: 11px; color: #059669; font-weight: 600; background: #ecfdf5; padding: 2px 8px; border-radius: 6px;">
                      ✓ Có sẵn mượn đọc
                    </span>
                  </td>
                  <td align="right" valign="middle">
                    <a href="${appUrl}" target="_blank" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-size: 12px; font-weight: bold; padding: 8px 16px; border-radius: 10px; box-shadow: 0 2px 8px rgba(37,99,235,0.3);">
                      Mượn / Đọc Thử &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </div>
    `;
  }).join('');

  return `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; max-width: 640px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0;">
  <!-- Header Banner -->
  <div style="background: linear-gradient(135deg, #1e293b 0%, #312e81 55%, #0f172a 100%); padding: 24px 24px; text-align: center; color: #ffffff;">
    <span style="display: inline-block; background: rgba(255,255,255,0.14); color: #fcd34d; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.2px; padding: 4px 12px; border-radius: 30px; margin-bottom: 10px; border: 1px solid rgba(255,255,255,0.2);">
      ★ THÔNG BÁO SÁCH MỚI — TRI THỨC SỐ ★
    </span>
    <h1 style="margin: 0 0 6px 0; font-size: 21px; font-weight: 800; color: #ffffff; letter-spacing: -0.3px;">
      Tác Phẩm Mới Cập Bến Thư Viện
    </h1>
    <p style="margin: 0; font-size: 12px; color: #cbd5e1; line-height: 1.5;">
      Đọc thử 20 trang đầu miễn phí • Mượn sách tiện lợi &amp; Giao nhanh toàn quốc
    </p>
  </div>

  <!-- Main Body -->
  <div style="padding: 20px 22px;">
    <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0 0 12px 0;">
      Xin chào <strong>${recipientName}</strong>,
    </p>
    <div style="font-size: 13px; line-height: 1.65; color: #334155; margin: 0 0 18px 0; background: #f8fafc; border-left: 4px solid #4f46e5; padding: 12px 14px; border-radius: 0 10px 10px 0;">
      ${greetingMessage || 'Ban Quản Trị & Thủ Thư xin giới thiệu đến bạn những tựa sách mới đặc sắc vừa cập bến kho truyện tuần này. Hãy khám phá và đọc thử ngay trên web!'}
    </div>

    <h2 style="font-size: 15px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0; padding-bottom: 6px; border-bottom: 2px solid #f1f5f9;">
      Danh Mục Sách Nổi Bật Mới Nhất
    </h2>

    ${formattedBooks}
  </div>

  <!-- Footer -->
  <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 14px 20px; text-align: center; color: #64748b; font-size: 11px; line-height: 1.5;">
    <strong style="color: #1e293b;">THƯ VIỆN TRI THỨC SỐ MANGA</strong> — Thông báo được gửi trực tiếp trên hệ thống web bởi Ban Quản Trị &amp; Thủ Thư.
  </div>
</div>
  `;
}

/**
 * Gửi thông báo giới thiệu sách mới trực tiếp trên web (lưu vào bảng thông báo email_logs của độc giả)
 */
export async function sendBookShowcaseEmail({
  bookIds = [],
  targetType = 'all_readers', // 'all_readers', 'active_borrowers', 'single_reader'
  readerId = null,
  subject = '',
  greetingMessage = '',
  appUrl = '/',
}) {
  // 1. Lấy danh sách sách được chọn (hoặc lấy 4 sách mới nhất)
  let books = [];
  if (Array.isArray(bookIds) && bookIds.length > 0) {
    const placeholders = bookIds.map(() => '?').join(',');
    books = await query(
      `SELECT b.*, c.name as category_name 
       FROM books b 
       LEFT JOIN categories c ON b.category_id = c.id 
       WHERE b.id IN (${placeholders})`,
      bookIds
    );
  } else {
    books = await query(
      `SELECT b.*, c.name as category_name 
       FROM books b 
       LEFT JOIN categories c ON b.category_id = c.id 
       ORDER BY b.id DESC LIMIT 4`
    );
  }

  if (!books || books.length === 0) {
    throw new Error('Không tìm thấy đầu sách nào để giới thiệu!');
  }

  // 2. Xác định danh sách độc giả nhận thông báo trên web
  let recipients = [];
  if (targetType === 'single_reader' && readerId) {
    const r = await queryOne('SELECT id, name, email FROM users WHERE id = ? AND is_active = 1', [Number(readerId)]);
    if (r) recipients.push(r);
  } else if (targetType === 'active_borrowers') {
    recipients = await query(
      `SELECT DISTINCT u.id, u.name, u.email 
       FROM users u 
       JOIN borrow_tickets bt ON bt.reader_id = u.id 
       WHERE u.role = 'reader' AND u.is_active = 1 AND bt.status IN ('borrowed', 'overdue')`
    );
  } else {
    // all_readers
    recipients = await query("SELECT id, name, email FROM users WHERE role = 'reader' AND is_active = 1");
  }

  if (!recipients || recipients.length === 0) {
    throw new Error('Không tìm thấy độc giả phù hợp để gửi thông báo trên web!');
  }

  const notifSubject = subject.trim() || `[Sách Mới] Khám Phá ${books.length} Tựa Sách Mới Nhất Vừa Cập Bến!`;
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
  let sentCount = 0;

  for (const recipient of recipients) {
    const htmlBody = buildBookShowcaseEmailHtml({
      books,
      greetingMessage,
      recipientName: recipient.name || 'Quý Độc Giả',
      appUrl,
    });

    await query(
      'INSERT INTO email_logs (reader_id, type, subject, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [
        recipient.id,
        'new_books_showcase',
        notifSubject,
        htmlBody,
        now,
        now,
      ]
    );
    sentCount++;
  }

  return {
    success: true,
    sent_count: sentCount,
    error_count: 0,
    mode: 'web_notification',
    books_count: books.length,
    message: `Đã gửi thông báo giới thiệu ${books.length} đầu sách tới ${sentCount} độc giả trên web!`,
  };
}

/**
 * Gửi mã OTP 6 số đặt lại mật khẩu qua Gmail SMTP (tự động fallback nếu chưa cấu hình SMTP)
 */
export async function sendOtpEmail({ to, recipientName = 'Độc giả', otpCode }) {
  const gmailConfig = await getGmailConfig();
  if (!gmailConfig.is_configured || !to) {
    return { sentViaGmail: false, reason: 'not_configured' };
  }

  try {
    const nodemailer = getNodemailer();
    if (!nodemailer) {
      return { sentViaGmail: false, reason: 'nodemailer_not_installed' };
    }
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailConfig.gmail_user,
        pass: gmailConfig.gmail_app_password.replace(/\s+/g, ''),
      },
    });

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0f172a; color: #f8fafc; border-radius: 18px; overflow: hidden; border: 1px solid #334155;">
        <div style="background: linear-gradient(135deg, #2563eb, #4f46e5); padding: 24px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px; color: #ffffff;">🔐 Mã Xác Thực Đặt Lại Mật Khẩu</h2>
          <p style="margin: 6px 0 0; font-size: 12px; color: #dbeafe;">Thư Viện Online 4.0 — Tri Thức Số Manga</p>
        </div>
        <div style="padding: 26px;">
          <p style="margin: 0 0 14px; font-size: 14px; color: #cbd5e1;">Xin chào <strong style="color: #fff;">${recipientName}</strong>,</p>
          <p style="margin: 0 0 18px; font-size: 13px; color: #94a3b8; line-height: 1.6;">
            Bạn vừa yêu cầu khôi phục mật khẩu tài khoản Thư Viện Online. Vui lòng nhập mã OTP gồm 6 chữ số dưới đây (hiệu lực trong <strong>10 phút</strong>):
          </p>
          <div style="text-align: center; margin: 22px 0;">
            <span style="display: inline-block; font-size: 32px; font-weight: 900; letter-spacing: 10px; color: #38bdf8; background: #1e293b; padding: 14px 26px; border-radius: 14px; border: 1px solid #38bdf8;">
              ${otpCode}
            </span>
          </div>
          <p style="margin: 0; font-size: 11px; color: #64748b;">
            Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email và tuyệt đối không chia sẻ mã OTP cho bất kỳ ai.
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${gmailConfig.gmail_sender_name}" <${gmailConfig.gmail_user}>`,
      to,
      subject: `[Thư Viện Online] Mã OTP Khôi Phục Mật Khẩu: ${otpCode}`,
      text: `Xin chào ${recipientName}, mã OTP đặt lại mật khẩu của bạn là: ${otpCode} (có hiệu lực trong 10 phút).`,
      html,
    });

    return { sentViaGmail: true };
  } catch (err) {
    console.warn('sendOtpEmail Gmail SMTP failed, falling back to system demo mode:', err.message);
    return { sentViaGmail: false, reason: err.message };
  }
}
