/**
 * Rate Limiting Utility
 *
 * Implements in-memory rate limiting to protect against abuse and brute-force attacks.
 * In production, consider using Redis for distributed rate limiting.
 */

import { NextRequest } from 'next/server';

export interface RateLimitConfig {
  interval: number; // Time window in milliseconds
  maxRequests: number; // Maximum number of requests allowed in the interval
}

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory store for rate limiting
// In production, use Redis for distributed systems
const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup old entries every 60 seconds to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 60000);

/**
 * Extract IP address from request
 * Handles various proxy headers and fallback scenarios
 */
export function getClientIp(request: NextRequest): string {
  // Check for X-Forwarded-For header (standard proxy header)
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    // Take the first IP in the list
    return forwardedFor.split(',')[0].trim();
  }

  // Check for X-Real-IP header (alternative proxy header)
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }

  // Fallback to connection remote address
  const remoteAddr = request.headers.get('x-vercel-forwarded-for');
  if (remoteAddr) {
    return remoteAddr.trim();
  }

  // Default fallback
  return 'unknown';
}

/**
 * Creates a unique key for rate limiting
 * Combines IP address with an optional identifier
 */
function getRateLimitKey(identifier: string, ip: string): string {
  return `ratelimit:${identifier}:${ip}`;
}

/**
 * Check if request should be rate limited
 *
 * @param identifier - Unique identifier for the rate limit (e.g., 'login', 'forgot-password')
 * @param ip - Client IP address
 * @param config - Rate limit configuration
 * @returns Object with allowed status and retry information
 */
export function checkRateLimit(
  identifier: string,
  ip: string,
  config: RateLimitConfig
): {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
} {
  const key = getRateLimitKey(identifier, ip);
  const now = Date.now();
  const record = rateLimitStore.get(key);

  // No existing record, create new one
  if (!record) {
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + config.interval,
    });

    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: now + config.interval,
    };
  }

  // Record exists but time window has passed, reset
  if (now > record.resetTime) {
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + config.interval,
    });

    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetTime: now + config.interval,
    };
  }

  // Record exists and window is active
  if (record.count >= config.maxRequests) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);

    return {
      allowed: false,
      remaining: 0,
      resetTime: record.resetTime,
      retryAfter,
    };
  }

  // Increment count
  record.count++;
  rateLimitStore.set(key, record);

  return {
    allowed: true,
    remaining: config.maxRequests - record.count,
    resetTime: record.resetTime,
  };
}

/**
 * Rate limiter factory function
 * Returns a function that checks rate limits for requests
 */
export function createRateLimiter(config: RateLimitConfig) {
  return (request: NextRequest, identifier: string = 'default') => {
    const ip = getClientIp(request);
    return checkRateLimit(identifier, ip, config);
  };
}

/**
 * Manually reset rate limit for a specific IP and identifier
 * Useful for testing or administrative actions
 */
export function resetRateLimit(identifier: string, ip: string): void {
  const key = getRateLimitKey(identifier, ip);
  rateLimitStore.delete(key);
}

/**
 * Get rate limit information without incrementing
 * Useful for checking current status
 */
export function getRateLimitInfo(
  identifier: string,
  ip: string,
  config: RateLimitConfig
): {
  count: number;
  remaining: number;
  resetTime: number;
} {
  const key = getRateLimitKey(identifier, ip);
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetTime) {
    return {
      count: 0,
      remaining: config.maxRequests,
      resetTime: now + config.interval,
    };
  }

  return {
    count: record.count,
    remaining: Math.max(0, config.maxRequests - record.count),
    resetTime: record.resetTime,
  };
}

// Pre-configured rate limiters for common use cases

/**
 * Rate limiter for login attempts
 * 5 attempts per 15 minutes
 */
export const loginRateLimiter = createRateLimiter({
  interval: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
});

/**
 * Rate limiter for password reset requests
 * 3 attempts per hour
 */
export const passwordResetRateLimiter = createRateLimiter({
  interval: 60 * 60 * 1000, // 1 hour
  maxRequests: 3,
});

/**
 * Rate limiter for general API endpoints
 * 100 requests per minute
 */
export const apiRateLimiter = createRateLimiter({
  interval: 60 * 1000, // 1 minute
  maxRequests: 100,
});

/**
 * Rate limiter for token refresh
 * 10 refreshes per minute
 */
export const refreshRateLimiter = createRateLimiter({
  interval: 60 * 1000, // 1 minute
  maxRequests: 10,
});
