import bcrypt from 'bcrypt';
import jwt, { Secret, SignOptions, JwtPayload } from 'jsonwebtoken';

const JWT_SECRET: Secret = process.env.JWT_SECRET || 'EUNIVERSITYSECRETFORUSERLOGIN';
const SALT_ROUNDS = 12;

// Types for JWT payload
export interface TokenPayload {
  studentId: string;
  email: string;
  name: string;
  iat?: number;
  exp?: number;
}

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Password comparison
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

// JWT token generation with proper typing
export function generateAccessToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): string {
  const expiresIn = process.env.JWT_ACCESS_EXPIRY || '24h';
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as SignOptions);
}

export function generateRefreshToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): string {
  const expiresIn = process.env.JWT_REFRESH_EXPIRY || '7d';
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as SignOptions);
}

// JWT token verification with proper typing
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded as TokenPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

// Decode token without verification (for debugging)
export function decodeToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === 'string') {
      return null;
    }
    return decoded as TokenPayload;
  } catch (error) {
    console.error('Token decoding failed:', error);
    return null;
  }
}

// Check if token is about to expire (within 5 minutes)
export function isTokenExpiringSoon(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) {
    return true;
  }

  const currentTime = Math.floor(Date.now() / 1000);
  const timeUntilExpiry = decoded.exp - currentTime;

  // Return true if token expires in less than 5 minutes (300 seconds)
  return timeUntilExpiry < 300;
}
