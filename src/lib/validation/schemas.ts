/**
 * Comprehensive Validation Schemas
 *
 * Zod schemas for validating all major forms and API requests.
 * Centralizes validation logic for consistency across the application.
 */

import { z } from 'zod';

// ============================================================================
// Common Field Validators
// ============================================================================

/**
 * Email validation
 */
export const emailValidator = z
  .string()
  .email('Invalid email address')
  .min(5, 'Email is too short')
  .max(100, 'Email is too long')
  .toLowerCase()
  .trim();

/**
 * Student ID validation
 */
export const studentIdValidator = z
  .string()
  .min(5, 'Student ID must be at least 5 characters')
  .max(20, 'Student ID is too long')
  .trim()
  .regex(/^[A-Za-z0-9-_]+$/, 'Student ID can only contain letters, numbers, hyphens, and underscores');

/**
 * Phone number validation (international format)
 */
export const phoneValidator = z
  .string()
  .regex(
    /^\+?[1-9]\d{1,14}$/,
    'Invalid phone number. Use international format (e.g., +1234567890)'
  )
  .optional();

/**
 * Name validation (first name, last name, etc.)
 */
export const nameValidator = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name is too long')
  .trim()
  .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes');

/**
 * Password validation with strength requirements
 */
export const passwordValidator = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password is too long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

/**
 * URL validation
 */
export const urlValidator = z
  .string()
  .url('Invalid URL format')
  .max(500, 'URL is too long')
  .optional();

/**
 * Date validation
 */
export const dateValidator = z.coerce.date();

/**
 * Amount/Money validation
 */
export const amountValidator = z
  .number()
  .positive('Amount must be positive')
  .finite('Amount must be a valid number')
  .max(999999999, 'Amount is too large');

// ============================================================================
// Authentication Schemas
// ============================================================================

/**
 * Login schema
 */
export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Student ID or email is required')
    .max(100, 'Identifier is too long')
    .trim(),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Registration schema
 */
export const registrationSchema = z.object({
  studentId: studentIdValidator,
  email: emailValidator,
  firstName: nameValidator,
  middleName: nameValidator.optional(),
  surname: nameValidator,
  password: passwordValidator,
  confirmPassword: z.string(),
  phoneNumber: phoneValidator,
  dateOfBirth: dateValidator,
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  nationality: z.string().min(2, 'Nationality is required').max(50),
  address: z.string().max(250, 'Address is too long').optional(),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms and conditions',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export type RegistrationInput = z.infer<typeof registrationSchema>;

/**
 * Forgot password schema
 */
export const forgotPasswordSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Student ID or email is required')
    .max(100, 'Identifier is too long')
    .trim(),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

/**
 * Reset password schema
 */
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    password: passwordValidator,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ============================================================================
// Profile Schemas
// ============================================================================

/**
 * Profile update schema
 */
export const profileUpdateSchema = z.object({
  firstName: nameValidator.optional(),
  middleName: nameValidator.optional(),
  surname: nameValidator.optional(),
  phoneNumber: phoneValidator,
  address: z.string().max(250, 'Address is too long').optional(),
  bio: z.string().max(500, 'Bio is too long').optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

// ============================================================================
// Payment Schemas
// ============================================================================

/**
 * Payment submission schema
 */
export const paymentSchema = z.object({
  amount: amountValidator,
  paymentMethod: z.enum(['BANK_TRANSFER', 'CREDIT_CARD', 'MOBILE_MONEY', 'CASH']),
  referenceNumber: z
    .string()
    .min(5, 'Reference number must be at least 5 characters')
    .max(50, 'Reference number is too long')
    .trim(),
  paymentDate: dateValidator,
  description: z.string().max(250, 'Description is too long').optional(),
  proofOfPayment: z.string().optional(), // File path or URL
});

export type PaymentInput = z.infer<typeof paymentSchema>;

/**
 * Payment upload schema
 */
export const paymentUploadSchema = z.object({
  paymentId: z.string().uuid('Invalid payment ID'),
  fileName: z
    .string()
    .min(1, 'File name is required')
    .max(255, 'File name is too long'),
  fileType: z.enum(['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']),
  fileSize: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'),
});

export type PaymentUploadInput = z.infer<typeof paymentUploadSchema>;

// ============================================================================
// Module Registration Schemas
// ============================================================================

/**
 * Module registration schema
 */
export const moduleRegistrationSchema = z.object({
  moduleCode: z
    .string()
    .min(3, 'Module code must be at least 3 characters')
    .max(20, 'Module code is too long')
    .trim()
    .toUpperCase(),
  academicYear: z
    .number()
    .int()
    .min(2020, 'Invalid academic year')
    .max(2100, 'Invalid academic year'),
  semester: z.enum(['SEMESTER_1', 'SEMESTER_2', 'SUMMER']),
});

export type ModuleRegistrationInput = z.infer<typeof moduleRegistrationSchema>;

/**
 * Bulk module registration schema
 */
export const bulkModuleRegistrationSchema = z.object({
  modules: z.array(moduleRegistrationSchema).min(1, 'At least one module is required'),
  academicYear: z.number().int(),
  semester: z.enum(['SEMESTER_1', 'SEMESTER_2', 'SUMMER']),
});

export type BulkModuleRegistrationInput = z.infer<typeof bulkModuleRegistrationSchema>;

// ============================================================================
// File Upload Schemas
// ============================================================================

/**
 * File upload validation schema
 */
export const fileUploadSchema = z.object({
  fileName: z
    .string()
    .min(1, 'File name is required')
    .max(255, 'File name is too long')
    .regex(/^[a-zA-Z0-9._-]+$/, 'File name contains invalid characters'),
  fileType: z
    .string()
    .min(1, 'File type is required')
    .regex(/^[a-z]+\/[a-z0-9.+-]+$/, 'Invalid file type'),
  fileSize: z
    .number()
    .positive('File size must be positive')
    .max(50 * 1024 * 1024, 'File size must be less than 50MB'),
  category: z.enum([
    'PROFILE_PICTURE',
    'PAYMENT_PROOF',
    'THESIS',
    'ASSIGNMENT',
    'DOCUMENT',
    'OTHER',
  ]),
});

export type FileUploadInput = z.infer<typeof fileUploadSchema>;

/**
 * Image upload schema (stricter validation)
 */
export const imageUploadSchema = z.object({
  fileName: z.string().min(1).max(255),
  fileType: z.enum([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
  ]),
  fileSize: z.number().max(5 * 1024 * 1024, 'Image must be less than 5MB'),
});

export type ImageUploadInput = z.infer<typeof imageUploadSchema>;

/**
 * Document upload schema
 */
export const documentUploadSchema = z.object({
  fileName: z.string().min(1).max(255),
  fileType: z.enum([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]),
  fileSize: z.number().max(10 * 1024 * 1024, 'Document must be less than 10MB'),
});

export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;

// ============================================================================
// Search and Filter Schemas
// ============================================================================

/**
 * Search query schema
 */
export const searchQuerySchema = z.object({
  query: z
    .string()
    .min(1, 'Search query is required')
    .max(200, 'Search query is too long')
    .trim(),
  page: z.number().int().positive().default(1).optional(),
  limit: z.number().int().positive().max(100).default(20).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc').optional(),
});

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// ============================================================================
// Attendance Schemas
// ============================================================================

/**
 * Attendance mark schema
 */
export const attendanceMarkSchema = z.object({
  moduleCode: z.string().min(3).max(20).trim().toUpperCase(),
  attendanceCode: z
    .string()
    .length(6, 'Attendance code must be exactly 6 characters')
    .toUpperCase(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export type AttendanceMarkInput = z.infer<typeof attendanceMarkSchema>;

// ============================================================================
// Hostel Schemas
// ============================================================================

/**
 * Hostel reservation schema
 */
export const hostelReservationSchema = z.object({
  hostelId: z.string().uuid('Invalid hostel ID'),
  roomId: z.string().uuid('Invalid room ID'),
  academicYear: z.number().int().min(2020).max(2100),
  semester: z.enum(['SEMESTER_1', 'SEMESTER_2', 'FULL_YEAR']),
  specialRequirements: z.string().max(500, 'Requirements too long').optional(),
});

export type HostelReservationInput = z.infer<typeof hostelReservationSchema>;

// ============================================================================
// Support Ticket Schemas
// ============================================================================

/**
 * Support ticket creation schema
 */
export const supportTicketSchema = z.object({
  subject: z
    .string()
    .min(5, 'Subject must be at least 5 characters')
    .max(200, 'Subject is too long')
    .trim(),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description is too long')
    .trim(),
  category: z.enum([
    'TECHNICAL',
    'ACADEMIC',
    'FINANCIAL',
    'ACCOMMODATION',
    'OTHER',
  ]),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  attachments: z.array(z.string()).max(5, 'Maximum 5 attachments').optional(),
});

export type SupportTicketInput = z.infer<typeof supportTicketSchema>;

// ============================================================================
// Validation Helper Functions
// ============================================================================

/**
 * Validate data against a schema and return typed result
 */
export function validate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: string[] } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors = result.error.errors.map((err) => {
    const path = err.path.join('.');
    return path ? `${path}: ${err.message}` : err.message;
  });

  return { success: false, errors };
}

/**
 * Format Zod errors for API responses
 */
export function formatValidationErrors(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  error.errors.forEach((err) => {
    const path = err.path.join('.') || 'general';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(err.message);
  });

  return formatted;
}

/**
 * Validate and throw on error
 */
export function validateOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}
