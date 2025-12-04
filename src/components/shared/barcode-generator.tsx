'use client';

import * as React from 'react';
import { Download, Printer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export interface BarcodeGeneratorProps {
  value: string;
  format: 'barcode' | 'qrcode';
  width?: number;
  height?: number;
  displayValue?: boolean;
  showDownload?: boolean;
  showPrint?: boolean;
  className?: string;
}

/**
 * BarcodeGenerator Component
 *
 * Generates QR codes and barcodes with download and print functionality.
 * Uses HTML5 Canvas for rendering.
 *
 * @example
 * ```tsx
 * // QR Code
 * <BarcodeGenerator
 *   value="https://example.com"
 *   format="qrcode"
 *   width={200}
 *   height={200}
 *   showDownload
 * />
 *
 * // Barcode
 * <BarcodeGenerator
 *   value="123456789"
 *   format="barcode"
 *   width={300}
 *   height={100}
 *   displayValue
 *   showPrint
 * />
 * ```
 */
export function BarcodeGenerator({
  value,
  format,
  width = 200,
  height = 200,
  displayValue = true,
  showDownload = true,
  showPrint = true,
  className,
}: BarcodeGeneratorProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Generate QR Code using simple algorithm
  const generateQRCode = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Simple QR code visualization (placeholder implementation)
    // In production, use a library like 'qrcode' or 'react-qr-code'
    const moduleSize = Math.floor(Math.min(width, height) / 25);
    const moduleCount = 25;
    const offset = (Math.min(width, height) - moduleSize * moduleCount) / 2;

    // Create a pseudo-random pattern based on the value
    const hash = value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    ctx.fillStyle = '#000000';
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        // Simple pattern generation (not a real QR code algorithm)
        const shouldFill =
          ((row + col + hash) % 3 === 0) ||
          (row < 7 && col < 7) || // Position detection pattern
          (row < 7 && col > moduleCount - 8) ||
          (row > moduleCount - 8 && col < 7);

        if (shouldFill) {
          ctx.fillRect(
            offset + col * moduleSize,
            offset + row * moduleSize,
            moduleSize,
            moduleSize
          );
        }
      }
    }

    // Add value text below if displayValue is true
    if (displayValue) {
      ctx.fillStyle = '#000000';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(value, width / 2, height - 10);
    }
  }, [value, width, height, displayValue]);

  // Generate Barcode (Code 39 style)
  const generateBarcode = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = width;
    canvas.height = height;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Simple barcode pattern
    const barWidth = width / (value.length * 10 + 2);
    const barHeight = displayValue ? height - 30 : height - 10;
    const startX = barWidth;
    const startY = 5;

    ctx.fillStyle = '#000000';

    // Start pattern
    ctx.fillRect(startX, startY, barWidth * 2, barHeight);

    // Generate bars for each character
    value.split('').forEach((char, index) => {
      const charCode = char.charCodeAt(0);
      const xPos = startX + barWidth * 2 + index * barWidth * 10;

      // Create a pattern of bars based on character code
      for (let i = 0; i < 9; i++) {
        if ((charCode + i) % 3 !== 0) {
          ctx.fillRect(xPos + i * barWidth, startY, barWidth, barHeight);
        }
      }
    });

    // End pattern
    const endX = startX + barWidth * 2 + value.length * barWidth * 10;
    ctx.fillRect(endX, startY, barWidth * 2, barHeight);

    // Add value text below
    if (displayValue) {
      ctx.fillStyle = '#000000';
      ctx.font = '14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(value, width / 2, height - 8);
    }
  }, [value, width, height, displayValue]);

  // Generate on mount and when dependencies change
  React.useEffect(() => {
    if (format === 'qrcode') {
      generateQRCode();
    } else {
      generateBarcode();
    }
  }, [format, generateQRCode, generateBarcode]);

  // Handle download
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      toast.error('Unable to download image');
      return;
    }

    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          toast.error('Failed to generate image');
          return;
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${format}-${value}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast.success('Image downloaded successfully');
      });
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download image');
    }
  };

  // Handle print
  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      toast.error('Unable to print');
      return;
    }

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const windowContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Print ${format.toUpperCase()}</title>
            <style>
              body {
                margin: 0;
                padding: 20px;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
              }
              img {
                max-width: 100%;
                height: auto;
              }
              @media print {
                body {
                  padding: 0;
                }
              }
            </style>
          </head>
          <body>
            <img src="${dataUrl}" alt="${format}" / loading="lazy">
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              };
            </script>
          </body>
        </html>
      `;

      const printWindow = window.open('', '_blank', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(windowContent);
        printWindow.document.close();
      } else {
        toast.error('Please allow pop-ups to print');
      }
    } catch (error) {
      console.error('Print error:', error);
      toast.error('Failed to print');
    }
  };

  return (
    <div ref={containerRef} className={cn('space-y-4', className)}>
      {/* Canvas */}
      <div className="flex justify-center p-4 bg-white border rounded-lg">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto"
          aria-label={`${format} for ${value}`}
        />
      </div>

      {/* Actions */}
      {(showDownload || showPrint) && (
        <div className="flex items-center justify-center gap-3">
          {showDownload && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
          )}
          {showPrint && (
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="h-4 w-4" />
              Print
            </Button>
          )}
        </div>
      )}

      {/* Note about library usage */}
      <p className="text-xs text-muted-foreground text-center">
        Note: This is a simplified visualization. For production, install 'qrcode'
        or 'react-qr-code' for proper QR code generation.
      </p>
    </div>
  );
}
