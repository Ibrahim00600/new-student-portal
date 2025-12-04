/**
 * POST /api/auth/refresh
 *
 * Refreshes the access token using a valid refresh token.
 *
 * Request:
 * Uses refreshToken from HTTP-only cookie
 *
 * Response:
 * Success: { success: true, data: { token: string } }
 * Error: { success: false, error: { type: string, message: string } }
 */

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, generateAccessToken } from '@/lib/db/auth';
import {
  handleError,
  authenticationError,
  createSuccessResponse,
  logSecurityEvent,
} from '@/lib/errors';
import { refreshRateLimiter, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    // Rate limiting check
    const rateLimitResult = refreshRateLimiter(request, 'refresh');

    if (!rateLimitResult.allowed) {
      logSecurityEvent('Refresh rate limit exceeded', {
        ip,
        endpoint: '/api/auth/refresh',
      });

      return handleError(
        authenticationError(
          `Too many refresh attempts. Please try again in ${rateLimitResult.retryAfter} seconds.`
        )
      );
    }

    // Get refresh token from cookie
    const refreshToken = request.cookies.get('refreshToken')?.value;

    if (!refreshToken) {
      logSecurityEvent('Refresh attempt without token', { ip });
      return handleError(
        authenticationError('Refresh token not found')
      );
    }

    // Verify refresh token
    const payload = verifyToken(refreshToken);

    if (!payload) {
      logSecurityEvent('Invalid refresh token', { ip });
      return handleError(
        authenticationError('Invalid or expired refresh token')
      );
    }

    // Verify student still exists and is active
    const student = await prisma.sm_student_information.findUnique({
      where: {
        StudentID: payload.studentId,
      },
      select: {
        StudentID: true,
        Status: true,
        IsActive: true,
      },
    });

    if (!student) {
      logSecurityEvent('Refresh attempt for non-existent student', {
        studentId: payload.studentId,
        ip,
      });

      return handleError(
        authenticationError('Student account not found')
      );
    }

    // Check if student account is still active
    if (student.Status !== 'active' || student.IsActive !== 1) {
      logSecurityEvent('Refresh attempt for inactive account', {
        studentId: student.StudentID,
        ip,
      });

      return handleError(
        authenticationError('Your account is inactive')
      );
    }

    // Generate new access token with same payload
    const newAccessToken = generateAccessToken({
      studentId: payload.studentId,
      email: payload.email,
      name: payload.name,
    });

    // Log successful refresh
    logSecurityEvent('Token refreshed successfully', {
      studentId: payload.studentId,
      ip,
    });

    // Create response
    const response = createSuccessResponse({
      token: newAccessToken,
    });

    // Update access token cookie
    const isProduction = process.env.NODE_ENV === 'production';
    response.cookies.set('accessToken', newAccessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    return handleError(error);
  }
}
