'use client';

import { useState, useRef, useCallback } from 'react';

interface ImageCropperProps {
  imageUrl: string;
  onCrop: (cropData: { x: number; y: number; width: number; height: number; imageData: Blob }) => void;
  onCancel: () => void;
}

export default function ImageCropper({ imageUrl, onCrop, onCancel }: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - crop.x, y: e.clientY - crop.y });
  }, [crop]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      setCrop(prev => ({
        ...prev,
        x: Math.max(0, e.clientX - dragStart.x),
        y: Math.max(0, e.clientY - dragStart.y),
      }));
    }
    if (isResizing && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = Math.max(50, e.clientX - rect.left - crop.x);
      const newHeight = Math.max(50, e.clientY - rect.top - crop.y);
      setCrop(prev => ({
        ...prev,
        width: Math.min(newWidth, rect.width - prev.x),
        height: Math.min(newHeight, rect.height - prev.y),
      }));
    }
  }, [isDragging, isResizing, dragStart, crop.x, crop.y]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
  }, []);

  const handleApply = useCallback(async () => {
    const img = imageRef.current;
    const container = containerRef.current;
    if (!img || !container) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scaleX = img.naturalWidth / container.offsetWidth;
    const scaleY = img.naturalHeight / container.offsetHeight;

    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;

    ctx.drawImage(
      img,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const blob = await new Promise<Blob>(resolve => canvas.toBlob(b => resolve(b!), 'image/jpeg', 0.9));
    onCrop({ ...crop, imageData: blob });
  }, [crop, onCrop]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-surface rounded-lg shadow-lg max-w-2xl w-full mx-4 overflow-hidden">
        <div className="p-4 border-b border-border-default">
          <h3 className="text-lg font-semibold text-text-primary">Crop Image</h3>
        </div>
        <div
          ref={containerRef}
          className="relative max-h-[60vh] overflow-hidden cursor-move bg-bg-subtle"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <img ref={imageRef} src={imageUrl} alt="Crop" className="max-w-full max-h-[60vh] object-contain" draggable={false} />
          <div
            className="absolute border-2 border-primary bg-primary/10"
            style={{
              left: crop.x,
              top: crop.y,
              width: crop.width,
              height: crop.height,
            }}
          >
            <div
              className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize border-r-2 border-b-2 border-primary"
              onMouseDown={handleResizeMouseDown}
            />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-4 border-t border-border-default">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-text-primary bg-surface border border-border-default rounded-lg hover:bg-bg-subtle transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors cursor-pointer"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}
