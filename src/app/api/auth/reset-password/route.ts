/**
 * POST /api/auth/reset-password
 *
 * Resets a user's password using a valid reset token.
 *
 * Request Body:
 * {
 *   token: string,
 *   password: string,
 *   confirmPassword: string
 * }
 *
 * Response:
 * Success: { success: true, data: { message: string } }
 * Error: { success: false, error: { type: string, message: string } }
 */

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword } from '@/lib/db/auth';
import { resetPasswordSchema, validateData, formatZodError } from '@/lib/validations/auth';
import {
  handleError,
  validationError,
  authenticationError,
  createSuccessResponse,
  logSecurityEvent,
} from '@/lib/errors';
import { getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    // Parse and validate request body
    const body = await request.json();
    const validation = validateData(resetPasswordSchema, body);

    if (!validation.success) {
      const errors = formatZodError(validation.error);
      return handleError(
        validationError('Validation failed', errors)
      );
    }

    const { token, password } = validation.data;

    // Find reset token in database
    const resetToken = await prisma.password_reset_tokens.findUnique({
      where: {
        token: token,
      },
    });

    // Check if token exists
    if (!resetToken) {
      logSecurityEvent('Invalid reset token used', { token, ip });
      return handleError(
        authenticationError('Invalid or expired reset token')
      );
    }

    // Check if token has already been used
    if (resetToken.used === 1) {
      logSecurityEvent('Used reset token attempted', {
        token,
        studentId: resetToken.studentId,
        ip,
      });
      return handleError(
        authenticationError('This reset token has already been used')
      );
    }

    // Check if token has expired
    const now = new Date();
    if (now > resetToken.expiresAt) {
      logSecurityEvent('Expired reset token used', {
        token,
        studentId: resetToken.studentId,
        ip,
      });
      return handleError(
        authenticationError('This reset token has expired. Please request a new one.')
      );
    }

    // Verify student exists and is active
    const student = await prisma.sm_student_information.findUnique({
      where: {
        StudentID: resetToken.studentId,
      },
      select: {
        StudentID: true,
        Status: true,
        IsActive: true,
      },
    });

    if (!student || student.Status !== 'active' || student.IsActive !== 1) {
      logSecurityEvent('Reset attempt for inactive/non-existent student', {
        studentId: resetToken.studentId,
        ip,
      });
      return handleError(
        authenticationError('Student account not found or inactive')
      );
    }

    // Hash the new password
    const hashedPassword = await hashPassword(password);

    // Update password in student_login table
    await prisma.student_login.updateMany({
      where: {
        StudentID: resetToken.studentId,
      },
      data: {
        Password: hashedPassword,
      },
    });

    // Mark token as used
    await prisma.password_reset_tokens.update({
      where: {
        token: token,
      },
      data: {
        used: 1,
        usedAt: new Date(),
      },
    });

    // Log successful password reset
    logSecurityEvent('Password reset successful', {
      studentId: resetToken.studentId,
      ip,
    });

    return createSuccessResponse({
      message: 'Your password has been reset successfully. You can now log in with your new password.',
    });
  } catch (error) {
    return handleError(error);
  }
}
