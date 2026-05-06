import { NextResponse } from 'next/server';
import { setupAuth, isFirstRun, getSession } from '@/lib/auth';
import { rateLimit } from '@/lib/security';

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
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateCheck = rateLimit(`setup:${ip}`, 5, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false, error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const firstRun = await isFirstRun();
    if (!firstRun) {
      return NextResponse.json({ success: false, error: 'Setup already completed' }, { status: 400 });
    }

    const { password } = await request.json();
    if (!password || typeof password !== 'string' || password.length < 4) {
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
