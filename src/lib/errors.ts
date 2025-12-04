/**
 * Error Handling Utility
 *
 * Provides standardized error responses and logging for the authentication system.
 * Follows security best practices by not exposing sensitive information.
 */

import { NextResponse } from 'next/server';

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Error types for better categorization
export enum ErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR = 'NOT_FOUND_ERROR',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

// Custom error class
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public type: ErrorType,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// Standard error response interface
interface ErrorResponse {
  success: false;
  error: {
    type: ErrorType;
    message: string;
    details?: unknown;
  };
  timestamp: string;
}

// Standard success response interface
interface SuccessResponse<T = unknown> {
  success: true;
  data: T;
  timestamp: string;
}

/**
 * Creates a standardized error response
 */
export function createErrorResponse(
  statusCode: number,
  type: ErrorType,
  message: string,
  details?: unknown
): NextResponse<ErrorResponse> {
  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      type,
      message,
      ...(process.env.NODE_ENV === 'development' && details ? { details } : {}),
    },
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(errorResponse, { status: statusCode });
}

/**
 * Creates a standardized success response
 */
export function createSuccessResponse<T>(
  data: T,
  statusCode: number = HTTP_STATUS.OK
): NextResponse<SuccessResponse<T>> {
  const successResponse: SuccessResponse<T> = {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json(successResponse, { status: statusCode });
}

/**
 * Handles errors and returns appropriate responses
 */
export function handleError(error: unknown): NextResponse<ErrorResponse> {
  // Log the error (in production, this should go to a logging service)
  console.error('[API Error]', {
    error,
    timestamp: new Date().toISOString(),
    stack: error instanceof Error ? error.stack : undefined,
  });

  // Handle custom ApiError
  if (error instanceof ApiError) {
    return createErrorResponse(
      error.statusCode,
      error.type,
      error.message,
      error.details
    );
  }

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as { code: string; meta?: unknown };

    switch (prismaError.code) {
      case 'P2002':
        return createErrorResponse(
          HTTP_STATUS.CONFLICT,
          ErrorType.DATABASE_ERROR,
          'A record with this information already exists'
        );
      case 'P2025':
        return createErrorResponse(
          HTTP_STATUS.NOT_FOUND,
          ErrorType.NOT_FOUND_ERROR,
          'The requested record was not found'
        );
      default:
        return createErrorResponse(
          HTTP_STATUS.INTERNAL_SERVER_ERROR,
          ErrorType.DATABASE_ERROR,
          'A database error occurred'
        );
    }
  }

  // Handle generic errors
  if (error instanceof Error) {
    // Don't expose internal error messages in production
    const message = process.env.NODE_ENV === 'development'
      ? error.message
      : 'An unexpected error occurred';

    return createErrorResponse(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ErrorType.INTERNAL_ERROR,
      message
    );
  }

  // Fallback for unknown errors
  return createErrorResponse(
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ErrorType.INTERNAL_ERROR,
    'An unexpected error occurred'
  );
}

/**
 * Validation error helper
 */
export function validationError(message: string, details?: unknown) {
  return new ApiError(
    HTTP_STATUS.BAD_REQUEST,
    ErrorType.VALIDATION_ERROR,
    message,
    details
  );
}

/**
 * Authentication error helper
 */
export function authenticationError(message: string = 'Invalid credentials') {
  return new ApiError(
    HTTP_STATUS.UNAUTHORIZED,
    ErrorType.AUTHENTICATION_ERROR,
    message
  );
}

/**
 * Authorization error helper
 */
export function authorizationError(message: string = 'Access denied') {
  return new ApiError(
    HTTP_STATUS.FORBIDDEN,
    ErrorType.AUTHORIZATION_ERROR,
    message
  );
}

/**
 * Not found error helper
 */
export function notFoundError(resource: string) {
  return new ApiError(
    HTTP_STATUS.NOT_FOUND,
    ErrorType.NOT_FOUND_ERROR,
    `${resource} not found`
  );
}

/**
 * Rate limit error helper
 */
export function rateLimitError(message: string = 'Too many requests, please try again later') {
  return new ApiError(
    HTTP_STATUS.TOO_MANY_REQUESTS,
    ErrorType.RATE_LIMIT_ERROR,
    message
  );
}

/**
 * Conflict error helper
 */
export function conflictError(message: string) {
  return new ApiError(
    HTTP_STATUS.CONFLICT,
    ErrorType.VALIDATION_ERROR,
    message
  );
}

/**
 * Alias for createSuccessResponse (for consistency across codebase)
 */
export function successResponse<T>(data: T, statusCode: number = HTTP_STATUS.OK) {
  return createSuccessResponse(data, statusCode);
}

/**
 * Alias for handleError (for consistency across codebase)
 */
export function handleApiError(error: unknown) {
  return handleError(error);
}

/**
 * Log security events (failed login attempts, etc.)
 */
export function logSecurityEvent(
  event: string,
  details: Record<string, unknown>
): void {
  console.warn('[Security Event]', {
    event,
    ...details,
    timestamp: new Date().toISOString(),
  });

  // In production, send to security monitoring service (e.g., Sentry, DataDog)
  // Example: sendToSecurityMonitoring({ event, ...details });
}
