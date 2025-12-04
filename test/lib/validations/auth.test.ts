import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  validateData,
  formatZodError,
} from '@/lib/validations/auth';

describe('Auth Validation Schemas', () => {
  describe('loginSchema', () => {
    it('should validate correct login data', () => {
      const validData = {
        identifier: 'test@cosmopolitan.edu',
        password: 'Test@123',
        rememberMe: true,
      };
      const result = validateData(loginSchema, validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(validData);
      }
    });

    it('should reject empty identifier', () => {
      const invalidData = {
        identifier: '',
        password: 'Test@123',
      };
      const result = validateData(loginSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject empty password', () => {
      const invalidData = {
        identifier: 'test@cosmopolitan.edu',
        password: '',
      };
      const result = validateData(loginSchema, invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('forgotPasswordSchema', () => {
    it('should validate email address', () => {
      const validData = { identifier: 'test@cosmopolitan.edu' };
      const result = validateData(forgotPasswordSchema, validData);
      expect(result.success).toBe(true);
    });

    it('should validate student ID', () => {
      const validData = { identifier: '25A-MED-NSC-0239' };
      const result = validateData(forgotPasswordSchema, validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty identifier', () => {
      const invalidData = { identifier: '' };
      const result = validateData(forgotPasswordSchema, invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('resetPasswordSchema', () => {
    it('should validate correct reset data', () => {
      const validData = {
        token: 'valid-reset-token-uuid',
        password: 'NewPass@123',
        confirmPassword: 'NewPass@123',
      };
      const result = validateData(resetPasswordSchema, validData);
      expect(result.success).toBe(true);
    });

    it('should reject weak password', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'weak',
        confirmPassword: 'weak',
      };
      const result = validateData(resetPasswordSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject mismatched passwords', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'Pass@123',
        confirmPassword: 'Different@123',
      };
      const result = validateData(resetPasswordSchema, invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = formatZodError(result.error);
        expect(errors.confirmPassword).toBeDefined();
      }
    });

    it('should require uppercase letter in password', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'pass@123',
        confirmPassword: 'pass@123',
      };
      const result = validateData(resetPasswordSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('should require lowercase letter in password', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'PASS@123',
        confirmPassword: 'PASS@123',
      };
      const result = validateData(resetPasswordSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('should require number in password', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'Password@',
        confirmPassword: 'Password@',
      };
      const result = validateData(resetPasswordSchema, invalidData);
      expect(result.success).toBe(false);
    });

    it('should require minimum 8 characters', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'Pa@1',
        confirmPassword: 'Pa@1',
      };
      const result = validateData(resetPasswordSchema, invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('formatZodError', () => {
    it('should format validation errors correctly', () => {
      const invalidData = {
        identifier: '',
        password: '',
      };
      const result = validateData(loginSchema, invalidData);
      if (!result.success) {
        const formatted = formatZodError(result.error);
        expect(formatted.identifier).toBeDefined();
        expect(formatted.password).toBeDefined();
        expect(Array.isArray(formatted.identifier)).toBe(true);
        expect(Array.isArray(formatted.password)).toBe(true);
      }
    });
  });
});
