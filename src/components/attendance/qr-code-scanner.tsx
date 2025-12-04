'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, AlertCircle, SwitchCamera } from 'lucide-react';
import Webcam from 'react-webcam';
import { BrowserQRCodeReader } from '@zxing/browser';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

interface QRCodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
  isOpen: boolean;
}

/**
 * QRCodeScanner Component
 * Provides QR code scanning functionality using device camera
 */
export function QRCodeScanner({ onScan, onClose, isOpen }: QRCodeScannerProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const webcamRef = useRef<Webcam>(null);
  const codeReaderRef = useRef<BrowserQRCodeReader | null>(null);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize QR code reader
  useEffect(() => {
    if (isOpen) {
      codeReaderRef.current = new BrowserQRCodeReader();
    }

    return () => {
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    };
  }, [isOpen]);

  // Request camera permission
  useEffect(() => {
    if (!isOpen) return;

    const requestPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
        });
        setHasPermission(true);
        setIsScanning(true);
        setError(null);
        // Stop the stream immediately as Webcam component will handle it
        stream.getTracks().forEach((track) => track.stop());
      } catch (err) {
        console.error('Camera permission error:', err);
        setHasPermission(false);
        setError('Camera access denied. Please enable camera permissions in your browser settings.');
      }
    };

    requestPermission();
  }, [isOpen, facingMode]);

  // Scan QR code from webcam
  useEffect(() => {
    if (!isOpen || !isScanning || !webcamRef.current || !codeReaderRef.current) return;

    scanIntervalRef.current = setInterval(async () => {
      try {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) return;

        const result = await codeReaderRef.current!.decodeFromImageUrl(imageSrc);
        if (result) {
          setIsScanning(false);
          onScan(result.getText());
          if (scanIntervalRef.current) {
            clearInterval(scanIntervalRef.current);
          }
        }
      } catch (err) {
        // Ignore scanning errors (no QR code found)
      }
    }, 500); // Scan every 500ms

    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    };
  }, [isOpen, isScanning, onScan]);

  // Toggle camera facing mode
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  // Handle close
  const handleClose = () => {
    setIsScanning(false);
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg"
        >
          <Card className="overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b bg-gray-50 p-4">
              <div className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-gray-700" />
                <h3 className="font-semibold text-gray-900">Scan QR Code</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Camera View */}
            <div className="relative aspect-square bg-gray-900">
              {hasPermission === null && (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center text-white">
                    <Camera className="mx-auto mb-2 h-12 w-12 animate-pulse" />
                    <p>Requesting camera access...</p>
                  </div>
                </div>
              )}

              {hasPermission === false && (
                <div className="flex h-full items-center justify-center p-6">
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                </div>
              )}

              {hasPermission && isScanning && (
                <>
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{
                      facingMode,
                      aspectRatio: 1,
                    }}
                    className="h-full w-full object-cover"
                    onUserMediaError={(err) => {
                      console.error('Webcam error:', err);
                      setError('Failed to access camera. Please try again.');
                      setHasPermission(false);
                    }}
                  />

                  {/* Scanning Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      className="relative h-64 w-64"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {/* Corner markers */}
                      <div className="absolute left-0 top-0 h-8 w-8 border-l-4 border-t-4 border-white" />
                      <div className="absolute right-0 top-0 h-8 w-8 border-r-4 border-t-4 border-white" />
                      <div className="absolute bottom-0 left-0 h-8 w-8 border-b-4 border-l-4 border-white" />
                      <div className="absolute bottom-0 right-0 h-8 w-8 border-b-4 border-r-4 border-white" />

                      {/* Scanning line animation */}
                      <motion.div
                        className="absolute left-0 right-0 h-0.5 bg-green-400"
                        animate={{
                          top: ['0%', '100%'],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                    </motion.div>
                  </div>

                  {/* Instructions */}
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md bg-black/60 px-4 py-2 text-center">
                    <p className="text-sm font-medium text-white">
                      Position QR code within the frame
                    </p>
                  </div>

                  {/* Switch Camera Button */}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={toggleFacingMode}
                    className="absolute right-4 top-4 gap-2"
                  >
                    <SwitchCamera className="h-4 w-4" />
                    Flip
                  </Button>
                </>
              )}

              {hasPermission && !isScanning && (
                <div className="flex h-full items-center justify-center">
                  <div className="text-center text-white">
                    <Camera className="mx-auto mb-2 h-12 w-12" />
                    <p>Camera stopped</p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t bg-gray-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Scanning for QR code...
                </p>
                <Button variant="outline" size="sm" onClick={handleClose}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
