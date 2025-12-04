/**
 * GET /api/change-of-course/status
 *
 * Fetches student's change of course application status.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     hasApplication: boolean,
 *     application?: { ... }
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';
import type { ChangeOfCourseStatusResponse } from '@/types/api/change-of-course';

export async function GET(request: NextRequest) {
  try {
    const studentId = getStudentId(request);

    // Fetch most recent change of course application
    const application = await prisma.sm_student_change_of_course.findFirst({
      where: {
        StudentID: studentId,
      },
      include: {
        am_course_sm_student_change_of_course_CurrentCourseToam_course: {
          select: {
            CourseCode: true,
            CourseName: true,
          },
        },
        am_course_sm_student_change_of_course_RequestedCourseToam_course: {
          select: {
            CourseCode: true,
            CourseName: true,
          },
        },
      },
      orderBy: {
        DateSubmitted: 'desc',
      },
    });

    if (!application) {
      const response: ChangeOfCourseStatusResponse = {
        hasApplication: false,
      };
      return createSuccessResponse(response);
    }

    const response: ChangeOfCourseStatusResponse = {
      hasApplication: true,
      application: {
        entryId: application.EntryID,
        studentId: application.StudentID || '',
        currentCourse: {
          code: application.am_course_sm_student_change_of_course_CurrentCourseToam_course?.CourseCode || '',
          name: application.am_course_sm_student_change_of_course_CurrentCourseToam_course?.CourseName || '',
        },
        requestedCourse: {
          code: application.am_course_sm_student_change_of_course_RequestedCourseToam_course?.CourseCode || '',
          name: application.am_course_sm_student_change_of_course_RequestedCourseToam_course?.CourseName || '',
        },
        reason: application.Reason || '',
        parentName: application.ParentName || '',
        parentPhone: application.ParentPhone || '',
        parentEmail: application.ParentEmail || '',
        status: (application.Status as any) || 'Applied',
        adminRemarks: application.AdminRemarks,
        dateSubmitted: application.DateSubmitted?.toISOString() || new Date().toISOString(),
        dateProcessed: application.DateProcessed?.toISOString() || null,
      },
    };

    return createSuccessResponse(response);
  } catch (error) {
    return handleError(error);
  }
}
