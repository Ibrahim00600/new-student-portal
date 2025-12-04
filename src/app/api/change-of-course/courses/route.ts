/**
 * GET /api/change-of-course/courses
 *
 * Fetches all available courses (excluding student's current course).
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     { courseCode: string, courseName: string, duration: number, durationType: string, department: string, faculty: string }
 *   ]
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse, notFoundError } from '@/lib/errors';
import type { CourseInfo } from '@/types/api/change-of-course';

export async function GET(request: NextRequest) {
  try {
    const studentId = getStudentId(request);

    // Get student's current course
    const student = await prisma.sm_student_information.findUnique({
      where: { StudentID: studentId },
      select: { CourseCode: true },
    });

    if (!student) {
      throw notFoundError('Student information');
    }

    // Fetch all courses except current course
    const courses = await prisma.am_course.findMany({
      where: {
        CourseCode: {
          not: student.CourseCode || undefined,
        },
        Status: 'Active',
      },
      select: {
        CourseCode: true,
        CourseName: true,
        Duration: true,
        DurationType: true,
        Department: true,
        Faculty: true,
      },
      orderBy: {
        CourseName: 'asc',
      },
    });

    const formattedCourses: CourseInfo[] = courses.map((course) => ({
      courseCode: course.CourseCode || '',
      courseName: course.CourseName || '',
      duration: course.Duration || 0,
      durationType: course.DurationType || '',
      department: course.Department || '',
      faculty: course.Faculty || '',
    }));

    return createSuccessResponse(formattedCourses);
  } catch (error) {
    return handleError(error);
  }
}
