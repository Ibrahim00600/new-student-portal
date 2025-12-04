/**
 * GET /api/digital-transformation/weekly
 *
 * Fetches weekly compliance data for digital transformation teaching compliance
 *
 * Query Parameters:
 * - semester (optional): Specific semester code
 * - moduleCode (optional): Specific module code
 *
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     semester: string,
 *     weeklyData: Array<WeeklyCompliance>
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { handleError, createSuccessResponse } from '@/lib/errors';
import { getStudentId } from '@/lib/auth-request';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Get parameters from query
    const { searchParams } = new URL(request.url);
    const semester = searchParams.get('semester') || undefined;
    const moduleCode = searchParams.get('moduleCode') || undefined;

    // Get student's current semester if not provided
    const student = await prisma.sm_student.findUnique({
      where: { StudentID: studentId },
      select: { Semester: true },
    });

    if (!student) {
      return createSuccessResponse({
        semester: semester || 'Unknown',
        weeklyData: [],
      });
    }

    const semesterCode = semester || student.Semester || '';

    // Build where clause
    const whereClause: any = {
      SchoolSemester: semesterCode,
    };

    // If module code is specified, filter by it
    if (moduleCode) {
      whereClause.ModuleCode = moduleCode;
    } else {
      // Get registered modules for the student
      const registeredModules = await prisma.sm_student_module.findMany({
        where: {
          StudentID: studentId,
          SchoolSemester: semesterCode,
        },
        select: {
          ModuleCode: true,
        },
      });

      if (registeredModules.length === 0) {
        return createSuccessResponse({
          semester: semesterCode,
          weeklyData: [],
        });
      }

      const moduleCodes = registeredModules.map((m) => m.ModuleCode);
      whereClause.ModuleCode = { in: moduleCodes };
    }

    // Fetch weekly compliance data
    const weeklyReports = await prisma.am_module_teaching_complaince_weekly.findMany({
      where: whereClause,
      select: {
        EntryID: true,
        ModuleCode: true,
        IsGoogleClassroom: true,
        EnrollmentKey: true,
        NumberOfStudents: true,
        TeachingStartDate: true,
        MeetingUrl: true,
        MeetingUrl2: true,
        MeetingUrl3: true,
        InsertedDate: true,
      },
      orderBy: {
        InsertedDate: 'asc',
      },
    });

    // Get module details
    const moduleCodes = [
      ...new Set(weeklyReports.map((r) => r.ModuleCode).filter(Boolean)),
    ];

    const modules = await prisma.am_module.findMany({
      where: {
        ModuleCode: { in: moduleCodes as string[] },
      },
      select: {
        ModuleCode: true,
        ModuleName: true,
      },
    });

    const moduleMap = new Map(
      modules.map((m) => [m.ModuleCode, m.ModuleName || 'Unknown Module'])
    );

    // Process weekly data - group by week
    const weeklyDataMap = new Map<number, any>();

    weeklyReports.forEach((report, index) => {
      // Calculate week number from inserted date
      const weekNumber = Math.floor(index / moduleCodes.length) + 1;

      if (!weeklyDataMap.has(weekNumber)) {
        weeklyDataMap.set(weekNumber, {
          weekNumber,
          modules: [],
          compliantCount: 0,
          nonCompliantCount: 0,
          complianceRate: 0,
        });
      }

      const weekData = weeklyDataMap.get(weekNumber)!;
      const moduleName =
        moduleMap.get(report.ModuleCode || '') || 'Unknown Module';

      // Determine compliance
      const isCompliant = !!(
        report.IsGoogleClassroom &&
        report.EnrollmentKey &&
        (report.MeetingUrl || report.MeetingUrl2 || report.MeetingUrl3)
      );

      weekData.modules.push({
        moduleCode: report.ModuleCode || '',
        moduleName,
        isCompliant,
        hasGoogleClassroom: report.IsGoogleClassroom === 'Yes',
        hasEnrollmentKey: !!report.EnrollmentKey,
        hasMeetingUrl: !!(report.MeetingUrl || report.MeetingUrl2 || report.MeetingUrl3),
        numberOfStudents: report.NumberOfStudents
          ? parseInt(report.NumberOfStudents)
          : 0,
      });

      if (isCompliant) {
        weekData.compliantCount++;
      } else {
        weekData.nonCompliantCount++;
      }
    });

    // Calculate compliance rates
    const weeklyData = Array.from(weeklyDataMap.values()).map((week) => {
      const totalModules = week.modules.length;
      week.complianceRate =
        totalModules > 0
          ? Math.round((week.compliantCount / totalModules) * 100)
          : 0;
      return week;
    });

    return createSuccessResponse({
      semester: semesterCode,
      weeklyData,
    });
  } catch (error) {
    return handleError(error);
  }
}
