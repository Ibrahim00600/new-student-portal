/**
 * Assessment Validation Schemas
 *
 * Zod schemas for validating assessment-related API requests.
 */

import { z } from 'zod';

/**
 * Schema for getting modules (query parameters)
 */
export const getModulesSchema = z.object({
  semester: z.string().optional(),
});

/**
 * Type exports
 */
export type GetModulesInput = z.infer<typeof getModulesSchema>;
