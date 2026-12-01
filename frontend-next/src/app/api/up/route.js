import { NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';

export async function GET() {
  try {
    await queryOne('SELECT 1 AS ok');
    return NextResponse.json(
      {
        status: 'ok',
        service: 'chuyende1-backend',
        db: 'connected',
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Healthcheck /api/up error:', err);
    return NextResponse.json(
      {
        status: 'error',
        service: 'chuyende1-backend',
        db: 'disconnected',
      },
      { status: 503 }
    );
  }
}
