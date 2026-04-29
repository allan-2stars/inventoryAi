import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './public/uploads';
const MAX_WIDTH = parseInt(process.env.MAX_IMAGE_WIDTH || '1024');
const MAX_HEIGHT = parseInt(process.env.MAX_IMAGE_HEIGHT || '768');
const PREVIEW_WIDTH = parseInt(process.env.PREVIEW_WIDTH || '320');
const PREVIEW_HEIGHT = parseInt(process.env.PREVIEW_HEIGHT || '520');

export interface ProcessedImage {
  filename: string;
  previewFilename: string;
  width: number;
  height: number;
}

export async function ensureUploadDir(): Promise<void> {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.mkdir(path.join(UPLOAD_DIR, 'previews'), { recursive: true });
  } catch {
  }
}

export async function processAndSaveImage(
  buffer: Buffer,
  originalFilename: string,
  itemId: string,
  cropData?: { x: number; y: number; width: number; height: number }
): Promise<ProcessedImage> {
  await ensureUploadDir();

  const ext = path.extname(originalFilename) || '.jpg';
  const baseName = `${itemId || 'temp'}_${Date.now()}`;
  const filename = `${baseName}${ext}`;
  const previewFilename = `${baseName}_preview${ext}`;

  let image = sharp(buffer);

  if (cropData) {
    image = image.extract({
      left: Math.round(cropData.x),
      top: Math.round(cropData.y),
      width: Math.round(cropData.width),
      height: Math.round(cropData.height),
    });
  }

  const metadata = await image.metadata();

  const resized = await image
    .resize(MAX_WIDTH, MAX_HEIGHT, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 85 })
    .toBuffer();

  await fs.writeFile(path.join(UPLOAD_DIR, filename), resized);

  const preview = await sharp(resized)
    .resize(PREVIEW_WIDTH, PREVIEW_HEIGHT, {
      fit: 'cover',
      position: 'center',
    })
    .jpeg({ quality: 70 })
    .toBuffer();

  await fs.writeFile(path.join(UPLOAD_DIR, 'previews', previewFilename), preview);

  return {
    filename,
    previewFilename,
    width: metadata.width || 0,
    height: metadata.height || 0,
  };
}

export async function deleteImage(filename: string): Promise<void> {
  try {
    await fs.unlink(path.join(UPLOAD_DIR, filename));
  } catch {}
  try {
    const previewFilename = filename.replace(/(\.[^.]+)$/, '_preview$1');
    await fs.unlink(path.join(UPLOAD_DIR, 'previews', previewFilename));
  } catch {}
}

export function getImagePath(filename: string): string {
  return path.join(UPLOAD_DIR, filename);
}

export function getPreviewPath(filename: string): string {
  const previewFilename = filename.replace(/(\.[^.]+)$/, '_preview$1');
  return path.join(UPLOAD_DIR, 'previews', previewFilename);
}
