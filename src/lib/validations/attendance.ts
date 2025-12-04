/**
 * Attendance Validation Schemas
 *
 * Zod schemas for validating attendance-related API requests.
 */

import { z } from 'zod';

/**
 * Schema for validating attendance code
 */
export const validateCodeSchema = z.object({
  code: z
    .string()
    .min(4, 'Code must be at least 4 characters')
    .max(100, 'Code is too long')
    .trim(),
  location: z
    .object({
      latitude: z
        .number()
        .min(-90, 'Invalid latitude')
        .max(90, 'Invalid latitude'),
      longitude: z
        .number()
        .min(-180, 'Invalid longitude')
        .max(180, 'Invalid longitude'),
    })
    .optional(),
});

/**
 * Schema for marking attendance
 */
export const markAttendanceSchema = z.object({
  code: z
    .string()
    .min(4, 'Code must be at least 4 characters')
    .max(100, 'Code is too long')
    .trim(),
  location: z
    .object({
      latitude: z
        .number()
        .min(-90, 'Invalid latitude')
        .max(90, 'Invalid latitude'),
      longitude: z
        .number()
        .min(-180, 'Invalid longitude')
        .max(180, 'Invalid longitude'),
    })
    .optional(),
});

/**
 * Type exports
 */
export type ValidateCodeInput = z.infer<typeof validateCodeSchema>;
export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;
