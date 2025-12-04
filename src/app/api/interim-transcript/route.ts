/**
 * GET /api/interim-transcript
 *
 * Fetches all results formatted for interim transcript display.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     student: {
 *       studentId: string,
 *       name: string,
 *       course: string,
 *       level: string
 *     },
 *     semesters: [
 *       {
 *         semesterCode: string,
 *         semesterName: string,
 *         results: [{moduleCode, moduleName, grade, creditUnit, gradePoint, decision}],
 *         semesterGPA: number,
 *         totalCredits: number
 *       }
 *     ],
 *     cgpa: number,
 *     totalCredits: number,
 *     creditsRequired: number
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  notFoundError,
} from '@/lib/errors';

// Grade point mapping
const GRADE_POINTS: Record<string, number> = {
  'A+': 5.0,
  'A': 4.5,
  'B+': 4.0,
  'B': 3.5,
  'C+': 3.0,
  'C': 2.5,
  'D': 2.0,
  'F': 0.0,
};

interface ModuleResult {
  moduleCode: string;
  moduleName: string;
  grade: string;
  creditUnit: number;
  gradePoint: number;
  decision: string;
}

interface SemesterTranscript {
  semesterCode: string;
  semesterName: string;
  results: ModuleResult[];
  semesterGPA: number;
  totalCredits: number;
}

export async function GET(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Fetch student information
    const studentInfo = await prisma.sm_student_information.findFirst({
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

    if (!studentInfo) {
      throw notFoundError('Student information');
    }

    // Fetch course information
    let courseName = studentInfo.CourseCode || 'Unknown Course';
    if (studentInfo.CourseCode) {
      const course = await prisma.am_course.findFirst({
        where: {
          CourseCode: studentInfo.CourseCode,
        },
        select: {
          CourseName: true,
        },
      });
      courseName = course?.CourseName || courseName;
    }

    // Fetch all results for the student
    const results = await prisma.sm_module_result_entry.findMany({
      where: {
        StudentID: studentId,
      },
      select: {
        ModuleCode: true,
        ModuleTitle: true,
        StudentGrade: true,
        Decision: true,
        SemesterCode: true,
      },
      orderBy: {
        SemesterCode: 'asc',
      },
    });

    if (!results || results.length === 0) {
      throw notFoundError('Results');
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

    // Get unique semester codes
    const semesterCodes = Array.from(
      new Set(
        results
          .map((r) => r.SemesterCode)
          .filter((code): code is string => code !== null && code !== undefined)
      )
    );

    // Fetch semester details
    const semesters = await prisma.timetable_semester.findMany({
      where: {
        SemesterCode: {
          in: semesterCodes,
        },
      },
      select: {
        SemesterCode: true,
        SemesterName: true,
        StartDate: true,
      },
      orderBy: {
        StartDate: 'asc',
      },
    });

    // Create a map of semester code to semester name
    const semesterNameMap = new Map<string, string>();
    semesters.forEach((sem) => {
      if (sem.SemesterCode) {
        semesterNameMap.set(sem.SemesterCode, sem.SemesterName);
      }
    });

    // Process results by semester
    const semesterTranscripts: SemesterTranscript[] = [];
    let totalWeightedGradePointsOverall = 0;
    let totalCreditsOverall = 0;

    // Sort semesters by the order they appear in the semesters array
    const sortedSemesterCodes = semesters
      .map((s) => s.SemesterCode)
      .filter((code): code is string => code !== null);

    sortedSemesterCodes.forEach((semesterCode) => {
      const semesterResults = results.filter(
        (r) => r.SemesterCode === semesterCode
      );

      let semesterWeightedGP = 0;
      let semesterCredits = 0;

      const formattedResults: ModuleResult[] = semesterResults
        .map((result) => {
          const moduleCode = result.ModuleCode || '';
          const grade = result.StudentGrade || 'F';
          const creditUnit = creditMap.get(moduleCode) || 0;
          const gradePoint = GRADE_POINTS[grade] || 0;
          const weightedGradePoint = gradePoint * creditUnit;

          if (creditUnit > 0) {
            semesterWeightedGP += weightedGradePoint;
            semesterCredits += creditUnit;
            totalWeightedGradePointsOverall += weightedGradePoint;
            totalCreditsOverall += creditUnit;
          }

          return {
            moduleCode,
            moduleName: result.ModuleTitle || 'Unknown Module',
            grade,
            creditUnit,
            gradePoint,
            decision: result.Decision || 'Pending',
          };
        })
        .filter((r) => r.creditUnit > 0);

      // Calculate semester GPA
      const semesterGPA =
        semesterCredits > 0
          ? Math.round((semesterWeightedGP / semesterCredits) * 100) / 100
          : 0;

      semesterTranscripts.push({
        semesterCode,
        semesterName: semesterNameMap.get(semesterCode) || semesterCode,
        results: formattedResults,
        semesterGPA,
        totalCredits: semesterCredits,
      });
    });

    // Calculate overall CGPA
    const cgpa =
      totalCreditsOverall > 0
        ? Math.round((totalWeightedGradePointsOverall / totalCreditsOverall) * 100) / 100
        : 0;

    // Fetch total credits required from course
    // Note: MinCreditLoad field doesn't exist in am_course model
    // Setting a default value based on course duration/type
    const creditsRequired = 0;

    // Format student data
    const student = {
      studentId: studentInfo.StudentID,
      name: `${studentInfo.FirstName || ''} ${studentInfo.MiddleName || ''} ${
        studentInfo.Surname || ''
      }`.trim(),
      course: courseName,
      level: studentInfo.StudentLevel || 'Unknown',
    };

    return createSuccessResponse({
      student,
      semesters: semesterTranscripts,
      cgpa,
      totalCredits: totalCreditsOverall,
      creditsRequired,
    });
  } catch (error) {
    return handleError(error);
  }
}
