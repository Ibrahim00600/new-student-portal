/**
 * Next.js Middleware
 *
 * Handles route protection, JWT validation, and automatic token refresh.
 * Runs on Edge Runtime for optimal performance.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken, isTokenExpiringSoon, generateAccessToken } from '@/lib/auth-edge';

/**
 * Protected routes that require authentication
 */
const PROTECTED_ROUTES = [
  '/dashboard',
  '/registration',
  '/results',
  '/attendance',
  '/assessment',
  '/timetable',
  '/payment',
  '/portals',
  '/thesis',
  '/change-of-course',
  '/progression',
  '/digital-transformation',
  '/interim-transcript',
];

/**
 * Public routes that don't require authentication
 */
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/forgot-password',
  '/reset-password',
  '/offline',
];

/**
 * Check if a path matches any of the given route patterns
 */
function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some((route) => {
    // Exact match
    if (pathname === route) return true;

    // Prefix match with slash (e.g., /dashboard matches /dashboard/*)
    if (pathname.startsWith(`${route}/`)) return true;

    return false;
  });
}

/**
 * Main middleware function
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for API routes, static files, and public assets
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/static/') ||
    pathname.includes('.') // Files with extensions (images, fonts, etc.)
  ) {
    return NextResponse.next();
  }

  // Check if route is public
  const isPublicRoute = matchesRoute(pathname, PUBLIC_ROUTES);

  // Allow public routes without authentication
  if (isPublicRoute) {
    // If user is logged in and tries to access login page, redirect to dashboard
    const accessToken = request.cookies.get('access_token')?.value;
    if (accessToken && pathname === '/login') {
      const payload = verifyToken(accessToken);
      if (payload) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }

    return NextResponse.next();
  }

  // Check if route is protected
  const isProtectedRoute = matchesRoute(pathname, PROTECTED_ROUTES);

  if (isProtectedRoute) {
    // Get access token from cookie
    const accessToken = request.cookies.get('access_token')?.value;

    // No token found, redirect to login
    if (!accessToken) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Verify token
    const payload = verifyToken(accessToken);

    // Invalid token, redirect to login
    if (!payload) {
      // Clear invalid token
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('access_token');
      response.cookies.delete('refresh_token');
      return response;
    }

    // Token is valid, check if it's expiring soon
    if (isTokenExpiringSoon(accessToken)) {
      // Try to refresh the token
      const refreshToken = request.cookies.get('refresh_token')?.value;

      if (refreshToken) {
        const refreshPayload = verifyToken(refreshToken);

        if (refreshPayload) {
          // Generate new access token
          const newAccessToken = generateAccessToken({
            studentId: refreshPayload.studentId,
            email: refreshPayload.email,
            name: refreshPayload.name,
          });

          // Continue with new token
          const response = NextResponse.next();

          // Set new access token cookie
          response.cookies.set('access_token', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 24 hours
            path: '/',
          });

          return response;
        }
      }
    }

    // Token is valid and not expiring soon, proceed
    return NextResponse.next();
  }

  // For all other routes, allow access
  return NextResponse.next();
}

/**
 * Middleware configuration
 * Specify which routes to run middleware on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes (handled separately)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - public files (images, fonts, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|manifest.json|service-worker.js|logo.png|.*\\..*$).*)',
  ],
};
