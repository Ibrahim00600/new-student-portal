import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  refreshTokenSchema,
  updateProfileSchema,
  validateData,
  formatZodError,
} from './auth';
import { z } from 'zod';

describe('Auth Validation Schemas', () => {
  describe('loginSchema', () => {
    it('should validate valid login credentials', () => {
      const validData = {
        identifier: '25A-MED-NSC-0239',
        password: 'Test@123',
        rememberMe: true,
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.identifier).toBe(validData.identifier);
        expect(result.data.password).toBe(validData.password);
        expect(result.data.rememberMe).toBe(true);
      }
    });

    it('should validate login with email', () => {
      const validData = {
        identifier: 'student@example.com',
        password: 'Test@123',
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should set rememberMe to false by default', () => {
      const validData = {
        identifier: '25A-MED-NSC-0239',
        password: 'Test@123',
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.rememberMe).toBe(false);
      }
    });

    it('should reject empty identifier', () => {
      const invalidData = {
        identifier: '',
        password: 'Test@123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('required');
      }
    });

    it('should reject empty password', () => {
      const invalidData = {
        identifier: '25A-MED-NSC-0239',
        password: '',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject identifier that is too long', () => {
      const invalidData = {
        identifier: 'a'.repeat(101),
        password: 'Test@123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing identifier', () => {
      const invalidData = {
        password: 'Test@123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing password', () => {
      const invalidData = {
        identifier: '25A-MED-NSC-0239',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('forgotPasswordSchema', () => {
    it('should validate with student ID', () => {
      const validData = {
        identifier: '25A-MED-NSC-0239',
      };

      const result = forgotPasswordSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate with email', () => {
      const validData = {
        identifier: 'student@example.com',
      };

      const result = forgotPasswordSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty identifier', () => {
      const invalidData = {
        identifier: '',
      };

      const result = forgotPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing identifier', () => {
      const invalidData = {};

      const result = forgotPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject identifier that is too long', () => {
      const invalidData = {
        identifier: 'a'.repeat(101),
      };

      const result = forgotPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('resetPasswordSchema', () => {
    it('should validate valid reset password data', () => {
      const validData = {
        token: 'valid-reset-token-123',
        password: 'NewPass@123',
        confirmPassword: 'NewPass@123',
      };

      const result = resetPasswordSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject if password lacks uppercase', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'newpass@123',
        confirmPassword: 'newpass@123',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('uppercase');
      }
    });

    it('should reject if password lacks lowercase', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'NEWPASS@123',
        confirmPassword: 'NEWPASS@123',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('lowercase');
      }
    });

    it('should reject if password lacks number', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'NewPass@abc',
        confirmPassword: 'NewPass@abc',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('number');
      }
    });

    it('should reject if password is too short', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'Np@1',
        confirmPassword: 'Np@1',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('8 characters');
      }
    });

    it('should reject if passwords do not match', () => {
      const invalidData = {
        token: 'valid-token',
        password: 'NewPass@123',
        confirmPassword: 'NewPass@456',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('do not match');
      }
    });

    it('should reject empty token', () => {
      const invalidData = {
        token: '',
        password: 'NewPass@123',
        confirmPassword: 'NewPass@123',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject token that is too long', () => {
      const invalidData = {
        token: 'a'.repeat(256),
        password: 'NewPass@123',
        confirmPassword: 'NewPass@123',
      };

      const result = resetPasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('changePasswordSchema', () => {
    it('should validate valid change password data', () => {
      const validData = {
        currentPassword: 'OldPass@123',
        newPassword: 'NewPass@123',
        confirmPassword: 'NewPass@123',
      };

      const result = changePasswordSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject if new password matches current password', () => {
      const invalidData = {
        currentPassword: 'SamePass@123',
        newPassword: 'SamePass@123',
        confirmPassword: 'SamePass@123',
      };

      const result = changePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('different');
      }
    });

    it('should reject if new passwords do not match', () => {
      const invalidData = {
        currentPassword: 'OldPass@123',
        newPassword: 'NewPass@123',
        confirmPassword: 'NewPass@456',
      };

      const result = changePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('do not match');
      }
    });

    it('should reject if new password is invalid', () => {
      const invalidData = {
        currentPassword: 'OldPass@123',
        newPassword: 'weak',
        confirmPassword: 'weak',
      };

      const result = changePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject empty current password', () => {
      const invalidData = {
        currentPassword: '',
        newPassword: 'NewPass@123',
        confirmPassword: 'NewPass@123',
      };

      const result = changePasswordSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('refreshTokenSchema', () => {
    it('should validate with refresh token', () => {
      const validData = {
        refreshToken: 'valid-refresh-token-xyz',
      };

      const result = refreshTokenSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate without refresh token (optional)', () => {
      const validData = {};

      const result = refreshTokenSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty refresh token string', () => {
      const invalidData = {
        refreshToken: '',
      };

      const result = refreshTokenSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('updateProfileSchema', () => {
    it('should validate valid profile update', () => {
      const validData = {
        firstName: 'John',
        middleName: 'Doe',
        surname: 'Smith',
        phoneNumber: '+2348012345678',
        address: '123 Main St, Lagos',
      };

      const result = updateProfileSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate partial update (only firstName)', () => {
      const validData = {
        firstName: 'John',
      };

      const result = updateProfileSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate without optional fields', () => {
      const validData = {};

      const result = updateProfileSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate phone number with country code', () => {
      const validData = {
        phoneNumber: '+2348012345678',
      };

      const result = updateProfileSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate phone number without country code', () => {
      const validData = {
        phoneNumber: '08012345678',
      };

      const result = updateProfileSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid phone number format', () => {
      const invalidData = {
        phoneNumber: '123',
      };

      const result = updateProfileSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject phone number with letters', () => {
      const invalidData = {
        phoneNumber: '080123abcde',
      };

      const result = updateProfileSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject firstName that is too long', () => {
      const invalidData = {
        firstName: 'a'.repeat(51),
      };

      const result = updateProfileSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject address that is too long', () => {
      const invalidData = {
        address: 'a'.repeat(251),
      };

      const result = updateProfileSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('validateData helper', () => {
    const testSchema = z.object({
      name: z.string().min(1),
      age: z.number().min(0),
    });

    it('should return success for valid data', () => {
      const result = validateData(testSchema, { name: 'John', age: 25 });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('John');
        expect(result.data.age).toBe(25);
      }
    });

    it('should return error for invalid data', () => {
      const result = validateData(testSchema, { name: '', age: -1 });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
        expect(result.error.issues.length).toBeGreaterThan(0);
      }
    });

    it('should return error for missing fields', () => {
      const result = validateData(testSchema, { name: 'John' });

      expect(result.success).toBe(false);
    });
  });

  describe('formatZodError helper', () => {
    it('should format Zod errors correctly', () => {
      const schema = z.object({
        email: z.string().email(),
        password: z.string().min(8),
      });

      const result = schema.safeParse({
        email: 'invalid-email',
        password: 'short',
      });

      if (!result.success) {
        const formatted = formatZodError(result.error);

        expect(formatted).toHaveProperty('email');
        expect(formatted).toHaveProperty('password');
        expect(formatted.email).toBeInstanceOf(Array);
        expect(formatted.password).toBeInstanceOf(Array);
      }
    });

    it('should handle nested path errors', () => {
      const schema = z.object({
        user: z.object({
          name: z.string().min(1),
        }),
      });

      const result = schema.safeParse({
        user: { name: '' },
      });

      if (!result.success) {
        const formatted = formatZodError(result.error);

        expect(formatted).toHaveProperty('user.name');
      }
    });

    it('should group multiple errors for same field', () => {
      const schema = z.object({
        password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
      });

      const result = schema.safeParse({ password: 'short' });

      if (!result.success) {
        const formatted = formatZodError(result.error);

        expect(formatted.password.length).toBeGreaterThan(1);
      }
    });
  });
});
