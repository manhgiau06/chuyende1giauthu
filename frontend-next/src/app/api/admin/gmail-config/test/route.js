import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { verifyGmailConnection } from '@/lib/email';

export async function POST(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const { gmail_user, gmail_app_password } = data || {};

    let testConfig = null;
    if (gmail_user && gmail_app_password) {
      testConfig = {
        gmail_user: gmail_user.trim(),
        gmail_app_password: gmail_app_password.trim(),
      };
    }

    const result = await verifyGmailConnection(testConfig);
    if (!result.success) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }

    return NextResponse.json({
      message: result.message,
      success: true,
    });
  } catch (err) {
    console.error('Test Gmail connection error:', err);
    return NextResponse.json({ message: err.message || 'Lỗi kiểm tra kết nối Gmail' }, { status: 500 });
  }
}
