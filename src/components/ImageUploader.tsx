'use client';

import { useState, useCallback } from 'react';
import type { Image } from '@/types';
import ImageCropper from './ImageCropper';
import { showToast } from './Toast';

interface ImageUploaderProps {
  itemId?: string;
  images: Image[];
  onImagesChange: (images: Image[]) => void;
}

export default function ImageUploader({ itemId, images, onImagesChange }: ImageUploaderProps) {
  const [croppingImage, setCroppingImage] = useState<string | null>(null);
  const [croppingFile, setCroppingFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCroppingFile(file);
    setCroppingImage(url);
    e.target.value = '';
  }, []);

  const handleCrop = useCallback(async (cropData: { x: number; y: number; width: number; height: number; imageData: Blob }) => {
    if (!croppingFile) return;
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', cropData.imageData, croppingFile.name);
      if (itemId) formData.append('itemId', itemId);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Upload failed');

      onImagesChange([...images, result.data]);
    } catch (err) {
      showToast({ message: err instanceof Error ? err.message : 'Upload failed', type: 'error' });
    } finally {
      setIsUploading(false);
      setCroppingImage(null);
      setCroppingFile(null);
    }
  }, [croppingFile, itemId, images, onImagesChange]);

  const handleRemove = useCallback(async (image: Image) => {
    if (!image.id.startsWith('pending_')) {
      await fetch(`/api/images/${image.item_id}/${image.filename}`, { method: 'DELETE' }).catch(() => {});
    }
    onImagesChange(images.filter(i => i.id !== image.id));
  }, [images, onImagesChange]);

  return (
    <div>
      <label className="block text-sm font-medium text-text-primary mb-2">
        Photos ({images.length}/5)
      </label>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {images.map(image => (
          <div key={image.id} className="relative group aspect-square bg-bg-subtle rounded-md overflow-hidden">
            <img
              src={`/api/images/${image.item_id}/${image.filename}`}
              alt=""
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleRemove(image)}
              className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center bg-danger text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          </div>
        ))}
        {images.length < 5 && (
          <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-border-default rounded-md cursor-pointer hover:border-primary transition-colors bg-bg-subtle">
            {isUploading ? (
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <svg className="w-6 h-6 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-xs text-text-tertiary mt-1">Add Photo</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        )}
      </div>

      {croppingImage && (
        <ImageCropper
          imageUrl={croppingImage}
          onCrop={handleCrop}
          onCancel={() => {
            setCroppingImage(null);
            setCroppingFile(null);
          }}
        />
      )}
    </div>
  );
}
