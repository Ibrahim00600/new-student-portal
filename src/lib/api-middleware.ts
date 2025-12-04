/**
 * API Middleware Utilities
 *
 * Provides reusable middleware wrappers for API routes:
 * - Authentication (JWT validation)
 * - Rate limiting
 * - CSRF protection
 * - Request size limits
 * - CORS configuration
 * - Error handling
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, TokenPayload } from '@/lib/db/auth';
import { checkRateLimit, getClientIp, RateLimitConfig } from '@/lib/rate-limit';
import { csrfProtection } from '@/lib/csrf';
import { handleApiError, Errors, successResponse } from '@/lib/error-handler';

/**
 * Extended NextRequest with user payload
 */
export interface AuthenticatedRequest extends NextRequest {
  user?: TokenPayload;
}

/**
 * API handler function type
 */
export type ApiHandler<T = unknown> = (
  request: AuthenticatedRequest,
  context?: { params: Record<string, string> }
) => Promise<NextResponse<T>>;

/**
 * Middleware configuration options
 */
export interface MiddlewareOptions {
  requireAuth?: boolean;
  rateLimit?: RateLimitConfig;
  csrfProtection?: boolean;
  allowedMethods?: string[];
  maxBodySize?: number; // in bytes
  cors?: {
    origin?: string | string[];
    credentials?: boolean;
  };
}

/**
 * Default middleware options
 */
const defaultOptions: MiddlewareOptions = {
  requireAuth: true,
  csrfProtection: true,
  allowedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  maxBodySize: 10 * 1024 * 1024, // 10MB
  cors: {
    origin: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002',
    credentials: true,
  },
};

/**
 * Validate request method
 */
function validateMethod(
  request: NextRequest,
  allowedMethods: string[]
): NextResponse | null {
  if (!allowedMethods.includes(request.method)) {
    return NextResponse.json(
      {
        success: false,
        message: `Method ${request.method} not allowed`,
      },
      { status: 405 }
    );
  }
  return null;
}

/**
 * Apply CORS headers to response
 */
function applyCors(
  response: NextResponse,
  origin?: string | string[],
  credentials = true
): NextResponse {
  // In production, restrict to specific origins
  const allowedOrigin =
    process.env.NODE_ENV === 'production'
      ? origin || process.env.NEXT_PUBLIC_API_URL || '*'
      : '*';

  if (Array.isArray(allowedOrigin)) {
    // For multiple origins, would need to check request origin
    response.headers.set('Access-Control-Allow-Origin', allowedOrigin[0]);
  } else {
    response.headers.set('Access-Control-Allow-Origin', allowedOrigin);
  }

  response.headers.set(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  );
  response.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-CSRF-Token'
  );

  if (credentials) {
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  return response;
}

/**
 * Authentication middleware
 * Validates JWT token and attaches user to request
 */
export function withAuth(handler: ApiHandler): ApiHandler {
  return async (request: AuthenticatedRequest, context) => {
    try {
      // Get token from cookie
      const accessToken = request.cookies.get('access_token')?.value;

      if (!accessToken) {
        throw Errors.unauthorized('No authentication token provided');
      }

      // Verify token
      const payload = verifyToken(accessToken);

      if (!payload) {
        throw Errors.invalidToken();
      }

      // Attach user to request
      request.user = payload;

      // Call the handler
      return await handler(request, context);
    } catch (error) {
      return handleApiError(error, { route: request.nextUrl.pathname });
    }
  };
}

/**
 * Rate limiting middleware
 */
export function withRateLimit(
  handler: ApiHandler,
  config: RateLimitConfig = { interval: 60000, maxRequests: 100 }
): ApiHandler {
  return async (request: AuthenticatedRequest, context) => {
    try {
      const ip = getClientIp(request);
      const identifier = request.nextUrl.pathname;

      const { allowed, remaining, resetTime, retryAfter } = checkRateLimit(
        identifier,
        ip,
        config
      );

      if (!allowed) {
        const response = NextResponse.json(
          {
            success: false,
            message: 'Too many requests',
            error: 'RATE_LIMIT_EXCEEDED',
            retryAfter,
          },
          { status: 429 }
        );

        response.headers.set('X-RateLimit-Limit', config.maxRequests.toString());
        response.headers.set('X-RateLimit-Remaining', '0');
        response.headers.set('X-RateLimit-Reset', resetTime.toString());
        response.headers.set('Retry-After', retryAfter?.toString() || '60');

        return response;
      }

      // Call handler
      const response = await handler(request, context);

      // Add rate limit headers to successful response
      response.headers.set('X-RateLimit-Limit', config.maxRequests.toString());
      response.headers.set('X-RateLimit-Remaining', remaining.toString());
      response.headers.set('X-RateLimit-Reset', resetTime.toString());

      return response;
    } catch (error) {
      return handleApiError(error, { route: request.nextUrl.pathname });
    }
  };
}

/**
 * CSRF protection middleware
 */
export function withCsrf(handler: ApiHandler): ApiHandler {
  return async (request: AuthenticatedRequest, context) => {
    try {
      // Validate CSRF token
      const csrfError = csrfProtection(request);

      if (csrfError) {
        return csrfError;
      }

      // Call handler
      return await handler(request, context);
    } catch (error) {
      return handleApiError(error, { route: request.nextUrl.pathname });
    }
  };
}

/**
 * Request body size validation middleware
 */
export function withBodySizeLimit(
  handler: ApiHandler,
  maxSize: number = 10 * 1024 * 1024
): ApiHandler {
  return async (request: AuthenticatedRequest, context) => {
    try {
      const contentLength = request.headers.get('content-length');

      if (contentLength) {
        const size = parseInt(contentLength, 10);

        if (size > maxSize) {
          return NextResponse.json(
            {
              success: false,
              message: `Request body too large. Max size: ${maxSize / (1024 * 1024)}MB`,
              error: 'BODY_TOO_LARGE',
            },
            { status: 413 }
          );
        }
      }

      return await handler(request, context);
    } catch (error) {
      return handleApiError(error, { route: request.nextUrl.pathname });
    }
  };
}

/**
 * Combined middleware wrapper
 * Applies all middleware in the correct order
 */
export function withMiddleware(
  handler: ApiHandler,
  options: MiddlewareOptions = {}
): ApiHandler {
  const opts = { ...defaultOptions, ...options };

  return async (request: AuthenticatedRequest, context) => {
    try {
      // Handle OPTIONS preflight requests
      if (request.method === 'OPTIONS') {
        const response = new NextResponse(null, { status: 204 });
        return applyCors(response, opts.cors?.origin, opts.cors?.credentials);
      }

      // Validate HTTP method
      if (opts.allowedMethods) {
        const methodError = validateMethod(request, opts.allowedMethods);
        if (methodError) return methodError;
      }

      // Apply body size limit
      if (opts.maxBodySize) {
        const contentLength = request.headers.get('content-length');
        if (contentLength) {
          const size = parseInt(contentLength, 10);
          if (size > opts.maxBodySize) {
            return NextResponse.json(
              {
                success: false,
                message: `Request body too large. Max size: ${opts.maxBodySize / (1024 * 1024)}MB`,
              },
              { status: 413 }
            );
          }
        }
      }

      // Apply rate limiting
      if (opts.rateLimit) {
        const ip = getClientIp(request);
        const identifier = request.nextUrl.pathname;

        const { allowed, remaining, resetTime, retryAfter } = checkRateLimit(
          identifier,
          ip,
          opts.rateLimit
        );

        if (!allowed) {
          const response = NextResponse.json(
            {
              success: false,
              message: 'Too many requests',
              error: 'RATE_LIMIT_EXCEEDED',
              retryAfter,
            },
            { status: 429 }
          );

          response.headers.set('Retry-After', retryAfter?.toString() || '60');
          return applyCors(response, opts.cors?.origin, opts.cors?.credentials);
        }
      }

      // Apply CSRF protection
      if (opts.csrfProtection) {
        const csrfError = csrfProtection(request);
        if (csrfError) {
          return applyCors(csrfError, opts.cors?.origin, opts.cors?.credentials);
        }
      }

      // Apply authentication
      if (opts.requireAuth) {
        const accessToken = request.cookies.get('access_token')?.value;

        if (!accessToken) {
          throw Errors.unauthorized('No authentication token provided');
        }

        const payload = verifyToken(accessToken);

        if (!payload) {
          throw Errors.invalidToken();
        }

        request.user = payload;
      }

      // Call handler
      let response = await handler(request, context);

      // Apply CORS headers
      response = applyCors(response, opts.cors?.origin, opts.cors?.credentials);

      return response;
    } catch (error) {
      const errorResponse = handleApiError(error, {
        route: request.nextUrl.pathname,
      });
      return applyCors(errorResponse, opts.cors?.origin, opts.cors?.credentials);
    }
  };
}

/**
 * Public route handler (no authentication required)
 */
export function publicRoute(
  handler: ApiHandler,
  options: Omit<MiddlewareOptions, 'requireAuth'> = {}
): ApiHandler {
  return withMiddleware(handler, { ...options, requireAuth: false });
}

/**
 * Protected route handler (authentication required)
 */
export function protectedRoute(
  handler: ApiHandler,
  options: Omit<MiddlewareOptions, 'requireAuth'> = {}
): ApiHandler {
  return withMiddleware(handler, { ...options, requireAuth: true });
}

/**
 * Highly protected route (authentication + CSRF + strict rate limiting)
 */
export function highlyProtectedRoute(
  handler: ApiHandler,
  options: Partial<MiddlewareOptions> = {}
): ApiHandler {
  return withMiddleware(handler, {
    requireAuth: true,
    csrfProtection: true,
    rateLimit: {
      interval: 60 * 1000, // 1 minute
      maxRequests: 10,
    },
    ...options,
  });
}

/**
 * Admin route handler (for future admin endpoints)
 */
export function adminRoute(
  handler: ApiHandler,
  options: Partial<MiddlewareOptions> = {}
): ApiHandler {
  return withMiddleware(
    async (request: AuthenticatedRequest, context) => {
      // Additional admin check would go here
      // For now, just requires authentication
      return handler(request, context);
    },
    {
      requireAuth: true,
      csrfProtection: true,
      rateLimit: {
        interval: 60 * 1000,
        maxRequests: 50,
      },
      ...options,
    }
  );
}

/**
 * Helper to create route handlers for different HTTP methods
 */
export function createRouteHandler(handlers: {
  GET?: ApiHandler;
  POST?: ApiHandler;
  PUT?: ApiHandler;
  PATCH?: ApiHandler;
  DELETE?: ApiHandler;
  OPTIONS?: ApiHandler;
}) {
  return async (
    request: AuthenticatedRequest,
    context?: { params: Record<string, string> }
  ) => {
    const method = request.method;
    const handler = handlers[method as keyof typeof handlers];

    if (!handler) {
      return NextResponse.json(
        {
          success: false,
          message: `Method ${method} not allowed`,
        },
        { status: 405 }
      );
    }

    return handler(request, context);
  };
}

/**
 * Export commonly used middleware combinations
 */
export const middleware = {
  public: publicRoute,
  protected: protectedRoute,
  highlyProtected: highlyProtectedRoute,
  admin: adminRoute,
  auth: withAuth,
  rateLimit: withRateLimit,
  csrf: withCsrf,
  bodyLimit: withBodySizeLimit,
  combined: withMiddleware,
};
