/**
 * GET /api/digital-transformation/report
 *
 * Fetches digital transformation teaching compliance reports for student's registered modules
 *
 * Query Parameters:
 * - semester (optional): Specific semester code
 *
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     semester: string,
 *     modules: Array<ModuleComplianceReport>,
 *     overallCompliance: number,
 *     compliantModules: number,
 *     nonCompliantModules: number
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

    // Get semester from query parameters (optional)
    const { searchParams } = new URL(request.url);
    const semester = searchParams.get('semester') || undefined;

    // Get student's current semester if not provided
    const student = await prisma.sm_student.findUnique({
      where: { StudentID: studentId },
      select: { Semester: true },
    });

    if (!student) {
      return createSuccessResponse({
        semester: semester || 'Unknown',
        modules: [],
        overallCompliance: 0,
        compliantModules: 0,
        nonCompliantModules: 0,
      });
    }

    const semesterCode = semester || student.Semester || '';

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
        modules: [],
        overallCompliance: 0,
        compliantModules: 0,
        nonCompliantModules: 0,
      });
    }

    const moduleCodes = registeredModules.map((m) => m.ModuleCode);

    // Fetch compliance reports for registered modules
    const complianceReports = await prisma.am_module_teaching_complaince.findMany({
      where: {
        ModuleCode: { in: moduleCodes },
        SchoolSemester: semesterCode,
      },
      select: {
        ModuleCode: true,
        IsGoogleClassroom: true,
        EnrollmentKey: true,
        NumberOfStudents: true,
        TeachingStartDate: true,
        MeetingUrl: true,
        InsertedDate: true,
      },
      orderBy: {
        ModuleCode: 'asc',
      },
    });

    // Get module details
    const modules = await prisma.am_module.findMany({
      where: {
        ModuleCode: { in: moduleCodes },
      },
      select: {
        ModuleCode: true,
        ModuleName: true,
      },
    });

    // Create a map for easy lookup
    const moduleMap = new Map(
      modules.map((m) => [m.ModuleCode, m.ModuleName || 'Unknown Module'])
    );

    // Process compliance data
    const moduleComplianceReports = moduleCodes.map((moduleCode) => {
      const report = complianceReports.find((r) => r.ModuleCode === moduleCode);
      const moduleName = moduleMap.get(moduleCode || '') || 'Unknown Module';

      // Determine compliance status
      const isCompliant = report
        ? !!(
            report.IsGoogleClassroom &&
            report.EnrollmentKey &&
            report.MeetingUrl
          )
        : false;

      return {
        moduleCode: moduleCode || '',
        moduleName,
        isGoogleClassroom: report?.IsGoogleClassroom === 'Yes',
        enrollmentKey: report?.EnrollmentKey || null,
        numberOfStudents: report?.NumberOfStudents
          ? parseInt(report.NumberOfStudents)
          : 0,
        teachingStartDate: report?.TeachingStartDate || null,
        meetingUrl: report?.MeetingUrl || null,
        isCompliant,
        status: isCompliant ? 'Compliant' : 'Non-compliant',
        lastUpdated: report?.InsertedDate?.toISOString() || null,
      };
    });

    // Calculate statistics
    const compliantModules = moduleComplianceReports.filter(
      (m) => m.isCompliant
    ).length;
    const nonCompliantModules = moduleComplianceReports.length - compliantModules;
    const overallCompliance =
      moduleComplianceReports.length > 0
        ? Math.round((compliantModules / moduleComplianceReports.length) * 100)
        : 0;

    return createSuccessResponse({
      semester: semesterCode,
      modules: moduleComplianceReports,
      overallCompliance,
      compliantModules,
      nonCompliantModules,
    });
  } catch (error) {
    return handleError(error);
  }
}
