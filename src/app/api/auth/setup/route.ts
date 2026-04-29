import { NextResponse } from 'next/server';
import { setupAuth, isFirstRun, getSession } from '@/lib/auth';

export async function GET() {
  try {
    const firstRun = await isFirstRun();
    return NextResponse.json({ success: true, data: { isFirstRun: firstRun } });
  } catch {
    return NextResponse.json({ success: false, error: 'Check failed' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const firstRun = await isFirstRun();
    if (!firstRun) {
      return NextResponse.json({ success: false, error: 'Setup already completed' }, { status: 400 });
    }

    const { password } = await request.json();
    if (!password || password.length < 4) {
      return NextResponse.json({ success: false, error: 'Password must be at least 4 characters' }, { status: 400 });
    }

    const recoveryWords = await setupAuth(password);

    const session = await getSession();
    session.authenticated = true;
    session.createdAt = Date.now();
    await session.save();

    return NextResponse.json({ success: true, data: { recoveryKey: recoveryWords } });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
