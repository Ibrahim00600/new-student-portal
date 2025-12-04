/**
 * Edge-Compatible Authentication Utilities
 *
 * JWT token verification without bcrypt dependency.
 * Used in middleware (Edge Runtime).
 */

import jwt, { JwtPayload } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'EUNIVERSITYSECRETFORUSERLOGIN';

export interface TokenPayload {
  studentId: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

/**
 * Verify JWT token (Edge-compatible)
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded as TokenPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Decode token without verification
 */
export function decodeToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === 'string') {
      return null;
    }
    return decoded as TokenPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Check if token is expiring soon (within 5 minutes)
 */
export function isTokenExpiringSoon(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) {
    return true;
  }

  const currentTime = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = decoded.exp - currentTime;

  return timeUntilExpiry < 300; // 5 minutes
}

/**
 * Generate access token (Edge-compatible)
 */
export function generateAccessToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): string {
  const expiresIn = process.env.JWT_ACCESS_EXPIRY || '24h';
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

/**
 * Generate refresh token (Edge-compatible)
 */
export function generateRefreshToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): string {
  const expiresIn = process.env.JWT_REFRESH_EXPIRY || '7d';
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}
