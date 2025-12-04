/**
 * POST /api/auth/logout
 *
 * Logs out the current user by clearing authentication cookies.
 *
 * Response:
 * { success: true, data: { message: string } }
 */

import { NextRequest } from 'next/server';
import { handleError, createSuccessResponse, logSecurityEvent } from '@/lib/errors';
import { getClientIp } from '@/lib/rate-limit';
import { verifyToken } from '@/lib/db/auth';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    // Try to get user info from token for logging
    const accessToken = request.cookies.get('accessToken')?.value;
    let studentId: string | undefined;

    if (accessToken) {
      const payload = verifyToken(accessToken);
      if (payload) {
        studentId = payload.studentId;
      }
    }

    // Log logout event
    logSecurityEvent('User logout', {
      studentId: studentId || 'unknown',
      ip,
    });

    // Create response
    const response = createSuccessResponse({
      message: 'Logged out successfully',
    });

    // Clear authentication cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
      path: '/',
      maxAge: 0, // Expire immediately
    };

    response.cookies.set('accessToken', '', cookieOptions);
    response.cookies.set('refreshToken', '', cookieOptions);

    return response;
  } catch (error) {
    return handleError(error);
  }
}
