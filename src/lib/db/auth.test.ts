import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  isTokenExpiringSoon,
  TokenPayload,
} from './auth';
import jwt from 'jsonwebtoken';

describe('Password Utilities', () => {
  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const password = 'Test@123';
      const hashed = await hashPassword(password);

      expect(hashed).toBeDefined();
      expect(hashed).not.toBe(password);
      expect(hashed.length).toBeGreaterThan(0);
      expect(hashed).toMatch(/^\$2[aby]\$\d{2}\$/); // bcrypt format
    });

    it('should generate different hashes for the same password', async () => {
      const password = 'Test@123';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty password', async () => {
      const password = '';
      const hashed = await hashPassword(password);

      expect(hashed).toBeDefined();
    });

    it('should handle special characters in password', async () => {
      const password = 'P@ssw0rd!#$%^&*()_+-=[]{}|;:,.<>?';
      const hashed = await hashPassword(password);

      expect(hashed).toBeDefined();
      expect(hashed).not.toBe(password);
    });

    it('should handle very long passwords', async () => {
      const password = 'a'.repeat(1000);
      const hashed = await hashPassword(password);

      expect(hashed).toBeDefined();
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching password and hash', async () => {
      const password = 'Test@123';
      const hashed = await hashPassword(password);
      const result = await comparePassword(password, hashed);

      expect(result).toBe(true);
    });

    it('should return false for non-matching password and hash', async () => {
      const password = 'Test@123';
      const wrongPassword = 'Wrong@456';
      const hashed = await hashPassword(password);
      const result = await comparePassword(wrongPassword, hashed);

      expect(result).toBe(false);
    });

    it('should be case-sensitive', async () => {
      const password = 'Test@123';
      const hashed = await hashPassword(password);
      const result = await comparePassword('test@123', hashed);

      expect(result).toBe(false);
    });

    it('should return false for empty password against valid hash', async () => {
      const password = 'Test@123';
      const hashed = await hashPassword(password);
      const result = await comparePassword('', hashed);

      expect(result).toBe(false);
    });

    it('should return false for invalid hash format', async () => {
      const password = 'Test@123';
      const invalidHash = 'not-a-valid-hash';

      await expect(comparePassword(password, invalidHash)).rejects.toThrow();
    });
  });
});

describe('JWT Token Utilities', () => {
  const testPayload: Omit<TokenPayload, 'iat' | 'exp'> = {
    studentId: '25A-MED-NSC-0239',
    email: 'student@example.com',
    name: 'Test Student',
  };

  beforeEach(() => {
    // Ensure JWT_SECRET is set
    process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
  });

  describe('generateAccessToken', () => {
    it('should generate a valid access token', () => {
      const token = generateAccessToken(testPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT format
    });

    it('should include payload data in token', () => {
      const token = generateAccessToken(testPayload);
      const decoded = decodeToken(token);

      expect(decoded).toBeDefined();
      expect(decoded?.studentId).toBe(testPayload.studentId);
      expect(decoded?.email).toBe(testPayload.email);
      expect(decoded?.name).toBe(testPayload.name);
    });

    it('should include expiration time', () => {
      const token = generateAccessToken(testPayload);
      const decoded = decodeToken(token);

      expect(decoded?.exp).toBeDefined();
      expect(decoded?.exp).toBeGreaterThan(Date.now() / 1000);
    });

    it('should include issued at time', () => {
      const token = generateAccessToken(testPayload);
      const decoded = decodeToken(token);

      expect(decoded?.iat).toBeDefined();
      expect(decoded?.iat).toBeLessThanOrEqual(Date.now() / 1000);
    });

    it('should generate different tokens for different payloads', () => {
      const token1 = generateAccessToken(testPayload);
      const token2 = generateAccessToken({
        ...testPayload,
        studentId: '25A-MED-NSC-0240',
      });

      expect(token1).not.toBe(token2);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid refresh token', () => {
      const token = generateRefreshToken(testPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should have longer expiry than access token', () => {
      const accessToken = generateAccessToken(testPayload);
      const refreshToken = generateRefreshToken(testPayload);

      const accessDecoded = decodeToken(accessToken);
      const refreshDecoded = decodeToken(refreshToken);

      expect(refreshDecoded?.exp).toBeGreaterThan(accessDecoded?.exp || 0);
    });

    it('should include the same payload data', () => {
      const token = generateRefreshToken(testPayload);
      const decoded = decodeToken(token);

      expect(decoded?.studentId).toBe(testPayload.studentId);
      expect(decoded?.email).toBe(testPayload.email);
      expect(decoded?.name).toBe(testPayload.name);
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', () => {
      const token = generateAccessToken(testPayload);
      const result = verifyToken(token);

      expect(result).not.toBeNull();
      expect(result?.studentId).toBe(testPayload.studentId);
      expect(result?.email).toBe(testPayload.email);
    });

    it('should return null for invalid token', () => {
      const invalidToken = 'invalid.token.here';
      const result = verifyToken(invalidToken);

      expect(result).toBeNull();
    });

    it('should return null for expired token', () => {
      // Create a token that expires immediately
      const expiredToken = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '0s' }
      );

      // Wait a bit to ensure expiration
      const result = verifyToken(expiredToken);

      expect(result).toBeNull();
    });

    it('should return null for tampered token', () => {
      const token = generateAccessToken(testPayload);
      const tamperedToken = token.slice(0, -5) + 'xxxxx';
      const result = verifyToken(tamperedToken);

      expect(result).toBeNull();
    });

    it('should return null for empty token', () => {
      const result = verifyToken('');

      expect(result).toBeNull();
    });

    it('should return null for token signed with wrong secret', () => {
      const wrongToken = jwt.sign(
        testPayload,
        'wrong-secret-key',
        { expiresIn: '1h' }
      );

      const result = verifyToken(wrongToken);

      expect(result).toBeNull();
    });
  });

  describe('decodeToken', () => {
    it('should decode a valid token without verification', () => {
      const token = generateAccessToken(testPayload);
      const decoded = decodeToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.studentId).toBe(testPayload.studentId);
    });

    it('should decode expired token', () => {
      const expiredToken = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '0s' }
      );

      const decoded = decodeToken(expiredToken);

      expect(decoded).not.toBeNull();
      expect(decoded?.studentId).toBe(testPayload.studentId);
    });

    it('should return null for invalid token format', () => {
      const invalidToken = 'not-a-jwt-token';
      const decoded = decodeToken(invalidToken);

      expect(decoded).toBeNull();
    });

    it('should return null for empty token', () => {
      const decoded = decodeToken('');

      expect(decoded).toBeNull();
    });

    it('should decode token with wrong signature', () => {
      // decodeToken doesn't verify signature
      const wrongToken = jwt.sign(
        testPayload,
        'wrong-secret',
        { expiresIn: '1h' }
      );

      const decoded = decodeToken(wrongToken);

      expect(decoded).not.toBeNull();
      expect(decoded?.studentId).toBe(testPayload.studentId);
    });
  });

  describe('isTokenExpiringSoon', () => {
    it('should return false for fresh token', () => {
      const token = generateAccessToken(testPayload);
      const result = isTokenExpiringSoon(token);

      expect(result).toBe(false);
    });

    it('should return true for token expiring soon', () => {
      // Create token that expires in 2 minutes
      const soonToken = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '2m' }
      );

      const result = isTokenExpiringSoon(soonToken);

      expect(result).toBe(true);
    });

    it('should return true for expired token', () => {
      const expiredToken = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '0s' }
      );

      const result = isTokenExpiringSoon(expiredToken);

      expect(result).toBe(true);
    });

    it('should return true for invalid token', () => {
      const invalidToken = 'invalid-token';
      const result = isTokenExpiringSoon(invalidToken);

      expect(result).toBe(true);
    });

    it('should return true for token without expiration', () => {
      // Create token without expiration
      const noExpToken = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!
      );

      // Manually remove exp claim
      const decoded: any = jwt.decode(noExpToken);
      delete decoded.exp;

      const tokenWithoutExp = jwt.sign(
        decoded,
        process.env.JWT_SECRET!
      );

      const result = isTokenExpiringSoon(tokenWithoutExp);

      expect(result).toBe(true);
    });

    it('should return false for token expiring in 10 minutes', () => {
      const token = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '10m' }
      );

      const result = isTokenExpiringSoon(token);

      expect(result).toBe(false);
    });

    it('should return true for token expiring in 1 minute', () => {
      const token = jwt.sign(
        testPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '1m' }
      );

      const result = isTokenExpiringSoon(token);

      expect(result).toBe(true);
    });
  });
});
