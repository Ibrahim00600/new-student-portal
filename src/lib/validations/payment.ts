/**
 * Payment Validation Schemas
 *
 * Zod validation schemas for payment-related operations
 */

import { z } from 'zod';

/**
 * Upload payment proof validation schema
 */
export const uploadPaymentSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  paymentFor: z.string().min(1, "Payment purpose is required"),
  semester: z.string().min(1, "Semester is required"),
  paymentDate: z.string().min(1, "Payment date is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  referenceNumber: z.string().optional(),
});

/**
 * Rollover request validation schema
 */
export const rolloverRequestSchema = z.object({
  paymentId: z.string().min(1, "Payment ID is required"),
  targetSemester: z.string().min(1, "Target semester is required"),
  reason: z.string()
    .min(20, "Reason must be at least 20 characters")
    .max(500, "Reason must not exceed 500 characters"),
});

/**
 * Payment history filters validation schema
 */
export const paymentHistoryFiltersSchema = z.object({
  semester: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum(['Verified', 'Pending', 'Rejected']).optional(),
  page: z.coerce.number().positive().optional().default(1),
  pageSize: z.coerce.number().positive().max(100).optional().default(20),
});

/**
 * File upload validation
 */
export const fileUploadSchema = z.object({
  type: z.enum(['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'], {
    errorMap: () => ({ message: 'File must be PDF, JPG, or PNG' })
  }),
  size: z.number().max(5 * 1024 * 1024, 'File size must not exceed 5MB'),
});

/**
 * Payment ID parameter validation
 */
export const paymentIdSchema = z.string().min(1, "Payment ID is required");

/**
 * Semester code validation
 */
export const semesterCodeSchema = z.string()
  .regex(/^[A-Z0-9]+$/, "Invalid semester code format");

// Export types
export type UploadPaymentInput = z.infer<typeof uploadPaymentSchema>;
export type RolloverRequestInput = z.infer<typeof rolloverRequestSchema>;
export type PaymentHistoryFilters = z.infer<typeof paymentHistoryFiltersSchema>;
export type FileUploadInput = z.infer<typeof fileUploadSchema>;
