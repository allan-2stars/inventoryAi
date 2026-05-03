import { NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST() {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await execute('DELETE FROM images');
    await execute('DELETE FROM items');

    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    console.error('Delete all error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
