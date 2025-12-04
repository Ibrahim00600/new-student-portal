/**
 * GET /api/results/:semester
 *
 * Fetches results for a specific semester with GPA calculation.
 * Requires authentication and financial clearance.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     results: [{moduleCode, moduleName, grade, creditUnit, gradePoint, decision, isLecturerRated}],
 *     semesterGPA: number,
 *     totalCredits: number,
 *     clearedToView: boolean,
 *     studentInfo: {firstName, middleName, surname, studentId, courseCode, courseName, studentLevel},
 *     semesterInfo: {code, name}
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  authorizationError,
  notFoundError,
} from '@/lib/errors';

// Grade point mapping (4.0 scale)
const GRADE_POINTS: Record<string, number> = {
  'A': 4,
  'B': 3,
  'C': 2,
  'D': 1,
  'F': 0,
};

interface ResultEntry {
  moduleCode: string;
  moduleName: string;
  grade: string;
  creditUnit: number;
  gradePoint: number;
  decision: string;
  isLecturerRated: boolean;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ semester: string }> }
) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);
    const resolvedParams = await params;
    const semester = resolvedParams.semester;

    // Fetch student information
    const student = await prisma.sm_student_information.findFirst({
      where: {
        StudentID: studentId,
      },
      select: {
        StudentID: true,
        FirstName: true,
        MiddleName: true,
        Surname: true,
        CourseCode: true,
        StudentLevel: true,
      },
    });

    if (!student) {
      throw notFoundError('Student information');
    }

    // Fetch course information
    const course = await prisma.am_course.findFirst({
      where: {
        CourseCode: student.CourseCode,
      },
      select: {
        CourseName: true,
      },
    });

    // Fetch semester information
    const semesterInfo = await prisma.timetable_semester.findFirst({
      where: {
        SemesterCode: semester,
      },
      select: {
        SemesterCode: true,
        SemesterName: true,
      },
    });

    // Check financial clearance
    const clearance = await prisma.finance_clearance.findFirst({
      where: {
        StudentID: studentId,
        SemesterCode: semester,
      },
    });

    // If clearance record exists and IsResult is not 1, deny access
    if (clearance && clearance.IsResult !== 1) {
      throw authorizationError(
        'You are not financially cleared to view results for this semester. Please contact the finance office.'
      );
    }

    // Fetch results for the semester
    const results = await prisma.sm_module_result_entry.findMany({
      where: {
        StudentID: studentId,
        SemesterCode: semester,
      },
      select: {
        ModuleCode: true,
        ModuleTitle: true,
        StudentGrade: true,
        Decision: true,
      },
    });

    if (!results || results.length === 0) {
      throw notFoundError('Results for this semester');
    }

    // Get module codes to fetch credit units
    const moduleCodes = results
      .map((r) => r.ModuleCode)
      .filter((code): code is string => code !== null && code !== undefined);

    // Fetch module details for credit units
    const modules = await prisma.am_module.findMany({
      where: {
        ModuleCode: {
          in: moduleCodes,
        },
      },
      select: {
        ModuleCode: true,
        CreditUnit: true,
      },
    });

    // Create a map of module code to credit unit
    const creditMap = new Map<string, number>();
    modules.forEach((module) => {
      if (module.ModuleCode && module.CreditUnit) {
        creditMap.set(module.ModuleCode, module.CreditUnit);
      }
    });

    // Fetch lecturer rating status
    const registeredModules = await prisma.sm_student_registered_module.findMany({
      where: {
        StudentID: studentId,
        SemesterCode: semester,
        ModuleCode: {
          in: moduleCodes,
        },
      },
      select: {
        ModuleCode: true,
        IsLecturerRated: true,
      },
    });

    // Create a map of module code to lecturer rating status
    const ratingMap = new Map<string, boolean>();
    registeredModules.forEach((module) => {
      if (module.ModuleCode) {
        ratingMap.set(module.ModuleCode, module.IsLecturerRated === 1);
      }
    });

    // Process results and calculate GPA
    let totalWeightedGradePoints = 0;
    let totalCredits = 0;

    const formattedResults: ResultEntry[] = results
      .map((result) => {
        const moduleCode = result.ModuleCode || '';
        const grade = result.StudentGrade || 'F';
        const creditUnit = creditMap.get(moduleCode) || 0;
        const gradePoint = GRADE_POINTS[grade] || 0;
        const weightedGradePoint = gradePoint * creditUnit;

        totalWeightedGradePoints += weightedGradePoint;
        totalCredits += creditUnit;

        return {
          moduleCode,
          moduleName: result.ModuleTitle || 'Unknown Module',
          grade,
          creditUnit,
          gradePoint,
          decision: result.Decision || 'Pending',
          isLecturerRated: ratingMap.get(moduleCode) || false,
        };
      })
      .filter((r) => r.creditUnit > 0); // Filter out modules without credit units

    // Calculate semester GPA
    const semesterGPA =
      totalCredits > 0
        ? Math.round((totalWeightedGradePoints / totalCredits) * 100) / 100
        : 0;

    return createSuccessResponse({
      results: formattedResults,
      semesterGPA,
      totalCredits,
      clearedToView: true,
      studentInfo: {
        firstName: student.FirstName || '',
        middleName: student.MiddleName || '',
        surname: student.Surname || '',
        studentId: student.StudentID || '',
        courseCode: student.CourseCode || '',
        courseName: course?.CourseName || '',
        studentLevel: student.StudentLevel || '',
      },
      semesterInfo: {
        code: semesterInfo?.SemesterCode || semester,
        name: semesterInfo?.SemesterName || semester,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
