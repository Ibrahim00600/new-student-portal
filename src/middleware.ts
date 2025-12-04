/**
 * Next.js Middleware for Authentication
 *
 * Protects routes by verifying JWT tokens and handles automatic token refresh.
 * Runs on every request to protected routes.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken, generateAccessToken, isTokenExpiringSoon } from '@/lib/auth-edge';

// Define public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/forgot-password',
  '/reset-password',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/refresh',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/session',
];

// Define protected route patterns
const PROTECTED_ROUTE_PATTERNS = [
  '/dashboard',
  '/results',
  '/timetable',
  '/profile',
  '/courses',
  '/fees',
  '/hostel',
  '/api/student',
  '/api/dashboard',
];

/**
 * Check if a route is public (doesn't require authentication)
 */
function isPublicRoute(pathname: string): boolean {
  // Check exact matches
  if (PUBLIC_ROUTES.includes(pathname)) {
    return true;
  }

  // Check if route starts with any public route
  return PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
}

/**
 * Check if a route is protected (requires authentication)
 */
function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PATTERNS.some((pattern) => pathname.startsWith(pattern));
}

/**
 * Main middleware function
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('/favicon.ico') ||
    pathname.includes('.') // Files with extensions
  ) {
    return NextResponse.next();
  }

  // Allow public routes without authentication
  if (isPublicRoute(pathname)) {
    // If user is authenticated and trying to access login page, redirect to dashboard
    if (pathname === '/login' || pathname === '/') {
      const accessToken = request.cookies.get('accessToken')?.value;
      if (accessToken && verifyToken(accessToken)) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
    return NextResponse.next();
  }

  // For protected routes, verify authentication
  if (isProtectedRoute(pathname)) {
    const accessToken = request.cookies.get('accessToken')?.value;
    const refreshToken = request.cookies.get('refreshToken')?.value;

    // No access token - redirect to login
    if (!accessToken) {
      const loginUrl = new URL('/', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Verify access token
    const payload = verifyToken(accessToken);

    // Invalid or expired access token
    if (!payload) {
      // Try to refresh using refresh token
      if (refreshToken) {
        const refreshPayload = verifyToken(refreshToken);

        if (refreshPayload) {
          // Generate new access token
          const newAccessToken = generateAccessToken({
            studentId: refreshPayload.studentId,
            email: refreshPayload.email,
            name: refreshPayload.name,
          });

          // Create response and set new access token
          const response = NextResponse.next();
          const isProduction = process.env.NODE_ENV === 'production';

          response.cookies.set('accessToken', newAccessToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'strict',
            path: '/',
            maxAge: 60 * 60 * 24, // 24 hours
          });

          return response;
        }
      }

      // Both tokens invalid - redirect to login
      const loginUrl = new URL('/', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Valid token - check if it's expiring soon and auto-refresh
    if (isTokenExpiringSoon(accessToken) && refreshToken) {
      const refreshPayload = verifyToken(refreshToken);

      if (refreshPayload) {
        // Generate new access token
        const newAccessToken = generateAccessToken({
          studentId: refreshPayload.studentId,
          email: refreshPayload.email,
          name: refreshPayload.name,
        });

        // Create response with new token
        const response = NextResponse.next();
        const isProduction = process.env.NODE_ENV === 'production';

        response.cookies.set('accessToken', newAccessToken, {
          httpOnly: true,
          secure: isProduction,
          sameSite: 'strict',
          path: '/',
          maxAge: 60 * 60 * 24, // 24 hours
        });

        return response;
      }
    }

    // Token is valid - allow request with cache prevention headers
    const response = NextResponse.next();

    // Prevent caching of protected pages to avoid back button access after logout
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;
  }

  // For all other routes, allow access
  return NextResponse.next();
}

/**
 * Configure which routes the middleware should run on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
