/**
 * Attendance Utility Functions
 *
 * Helper functions for attendance-related operations.
 */

import { prisma } from '@/lib/prisma';
import { notFoundError, validationError } from '@/lib/errors';

/**
 * Get student attendance records for a semester
 */
export async function getStudentAttendance(
  studentId: string,
  semester?: string
) {
  // If semester is not provided, get current semester from student info
  let semesterCode = semester;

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

  // Get all attendance records for the student in the semester
  const attendanceRecords = await prisma.attendance.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      ModuleCode: true,
      ClassDate: true,
      TimetableID: true,
    },
    orderBy: {
      ClassDate: 'desc',
    },
  });

  return { attendanceRecords, semesterCode };
}

/**
 * Get registered modules for student
 */
export async function getRegisteredModules(
  studentId: string,
  semesterCode: string
) {
  const modules = await prisma.sm_student_registered_module.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      ModuleCode: true,
    },
  });

  return modules;
}

/**
 * Get module details
 */
export async function getModuleDetails(moduleCode: string) {
  const module = await prisma.am_module_running.findFirst({
    where: {
      ModuleCode: moduleCode,
    },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditLoad: true,
    },
  });

  return module;
}

/**
 * Calculate attendance percentage
 */
export function calculateAttendancePercentage(
  attended: number,
  total: number
): number {
  if (total === 0) return 0;
  return Math.round((attended / total) * 100 * 10) / 10; // Round to 1 decimal place
}

/**
 * Validate attendance code
 */
export async function validateAttendanceCode(code: string) {
  const codeRecord = await prisma.attendance_card_generator.findFirst({
    where: {
      GeneratedCode: code,
    },
    select: {
      EntryID: true,
      TimetableID: true,
      ModuleCode: true,
      SemesterCode: true,
      ClassDate: true,
      IsUsed: true,
      UsedBy: true,
    },
  });

  if (!codeRecord) {
    return {
      valid: false,
      message: 'Invalid attendance code',
      codeRecord: null,
    };
  }

  // Check if code is already used
  if (codeRecord.IsUsed === 1) {
    return {
      valid: false,
      message: 'Attendance code has already been used',
      codeRecord: null,
    };
  }

  // Check if code is for current date (within ±24 hours for flexibility)
  if (codeRecord.ClassDate) {
    const classDate = new Date(codeRecord.ClassDate);
    const currentDate = new Date();
    const timeDiff = Math.abs(currentDate.getTime() - classDate.getTime());
    const hoursDiff = timeDiff / (1000 * 60 * 60);

    if (hoursDiff > 24) {
      return {
        valid: false,
        message: 'Attendance code has expired',
        codeRecord: null,
      };
    }
  }

  return {
    valid: true,
    message: 'Valid attendance code',
    codeRecord,
  };
}

/**
 * Check if student is registered for module
 */
export async function isStudentRegisteredForModule(
  studentId: string,
  moduleCode: string,
  semesterCode: string
) {
  const registration = await prisma.sm_student_registered_module.findFirst({
    where: {
      StudentID: studentId,
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
  });

  return registration !== null;
}

/**
 * Check if student already marked attendance for this class
 */
export async function hasStudentMarkedAttendance(
  studentId: string,
  timetableId: number,
  classDate: Date
) {
  const existingAttendance = await prisma.attendance.findFirst({
    where: {
      StudentID: studentId,
      TimetableID: timetableId,
      ClassDate: classDate,
    },
  });

  return existingAttendance !== null;
}

/**
 * Mark attendance for student
 */
export async function markAttendanceRecord(
  studentId: string,
  codeRecord: {
    EntryID: number;
    TimetableID: number | null;
    ModuleCode: string | null;
    SemesterCode: string | null;
    ClassDate: Date | null;
  }
) {
  if (!codeRecord.TimetableID || !codeRecord.ModuleCode || !codeRecord.SemesterCode || !codeRecord.ClassDate) {
    throw validationError('Invalid code record: missing required fields');
  }

  // Use transaction to ensure both operations succeed or fail together
  const result = await prisma.$transaction(async (tx) => {
    // Mark code as used
    await tx.attendance_card_generator.update({
      where: { EntryID: codeRecord.EntryID },
      data: {
        IsUsed: 1,
        UsedBy: studentId,
      },
    });

    // Get staff ID from timetable (for the attendance record)
    // For now, we'll use a default staff ID or the one from the module
    const staffId = 'SYSTEM'; // This should be fetched from timetable or module lecturer

    // Insert attendance record
    const attendance = await tx.attendance.create({
      data: {
        TimetableID: codeRecord.TimetableID,
        StudentID: studentId,
        StaffID: staffId,
        ClassDate: codeRecord.ClassDate,
        ModuleCode: codeRecord.ModuleCode,
        SemesterCode: codeRecord.SemesterCode,
        InsertedBy: studentId,
      },
    });

    return attendance;
  });

  return result;
}

/**
 * Get attendance statistics for a module
 */
export async function getModuleAttendanceStats(
  studentId: string,
  moduleCode: string,
  semesterCode: string
) {
  // Get total attendance records for this student and module
  const attendedClasses = await prisma.attendance.count({
    where: {
      StudentID: studentId,
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
  });

  // Get total unique class dates from attendance table (all students)
  // This gives us the actual number of classes held
  const allClassDates = await prisma.attendance.groupBy({
    by: ['ClassDate'],
    where: {
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
  });

  const total = allClassDates.length;
  const percentage = calculateAttendancePercentage(attendedClasses, total);

  return {
    attended: attendedClasses,
    total,
    percentage,
  };
}
