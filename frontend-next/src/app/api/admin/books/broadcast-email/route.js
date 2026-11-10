import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { query } from '@/lib/db';
import { sendBookShowcaseEmail, buildBookShowcaseEmailHtml } from '@/lib/email';

export async function GET(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(request.url);
    const bookIdsParam = searchParams.get('book_ids');
    const greeting = searchParams.get('greeting') || '';

    let bookIds = [];
    if (bookIdsParam) {
      bookIds = bookIdsParam.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id) && id > 0);
    }

    let books = [];
    if (bookIds.length > 0) {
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

    const html = buildBookShowcaseEmailHtml({
      books,
      greetingMessage: greeting,
      recipientName: 'Độc giả mẫu (Nguyễn Văn A)',
    });

    return NextResponse.json({
      html,
      books,
    });
  } catch (err) {
    console.error('Preview book email error:', err);
    return NextResponse.json({ message: 'Lỗi tải bản xem trước email' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const {
      book_ids = [],
      target_type = 'all_readers',
      reader_id = null,
      custom_emails = [],
      subject = '',
      greeting_message = '',
      app_url = 'http://127.0.0.1:5173',
    } = data;

    // Parse custom emails if passed as comma/newline separated string
    let parsedCustomEmails = custom_emails;
    if (typeof custom_emails === 'string') {
      parsedCustomEmails = custom_emails
        .split(/[\n,;]+/)
        .map(e => e.trim())
        .filter(e => e && e.includes('@'));
    }

    const result = await sendBookShowcaseEmail({
      bookIds: Array.isArray(book_ids) ? book_ids : [],
      targetType: target_type,
      readerId: reader_id,
      customEmails: parsedCustomEmails,
      subject,
      greetingMessage: greeting_message,
      appUrl: app_url,
      senderUser: user,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('Broadcast book email error:', err);
    return NextResponse.json(
      { message: err.message || 'Lỗi khi gửi email giới thiệu sách' },
      { status: 500 }
    );
  }
}
