'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileUploaderProps {
  onFileSelect: (file: File | null) => void;
  acceptedFileTypes?: string[];
  maxSizeMB?: number;
  error?: string;
  label?: string;
  required?: boolean;
  className?: string;
}

const DEFAULT_ACCEPTED_TYPES = ['.pdf', '.jpg', '.jpeg', '.png'];
const DEFAULT_MAX_SIZE_MB = 5;

export function FileUploader({
  onFileSelect,
  acceptedFileTypes = DEFAULT_ACCEPTED_TYPES,
  maxSizeMB = DEFAULT_MAX_SIZE_MB,
  error,
  label = 'Upload File',
  required = false,
  className,
}: FileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file size
      if (file.size > maxSizeBytes) {
        return `File size must not exceed ${maxSizeMB}MB`;
      }

      // Check file type
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      const isValidType = acceptedFileTypes.some((type) =>
        type.toLowerCase().includes(fileExtension)
      );

      if (!isValidType) {
        return `File type not supported. Accepted types: ${acceptedFileTypes.join(', ')}`;
      }

      return null;
    },
    [maxSizeBytes, maxSizeMB, acceptedFileTypes]
  );

  const handleFileChange = useCallback(
    (file: File | null) => {
      setValidationError(null);

      if (!file) {
        setSelectedFile(null);
        setPreviewUrl(null);
        onFileSelect(null);
        return;
      }

      const error = validateFile(file);
      if (error) {
        setValidationError(error);
        setSelectedFile(null);
        setPreviewUrl(null);
        onFileSelect(null);
        return;
      }

      setSelectedFile(file);
      onFileSelect(file);

      // Generate preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewUrl(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviewUrl(null);
      }
    },
    [validateFile, onFileSelect]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    handleFileChange(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0] || null;
    handleFileChange(file);
  };

  const handleRemoveFile = () => {
    handleFileChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const displayError = error || validationError;

  return (
    <div className={cn('w-full', className)}>
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Upload Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative border-2 border-dashed rounded-lg transition-all duration-200',
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : displayError
            ? 'border-red-300 bg-red-50'
            : selectedFile
            ? 'border-green-300 bg-green-50'
            : 'border-gray-300 bg-white hover:border-gray-400'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleInputChange}
          accept={acceptedFileTypes.join(',')}
          className="hidden"
          aria-invalid={!!displayError}
          aria-describedby={displayError ? 'file-error' : undefined}
        />

        {!selectedFile ? (
          <div className="p-8 text-center">
            <motion.div
              animate={{
                scale: isDragging ? 1.1 : 1,
              }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center"
            >
              <div
                className={cn(
                  'p-3 rounded-full mb-3',
                  isDragging
                    ? 'bg-blue-100'
                    : displayError
                    ? 'bg-red-100'
                    : 'bg-gray-100'
                )}
              >
                <Upload
                  className={cn(
                    'h-8 w-8',
                    isDragging
                      ? 'text-blue-600'
                      : displayError
                      ? 'text-red-600'
                      : 'text-gray-600'
                  )}
                />
              </div>

              <p className="text-sm font-medium text-gray-900 mb-1">
                {isDragging ? 'Drop file here' : 'Drag & drop your file here'}
              </p>
              <p className="text-xs text-gray-500 mb-3">or</p>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleBrowseClick}
              >
                Browse Files
              </Button>

              <div className="mt-3 text-xs text-gray-500">
                <p>Accepted: {acceptedFileTypes.join(', ')}</p>
                <p>Max size: {maxSizeMB}MB</p>
              </div>
            </motion.div>
          </div>
        ) : (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="p-4"
            >
              {/* File Preview */}
              <div className="flex items-start gap-4">
                {/* Preview Thumbnail */}
                <div className="flex-shrink-0">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="File preview"
                      className="w-16 h-16 object-cover rounded border border-gray-200"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded border border-gray-200 flex items-center justify-center">
                      <FileIcon className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveFile}
                      className="flex-shrink-0 h-8 w-8 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1 mt-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-xs text-green-600 font-medium">
                      File ready to upload
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Error Message */}
      <AnimatePresence>
        {displayError && (
          <motion.div
            id="file-error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex items-start gap-2 mt-2 text-red-600">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <p className="text-xs font-medium">{displayError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
