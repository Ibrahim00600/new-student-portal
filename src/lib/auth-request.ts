/**
 * Authentication Request Utilities
 *
 * Utilities to extract and verify user information from HTTP requests.
 * Used in API routes to authenticate users and get their information.
 */

import { NextRequest } from 'next/server';
import { verifyToken, TokenPayload } from './auth-edge';
import { authenticationError } from './errors';

/**
 * Extract user information from JWT token in request cookies
 *
 * @param request - Next.js request object
 * @returns TokenPayload if valid token exists, null otherwise
 */
export function getUserFromRequest(request: NextRequest): TokenPayload | null {
  try {
    const token = request.cookies.get('accessToken')?.value;

    if (!token) {
      return null;
    }

    return verifyToken(token);
  } catch (error) {
    console.error('[Auth Request] Error extracting user:', error);
    return null;
  }
}

/**
 * Get user from request or throw authentication error
 *
 * @param request - Next.js request object
 * @returns TokenPayload
 * @throws ApiError if user is not authenticated
 */
export function requireAuth(request: NextRequest): TokenPayload {
  const user = getUserFromRequest(request);

  if (!user) {
    throw authenticationError('Authentication required');
  }

  return user;
}

/**
 * Get student ID from authenticated request
 *
 * @param request - Next.js request object
 * @returns Student ID string
 * @throws ApiError if user is not authenticated
 */
export function getStudentId(request: NextRequest): string {
  const user = requireAuth(request);
  return user.studentId;
}

/**
 * Check if request has valid authentication
 *
 * @param request - Next.js request object
 * @returns boolean indicating if user is authenticated
 */
export function isAuthenticated(request: NextRequest): boolean {
  return getUserFromRequest(request) !== null;
}
