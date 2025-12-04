/**
 * Frontend Authentication Validation Utilities
 *
 * Client-side validation helpers for authentication forms.
 * Works alongside the main auth.ts schemas.
 */

import { z } from 'zod';

/**
 * Password strength requirements
 */
export const passwordRequirements = {
  minLength: 8,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
};

/**
 * Check if password meets strength requirements
 */
export const checkPasswordStrength = (password: string) => {
  const checks = {
    minLength: password.length >= passwordRequirements.minLength,
    hasUppercase: passwordRequirements.hasUppercase.test(password),
    hasLowercase: passwordRequirements.hasLowercase.test(password),
    hasNumber: passwordRequirements.hasNumber.test(password),
    hasSpecialChar: passwordRequirements.hasSpecialChar.test(password),
  };

  const passedChecks = Object.values(checks).filter(Boolean).length;

  let strength: 'weak' | 'medium' | 'strong' | 'very-strong' = 'weak';
  if (passedChecks >= 5) strength = 'very-strong';
  else if (passedChecks >= 4) strength = 'strong';
  else if (passedChecks >= 3) strength = 'medium';

  return { checks, strength, passedChecks };
};

/**
 * Frontend-specific login schema (with rememberMe)
 */
export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Student ID or Email is required'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().default(false),
});

/**
 * Frontend-specific forgot password schema
 */
export const forgotPasswordSchema = z.object({
  identifier: z
    .string()
    .min(1, 'Student ID or Email is required')
    .refine(
      (val) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val) || val.length >= 3;
      },
      {
        message: 'Please enter a valid Student ID or Email',
      }
    ),
});

/**
 * Frontend-specific reset password schema (without token)
 */
export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Password is required')
      .min(passwordRequirements.minLength, `Password must be at least ${passwordRequirements.minLength} characters`)
      .regex(passwordRequirements.hasUppercase, 'Password must contain at least one uppercase letter')
      .regex(passwordRequirements.hasLowercase, 'Password must contain at least one lowercase letter')
      .regex(passwordRequirements.hasNumber, 'Password must contain at least one number')
      .regex(passwordRequirements.hasSpecialChar, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// Type exports for TypeScript
export type LoginFormData = z.infer<typeof loginSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
