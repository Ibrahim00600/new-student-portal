/**
 * Centralized Error Handler
 *
 * Provides utilities for handling and formatting errors in API routes.
 * Ensures consistent error responses and proper error logging.
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

/**
 * Standard error response structure
 */
export interface ErrorResponse {
  success: false;
  message: string;
  error?: string;
  errors?: Record<string, string[]>;
  code?: string;
  statusCode?: number;
}

/**
 * Error codes for common errors
 */
export const ERROR_CODES = {
  // Authentication errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',

  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Database errors
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  DATABASE_ERROR: 'DATABASE_ERROR',

  // Rate limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // CSRF
  CSRF_TOKEN_INVALID: 'CSRF_TOKEN_INVALID',

  // File upload
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  UPLOAD_FAILED: 'UPLOAD_FAILED',

  // Generic errors
  BAD_REQUEST: 'BAD_REQUEST',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
};

/**
 * HTTP status codes
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

/**
 * Format Zod validation errors
 *
 * @param error - Zod error object
 * @returns Formatted error object
 */
function formatZodError(error: ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};

  error.issues.forEach((issue) => {
    const path = issue.path.join('.') || 'general';
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(issue.message);
  });

  return formatted;
}

/**
 * Format Prisma errors
 *
 * @param error - Prisma error object
 * @returns Error details
 */
function formatPrismaError(error: unknown): {
  message: string;
  code: string;
  statusCode: number;
} {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // Handle known Prisma errors
    switch (error.code) {
      case 'P2002':
        // Unique constraint violation
        return {
          message: 'A record with this information already exists',
          code: ERROR_CODES.ALREADY_EXISTS,
          statusCode: HTTP_STATUS.CONFLICT,
        };

      case 'P2025':
        // Record not found
        return {
          message: 'The requested record was not found',
          code: ERROR_CODES.NOT_FOUND,
          statusCode: HTTP_STATUS.NOT_FOUND,
        };

      case 'P2003':
        // Foreign key constraint failed
        return {
          message: 'Invalid reference to related record',
          code: ERROR_CODES.BAD_REQUEST,
          statusCode: HTTP_STATUS.BAD_REQUEST,
        };

      default:
        return {
          message: 'A database error occurred',
          code: ERROR_CODES.DATABASE_ERROR,
          statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
        };
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      message: 'Invalid data provided',
      code: ERROR_CODES.VALIDATION_ERROR,
      statusCode: HTTP_STATUS.BAD_REQUEST,
    };
  }

  // Unknown Prisma error
  return {
    message: 'A database error occurred',
    code: ERROR_CODES.DATABASE_ERROR,
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
  };
}

/**
 * Create error response object
 *
 * @param message - Error message
 * @param statusCode - HTTP status code
 * @param code - Error code
 * @param errors - Validation errors (optional)
 * @returns Error response object
 */
export function createErrorResponse(
  message: string,
  statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
  code?: string,
  errors?: Record<string, string[]>
): ErrorResponse {
  const response: ErrorResponse = {
    success: false,
    message,
    statusCode,
  };

  if (code) {
    response.code = code;
  }

  if (errors) {
    response.errors = errors;
  }

  // In production, hide sensitive error details
  if (process.env.NODE_ENV === 'production' && statusCode >= 500) {
    response.message = 'An internal error occurred';
    delete response.error;
  }

  return response;
}

/**
 * Log error to console or external service
 *
 * @param error - Error object
 * @param context - Additional context
 */
export function logError(error: unknown, context?: Record<string, unknown>): void {
  const timestamp = new Date().toISOString();
  const errorDetails = {
    timestamp,
    error: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    context,
  };

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', errorDetails);
  }

  // In production, you would send this to a logging service
  // Example: Sentry, LogRocket, CloudWatch, etc.
  // if (process.env.NODE_ENV === 'production') {
  //   sentryClient.captureException(error, { extra: context });
  // }
}

/**
 * Handle API errors and return appropriate response
 *
 * @param error - Error object
 * @param context - Additional context for logging
 * @returns NextResponse with error details
 */
export function handleApiError(
  error: unknown,
  context?: Record<string, unknown>
): NextResponse<ErrorResponse> {
  // Log the error
  logError(error, context);

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const formattedErrors = formatZodError(error);
    const response = createErrorResponse(
      'Validation failed',
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
      ERROR_CODES.VALIDATION_ERROR,
      formattedErrors
    );
    return NextResponse.json(response, { status: response.statusCode });
  }

  // Handle Prisma errors
  if (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientValidationError
  ) {
    const { message, code, statusCode } = formatPrismaError(error);
    const response = createErrorResponse(message, statusCode, code);
    return NextResponse.json(response, { status: response.statusCode });
  }

  // Handle custom API errors
  if (error instanceof ApiError) {
    const response = createErrorResponse(
      error.message,
      error.statusCode,
      error.code,
      error.errors
    );
    return NextResponse.json(response, { status: response.statusCode });
  }

  // Handle standard JavaScript errors
  if (error instanceof Error) {
    const response = createErrorResponse(
      process.env.NODE_ENV === 'development'
        ? error.message
        : 'An internal error occurred',
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.INTERNAL_SERVER_ERROR
    );
    return NextResponse.json(response, { status: response.statusCode });
  }

  // Handle unknown errors
  const response = createErrorResponse(
    'An unexpected error occurred',
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    ERROR_CODES.INTERNAL_SERVER_ERROR
  );
  return NextResponse.json(response, { status: response.statusCode });
}

/**
 * Custom API Error class
 * Use this to throw errors with specific status codes and messages
 */
export class ApiError extends Error {
  public statusCode: number;
  public code?: string;
  public errors?: Record<string, string[]>;

  constructor(
    message: string,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code?: string,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;

    // Maintains proper stack trace for where our error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }
}

/**
 * Predefined error constructors for common scenarios
 */
export const Errors = {
  unauthorized: (message = 'Unauthorized') =>
    new ApiError(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.UNAUTHORIZED),

  forbidden: (message = 'Forbidden') =>
    new ApiError(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.FORBIDDEN),

  notFound: (message = 'Resource not found') =>
    new ApiError(message, HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND),

  badRequest: (message = 'Bad request') =>
    new ApiError(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODES.BAD_REQUEST),

  validation: (message = 'Validation failed', errors?: Record<string, string[]>) =>
    new ApiError(
      message,
      HTTP_STATUS.UNPROCESSABLE_ENTITY,
      ERROR_CODES.VALIDATION_ERROR,
      errors
    ),

  conflict: (message = 'Resource already exists') =>
    new ApiError(message, HTTP_STATUS.CONFLICT, ERROR_CODES.ALREADY_EXISTS),

  rateLimit: (message = 'Too many requests') =>
    new ApiError(
      message,
      HTTP_STATUS.TOO_MANY_REQUESTS,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    ),

  internal: (message = 'Internal server error') =>
    new ApiError(
      message,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.INTERNAL_SERVER_ERROR
    ),

  invalidToken: (message = 'Invalid or expired token') =>
    new ApiError(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.INVALID_TOKEN),

  csrfInvalid: (message = 'Invalid CSRF token') =>
    new ApiError(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.CSRF_TOKEN_INVALID),

  fileUpload: (message = 'File upload failed') =>
    new ApiError(
      message,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.UPLOAD_FAILED
    ),
};

/**
 * Success response helper
 *
 * @param data - Response data
 * @param message - Success message
 * @param statusCode - HTTP status code
 * @returns NextResponse with success data
 */
export function successResponse<T>(
  data: T,
  message = 'Success',
  statusCode = HTTP_STATUS.OK
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status: statusCode }
  );
}

/**
 * Try-catch wrapper for API route handlers
 * Automatically handles errors and returns appropriate responses
 *
 * @param handler - Async handler function
 * @returns Wrapped handler with error handling
 */
export function withErrorHandler<T extends unknown[], R>(
  handler: (...args: T) => Promise<NextResponse<R>>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}
