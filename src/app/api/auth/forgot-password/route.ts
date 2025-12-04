/**
 * POST /api/auth/forgot-password
 *
 * Initiates password reset process by generating a reset token.
 *
 * Request Body:
 * {
 *   identifier: string (Student ID or Email)
 * }
 *
 * Response:
 * Always returns success (for security - don't reveal if account exists)
 * { success: true, data: { message: string } }
 */

import { NextRequest } from 'next/server';
import { randomBytes } from 'crypto';
import prisma from '@/lib/prisma';
import { forgotPasswordSchema, validateData, formatZodError } from '@/lib/validations/auth';
import {
  handleError,
  validationError,
  createSuccessResponse,
  logSecurityEvent,
} from '@/lib/errors';
import { passwordResetRateLimiter, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);

    // Rate limiting check - 3 attempts per hour
    const rateLimitResult = passwordResetRateLimiter(request, 'forgot-password');

    if (!rateLimitResult.allowed) {
      logSecurityEvent('Password reset rate limit exceeded', {
        ip,
        endpoint: '/api/auth/forgot-password',
      });

      return handleError(
        validationError(
          `Too many password reset requests. Please try again in ${Math.ceil(rateLimitResult.retryAfter! / 60)} minutes.`
        )
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = validateData(forgotPasswordSchema, body);

    if (!validation.success) {
      const errors = formatZodError(validation.error);
      return handleError(
        validationError('Validation failed', errors)
      );
    }

    const { identifier } = validation.data;

    // Find student login record
    const studentLogin = await prisma.student_login.findFirst({
      where: {
        OR: [
          { StudentID: identifier },
          { EmailAddress: identifier },
          { Username: identifier },
        ],
        Status: 1,
      },
    });

    // Get student information
    let studentInfo = null;
    if (studentLogin?.StudentID) {
      studentInfo = await prisma.sm_student_information.findUnique({
        where: {
          StudentID: studentLogin.StudentID,
        },
        select: {
          StudentID: true,
          FirstName: true,
          Surname: true,
          EmailAddress: true,
          Status: true,
          IsActive: true,
        },
      });
    }

    // If student exists and is active, generate reset token
    if (studentLogin?.StudentID && studentInfo && studentInfo.Status === 'active' && studentInfo.IsActive === 1) {
      // Generate secure random token (32 bytes = 64 hex characters)
      const resetToken = randomBytes(32).toString('hex');

      // Token expires in 30 minutes
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 30);

      // Delete any existing unused reset tokens for this student
      await prisma.password_reset_tokens.deleteMany({
        where: {
          studentId: studentLogin.StudentID,
          used: 0,
        },
      });

      // Store reset token in database
      await prisma.password_reset_tokens.create({
        data: {
          token: resetToken,
          studentId: studentLogin.StudentID,
          expiresAt,
          used: 0,
        },
      });

      // Log the reset request
      logSecurityEvent('Password reset requested', {
        studentId: studentLogin.StudentID,
        ip,
      });

      // In production, send email with reset link
      // For now, log the reset link to console
      const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

      console.log('\n========================================');
      console.log('PASSWORD RESET LINK');
      console.log('========================================');
      console.log(`Student: ${studentInfo.FirstName} ${studentInfo.Surname}`);
      console.log(`Student ID: ${studentLogin.StudentID}`);
      console.log(`Email: ${studentInfo.EmailAddress || studentLogin.EmailAddress}`);
      console.log(`Reset URL: ${resetUrl}`);
      console.log(`Expires in: 30 minutes`);
      console.log('========================================\n');

      // TODO: Implement email sending
      // await sendPasswordResetEmail({
      //   to: studentInfo.EmailAddress || studentLogin.EmailAddress,
      //   studentName: `${studentInfo.FirstName} ${studentInfo.Surname}`,
      //   resetUrl,
      // });
    } else {
      // Even if student doesn't exist, log the attempt
      logSecurityEvent('Password reset attempted for non-existent/inactive account', {
        identifier,
        ip,
      });
    }

    // Always return success (security best practice - don't reveal if account exists)
    return createSuccessResponse({
      message: 'If your account exists, you will receive a password reset link at your registered email address.',
    });
  } catch (error) {
    return handleError(error);
  }
}
