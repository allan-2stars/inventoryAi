import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const dbUrl = process.env.DATABASE_URL || '';
    const match = dbUrl.match(/postgresql:\/\/(?:[^:]+:[^@]+@)?[^\/]+\/(.+)/);
    const dbName = match ? match[1] : 'inventory';

    const { stdout } = await execAsync(`pg_dump --no-owner --no-acl ${dbName}`, {
      timeout: 30000,
      env: { ...process.env, PGPASSWORD: '' },
    });

    return new NextResponse(stdout, {
      headers: {
        'Content-Type': 'application/sql',
        'Content-Disposition': `attachment; filename="inventory-backup-${Date.now()}.sql"`,
      },
    });
  } catch (error) {
    console.error('Backup error:', error);
    return NextResponse.json({ success: false, error: 'Backup failed' }, { status: 500 });
  }
}
