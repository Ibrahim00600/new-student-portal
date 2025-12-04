/**
 * Authentication API Client
 *
 * Provides type-safe API functions for authentication operations.
 * These functions are used by the authentication pages with TanStack Query.
 */

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    StudentID: string;
    FirstName: string;
    LastName: string;
    Email: string;
    CourseCode: string;
    Level: number;
    Semester: number;
    PassportPath?: string;
    Status: string;
  };
}

export interface ForgotPasswordRequest {
  identifier: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export interface ValidateTokenResponse {
  valid: boolean;
  message?: string;
}

/**
 * API base URL (defaults to current origin)
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

/**
 * Generic API fetch wrapper with error handling
 */
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: 'An unexpected error occurred',
    }));
    throw new Error(error.message || `HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Login with Student ID/Email and password
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  return fetchAPI<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Request password reset link
 */
export async function forgotPassword(
  data: ForgotPasswordRequest
): Promise<ForgotPasswordResponse> {
  return fetchAPI<ForgotPasswordResponse>('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Reset password with token
 */
export async function resetPassword(
  data: ResetPasswordRequest
): Promise<ResetPasswordResponse> {
  return fetchAPI<ResetPasswordResponse>('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Validate reset token
 */
export async function validateResetToken(
  token: string
): Promise<ValidateTokenResponse> {
  return fetchAPI<ValidateTokenResponse>(
    `/api/auth/validate-reset-token?token=${encodeURIComponent(token)}`,
    {
      method: 'GET',
    }
  );
}

/**
 * Logout (client-side only, clears local storage)
 */
export function logout(): void {
  // Clear auth storage
  localStorage.removeItem('auth-storage');

  // Redirect to login
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
}
