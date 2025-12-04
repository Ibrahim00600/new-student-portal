/**
 * Password Security Utilities
 *
 * Provides secure password hashing, validation, and management.
 * Uses bcrypt for password hashing with appropriate salt rounds.
 */

import bcrypt from 'bcrypt';
import crypto from 'crypto';

// Configuration
const SALT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;
const PASSWORD_RESET_TOKEN_EXPIRY = 30 * 60 * 1000; // 30 minutes

// Common passwords list (add more as needed)
const COMMON_PASSWORDS = [
  'password',
  'password123',
  '12345678',
  'qwerty123',
  'admin123',
  'welcome123',
  'letmein',
  'password1',
  '123456789',
  'admin1234',
];

/**
 * Password strength levels
 */
export enum PasswordStrength {
  WEAK = 'WEAK',
  FAIR = 'FAIR',
  GOOD = 'GOOD',
  STRONG = 'STRONG',
}

/**
 * Password strength result
 */
export interface PasswordStrengthResult {
  strength: PasswordStrength;
  score: number;
  feedback: string[];
}

/**
 * Hash a password using bcrypt
 *
 * @param password - Plain text password
 * @returns Promise<string> - Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    return hash;
  } catch (error) {
    console.error('[Password] Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
}

/**
 * Compare a plain text password with a hashed password
 *
 * @param password - Plain text password
 * @param hash - Hashed password
 * @returns Promise<boolean> - True if passwords match
 */
export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  try {
    const isMatch = await bcrypt.compare(password, hash);
    return isMatch;
  } catch (error) {
    console.error('[Password] Error comparing password:', error);
    return false;
  }
}

/**
 * Validate password strength
 *
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 *
 * @param password - Password to validate
 * @returns Object with validation result
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (COMMON_PASSWORDS.includes(password.toLowerCase())) {
    errors.push('This password is too common. Please choose a stronger password');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Calculate password strength score
 *
 * Returns a strength score from 0-4:
 * - 0-1: WEAK
 * - 2: FAIR
 * - 3: GOOD
 * - 4: STRONG
 *
 * @param password - Password to analyze
 * @returns PasswordStrengthResult
 */
export function calculatePasswordStrength(password: string): PasswordStrengthResult {
  let score = 0;
  const feedback: string[] = [];

  // Length check
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  else if (password.length < 8) {
    feedback.push('Use at least 8 characters');
  }

  // Character variety checks
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
    score++;
  } else {
    feedback.push('Use both uppercase and lowercase letters');
  }

  if (/[0-9]/.test(password)) {
    score++;
  } else {
    feedback.push('Include at least one number');
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score++;
  } else {
    feedback.push('Include special characters for extra strength');
  }

  // Check for common passwords
  if (COMMON_PASSWORDS.includes(password.toLowerCase())) {
    score = Math.max(0, score - 2);
    feedback.push('Avoid common passwords');
  }

  // Check for sequential characters
  if (/(.)\1{2,}/.test(password)) {
    score = Math.max(0, score - 1);
    feedback.push('Avoid repeating characters');
  }

  // Determine strength level
  let strength: PasswordStrength;
  if (score <= 1) {
    strength = PasswordStrength.WEAK;
  } else if (score === 2) {
    strength = PasswordStrength.FAIR;
  } else if (score === 3) {
    strength = PasswordStrength.GOOD;
  } else {
    strength = PasswordStrength.STRONG;
  }

  return {
    strength,
    score: Math.min(score, 4),
    feedback,
  };
}

/**
 * Generate a secure password reset token
 *
 * @returns Object with token and expiry time
 */
export function generatePasswordResetToken(): {
  token: string;
  expiresAt: Date;
} {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_EXPIRY);

  return {
    token,
    expiresAt,
  };
}

/**
 * Verify if a password reset token is valid and not expired
 *
 * @param tokenExpiresAt - Expiry date from database
 * @returns boolean
 */
export function isPasswordResetTokenValid(tokenExpiresAt: Date): boolean {
  return new Date() < tokenExpiresAt;
}

/**
 * Generate a random secure password
 * Useful for temporary passwords or password generation features
 *
 * @param length - Desired password length (default: 16)
 * @returns string
 */
export function generateSecurePassword(length: number = 16): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const all = uppercase + lowercase + numbers + symbols;

  let password = '';

  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];

  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  // Shuffle the password
  return password
    .split('')
    .sort(() => Math.random() - 0.5)
    .join('');
}

/**
 * Hash password synchronously (for use in seed scripts)
 * Not recommended for production use - use hashPassword() instead
 *
 * @param password - Plain text password
 * @returns string - Hashed password
 */
export function hashPasswordSync(password: string): string {
  return bcrypt.hashSync(password, SALT_ROUNDS);
}

/**
 * Check if password meets minimum requirements
 * (Simplified check for quick validation)
 *
 * @param password - Password to check
 * @returns boolean
 */
export function meetsMinimumRequirements(password: string): boolean {
  return (
    password.length >= MIN_PASSWORD_LENGTH &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

/**
 * Sanitize password for logging (never log actual passwords!)
 *
 * @param password - Password to sanitize
 * @returns string - Sanitized representation
 */
export function sanitizePasswordForLog(password: string): string {
  return `[PASSWORD ${password.length} chars]`;
}
