/**
 * POST /api/change-of-course/apply
 *
 * Submits a new change of course application.
 * Requires authentication via JWT token.
 *
 * Request Body:
 * {
 *   requestedCourse: string,
 *   reason: string,
 *   parentName: string,
 *   parentPhone: string,
 *   parentEmail: string
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: { entryId: number, message: string }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  validationError,
  conflictError,
  notFoundError,
  HTTP_STATUS,
} from '@/lib/errors';
import type { ChangeOfCourseRequest, ChangeOfCourseApplicationResponse } from '@/types/api/change-of-course';

export async function POST(request: NextRequest) {
  try {
    const studentId = getStudentId(request);
    const body: ChangeOfCourseRequest = await request.json();

    // Validate required fields
    if (!body.requestedCourse?.trim()) {
      throw validationError('Requested course is required');
    }

    if (!body.reason?.trim()) {
      throw validationError('Reason for change is required');
    }

    if (!body.parentName?.trim()) {
      throw validationError('Parent/Guardian name is required');
    }

    if (!body.parentPhone?.trim()) {
      throw validationError('Parent/Guardian phone is required');
    }

    if (!body.parentEmail?.trim()) {
      throw validationError('Parent/Guardian email is required');
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.parentEmail)) {
      throw validationError('Invalid email format');
    }

    // Get student's current course
    const student = await prisma.sm_student_information.findUnique({
      where: { StudentID: studentId },
      select: { CourseCode: true },
    });

    if (!student) {
      throw notFoundError('Student information');
    }

    // Verify requested course exists
    const requestedCourse = await prisma.am_course.findUnique({
      where: { CourseCode: body.requestedCourse },
    });

    if (!requestedCourse) {
      throw notFoundError('Requested course');
    }

    // Check if student already has a pending application
    const pendingApplication = await prisma.sm_student_change_of_course.findFirst({
      where: {
        StudentID: studentId,
        Status: {
          in: ['Applied', 'Admin Approved'],
        },
      },
    });

    if (pendingApplication) {
      throw conflictError('You already have a pending change of course application');
    }

    // Create application
    const application = await prisma.sm_student_change_of_course.create({
      data: {
        StudentID: studentId,
        CurrentCourse: student.CourseCode || '',
        RequestedCourse: body.requestedCourse,
        Reason: body.reason.trim(),
        ParentName: body.parentName.trim(),
        ParentPhone: body.parentPhone.trim(),
        ParentEmail: body.parentEmail.trim(),
        Status: 'Applied',
        DateSubmitted: new Date(),
      },
    });

    const response: ChangeOfCourseApplicationResponse = {
      entryId: application.EntryID,
      message: 'Change of course application submitted successfully',
    };

    return createSuccessResponse(response, HTTP_STATUS.CREATED);
  } catch (error) {
    return handleError(error);
  }
}
