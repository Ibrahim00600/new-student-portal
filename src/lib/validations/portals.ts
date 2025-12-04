/**
 * Portals Module Validation Schemas
 *
 * Zod validation schemas for Hostel, Internship, and Service Desk portals
 */

import { z } from 'zod';

// =============================================================================
// HOSTEL PORTAL VALIDATIONS
// =============================================================================

/**
 * Hostel reservation validation schema
 */
export const reserveHostelSchema = z.object({
  bedId: z.number().int().positive("Valid bed ID is required"),
  hostelId: z.number().int().positive("Valid hostel ID is required"),
  roomId: z.number().int().positive("Valid room ID is required"),
});

/**
 * Gender parameter validation
 */
export const genderParamSchema = z.enum(['Male', 'Female'], {
  errorMap: () => ({ message: 'Gender must be Male or Female' })
});

/**
 * Hostel ID parameter validation
 */
export const hostelIdSchema = z.string()
  .transform((val) => parseInt(val, 10))
  .refine((val) => !isNaN(val) && val > 0, {
    message: "Valid hostel ID is required"
  });

// =============================================================================
// INTERNSHIP PORTAL VALIDATIONS
// =============================================================================

/**
 * Internship application validation schema
 */
export const internshipApplicationSchema = z.object({
  companyName: z.string()
    .min(2, "Company name must be at least 2 characters")
    .max(145, "Company name must not exceed 145 characters"),
  companyAddress: z.string()
    .min(10, "Full company address is required")
    .max(500, "Address must not exceed 500 characters"),
  companyState: z.string()
    .min(2, "State is required")
    .max(145, "State must not exceed 145 characters"),
  companyPhone: z.string()
    .min(10, "Valid phone number required (minimum 10 digits)")
    .max(20, "Phone number must not exceed 20 characters")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number format"),
  companyEmail: z.string()
    .email("Valid email address required")
    .max(100, "Email must not exceed 100 characters"),
  position: z.string()
    .min(2, "Position title is required")
    .max(100, "Position must not exceed 100 characters"),
  startDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  duration: z.number()
    .int("Duration must be a whole number")
    .min(1, "Duration must be at least 1 month")
    .max(12, "Duration must not exceed 12 months"),
});

/**
 * Supervisor and acceptance upload validation schema
 */
export const uploadAcceptanceSchema = z.object({
  supervisorName: z.string()
    .min(2, "Supervisor name is required")
    .max(100, "Name must not exceed 100 characters"),
  supervisorPhone: z.string()
    .min(10, "Valid phone number required")
    .max(20, "Phone number must not exceed 20 characters")
    .regex(/^[0-9+\-\s()]+$/, "Invalid phone number format"),
  supervisorEmail: z.string()
    .email("Valid email address required")
    .max(100, "Email must not exceed 100 characters"),
});

/**
 * Entry ID parameter validation
 */
export const entryIdSchema = z.string()
  .transform((val) => parseInt(val, 10))
  .refine((val) => !isNaN(val) && val > 0, {
    message: "Valid entry ID is required"
  });

// =============================================================================
// SERVICE DESK PORTAL VALIDATIONS
// =============================================================================

/**
 * Submit service desk ticket validation schema
 */
export const submitTicketSchema = z.object({
  title: z.string()
    .min(5, "Title must be at least 5 characters")
    .max(255, "Title must not exceed 255 characters"),
  category: z.string()
    .min(1, "Category is required")
    .max(50, "Category must not exceed 50 characters"),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent'], {
    errorMap: () => ({ message: 'Priority must be Low, Medium, High, or Urgent' })
  }),
  description: z.string()
    .min(20, "Description must be at least 20 characters")
    .max(5000, "Description must not exceed 5000 characters"),
});

/**
 * Ticket reply validation schema
 */
export const ticketReplySchema = z.object({
  message: z.string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message must not exceed 2000 characters"),
});

/**
 * Ticket filters validation schema
 */
export const ticketFiltersSchema = z.object({
  status: z.enum(['Open', 'In Progress', 'Resolved', 'Closed', 'Pending']).optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
});

/**
 * Ticket ID parameter validation
 */
export const ticketIdSchema = z.string()
  .transform((val) => parseInt(val, 10))
  .refine((val) => !isNaN(val) && val > 0, {
    message: "Valid ticket ID is required"
  });

// =============================================================================
// FILE UPLOAD VALIDATIONS
// =============================================================================

/**
 * Acceptance document upload validation
 */
export const acceptanceDocumentSchema = z.object({
  type: z.enum([
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ], {
    errorMap: () => ({ message: 'File must be PDF, JPG, or PNG' })
  }),
  size: z.number().max(10 * 1024 * 1024, 'File size must not exceed 10MB'),
});

/**
 * Service desk attachment validation
 */
export const ticketAttachmentSchema = z.object({
  type: z.enum([
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ], {
    errorMap: () => ({ message: 'File must be PDF, JPG, PNG, DOC, or DOCX' })
  }),
  size: z.number().max(5 * 1024 * 1024, 'File size must not exceed 5MB'),
});

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type ReserveHostelInput = z.infer<typeof reserveHostelSchema>;
export type GenderParam = z.infer<typeof genderParamSchema>;
export type InternshipApplicationInput = z.infer<typeof internshipApplicationSchema>;
export type UploadAcceptanceInput = z.infer<typeof uploadAcceptanceSchema>;
export type SubmitTicketInput = z.infer<typeof submitTicketSchema>;
export type TicketReplyInput = z.infer<typeof ticketReplySchema>;
export type TicketFilters = z.infer<typeof ticketFiltersSchema>;
export type AcceptanceDocumentInput = z.infer<typeof acceptanceDocumentSchema>;
export type TicketAttachmentInput = z.infer<typeof ticketAttachmentSchema>;
