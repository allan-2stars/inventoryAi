import { NextResponse } from 'next/server';
import { isFirstRun } from '@/lib/auth';

export async function GET() {
  try {
    const firstRun = await isFirstRun();
    return NextResponse.json({ success: true, data: { isFirstRun: firstRun } });
  } catch (error) {
    console.error('Setup status error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
