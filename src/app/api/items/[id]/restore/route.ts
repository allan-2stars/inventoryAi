import { NextRequest, NextResponse } from 'next/server';
import { execute } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { clearPendingDeletion } from '@/lib/pendingDeletions';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;

    clearPendingDeletion(id);
    await execute('UPDATE items SET deleted_at = NULL, updated_at = NOW() WHERE id = $1', [id]);

    return NextResponse.json({ success: true, data: { id, message: 'Item restored successfully' } });
  } catch (error) {
    console.error('Item restore error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
