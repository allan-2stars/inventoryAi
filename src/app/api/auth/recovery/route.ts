import { NextResponse } from 'next/server';
import { resetPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { recoveryKey, newPassword } = await request.json();
    if (!recoveryKey || !newPassword) {
      return NextResponse.json({ success: false, error: 'Recovery key and new password are required' }, { status: 400 });
    }

    const success = await resetPassword(recoveryKey, newPassword);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Invalid recovery key' }, { status: 401 });
    }

    return NextResponse.json({ success: true, data: { message: 'Password reset successfully' } });
  } catch (error) {
    console.error('Recovery error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
