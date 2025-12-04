/**
 * Authentication Validation Schemas
 *
 * Zod schemas for validating authentication-related request payloads.
 * Ensures data integrity and security before processing.
 */

import { z } from 'zod';

/**
 * Password validation schema
 * Requirements:
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

/**
 * Student ID validation schema
 * Accepts alphanumeric student IDs (common format)
 */
const studentIdSchema = z
  .string()
  .min(1, 'Student ID is required')
  .max(50, 'Student ID is too long');

/**
 * Email validation schema
 */
const emailSchema = z
  .string()
  .email('Invalid email address')
  .max(50, 'Email is too long');

/**
 * Login request validation schema
 * Accepts either student ID or email as identifier
 */
export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Student ID or email is required')
    .max(100, 'Identifier is too long'),
  password: z
    .string()
    .min(1, 'Password is required'),
  rememberMe: z
    .boolean()
    .optional()
    .default(false),
});

export type LoginRequest = z.infer<typeof loginSchema>;

/**
 * Forgot password request validation schema
 * Accepts either student ID or email
 */
export const forgotPasswordSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Student ID or email is required')
    .max(100, 'Identifier is too long'),
});

export type ForgotPasswordRequest = z.infer<typeof forgotPasswordSchema>;

/**
 * Reset password request validation schema
 * Validates token and new password
 */
export const resetPasswordSchema = z.object({
  token: z
    .string()
    .min(1, 'Reset token is required')
    .max(255, 'Invalid token'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type ResetPasswordRequest = z.infer<typeof resetPasswordSchema>;

/**
 * Change password request validation schema
 * For authenticated users changing their password
 */
export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: 'New password must be different from current password',
  path: ['newPassword'],
});

export type ChangePasswordRequest = z.infer<typeof changePasswordSchema>;

/**
 * Refresh token request validation schema
 */
export const refreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .min(1, 'Refresh token is required')
    .optional(), // Optional because it might come from cookie
});

export type RefreshTokenRequest = z.infer<typeof refreshTokenSchema>;

/**
 * Update profile validation schema
 */
export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name is too long')
    .optional(),
  middleName: z
    .string()
    .max(50, 'Middle name is too long')
    .optional(),
  surname: z
    .string()
    .min(1, 'Surname is required')
    .max(50, 'Surname is too long')
    .optional(),
  phoneNumber: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number format')
    .optional(),
  address: z
    .string()
    .max(250, 'Address is too long')
    .optional(),
});

export type UpdateProfileRequest = z.infer<typeof updateProfileSchema>;

/**
 * Validation helper function
 * Parses and validates data against a schema
 */
export function validateData<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  return { success: false, error: result.error };
}

/**
 * Format Zod errors for API responses
 */
export function formatZodError(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  error.issues.forEach((err) => {
    const path = err.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(err.message);
  });

  return formatted;
}
