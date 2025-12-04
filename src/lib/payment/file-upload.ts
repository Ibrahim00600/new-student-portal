/**
 * File Upload Handler for Payment Proofs
 *
 * Handles secure file upload, validation, and storage
 */

import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { existsSync } from 'fs';
import { fileUploadSchema } from '@/lib/validations/payment';

/**
 * Save payment proof file to disk
 *
 * @param file - File object from form data
 * @returns Relative file path
 * @throws Error if validation fails or file save fails
 */
export async function savePaymentProof(file: File): Promise<string> {
  // Validate file type and size
  const validation = fileUploadSchema.safeParse({
    type: file.type,
    size: file.size,
  });

  if (!validation.success) {
    throw new Error(validation.error.errors[0].message);
  }

  // Generate unique filename
  const ext = file.name.split('.').pop() || 'pdf';
  const filename = `${randomUUID()}.${ext}`;

  // Ensure upload directory exists
  const uploadDir = join(process.cwd(), 'public', 'uploads', 'payment-proofs');

  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }

  const filePath = join(uploadDir, filename);

  // Convert file to buffer and save
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  await writeFile(filePath, buffer);

  // Return relative path for database storage
  return `/uploads/payment-proofs/${filename}`;
}

/**
 * Validate file before upload
 *
 * @param file - File object to validate
 * @returns True if valid
 * @throws Error with validation message if invalid
 */
export function validatePaymentProofFile(file: File): boolean {
  const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.');
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 5MB limit.');
  }

  if (file.size === 0) {
    throw new Error('File is empty.');
  }

  return true;
}

/**
 * Generate secure filename with UUID
 *
 * @param originalFilename - Original filename from upload
 * @returns Secure filename with UUID
 */
export function generateSecureFilename(originalFilename: string): string {
  const ext = originalFilename.split('.').pop() || 'pdf';
  return `${randomUUID()}.${ext}`;
}

/**
 * Get upload directory path
 *
 * @returns Absolute path to upload directory
 */
export function getUploadDirectory(): string {
  return join(process.cwd(), 'public', 'uploads', 'payment-proofs');
}

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDirectory(): Promise<void> {
  const uploadDir = getUploadDirectory();

  if (!existsSync(uploadDir)) {
    await mkdir(uploadDir, { recursive: true });
  }
}
