/**
 * File Upload Security
 *
 * Provides utilities for secure file upload handling:
 * - MIME type validation
 * - File size validation
 * - File extension validation
 * - Secure file naming with UUID
 * - Path sanitization
 */

import { v4 as uuidv4 } from 'uuid';
import path from 'path';

/**
 * File size limits (in bytes)
 */
export const FILE_SIZE_LIMITS = {
  IMAGE: 5 * 1024 * 1024, // 5MB
  DOCUMENT: 10 * 1024 * 1024, // 10MB
  THESIS: 50 * 1024 * 1024, // 50MB
  DEFAULT: 10 * 1024 * 1024, // 10MB
};

/**
 * Allowed MIME types by category
 */
export const ALLOWED_MIME_TYPES = {
  IMAGE: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/bmp',
  ],
  DOCUMENT: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
  ],
  PDF: ['application/pdf'],
  EXCEL: [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ],
};

/**
 * Allowed file extensions by category
 */
export const ALLOWED_EXTENSIONS = {
  IMAGE: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'],
  DOCUMENT: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt'],
  PDF: ['.pdf'],
  EXCEL: ['.xls', '.xlsx', '.csv'],
};

/**
 * File type category
 */
export type FileCategory = 'IMAGE' | 'DOCUMENT' | 'PDF' | 'EXCEL' | 'THESIS';

/**
 * File validation result
 */
export interface FileValidationResult {
  valid: boolean;
  error?: string;
  details?: {
    name: string;
    size: number;
    type: string;
    extension: string;
  };
}

/**
 * Validate file MIME type
 *
 * @param mimeType - File MIME type
 * @param category - File category to validate against
 * @returns true if valid, false otherwise
 */
export function isValidMimeType(
  mimeType: string,
  category: FileCategory
): boolean {
  if (category === 'THESIS') {
    // Thesis files use the same allowed types as documents
    return ALLOWED_MIME_TYPES.DOCUMENT.includes(mimeType);
  }

  const allowedTypes = ALLOWED_MIME_TYPES[category] || [];
  return allowedTypes.includes(mimeType);
}

/**
 * Validate file extension
 *
 * @param filename - File name
 * @param category - File category to validate against
 * @returns true if valid, false otherwise
 */
export function isValidExtension(
  filename: string,
  category: FileCategory
): boolean {
  const ext = path.extname(filename).toLowerCase();

  if (category === 'THESIS') {
    // Thesis files use the same allowed extensions as documents
    return ALLOWED_EXTENSIONS.DOCUMENT.includes(ext);
  }

  const allowedExtensions = ALLOWED_EXTENSIONS[category] || [];
  return allowedExtensions.includes(ext);
}

/**
 * Validate file size
 *
 * @param size - File size in bytes
 * @param category - File category to validate against
 * @returns true if valid, false otherwise
 */
export function isValidSize(size: number, category: FileCategory): boolean {
  const limit = category === 'THESIS'
    ? FILE_SIZE_LIMITS.THESIS
    : FILE_SIZE_LIMITS[category] || FILE_SIZE_LIMITS.DEFAULT;

  return size > 0 && size <= limit;
}

/**
 * Comprehensive file validation
 *
 * @param file - File object (from FormData or similar)
 * @param category - File category
 * @returns Validation result object
 */
export function validateFile(
  file: File,
  category: FileCategory
): FileValidationResult {
  const { name, size, type } = file;
  const extension = path.extname(name).toLowerCase();

  // Check if file exists
  if (!file) {
    return {
      valid: false,
      error: 'No file provided',
    };
  }

  // Check file size
  if (!isValidSize(size, category)) {
    const limitMB = (category === 'THESIS'
      ? FILE_SIZE_LIMITS.THESIS
      : FILE_SIZE_LIMITS[category] || FILE_SIZE_LIMITS.DEFAULT) / (1024 * 1024);

    return {
      valid: false,
      error: `File size exceeds ${limitMB}MB limit`,
      details: { name, size, type, extension },
    };
  }

  // Check MIME type
  if (!isValidMimeType(type, category)) {
    return {
      valid: false,
      error: `Invalid file type. Only ${category.toLowerCase()} files are allowed`,
      details: { name, size, type, extension },
    };
  }

  // Check file extension
  if (!isValidExtension(name, category)) {
    return {
      valid: false,
      error: `Invalid file extension. Allowed: ${ALLOWED_EXTENSIONS[category === 'THESIS' ? 'DOCUMENT' : category]?.join(', ')}`,
      details: { name, size, type, extension },
    };
  }

  // All validations passed
  return {
    valid: true,
    details: { name, size, type, extension },
  };
}

/**
 * Generate secure filename with UUID
 *
 * @param originalFilename - Original file name
 * @returns Secure filename with UUID
 */
export function generateSecureFilename(originalFilename: string): string {
  const ext = path.extname(originalFilename).toLowerCase();
  const uuid = uuidv4();
  return `${uuid}${ext}`;
}

/**
 * Generate secure file path
 *
 * @param category - File category
 * @param filename - File name (should be UUID-based)
 * @param studentId - Optional student ID for organization
 * @returns Secure file path
 */
export function generateSecureFilePath(
  category: FileCategory,
  filename: string,
  studentId?: string
): string {
  const baseDir = 'uploads';
  const categoryDir = category.toLowerCase();

  if (studentId) {
    // Sanitize student ID to prevent directory traversal
    const sanitizedId = studentId.replace(/[^a-zA-Z0-9-_]/g, '');
    return path.join(baseDir, categoryDir, sanitizedId, filename);
  }

  return path.join(baseDir, categoryDir, filename);
}

/**
 * Sanitize filename to prevent directory traversal and other attacks
 *
 * @param filename - Original filename
 * @returns Sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  // Remove directory traversal attempts
  let sanitized = filename.replace(/\.\./g, '');

  // Remove path separators
  sanitized = sanitized.replace(/[\/\\]/g, '');

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Limit to alphanumeric, hyphens, underscores, and extension
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');

  // Limit length
  if (sanitized.length > 255) {
    const ext = path.extname(sanitized);
    const name = sanitized.substring(0, 255 - ext.length);
    sanitized = name + ext;
  }

  return sanitized;
}

/**
 * Extract file extension safely
 *
 * @param filename - File name
 * @returns File extension (lowercase, with dot)
 */
export function getFileExtension(filename: string): string {
  return path.extname(filename).toLowerCase();
}

/**
 * Get file size limit for category
 *
 * @param category - File category
 * @returns Size limit in bytes
 */
export function getFileSizeLimit(category: FileCategory): number {
  if (category === 'THESIS') {
    return FILE_SIZE_LIMITS.THESIS;
  }
  return FILE_SIZE_LIMITS[category] || FILE_SIZE_LIMITS.DEFAULT;
}

/**
 * Format file size for display
 *
 * @param bytes - File size in bytes
 * @returns Formatted file size string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Check if file is an image
 *
 * @param mimeType - File MIME type
 * @returns true if file is an image
 */
export function isImage(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.IMAGE.includes(mimeType);
}

/**
 * Check if file is a PDF
 *
 * @param mimeType - File MIME type
 * @returns true if file is a PDF
 */
export function isPdf(mimeType: string): boolean {
  return mimeType === 'application/pdf';
}

/**
 * Validate multiple files
 *
 * @param files - Array of files
 * @param category - File category
 * @returns Array of validation results
 */
export function validateFiles(
  files: File[],
  category: FileCategory
): FileValidationResult[] {
  return files.map((file) => validateFile(file, category));
}

/**
 * Check if all files are valid
 *
 * @param validationResults - Array of validation results
 * @returns true if all files are valid
 */
export function areAllFilesValid(
  validationResults: FileValidationResult[]
): boolean {
  return validationResults.every((result) => result.valid);
}

/**
 * Get first validation error
 *
 * @param validationResults - Array of validation results
 * @returns First error message or null
 */
export function getFirstValidationError(
  validationResults: FileValidationResult[]
): string | null {
  const invalidResult = validationResults.find((result) => !result.valid);
  return invalidResult?.error || null;
}
