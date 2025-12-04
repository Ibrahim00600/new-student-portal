/**
 * Unit Tests for Authentication Utilities
 */

import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  isTokenExpiringSoon,
  type TokenPayload,
} from '@/lib/db/auth';
import jwt from 'jsonwebtoken';

describe('Authentication Utilities', () => {
  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const password = 'Test@123';
      const hashedPassword = await hashPassword(password);

      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(password);
      expect(hashedPassword.length).toBeGreaterThan(50);
    });

    it('should generate different hashes for the same password', async () => {
      const password = 'Test@123';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching password', async () => {
      const password = 'Test@123';
      const hashedPassword = await hashPassword(password);
      const result = await comparePassword(password, hashedPassword);

      expect(result).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = 'Test@123';
      const wrongPassword = 'Wrong@123';
      const hashedPassword = await hashPassword(password);
      const result = await comparePassword(wrongPassword, hashedPassword);

      expect(result).toBe(false);
    });
  });

  describe('generateAccessToken', () => {
    const mockPayload = {
      studentId: '25A-MED-NSC-0239',
      email: 'test@cosmopolitan.edu',
      name: 'Test Student',
    };

    it('should generate a valid JWT access token', () => {
      const token = generateAccessToken(mockPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should include correct payload in token', () => {
      const token = generateAccessToken(mockPayload);
      const decoded = jwt.decode(token) as TokenPayload;

      expect(decoded.studentId).toBe(mockPayload.studentId);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.name).toBe(mockPayload.name);
    });
  });

  describe('verifyToken', () => {
    const mockPayload = {
      studentId: '25A-MED-NSC-0239',
      email: 'test@cosmopolitan.edu',
      name: 'Test Student',
    };

    it('should verify a valid token', () => {
      const token = generateAccessToken(mockPayload);
      const verified = verifyToken(token);

      expect(verified).not.toBeNull();
      expect(verified?.studentId).toBe(mockPayload.studentId);
    });

    it('should return null for invalid token', () => {
      const verified = verifyToken('invalid-token');
      expect(verified).toBeNull();
    });
  });

  describe('decodeToken', () => {
    const mockPayload = {
      studentId: '25A-MED-NSC-0239',
      email: 'test@cosmopolitan.edu',
      name: 'Test Student',
    };

    it('should decode a valid token', () => {
      const token = generateAccessToken(mockPayload);
      const decoded = decodeToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.studentId).toBe(mockPayload.studentId);
    });
  });

  describe('isTokenExpiringSoon', () => {
    const mockPayload = {
      studentId: '25A-MED-NSC-0239',
      email: 'test@cosmopolitan.edu',
      name: 'Test Student',
    };

    it('should return false for fresh token', () => {
      const token = generateAccessToken(mockPayload);
      const expiringSoon = isTokenExpiringSoon(token);

      expect(expiringSoon).toBe(false);
    });

    it('should return true for token expiring soon', () => {
      const shortToken = jwt.sign(
        mockPayload,
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '2m' }
      );
      const expiringSoon = isTokenExpiringSoon(shortToken);

      expect(expiringSoon).toBe(true);
    });
  });
});
