import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth';

export async function GET(request) {
  const { user, locked } = await getAuthContext(request);
  if (locked) {
    return NextResponse.json(
      {
        code: 'ACCOUNT_LOCKED',
        message: 'Tài khoản của bạn đã bị khóa bởi Quản trị viên!',
      },
      { status: 403 }
    );
  }
  if (!user) {
    return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
  }
  return NextResponse.json({ user });
}
