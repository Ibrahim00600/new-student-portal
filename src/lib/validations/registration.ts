/**
 * Registration Module Validation Schemas
 *
 * Zod schemas for validating registration forms and data
 */

import { z } from 'zod';

// New Student Registration Schema
export const newStudentRegistrationSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  semester: z.string().min(1, 'Semester is required'),
  modules: z
    .array(z.string())
    .min(1, 'At least one module must be selected')
    .max(10, 'Maximum 10 modules can be selected'),
  totalCredits: z
    .number()
    .min(12, 'Minimum credit load is 12')
    .max(18, 'Maximum credit load is 18'),
});

export type NewStudentRegistrationInput = z.infer<typeof newStudentRegistrationSchema>;

// Module Registration Schema (Fresh + Carry Over)
export const moduleRegistrationSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  semester: z.string().min(1, 'Semester is required'),
  freshModules: z
    .array(z.string())
    .min(0, 'Fresh modules must be an array')
    .max(10, 'Maximum 10 fresh modules'),
  carryOverModules: z
    .array(z.string())
    .min(0, 'Carry over modules must be an array')
    .max(5, 'Maximum 5 carry over modules'),
  totalCredits: z
    .number()
    .min(12, 'Minimum total credit load is 12')
    .max(24, 'Maximum total credit load is 24'),
  acceptFinancialClearing: z
    .boolean()
    .refine((val) => val === true, {
      message: 'You must be financially cleared to register',
    })
    .optional(),
});

export type ModuleRegistrationInput = z.infer<typeof moduleRegistrationSchema>;

// Add/Drop Module Schema
export const addModuleSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  moduleCode: z.string().min(1, 'Module code is required'),
  semester: z.string().min(1, 'Semester is required'),
});

export type AddModuleInput = z.infer<typeof addModuleSchema>;

export const dropModuleSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  moduleCode: z.string().min(1, 'Module code is required'),
  registrationId: z.string().min(1, 'Registration ID is required'),
  semester: z.string().min(1, 'Semester is required'),
});

export type DropModuleInput = z.infer<typeof dropModuleSchema>;

// Defer Semester Schema
export const deferSemesterSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  semester: z.string().min(1, 'Semester is required'),
  reason: z
    .string()
    .min(20, 'Reason must be at least 20 characters')
    .max(500, 'Reason must not exceed 500 characters'),
  acceptedTerms: z
    .boolean()
    .refine((val) => val === true, {
      message: 'You must accept the terms and conditions',
    }),
  supportingDocument: z
    .custom<File>()
    .refine(
      (file) => {
        if (!file) return true; // Optional
        return file.size <= 5 * 1024 * 1024; // 5MB
      },
      { message: 'File size must be less than 5MB' }
    )
    .refine(
      (file) => {
        if (!file) return true; // Optional
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        return allowedTypes.includes(file.type);
      },
      { message: 'Only PDF, JPG, and PNG files are allowed' }
    )
    .optional(),
});

export type DeferSemesterInput = z.infer<typeof deferSemesterSchema>;

// Module Evaluation Schema
export const moduleEvaluationSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  moduleCode: z.string().min(1, 'Module code is required'),
  semester: z.string().min(1, 'Semester is required'),
  ratings: z
    .array(z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'))
    .length(34, 'All 34 questions must be answered'),
  comments: z
    .string()
    .max(1000, 'Comments must not exceed 1000 characters')
    .optional(),
});

export type ModuleEvaluationInput = z.infer<typeof moduleEvaluationSchema>;

// Registration Complaint Schema
export const registrationComplaintSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  type: z.string().min(1, 'Complaint type is required'),
  moduleCode: z.string().optional(),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(1000, 'Description must not exceed 1000 characters'),
});

export type RegistrationComplaintInput = z.infer<typeof registrationComplaintSchema>;

// Module Search/Filter Schema
export const moduleSearchSchema = z.object({
  searchQuery: z.string().optional(),
  type: z.enum(['Core', 'Elective', 'All']).optional(),
  department: z.string().optional(),
  semester: z.string().optional(),
  level: z.string().optional(),
});

export type ModuleSearchInput = z.infer<typeof moduleSearchSchema>;

// Credit Load Validation Helper
export const validateCreditLoad = (
  credits: number,
  min: number,
  max: number
): { valid: boolean; message: string } => {
  if (credits < min) {
    return {
      valid: false,
      message: `Credit load is below minimum (${credits}/${min})`,
    };
  }
  if (credits > max) {
    return {
      valid: false,
      message: `Credit load exceeds maximum (${credits}/${max})`,
    };
  }
  return {
    valid: true,
    message: `Credit load is valid (${credits}/${max})`,
  };
};

// Module Code Validation
export const moduleCodeSchema = z
  .string()
  .min(3, 'Module code must be at least 3 characters')
  .max(10, 'Module code must not exceed 10 characters')
  .regex(/^[A-Z]{3}\d{3,4}$/, 'Invalid module code format (e.g., CSC101)');

// Student ID Validation
export const studentIdSchema = z
  .string()
  .min(6, 'Student ID must be at least 6 characters')
  .max(15, 'Student ID must not exceed 15 characters')
  .regex(/^[A-Z0-9]+$/, 'Student ID must contain only letters and numbers');

// Semester Validation
export const semesterSchema = z
  .string()
  .regex(/^\d{4}\/(First|Second|First Semester|Second Semester)$/, 'Invalid semester format');
