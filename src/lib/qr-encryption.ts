import CryptoJS from 'crypto-js';

/**
 * QR Code Encryption/Decryption Utilities
 *
 * This module provides AES-256 encryption for attendance QR codes.
 * The encryption key should be kept secure and shared only between
 * the student portal and lecturer mobile app.
 */

// IMPORTANT: This key should be stored in environment variables in production
// For now, using a hardcoded key for development
const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_QR_ENCRYPTION_KEY || 'CosmopolitanEducation2025AttendanceSecretKey';

/**
 * Encrypts QR code data using AES-256 encryption
 *
 * @param data - Object containing studentId, moduleCode, semester, timestamp
 * @returns Encrypted string in Base64 format
 */
export function encryptQRData(data: {
  studentId: string;
  moduleCode: string;
  semester: string;
  timestamp: string;
}): string {
  try {
    // Convert data to JSON string
    const jsonString = JSON.stringify(data);

    // Encrypt using AES
    const encrypted = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY);

    // Return as Base64 string
    return encrypted.toString();
  } catch (error) {
    console.error('QR encryption error:', error);
    throw new Error('Failed to encrypt QR code data');
  }
}

/**
 * Decrypts QR code data
 *
 * @param encryptedData - Base64 encrypted string from QR code
 * @returns Decrypted object with studentId, moduleCode, semester, timestamp
 */
export function decryptQRData(encryptedData: string): {
  studentId: string;
  moduleCode: string;
  semester: string;
  timestamp: string;
} {
  try {
    // Decrypt using AES
    const decrypted = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);

    // Convert to UTF8 string
    const jsonString = decrypted.toString(CryptoJS.enc.Utf8);

    if (!jsonString) {
      throw new Error('Decryption failed - invalid key or corrupted data');
    }

    // Parse JSON
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('QR decryption error:', error);
    throw new Error('Failed to decrypt QR code data');
  }
}

/**
 * Validates decrypted QR data structure
 *
 * @param data - Decrypted data object
 * @returns true if valid, false otherwise
 */
export function validateQRData(data: any): boolean {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const requiredFields = ['studentId', 'moduleCode', 'semester', 'timestamp'];

  for (const field of requiredFields) {
    if (!data[field] || typeof data[field] !== 'string') {
      return false;
    }
  }

  // Validate timestamp format (ISO 8601)
  const timestampRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
  if (!timestampRegex.test(data.timestamp)) {
    return false;
  }

  // Check if timestamp is not too old (e.g., within last 5 minutes)
  const qrTime = new Date(data.timestamp).getTime();
  const now = Date.now();
  const fiveMinutes = 5 * 60 * 1000;

  if (now - qrTime > fiveMinutes) {
    return false; // QR code expired
  }

  return true;
}

/**
 * Gets the encryption key (for testing/debugging only)
 * DO NOT expose this in production
 */
export function getEncryptionKey(): string {
  return ENCRYPTION_KEY;
}
