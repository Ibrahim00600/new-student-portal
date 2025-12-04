/**
 * Dashboard Database Query Utilities
 *
 * Reusable database queries for dashboard-related operations.
 * Centralizes data fetching logic with optimized queries.
 */

import prisma from '@/lib/prisma';
import type {
  StudentInfoQueryResult,
  ModuleQueryResult,
  ModuleDetailQueryResult,
  CourseQueryResult,
  AnalysedResultQueryResult,
  ModuleResultQueryResult,
  TimetableQueryResult,
  VenueQueryResult,
  AttendanceQueryResult,
  PaymentHistoryQueryResult,
} from '@/types/api/dashboard';

// ==================== Student Information Queries ====================

/**
 * Get student basic information
 */
export async function getStudentInfo(studentId: string) {
  return await prisma.sm_student_information.findUnique({
    where: { StudentID: studentId },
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
}

/**
 * Get course information by course code
 */
export async function getCourseInfo(courseCode: string) {
  return await prisma.am_course.findFirst({
    where: { CourseCode: courseCode },
    select: {
      CourseCode: true,
      CourseName: true,
    },
  });
}

// ==================== Module Registration Queries ====================

/**
 * Get student's registered modules for current semester
 */
export async function getRegisteredModules(studentId: string, semesterCode: string) {
  return await prisma.sm_student_registered_module.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      ModuleCode: true,
      Status: true,
      IsLecturerRated: true,
    },
  });
}

/**
 * Get module details by module code
 */
export async function getModuleDetails(moduleCode: string) {
  return await prisma.am_module.findFirst({
    where: { ModuleCode: moduleCode },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditUnit: true,
      ModuleType: true,
    },
  });
}

/**
 * Get running module information (includes lecturer)
 */
export async function getRunningModuleInfo(moduleCode: string, semesterCode: string) {
  return await prisma.am_module_running.findFirst({
    where: {
      ModuleCode: moduleCode,
      CourseSemester: semesterCode,
    },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditLoad: true,
      ModuleType: true,
    },
  });
}

// ==================== GPA & Results Queries ====================

/**
 * Get analysed semester results for GPA calculation
 */
export async function getAnalysedResults(studentId: string) {
  return await prisma.sm_analysed_semester_result.findMany({
    where: { StudentID: studentId },
    select: {
      EntryID: true,
      StudentID: true,
      SemesterCode: true,
      CourseCode: true,
      CUR: true, // Credits Undertaken
      CUE: true, // Credits Earned
      WGP: true, // Weighted Grade Points
      GPA: true,
    },
    orderBy: {
      SemesterCode: 'desc',
    },
  });
}

/**
 * Get module results for a specific semester
 */
export async function getModuleResults(studentId: string, semesterCode?: string) {
  return await prisma.sm_module_result_entry.findMany({
    where: {
      StudentID: studentId,
      ...(semesterCode && { SemesterCode: semesterCode }),
    },
    select: {
      StudentID: true,
      ModuleCode: true,
      StudentGrade: true,
      Decision: true,
      SemesterCode: true,
    },
  });
}

/**
 * Count modules with results for student (specific semester)
 */
export async function countModulesWithResults(studentId: string, semesterCode: string) {
  return await prisma.sm_module_result_entry.count({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
      StudentGrade: {
        not: null,
      },
    },
  });
}

/**
 * Count total modules with results for student (all semesters)
 */
export async function countAllModulesWithResults(studentId: string) {
  return await prisma.sm_module_result_entry.count({
    where: {
      StudentID: studentId,
      StudentGrade: {
        not: null,
      },
    },
  });
}

// ==================== Timetable Queries ====================

/**
 * Get timetable entries for student's modules
 */
export async function getTimetableForModules(
  moduleCodes: string[],
  semesterCode: string,
  dayName?: string
) {
  return await prisma.timetable.findMany({
    where: {
      ModuleCode: { in: moduleCodes },
      SemesterCode: semesterCode,
      ...(dayName && { DayName: dayName }),
    },
    select: {
      EntryID: true,
      DayName: true,
      SemesterCode: true,
      StartTime: true,
      EndTime: true,
      VenueID: true,
      ModuleCode: true,
      ModuleType: true,
    },
    orderBy: {
      StartTime: 'asc',
    },
  });
}

/**
 * Get venue information by ID
 */
export async function getVenueInfo(venueId: number) {
  return await prisma.timetable_venue.findUnique({
    where: { EntryID: venueId },
    select: {
      EntryID: true,
      VenueName: true,
      BlockID: true,
    },
  });
}

/**
 * Get multiple venues by IDs
 */
export async function getVenuesByIds(venueIds: number[]) {
  return await prisma.timetable_venue.findMany({
    where: {
      EntryID: { in: venueIds },
    },
    select: {
      EntryID: true,
      VenueName: true,
      BlockID: true,
    },
  });
}

// ==================== Attendance Queries ====================

/**
 * Get attendance records for student
 */
export async function getAttendanceRecords(studentId: string, semesterCode: string) {
  return await prisma.attendance.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      EntryID: true,
      StudentID: true,
      ModuleCode: true,
      ClassDate: true,
    },
  });
}

/**
 * Count total classes for student's modules
 */
export async function countTotalClasses(moduleCodes: string[], semesterCode: string) {
  return await prisma.timetable.count({
    where: {
      ModuleCode: { in: moduleCodes },
      SemesterCode: semesterCode,
    },
  });
}

/**
 * Calculate attendance statistics for student
 */
export async function getAttendanceStats(studentId: string, semesterCode: string) {
  // Get registered modules
  const registeredModules = await getRegisteredModules(studentId, semesterCode);
  const moduleCodes = registeredModules
    .map((m) => m.ModuleCode)
    .filter((code): code is string => code !== null);

  if (moduleCodes.length === 0) {
    return {
      attended: 0,
      total: 0,
      percentage: 0,
    };
  }

  // Get attendance records - count unique dates attended
  const attendanceRecords = await getAttendanceRecords(studentId, semesterCode);
  const uniqueAttendedDates = new Set(
    attendanceRecords.map(r => `${r.ModuleCode}-${r.ClassDate?.toISOString()}`)
  ).size;

  // Get total unique scheduled class sessions per module
  // Each module typically has 2-3 classes per week over ~15 weeks = ~30-45 classes per module
  // For more accurate calculation, we should query actual scheduled classes
  // But timetable only shows weekly schedule, not all instances

  // Simple approach: Estimate based on semester length and weekly schedule
  const totalClasses = moduleCodes.length * 40; // ~40 classes per module per semester (conservative estimate)

  return {
    attended: uniqueAttendedDates,
    total: totalClasses,
    percentage: totalClasses > 0 ? Math.min(100, Math.round((uniqueAttendedDates / totalClasses) * 100)) : 0,
  };
}

// ==================== Payment Queries ====================

/**
 * Get latest payment history for student
 */
export async function getLatestPaymentHistory(studentId: string) {
  return await prisma.finance_student_payment_history.findFirst({
    where: { StudentID: studentId },
    orderBy: { InsertedDate: 'desc' },
    select: {
      EntryID: true,
      StudentID: true,
      StudentLevel: true,
      StudentSemester: true,
      AmountPaid: true,
      OutStandingAmount: true,
      TotalExpectedAmount: true,
      SemesterCode: true,
      InsertedDate: true,
    },
  });
}

/**
 * Get all payment history for student
 */
export async function getAllPaymentHistory(studentId: string) {
  return await prisma.finance_student_payment_history.findMany({
    where: { StudentID: studentId },
    orderBy: { InsertedDate: 'desc' },
    select: {
      EntryID: true,
      StudentID: true,
      AmountPaid: true,
      OutStandingAmount: true,
      TotalExpectedAmount: true,
      SemesterCode: true,
      InsertedDate: true,
    },
  });
}

// ==================== Semester & Settings Queries ====================

/**
 * Get current semester code (active semester in system)
 */
export async function getCurrentSemesterCode(): Promise<string | null> {
  const activeSemester = await prisma.timetable_semester.findFirst({
    where: { Status: 'active' },
    orderBy: { EntryID: 'desc' },
    select: { SemesterCode: true },
  });

  return activeSemester?.SemesterCode || null;
}

/**
 * Get semester information
 */
export async function getSemesterInfo(semesterCode: string) {
  return await prisma.timetable_semester.findFirst({
    where: { SemesterCode: semesterCode },
    select: {
      SemesterCode: true,
      SemesterName: true,
      StartDate: true,
      EndDate: true,
    },
  });
}

// ==================== Statistics Queries ====================

/**
 * Count pending evaluations (modules not rated by student)
 */
export async function countPendingEvaluations(studentId: string, semesterCode: string) {
  return await prisma.sm_student_registered_module.count({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
      IsLecturerRated: 0,
    },
  });
}

/**
 * Count total registered modules for semester
 */
export async function countRegisteredModules(studentId: string, semesterCode: string) {
  return await prisma.sm_student_registered_module.count({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
  });
}
