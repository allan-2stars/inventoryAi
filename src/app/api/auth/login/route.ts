import { NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { rateLimit } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateCheck = rateLimit(`login:${ip}`, 5, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false, error: 'Too many login attempts. Please wait before trying again.' }, { status: 429 });
    }

    const { password } = await request.json();
    if (typeof password !== 'string' || password.length < 4 || password.length > 128) {
      return NextResponse.json({ success: false, error: 'Password is required' }, { status: 400 });
    }

    const auth = await queryOne<{ password_hash: string }>('SELECT password_hash FROM auth LIMIT 1');
    if (!auth) {
      return NextResponse.json({ success: false, error: 'No account configured. Please run setup.' }, { status: 400 });
    }

    const valid = await verifyPassword(password, auth.password_hash);
    if (!valid) {
      return NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 });
    }

    const session = await getSession();
    session.authenticated = true;
    session.createdAt = Date.now();
    await session.save();

    return NextResponse.json({ success: true, data: { authenticated: true } });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
