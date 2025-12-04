/**
 * POST /api/auth/login
 *
 * Authenticates a student and returns access/refresh tokens.
 *
 * Request Body:
 * {
 *   identifier: string (Student ID or Email),
 *   password: string,
 *   rememberMe?: boolean
 * }
 *
 * Response:
 * Success: { success: true, data: { user: {...}, token: string } }
 * Error: { success: false, error: { type: string, message: string } }
 */

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { comparePassword, generateAccessToken, generateRefreshToken } from '@/lib/db/auth';
import { loginSchema, validateData, formatZodError } from '@/lib/validations/auth';
import {
  handleError,
  validationError,
  authenticationError,
  createSuccessResponse,
  logSecurityEvent,
  HTTP_STATUS,
} from '@/lib/errors';
import { loginRateLimiter, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const ip = getClientIp(request);
    const rateLimitResult = loginRateLimiter(request, 'login');

    if (!rateLimitResult.allowed) {
      logSecurityEvent('Rate limit exceeded', {
        ip,
        endpoint: '/api/auth/login',
        retryAfter: rateLimitResult.retryAfter,
      });

      return handleError(
        validationError(
          `Too many login attempts. Please try again in ${rateLimitResult.retryAfter} seconds.`
        )
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = validateData(loginSchema, body);

    if (!validation.success) {
      const errors = formatZodError(validation.error);
      return handleError(
        validationError('Validation failed', errors)
      );
    }

    const { identifier, password, rememberMe } = validation.data;

    // Query database for student by StudentID OR EmailAddress
    // First check in student_login table, then get full info from sm_student_information
    const studentLogin = await prisma.student_login.findFirst({
      where: {
        OR: [
          { StudentID: identifier },
          { EmailAddress: identifier },
          { Username: identifier },
        ],
        Status: 1, // Active status
      },
    });

    console.log(studentLogin)

    // If not found or password doesn't exist
    if (!studentLogin || !studentLogin.Password) {
      logSecurityEvent('Failed login attempt - User not found', {
        identifier,
        ip,
      });

      return handleError(
        authenticationError('Invalid student ID/email or password')
      );
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, studentLogin.Password);
    console.log(isPasswordValid)
    if (!isPasswordValid) {
      logSecurityEvent('Failed login attempt - Invalid password', {
        identifier,
        studentId: studentLogin.StudentID,
        ip,
      });

      return handleError(
        authenticationError('Invalid student ID/email or password')
      );
    }

    // Get full student information
    const student = await prisma.sm_student_information.findUnique({
      where: {
        StudentID: studentLogin.StudentID || undefined,
      },
      select: {
        StudentID: true,
        FirstName: true,
        MiddleName: true,
        Surname: true,
        EmailAddress: true,
        PhoneNumber: true,
        CourseCode: true,
        StudentLevel: true,
        StudentSemester: true,
        Status: true,
        IsActive: true,
      },
    });

    if (!student) {
      logSecurityEvent('Failed login attempt - Student info not found', {
        identifier,
        studentId: studentLogin.StudentID,
        ip,
      });

      return handleError(
        authenticationError('Student account not found')
      );
    }

    // Check if student account is active (case-insensitive)
    if (student.Status?.toLowerCase() !== 'active' || student.IsActive !== 1) {
      logSecurityEvent('Failed login attempt - Inactive account', {
        identifier,
        studentId: student.StudentID,
        ip,
      });

      return handleError(
        authenticationError('Your account is inactive. Please contact the registry.')
      );
    }

    // Generate JWT tokens
    const tokenPayload = {
      studentId: student.StudentID,
      email: student.EmailAddress || studentLogin.EmailAddress || '',
      name: `${student.FirstName || ''} ${student.Surname || ''}`.trim(),
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Prepare response with user data (exclude sensitive info)
    const userData = {
      studentId: student.StudentID,
      firstName: student.FirstName,
      middleName: student.MiddleName,
      surname: student.Surname,
      email: student.EmailAddress || studentLogin.EmailAddress,
      phoneNumber: student.PhoneNumber,
      courseCode: student.CourseCode,
      studentLevel: student.StudentLevel,
      studentSemester: student.StudentSemester,
    };

    // Log successful login
    logSecurityEvent('Successful login', {
      studentId: student.StudentID,
      ip,
    });

    // Create response with cookies
    const response = createSuccessResponse({
      user: userData,
      token: accessToken,
    });

    // Set HTTP-only cookies
    const isProduction = process.env.NODE_ENV === 'production';
    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'strict' as const,
      path: '/',
    };

    // Access token expires in 24 hours
    response.cookies.set('accessToken', accessToken, {
      ...cookieOptions,
      maxAge: rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24, // 7 days or 24 hours
    });

    // Refresh token expires in 7 days
    response.cookies.set('refreshToken', refreshToken, {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    return handleError(error);
  }
}
