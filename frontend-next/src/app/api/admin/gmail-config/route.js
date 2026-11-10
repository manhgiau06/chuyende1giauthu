import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { getGmailConfig, saveGmailConfig } from '@/lib/email';

export async function GET(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const config = await getGmailConfig();
    return NextResponse.json({
      gmail_user: config.gmail_user,
      gmail_sender_name: config.gmail_sender_name,
      is_configured: config.is_configured,
      has_password: Boolean(config.gmail_app_password),
    });
  } catch (err) {
    console.error('Get Gmail config error:', err);
    return NextResponse.json({ message: 'Lỗi tải cấu hình Gmail' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const { gmail_user, gmail_app_password, gmail_sender_name } = data;

    const updated = await saveGmailConfig({
      gmail_user,
      gmail_app_password,
      gmail_sender_name,
    });

    return NextResponse.json({
      message: 'Đã lưu cấu hình Gmail SMTP thành công!',
      config: {
        gmail_user: updated.gmail_user,
        gmail_sender_name: updated.gmail_sender_name,
        is_configured: updated.is_configured,
      },
    });
  } catch (err) {
    console.error('Save Gmail config error:', err);
    return NextResponse.json({ message: 'Lỗi lưu cấu hình Gmail' }, { status: 500 });
  }
}
