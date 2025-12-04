/**
 * Portals Module Utility Functions
 *
 * Helper functions for file uploads, ticket generation, and portal operations
 */

import { randomUUID } from 'crypto';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// =============================================================================
// FILE UPLOAD UTILITIES
// =============================================================================

/**
 * Generate a unique filename with timestamp and UUID
 */
export function generateUniqueFileName(originalName: string): string {
  const timestamp = Date.now();
  const uuid = randomUUID().split('-')[0];
  const extension = originalName.split('.').pop();
  return `${timestamp}-${uuid}.${extension}`;
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

/**
 * Validate file type
 */
export function isValidFileType(
  filename: string,
  allowedTypes: string[]
): boolean {
  const extension = getFileExtension(filename);
  return allowedTypes.includes(extension);
}

/**
 * Upload file to server storage
 *
 * @param file - File object from request
 * @param folder - Subfolder to store file in
 * @returns Relative path to uploaded file
 */
export async function uploadFile(
  file: File,
  folder: 'internship' | 'service-desk'
): Promise<string> {
  try {
    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate unique filename
    const uniqueFileName = generateUniqueFileName(file.name);

    // Create upload directory path
    const uploadDir = join(process.cwd(), 'public', 'uploads', folder);

    // Ensure directory exists
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Full file path
    const filePath = join(uploadDir, uniqueFileName);

    // Write file to disk
    await writeFile(filePath, buffer);

    // Return relative path (for database storage)
    return `/uploads/${folder}/${uniqueFileName}`;
  } catch (error) {
    console.error('[Upload File] Error:', error);
    throw new Error('Failed to upload file');
  }
}

/**
 * Upload multiple files
 *
 * @param files - Array of File objects
 * @param folder - Subfolder to store files in
 * @returns Array of relative paths
 */
export async function uploadMultipleFiles(
  files: File[],
  folder: 'internship' | 'service-desk'
): Promise<string[]> {
  const uploadPromises = files.map((file) => uploadFile(file, folder));
  return Promise.all(uploadPromises);
}

/**
 * Validate file size
 */
export function validateFileSize(file: File, maxSizeInMB: number): boolean {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
}

/**
 * Get MIME type from file extension
 */
export function getMimeType(filename: string): string {
  const extension = getFileExtension(filename);
  const mimeTypes: Record<string, string> = {
    'pdf': 'application/pdf',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'doc': 'application/msword',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };
  return mimeTypes[extension] || 'application/octet-stream';
}

// =============================================================================
// TICKET NUMBER GENERATION
// =============================================================================

/**
 * Generate unique ticket number
 *
 * Format: TKT-YYYY-NNNN (e.g., TKT-2025-0001)
 *
 * @param lastTicketNumber - Last ticket number used (optional)
 * @returns New ticket number
 */
export function generateTicketNumber(lastTicketNumber?: string): string {
  const currentYear = new Date().getFullYear();

  if (!lastTicketNumber) {
    return `TKT-${currentYear}-0001`;
  }

  // Extract year and sequence from last ticket
  const parts = lastTicketNumber.split('-');

  if (parts.length !== 3) {
    return `TKT-${currentYear}-0001`;
  }

  const lastYear = parseInt(parts[1], 10);
  const lastSequence = parseInt(parts[2], 10);

  // If new year, reset sequence
  if (lastYear !== currentYear) {
    return `TKT-${currentYear}-0001`;
  }

  // Increment sequence
  const newSequence = lastSequence + 1;
  const paddedSequence = newSequence.toString().padStart(4, '0');

  return `TKT-${currentYear}-${paddedSequence}`;
}

/**
 * Generate reference number for internship letter
 *
 * Format: INT-YYYY-MMDD-XXX (e.g., INT-2025-1014-001)
 */
export function generateInternshipReferenceNumber(sequence: number): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const seq = sequence.toString().padStart(3, '0');

  return `INT-${year}-${month}${day}-${seq}`;
}

// =============================================================================
// DATE/TIME UTILITIES
// =============================================================================

/**
 * Format date to MySQL datetime format
 */
export function formatDateForMySQL(date: Date = new Date()): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

/**
 * Parse date string to ISO format
 */
export function parseToISODate(dateString: string): string {
  const date = new Date(dateString);
  return date.toISOString();
}

/**
 * Get current semester code
 *
 * Format: YYYY/YYYY-SEM (e.g., 2024/2025-1)
 */
export function getCurrentSemesterCode(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  // Semester 1: September - February (9-2)
  // Semester 2: March - August (3-8)
  const semester = month >= 9 || month <= 2 ? 1 : 2;

  // Academic year calculation
  let startYear = year;
  let endYear = year + 1;

  if (month <= 2) {
    // If January or February, we're still in the previous academic year
    startYear = year - 1;
    endYear = year;
  }

  return `${startYear}/${endYear}-${semester}`;
}

// =============================================================================
// DATA FORMATTING UTILITIES
// =============================================================================

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');

  // Format based on length
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
  } else if (cleaned.length === 11) {
    return cleaned.replace(/(\d{1})(\d{3})(\d{3})(\d{4})/, '+$1 ($2) $3-$4');
  }

  return phone;
}

/**
 * Sanitize text to prevent XSS
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + '...';
}

// =============================================================================
// STATUS AND PRIORITY UTILITIES
// =============================================================================

/**
 * Get ticket status color
 */
export function getTicketStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'Open': 'blue',
    'In Progress': 'yellow',
    'Pending': 'orange',
    'Resolved': 'green',
    'Closed': 'gray',
  };
  return colors[status] || 'gray';
}

/**
 * Get ticket priority color
 */
export function getTicketPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    'Low': 'gray',
    'Medium': 'blue',
    'High': 'orange',
    'Urgent': 'red',
  };
  return colors[priority] || 'gray';
}

/**
 * Get internship status display text
 */
export function getInternshipStatusText(status: number): string {
  const statusMap: Record<number, string> = {
    0: 'Applied',
    1: 'Approved',
    2: 'Rejected',
    3: 'Completed',
  };
  return statusMap[status] || 'Unknown';
}

// =============================================================================
// VALIDATION UTILITIES
// =============================================================================

/**
 * Check if student has financial clearance
 */
export function hasFinancialClearance(clearance: {
  IsHostel?: number | null;
  IsResult?: number | null;
  IsRegistration?: number | null;
}): boolean {
  return clearance.IsHostel === 1;
}

/**
 * Validate date is not in the past
 */
export function isDateInFuture(dateString: string): boolean {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
}

/**
 * Validate semester code format
 */
export function isValidSemesterCode(code: string): boolean {
  // Format: YYYY/YYYY-N (e.g., 2024/2025-1)
  const regex = /^\d{4}\/\d{4}-[12]$/;
  return regex.test(code);
}
