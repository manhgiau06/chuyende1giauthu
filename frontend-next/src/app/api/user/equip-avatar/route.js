import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { message: 'Cửa hàng Avatar đã được gỡ bỏ. Bạn có thể tự do tải lên hoặc chỉnh sửa ảnh đại diện miễn phí trong Hồ Sơ Cá Nhân!' },
    { status: 410 }
  );
}
