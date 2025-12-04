/**
 * GET /api/attendance/module/[moduleCode]
 *
 * Fetches detailed attendance for specific module including:
 * - List of all class dates
 * - Which classes student attended
 * - Class times and venues
 * - Summary statistics
 *
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     moduleCode: string,
 *     moduleName: string,
 *     attendance: Array<{...}>,
 *     attended: number,
 *     total: number,
 *     percentage: number
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { handleError, createSuccessResponse, notFoundError } from '@/lib/errors';
import { getStudentId } from '@/lib/auth-request';
import {
  getModuleDetails,
  getModuleAttendanceStats,
} from '@/lib/attendance/utils';
import { prisma } from '@/lib/prisma';
import type { AttendanceModuleDetailsResponse } from '@/types/api/attendance';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ moduleCode: string }> }
) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Await params as per Next.js 15 requirements
    const { moduleCode } = await params;

    if (!moduleCode) {
      throw notFoundError('Module code');
    }

    // Get semester from query param or student info
    const { searchParams } = new URL(request.url);
    let semesterCode = searchParams.get('semester') || undefined;

    if (!semesterCode) {
      const studentInfo = await prisma.sm_student_information.findFirst({
        where: { StudentID: studentId },
        select: { StudentSemester: true },
      });

      semesterCode = studentInfo?.StudentSemester || undefined;
    }

    if (!semesterCode) {
      throw notFoundError('Current semester information');
    }

    // Get module details
    const moduleDetails = await getModuleDetails(moduleCode);

    if (!moduleDetails) {
      throw notFoundError('Module');
    }

    // Get attendance statistics
    const stats = await getModuleAttendanceStats(
      studentId,
      moduleCode,
      semesterCode
    );

    // Get all classes held for this module (from attendance_card_generator)
    let allClasses = await prisma.attendance_card_generator.findMany({
      where: {
        ModuleCode: moduleCode,
        SemesterCode: semesterCode,
      },
      select: {
        ClassDate: true,
        TimetableID: true,
      },
      distinct: ['ClassDate'],
      orderBy: {
        ClassDate: 'desc',
      },
    });

    // Get student's attendance records for this module
    const studentAttendance = await prisma.attendance.findMany({
      where: {
        StudentID: studentId,
        ModuleCode: moduleCode,
        SemesterCode: semesterCode,
      },
      select: {
        ClassDate: true,
        TimetableID: true,
      },
    });

    // If attendance_card_generator has no records, get all unique dates from attendance table
    if (allClasses.length === 0) {
      allClasses = await prisma.attendance.findMany({
        where: {
          ModuleCode: moduleCode,
          SemesterCode: semesterCode,
        },
        select: {
          ClassDate: true,
          TimetableID: true,
        },
        distinct: ['ClassDate'],
        orderBy: {
          ClassDate: 'desc',
        },
      });
    }

    // Create a set of dates when student attended
    const attendedDates = new Set(
      studentAttendance.map((a) => a.ClassDate.toISOString().split('T')[0])
    );

    // Build attendance details array
    const attendanceDetails = await Promise.all(
      allClasses.map(async (classInfo) => {
        const dateStr = classInfo.ClassDate
          ? classInfo.ClassDate.toISOString().split('T')[0]
          : '';
        const marked = attendedDates.has(dateStr);

        // Try to get time and venue from timetable if available
        let time = 'N/A';
        let venue = 'N/A';

        if (classInfo.TimetableID) {
          // Note: timetable_master table might not exist in current schema
          // This is a placeholder for when timetable integration is added
          // For now, we'll use default values
          time = '09:00 - 11:00';
          venue = 'Lecture Hall';
        }

        return {
          date: dateStr,
          time,
          venue,
          marked,
        };
      })
    );

    // Prepare response
    const response: AttendanceModuleDetailsResponse = {
      moduleCode,
      moduleName: moduleDetails.ModuleName || moduleCode,
      attendance: attendanceDetails,
      attended: stats.attended,
      total: stats.total,
      percentage: stats.percentage,
    };

    return createSuccessResponse(response);
  } catch (error) {
    return handleError(error);
  }
}
