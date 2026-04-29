import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

export async function GET() {
  const session = await requireAuth();
  return NextResponse.json({
    success: true,
    data: { authenticated: !!session },
  });
}
