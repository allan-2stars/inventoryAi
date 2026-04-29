'use client';

import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeDisplayProps {
  value: string;
  className?: string;
}

export default function BarcodeDisplay({ value, className = '' }: BarcodeDisplayProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (svgRef.current) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          width: 2,
          height: 80,
          displayValue: true,
          fontSize: 16,
          font: 'monospace',
          margin: 10,
        });
      } catch {}
    }
  }, [value]);

  const handlePrint = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html><head><title>Barcode</title>
          <style>body{text-align:center;padding:20px}img{max-width:100%}</style></head>
          <body><img src="${canvas.toDataURL()}" onload="window.print()"></body></html>
        `);
        printWindow.document.close();
      }
    };
    img.src = `data:image/svg+xml;base64,${btoa(svgData)}`;
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <svg ref={svgRef} className="w-full max-w-xs" />
      <button
        onClick={handlePrint}
        className="cursor-pointer text-xs font-medium text-primary hover:text-primary-hover transition-colors"
      >
        Print Label
      </button>
    </div>
  );
}
