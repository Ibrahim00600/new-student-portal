/**
 * POST /api/change-of-course/accept
 *
 * Student accepts the admin-approved change of course.
 * Requires authentication via JWT token.
 *
 * Request Body:
 * {
 *   entryId: number
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: { message: string }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  validationError,
  notFoundError,
  authorizationError,
} from '@/lib/errors';
import type { ChangeOfCourseActionRequest } from '@/types/api/change-of-course';

export async function POST(request: NextRequest) {
  try {
    const studentId = getStudentId(request);
    const body: ChangeOfCourseActionRequest = await request.json();

    if (!body.entryId) {
      throw validationError('Entry ID is required');
    }

    // Fetch application
    const application = await prisma.sm_student_change_of_course.findUnique({
      where: { EntryID: body.entryId },
    });

    if (!application) {
      throw notFoundError('Change of course application');
    }

    if (application.StudentID !== studentId) {
      throw authorizationError('You can only accept your own applications');
    }

    if (application.Status !== 'Admin Approved') {
      throw validationError('Application must be admin-approved before student can accept');
    }

    // Update application status
    await prisma.sm_student_change_of_course.update({
      where: { EntryID: body.entryId },
      data: {
        Status: 'Student Accepted',
        DateProcessed: new Date(),
      },
    });

    // Update student's course
    await prisma.sm_student_information.update({
      where: { StudentID: studentId },
      data: {
        CourseCode: application.RequestedCourse || undefined,
      },
    });

    return createSuccessResponse({
      message: 'Change of course accepted successfully. Your course has been updated.',
    });
  } catch (error) {
    return handleError(error);
  }
}
