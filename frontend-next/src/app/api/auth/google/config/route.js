import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  return NextResponse.json(
    {
      enabled: Boolean(clientId),
      client_id: clientId || null,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
