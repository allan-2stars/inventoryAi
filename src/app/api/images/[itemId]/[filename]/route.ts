import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { getSession } from '@/lib/auth';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './public/uploads';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string; filename: string }> }
) {
  try {
    const { itemId, filename } = await params;

    const filePath = path.join(UPLOAD_DIR, filename);
    const previewPath = path.join(UPLOAD_DIR, 'previews', filename);

    try {
      await fs.access(filePath);
    } catch {
      try {
        await fs.access(previewPath);
      } catch {
        return NextResponse.json({ success: false, error: 'Image not found' }, { status: 404 });
      }
    }

    const actualPath = (await fs.stat(filePath).catch(() => null))
      ? filePath
      : previewPath;

    const ext = path.extname(filename).toLowerCase();
    const contentType = ext === '.png' ? 'image/png'
      : ext === '.webp' ? 'image/webp'
      : 'image/jpeg';

    const imageBuffer = await fs.readFile(actualPath);
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Image serve error:', error);
    return NextResponse.json({ success: false, error: 'Image not found' }, { status: 404 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string; filename: string }> }
) {
  try {
    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const { itemId, filename } = await params;

    const { execute } = await import('@/lib/db');
    await execute('DELETE FROM images WHERE item_id = $1 AND filename = $2', [itemId, filename]);

    try {
      await fs.unlink(path.join(UPLOAD_DIR, filename));
    } catch {}
    try {
      const previewFilename = filename.replace(/(\.[^.]+)$/, '_preview$1');
      await fs.unlink(path.join(UPLOAD_DIR, 'previews', previewFilename));
    } catch {}

    return NextResponse.json({ success: true, data: { message: 'Image deleted' } });
  } catch (error) {
    console.error('Image delete error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete image' }, { status: 500 });
  }
}
