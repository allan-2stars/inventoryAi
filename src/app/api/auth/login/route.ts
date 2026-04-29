import { NextResponse } from 'next/server';
import { verifyPassword } from '@/lib/auth';
import { queryOne } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    if (!password) {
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
