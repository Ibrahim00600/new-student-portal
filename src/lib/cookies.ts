/**
 * Cookie Utility Functions
 *
 * Centralized cookie configuration for consistent security settings.
 */

export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'strict' | 'lax' | 'none';
  path: string;
  maxAge?: number;
}

/**
 * Get secure cookie configuration based on environment
 */
export function getSecureCookieOptions(maxAge?: number): CookieOptions {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    path: '/',
    ...(maxAge && { maxAge }),
  };
}

/**
 * Cookie configuration for access tokens (24 hours)
 */
export function getAccessTokenCookieOptions(rememberMe: boolean = false): CookieOptions {
  return getSecureCookieOptions(
    rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24 // 7 days or 24 hours
  );
}

/**
 * Cookie configuration for refresh tokens (7 days)
 */
export function getRefreshTokenCookieOptions(): CookieOptions {
  return getSecureCookieOptions(60 * 60 * 24 * 7); // 7 days
}

/**
 * Cookie configuration for clearing cookies
 */
export function getClearCookieOptions(): CookieOptions {
  return getSecureCookieOptions(0);
}
