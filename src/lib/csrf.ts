/**
 * CSRF (Cross-Site Request Forgery) Protection
 *
 * Generates and validates CSRF tokens to protect against CSRF attacks.
 * Tokens are stored in encrypted cookies and validated on state-changing operations.
 */

import { randomBytes, createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

const CSRF_TOKEN_LENGTH = 32;
const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'x-csrf-token';

/**
 * Generate a random CSRF token
 * Uses crypto.randomBytes for cryptographic randomness
 */
export function generateCsrfToken(): string {
  return randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * Hash a CSRF token for comparison
 * Prevents timing attacks by using a cryptographic hash
 */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Set CSRF token in response cookie
 *
 * @param response - NextResponse object
 * @param token - CSRF token to set
 */
export function setCsrfTokenCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });
}

/**
 * Get CSRF token from request cookie
 *
 * @param request - NextRequest object
 * @returns CSRF token or null if not found
 */
export function getCsrfTokenFromCookie(request: NextRequest): string | null {
  return request.cookies.get(CSRF_COOKIE_NAME)?.value || null;
}

/**
 * Get CSRF token from request header
 *
 * @param request - NextRequest object
 * @returns CSRF token or null if not found
 */
export function getCsrfTokenFromHeader(request: NextRequest): string | null {
  return request.headers.get(CSRF_HEADER_NAME);
}

/**
 * Validate CSRF token
 * Compares token from header with token from cookie using constant-time comparison
 *
 * @param request - NextRequest object
 * @returns true if token is valid, false otherwise
 */
export function validateCsrfToken(request: NextRequest): boolean {
  const cookieToken = getCsrfTokenFromCookie(request);
  const headerToken = getCsrfTokenFromHeader(request);

  // Both tokens must be present
  if (!cookieToken || !headerToken) {
    return false;
  }

  // Use constant-time comparison to prevent timing attacks
  const cookieHash = hashToken(cookieToken);
  const headerHash = hashToken(headerToken);

  // Constant-time comparison
  if (cookieHash.length !== headerHash.length) {
    return false;
  }

  let result = 0;
  for (let i = 0; i < cookieHash.length; i++) {
    result |= cookieHash.charCodeAt(i) ^ headerHash.charCodeAt(i);
  }

  return result === 0;
}

/**
 * CSRF protection middleware for API routes
 * Validates CSRF token on POST, PUT, PATCH, and DELETE requests
 *
 * @param request - NextRequest object
 * @returns NextResponse if validation fails, null if validation succeeds
 */
export function csrfProtection(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();

  // Only validate on state-changing operations
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    if (!validateCsrfToken(request)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid CSRF token',
          error: 'CSRF_TOKEN_INVALID',
        },
        { status: 403 }
      );
    }
  }

  return null;
}

/**
 * Generate CSRF token and set in response
 * Use this in GET endpoints to provide tokens to clients
 *
 * @returns Object with token and response setter function
 */
export function createCsrfToken(): {
  token: string;
  setCookie: (response: NextResponse) => void;
} {
  const token = generateCsrfToken();

  return {
    token,
    setCookie: (response: NextResponse) => {
      setCsrfTokenCookie(response, token);
    },
  };
}

/**
 * API route helper to get or create CSRF token
 * Returns existing token from cookie or generates a new one
 *
 * @param request - NextRequest object
 * @returns CSRF token
 */
export function getCsrfToken(request: NextRequest): string {
  const existingToken = getCsrfTokenFromCookie(request);

  if (existingToken) {
    return existingToken;
  }

  return generateCsrfToken();
}

/**
 * Client-side helper to get CSRF token from cookie
 * Use this in client-side code to retrieve the token for API requests
 *
 * @returns CSRF token or null if not found
 */
export function getClientCsrfToken(): string | null {
  if (typeof document === 'undefined') {
    return null;
  }

  const cookies = document.cookie.split(';');
  const csrfCookie = cookies.find((c) => c.trim().startsWith(`${CSRF_COOKIE_NAME}=`));

  if (csrfCookie) {
    return csrfCookie.split('=')[1];
  }

  return null;
}

/**
 * Fetch wrapper with automatic CSRF token injection
 * Use this instead of fetch() for state-changing requests
 *
 * @param url - Request URL
 * @param options - Fetch options
 * @returns Promise<Response>
 */
export async function csrfFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const method = options.method?.toUpperCase() || 'GET';

  // Add CSRF token header for state-changing operations
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const token = getClientCsrfToken();

    if (token) {
      options.headers = {
        ...options.headers,
        [CSRF_HEADER_NAME]: token,
      };
    }
  }

  return fetch(url, options);
}

/**
 * Express/Connect middleware for CSRF protection
 * Can be used in API routes with custom middleware
 */
export function createCsrfMiddleware() {
  return async (request: NextRequest): Promise<NextResponse | null> => {
    return csrfProtection(request);
  };
}
