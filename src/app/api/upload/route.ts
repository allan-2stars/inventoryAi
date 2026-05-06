import { NextRequest, NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { processAndSaveImage } from '@/lib/storage';
import { getSession } from '@/lib/auth';
import { rateLimit } from '@/lib/security';
import type { Image } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateCheck = rateLimit(`upload:${ip}`, 10, 60);
    if (!rateCheck.allowed) {
      return NextResponse.json({ success: false, error: 'Too many upload requests. Please slow down.' }, { status: 429 });
    }

    const session = await getSession();
    if (!session.authenticated) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const formData = await request.formData();
    const imageFile = formData.get('image') as File | null;
    const itemId = (formData.get('itemId') as string) || '';

    if (!imageFile) {
      return NextResponse.json({ success: false, error: 'Image file is required' }, { status: 400 });
    }

    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const result = await processAndSaveImage(buffer, imageFile.name, itemId);

    if (itemId) {
      const position = (await query<{ max: number }>('SELECT COALESCE(MAX(position), -1) + 1 as max FROM images WHERE item_id = $1', [itemId]))[0]?.max || 0;

      const image = await query<Image>(
        `INSERT INTO images (item_id, filename, original_filename, stored_path, width, height, position)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, item_id, filename, original_filename, stored_path, width, height, position, created_at`,
        [itemId, result.filename, imageFile.name, result.filename, result.width, result.height, position]
      );

      return NextResponse.json({ success: true, data: image[0] }, { status: 201 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: `pending_${Date.now()}`,
        item_id: '',
        filename: result.filename,
        original_filename: imageFile.name,
        stored_path: result.filename,
        width: result.width,
        height: result.height,
        position: 0,
        created_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
  }
}
