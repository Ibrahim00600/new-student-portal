/**
 * Registration API Validation Schemas
 *
 * Zod schemas for validating registration-related request payloads.
 * Ensures data integrity and business rule compliance before processing.
 */

import { z } from 'zod';

// ==================== New Student Registration Schemas ====================

/**
 * New student registration request schema
 * Validates module selection for first-time registration
 */
export const newStudentRegistrationSchema = z.object({
  modules: z
    .array(z.string().min(1, 'Module code cannot be empty'))
    .min(1, 'At least one module must be selected')
    .max(20, 'Cannot register for more than 20 modules'),
});

export type NewStudentRegistrationRequest = z.infer<typeof newStudentRegistrationSchema>;

// ==================== Module Registration Schemas ====================

/**
 * Module registration request schema
 * Validates fresh and carry-over module selections
 */
export const moduleRegistrationSchema = z.object({
  freshModules: z
    .array(z.string().min(1, 'Module code cannot be empty'))
    .default([]),
  carryOverModules: z
    .array(z.string().min(1, 'Module code cannot be empty'))
    .default([]),
}).refine(
  (data) => data.freshModules.length > 0 || data.carryOverModules.length > 0,
  {
    message: 'At least one fresh or carry-over module must be selected',
    path: ['freshModules'],
  }
);

export type ModuleRegistrationRequest = z.infer<typeof moduleRegistrationSchema>;

/**
 * Conflict check request schema
 * Validates module code and selected modules for timetable conflict detection
 */
export const conflictCheckSchema = z.object({
  moduleCode: z
    .string()
    .min(1, 'Module code is required')
    .max(50, 'Module code is too long'),
  selectedModules: z
    .array(z.string().min(1, 'Module code cannot be empty'))
    .default([]),
});

export type ConflictCheckRequest = z.infer<typeof conflictCheckSchema>;

// ==================== Add/Drop Schemas ====================

/**
 * Add module request schema
 * Validates module code for adding during add/drop period
 */
export const addModuleSchema = z.object({
  moduleCode: z
    .string()
    .min(1, 'Module code is required')
    .max(50, 'Module code is too long')
    .regex(/^[A-Z0-9]+$/, 'Module code must contain only uppercase letters and numbers'),
});

export type AddModuleRequest = z.infer<typeof addModuleSchema>;

/**
 * Drop module request schema
 * Validates module code for dropping during add/drop period
 */
export const dropModuleSchema = z.object({
  moduleCode: z
    .string()
    .min(1, 'Module code is required')
    .max(50, 'Module code is too long'),
});

export type DropModuleRequest = z.infer<typeof dropModuleSchema>;

// ==================== Defer Semester Schemas ====================

/**
 * Defer semester request schema
 * Validates deferment application with reason and optional document
 */
export const deferSemesterSchema = z.object({
  reason: z
    .string()
    .min(20, 'Reason must be at least 20 characters')
    .max(500, 'Reason cannot exceed 500 characters')
    .trim(),
  supportingDocument: z
    .string()
    .max(255, 'Document path is too long')
    .optional(),
});

export type DeferSemesterRequest = z.infer<typeof deferSemesterSchema>;

// ==================== Module Evaluation Schemas ====================

/**
 * Module evaluation request schema
 * Validates 34 rating questions (1-5 scale) and optional comments
 */
export const moduleEvaluationSchema = z.object({
  moduleCode: z
    .string()
    .min(1, 'Module code is required')
    .max(50, 'Module code is too long'),
  semester: z
    .string()
    .min(1, 'Semester is required')
    .max(50, 'Semester code is too long'),
  ratings: z
    .array(
      z.number()
        .int('Rating must be an integer')
        .min(1, 'Rating must be at least 1')
        .max(5, 'Rating cannot exceed 5')
    )
    .length(34, 'Exactly 34 ratings are required'),
  comments: z
    .string()
    .max(1000, 'Comments cannot exceed 1000 characters')
    .trim()
    .optional(),
});

export type ModuleEvaluationRequest = z.infer<typeof moduleEvaluationSchema>;

// ==================== Registration Complaint Schemas ====================

/**
 * Registration complaint request schema
 * Validates complaint type, module code, and description
 */
export const registrationComplaintSchema = z.object({
  type: z
    .string()
    .min(1, 'Complaint type is required')
    .max(100, 'Complaint type is too long')
    .trim(),
  moduleCode: z
    .string()
    .max(50, 'Module code is too long')
    .optional(),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(1000, 'Description cannot exceed 1000 characters')
    .trim(),
});

export type RegistrationComplaintRequest = z.infer<typeof registrationComplaintSchema>;

// ==================== Registration Summary Schemas ====================

/**
 * Registration summary request schema (URL parameter)
 * Validates semester code for fetching registration summary
 */
export const registrationSummarySchema = z.object({
  semester: z
    .string()
    .min(1, 'Semester code is required')
    .max(50, 'Semester code is too long')
    .optional(), // Optional - defaults to current semester
});

export type RegistrationSummaryRequest = z.infer<typeof registrationSummarySchema>;

// ==================== Validation Helper Functions ====================

/**
 * Validates data against a schema and returns parsed result or error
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
 * Format Zod errors for user-friendly API responses
 */
export function formatZodError(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  error.issues.forEach((err) => {
    const path = err.path.join('.') || 'general';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(err.message);
  });

  return formatted;
}

/**
 * Format Zod errors as a flat array of messages
 */
export function formatZodErrorMessages(error: z.ZodError): string[] {
  return error.issues.map((err) => {
    const path = err.path.join('.');
    return path ? `${path}: ${err.message}` : err.message;
  });
}

/**
 * Validates array of module codes
 */
export const moduleCodeArraySchema = z
  .array(z.string().min(1, 'Module code cannot be empty'))
  .min(1, 'At least one module is required');

/**
 * Validates credit unit value
 */
export const creditUnitSchema = z
  .number()
  .int('Credit unit must be an integer')
  .min(1, 'Credit unit must be at least 1')
  .max(10, 'Credit unit cannot exceed 10');

/**
 * Validates semester code format
 */
export const semesterCodeSchema = z
  .string()
  .min(1, 'Semester code is required')
  .regex(/^[0-9]{4}-[0-9]{4}-S[12]$/, 'Invalid semester code format (expected: YYYY-YYYY-S1 or YYYY-YYYY-S2)')
  .optional();

/**
 * Custom validator for checking if module codes are unique
 */
export function validateUniqueModules(modules: string[]): {
  valid: boolean;
  duplicates: string[];
} {
  const seen = new Set<string>();
  const duplicates: string[] = [];

  for (const module of modules) {
    if (seen.has(module)) {
      if (!duplicates.includes(module)) {
        duplicates.push(module);
      }
    } else {
      seen.add(module);
    }
  }

  return {
    valid: duplicates.length === 0,
    duplicates,
  };
}

/**
 * Custom validator for credit load limits
 */
export function validateCreditLoad(
  totalCredits: number,
  minCredits: number,
  maxCredits: number
): {
  valid: boolean;
  message?: string;
} {
  if (totalCredits < minCredits) {
    return {
      valid: false,
      message: `Total credits (${totalCredits}) is below minimum required (${minCredits})`,
    };
  }

  if (totalCredits > maxCredits) {
    return {
      valid: false,
      message: `Total credits (${totalCredits}) exceeds maximum allowed (${maxCredits})`,
    };
  }

  return { valid: true };
}
