/**
 * Registration Database Query Utilities
 *
 * Reusable database queries for registration-related operations.
 * Centralizes data fetching logic with optimized queries.
 */

import prisma from '@/lib/prisma';
import type {
  Module,
  CarryOverModule,
  FinancialClearance,
  RegistrationSettings,
} from '@/types/api/registration';

// ==================== Module Queries ====================

/**
 * Get available modules for a student's level and semester
 * Filters by course code and level
 */
export async function getAvailableModules(
  courseCode: string,
  level: string,
  semester: string
) {
  return await prisma.am_module_running.findMany({
    where: {
      CourseCode: courseCode,
      CourseLevel: level,
      CourseSemester: semester,
    },
    select: {
      EntryID: true,
      ModuleCode: true,
      ModuleName: true,
      CreditLoad: true,
      ModuleType: true,
      CourseCode: true,
      CourseLevel: true,
      CourseSemester: true,
      StaffID: true,
    },
    orderBy: {
      ModuleCode: 'asc',
    },
  });
}

/**
 * Get module details by module codes (batch fetch)
 */
export async function getModulesByCodesBatch(moduleCodes: string[]) {
  return await prisma.am_module.findMany({
    where: {
      ModuleCode: { in: moduleCodes },
    },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditUnit: true,
      ModuleType: true,
      Description: true,
    },
  });
}

/**
 * Get running module info with lecturer details
 */
export async function getRunningModuleWithLecturer(
  moduleCode: string,
  semesterCode: string
) {
  const runningModule = await prisma.am_module_running.findFirst({
    where: {
      ModuleCode: moduleCode,
      CourseSemester: semesterCode,
    },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditLoad: true,
      ModuleType: true,
      StaffID: true,
    },
  });

  if (!runningModule || !runningModule.StaffID) {
    return runningModule;
  }

  // Get lecturer name
  const staff = await prisma.sm_staff_information.findUnique({
    where: { StaffID: runningModule.StaffID },
    select: {
      FirstName: true,
      MiddleName: true,
      Surname: true,
    },
  });

  return {
    ...runningModule,
    lecturerName: staff
      ? `${staff.FirstName || ''} ${staff.MiddleName || ''} ${staff.Surname || ''}`.trim()
      : null,
  };
}

/**
 * Get staff information by ID
 */
export async function getStaffInfo(staffId: string) {
  return await prisma.sm_staff_information.findUnique({
    where: { StaffID: staffId },
    select: {
      StaffID: true,
      FirstName: true,
      MiddleName: true,
      Surname: true,
      EmailAddress: true,
    },
  });
}

// ==================== Student Registration Queries ====================

/**
 * Get student's registered modules for a specific semester
 */
export async function getStudentRegisteredModules(
  studentId: string,
  semesterCode: string
) {
  return await prisma.sm_student_registered_module.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      EntryID: true,
      StudentID: true,
      ModuleCode: true,
      SessionSemester: true,
      SemesterCode: true,
      RegistrationDate: true,
      Status: true,
      IsLecturerRated: true,
    },
    orderBy: {
      RegistrationDate: 'desc',
    },
  });
}

/**
 * Check if student has already registered for current semester
 */
export async function hasStudentRegistered(
  studentId: string,
  semesterCode: string
): Promise<boolean> {
  const count = await prisma.sm_student_registered_module.count({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
  });
  return count > 0;
}

/**
 * Create module registration entries (bulk insert)
 */
export async function createModuleRegistrations(
  studentId: string,
  semesterCode: string,
  modules: Array<{ moduleCode: string; status: 'Fresh' | 'RM' }>
) {
  const now = new Date();

  return await prisma.sm_student_registered_module.createMany({
    data: modules.map((m) => ({
      StudentID: studentId,
      ModuleCode: m.moduleCode,
      SessionSemester: semesterCode,
      SemesterCode: semesterCode,
      RegistrationDate: now,
      Status: m.status,
      IsLecturerRated: 0,
    })),
  });
}

/**
 * Delete module registration
 */
export async function deleteModuleRegistration(
  studentId: string,
  moduleCode: string,
  semesterCode: string
) {
  return await prisma.sm_student_registered_module.deleteMany({
    where: {
      StudentID: studentId,
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
  });
}

// ==================== Carry-Over Module Queries ====================

/**
 * Get carry-over modules (failed modules from previous semesters)
 * Identifies modules where student got F grade or failed
 */
export async function getCarryOverModules(
  studentId: string,
  currentSemester: string
): Promise<CarryOverModule[]> {
  // Get all failed modules
  const failedModules = await prisma.sm_module_result_entry.findMany({
    where: {
      StudentID: studentId,
      OR: [
        { StudentGrade: 'F' },
        { Decision: 'Fail' },
        { Decision: 'FAIL' },
      ],
    },
    select: {
      ModuleCode: true,
      StudentGrade: true,
      SemesterCode: true,
      Decision: true,
    },
    orderBy: {
      SemesterCode: 'desc',
    },
  });

  if (failedModules.length === 0) {
    return [];
  }

  // Get unique module codes
  const failedModuleCodes = [
    ...new Set(failedModules.map((m) => m.ModuleCode).filter((c): c is string => c !== null)),
  ];

  // Check if these modules are still available in current semester
  const availableModules = await prisma.am_module_running.findMany({
    where: {
      ModuleCode: { in: failedModuleCodes },
      CourseSemester: currentSemester,
    },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditLoad: true,
      ModuleType: true,
      StaffID: true,
      CourseSemester: true,
    },
  });

  // Combine failed module info with available module details
  const carryOverModules: CarryOverModule[] = [];

  for (const availableModule of availableModules) {
    const failedInfo = failedModules.find((f) => f.ModuleCode === availableModule.ModuleCode);

    if (failedInfo && availableModule.ModuleCode && availableModule.ModuleName) {
      // Count attempts
      const attempts = failedModules.filter((f) => f.ModuleCode === availableModule.ModuleCode).length;

      // Get lecturer name
      let lecturerName: string | null = null;
      if (availableModule.StaffID) {
        const staff = await getStaffInfo(availableModule.StaffID);
        lecturerName = staff
          ? `${staff.FirstName || ''} ${staff.MiddleName || ''} ${staff.Surname || ''}`.trim()
          : null;
      }

      carryOverModules.push({
        code: availableModule.ModuleCode,
        name: availableModule.ModuleName,
        credits: availableModule.CreditLoad || 0,
        type: (availableModule.ModuleType as any) || 'Core',
        lecturer: lecturerName,
        semester: currentSemester,
        failedSemester: failedInfo.SemesterCode || '',
        grade: failedInfo.StudentGrade || 'F',
        attempts,
      });
    }
  }

  return carryOverModules;
}

// ==================== Financial Clearance Queries ====================

/**
 * Check student's financial clearance status
 */
export async function checkFinancialClearance(
  studentId: string
): Promise<FinancialClearance> {
  // Get latest payment history
  const paymentHistory = await prisma.finance_student_payment_history.findFirst({
    where: { StudentID: studentId },
    orderBy: { InsertedDate: 'desc' },
    select: {
      AmountPaid: true,
      OutStandingAmount: true,
      TotalExpectedAmount: true,
    },
  });

  if (!paymentHistory) {
    // No payment record found - assume cleared (new student)
    return {
      isCleared: true,
      outstandingAmount: 0,
      totalExpectedAmount: 0,
      amountPaid: 0,
      clearanceStatus: 'Cleared',
      message: 'No payment records found',
    };
  }

  const outstanding = paymentHistory.OutStandingAmount || 0;
  const totalExpected = paymentHistory.TotalExpectedAmount || 0;
  const paid = paymentHistory.AmountPaid || 0;

  const isCleared = outstanding === 0;
  const clearanceStatus = isCleared ? 'Cleared' : outstanding < totalExpected ? 'Partial' : 'Outstanding';

  return {
    isCleared,
    outstandingAmount: outstanding,
    totalExpectedAmount: totalExpected,
    amountPaid: paid,
    clearanceStatus: clearanceStatus as any,
    message: isCleared
      ? 'Financial clearance approved'
      : `Outstanding balance: ${outstanding}. Please clear your fees to register.`,
  };
}

// ==================== Timetable Queries ====================

/**
 * Get module timetable entries
 */
export async function getModuleTimetable(
  moduleCode: string,
  semesterCode: string
) {
  return await prisma.timetable.findMany({
    where: {
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
    select: {
      EntryID: true,
      DayName: true,
      StartTime: true,
      EndTime: true,
      VenueID: true,
      ModuleCode: true,
      ModuleType: true,
      SemesterCode: true,
    },
  });
}

/**
 * Get timetables for multiple modules
 */
export async function getBatchModuleTimetables(
  moduleCodes: string[],
  semesterCode: string
) {
  const timetables = await prisma.timetable.findMany({
    where: {
      ModuleCode: { in: moduleCodes },
      SemesterCode: semesterCode,
    },
    select: {
      EntryID: true,
      DayName: true,
      StartTime: true,
      EndTime: true,
      VenueID: true,
      ModuleCode: true,
      ModuleType: true,
    },
    orderBy: [
      { DayName: 'asc' },
      { StartTime: 'asc' },
    ],
  });

  // Get venue names for all timetables
  const venueIds = timetables
    .map((t) => t.VenueID)
    .filter((id): id is number => id !== null && id !== undefined);

  const venues = await prisma.timetable_venue.findMany({
    where: { EntryID: { in: venueIds } },
    select: {
      EntryID: true,
      VenueName: true,
    },
  });

  const venueMap = new Map(venues.map((v) => [v.EntryID, v.VenueName || '']));

  return timetables.map((t) => ({
    ...t,
    venueName: t.VenueID ? venueMap.get(t.VenueID) || 'TBA' : 'TBA',
  }));
}

// ==================== Defer Semester Queries ====================

/**
 * Get student's deferment applications
 */
export async function getDefermentApplications(studentId: string) {
  return await prisma.sm_student_defer_semester.findMany({
    where: { StudentID: studentId },
    select: {
      EntryID: true,
      StudentID: true,
      SessionSemester: true,
      Reason: true,
      ApplicationDate: true,
      Status: true,
      ReviewedBy: true,
      ReviewedDate: true,
      ReviewComments: true,
      SupportingDocumentPath: true,
    },
    orderBy: {
      ApplicationDate: 'desc',
    },
  });
}

/**
 * Check if student has pending deferment application
 */
export async function hasPendingDeferment(
  studentId: string,
  semesterCode: string
): Promise<boolean> {
  const count = await prisma.sm_student_defer_semester.count({
    where: {
      StudentID: studentId,
      SessionSemester: semesterCode,
      Status: { in: ['Applied', 'Pending', 'Under Review'] },
    },
  });
  return count > 0;
}

/**
 * Create deferment application
 */
export async function createDefermentApplication(
  studentId: string,
  semesterCode: string,
  reason: string,
  supportingDocumentPath?: string
) {
  return await prisma.sm_student_defer_semester.create({
    data: {
      StudentID: studentId,
      SessionSemester: semesterCode,
      Reason: reason,
      ApplicationDate: new Date(),
      Status: 'Applied',
      SupportingDocumentPath: supportingDocumentPath,
    },
  });
}

// ==================== Module Evaluation Queries ====================

/**
 * Get modules eligible for evaluation
 */
export async function getModulesForEvaluation(
  studentId: string,
  semesterCode: string
) {
  return await prisma.sm_student_registered_module.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      ModuleCode: true,
      IsLecturerRated: true,
      SemesterCode: true,
    },
  });
}

/**
 * Check if module has been evaluated
 */
export async function hasEvaluatedModule(
  studentId: string,
  moduleCode: string,
  semesterCode: string
): Promise<boolean> {
  const registration = await prisma.sm_student_registered_module.findFirst({
    where: {
      StudentID: studentId,
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
    select: {
      IsLecturerRated: true,
    },
  });

  return registration?.IsLecturerRated === 1;
}

/**
 * Submit module evaluation
 */
export async function submitModuleEvaluation(
  studentId: string,
  moduleCode: string,
  semesterCode: string,
  ratings: number[],
  comments?: string
) {
  // Create staff review entry
  await prisma.sm_staff_review.create({
    data: {
      StudentID: studentId,
      ModuleCode: moduleCode,
      SessionSemester: semesterCode,
      Q1: ratings[0],
      Q2: ratings[1],
      Q3: ratings[2],
      Q4: ratings[3],
      Q5: ratings[4],
      Q6: ratings[5],
      Q7: ratings[6],
      Q8: ratings[7],
      Q9: ratings[8],
      Q10: ratings[9],
      Q11: ratings[10],
      Q12: ratings[11],
      Q13: ratings[12],
      Q14: ratings[13],
      Q15: ratings[14],
      Q16: ratings[15],
      Q17: ratings[16],
      Q18: ratings[17],
      Q19: ratings[18],
      Q20: ratings[19],
      Q21: ratings[20],
      Q22: ratings[21],
      Q23: ratings[22],
      Q24: ratings[23],
      Q25: ratings[24],
      Q26: ratings[25],
      Q27: ratings[26],
      Q28: ratings[27],
      Q29: ratings[28],
      Q30: ratings[29],
      Q31: ratings[30],
      Q32: ratings[31],
      Q33: ratings[32],
      Q34: ratings[33],
      Comments: comments,
      ReviewDate: new Date(),
    },
  });

  // Update registration to mark as evaluated
  await prisma.sm_student_registered_module.updateMany({
    where: {
      StudentID: studentId,
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
    data: {
      IsLecturerRated: 1,
    },
  });
}

// ==================== Registration Complaint Queries ====================

/**
 * Get student's registration complaints
 */
export async function getRegistrationComplaints(studentId: string) {
  return await prisma.sm_student_registration_complain.findMany({
    where: { StudentID: studentId },
    select: {
      EntryID: true,
      StudentID: true,
      ComplaintType: true,
      ModuleCode: true,
      Description: true,
      DateSubmitted: true,
      Status: true,
      ReviewedBy: true,
      DateReviewed: true,
      Resolution: true,
    },
    orderBy: {
      DateSubmitted: 'desc',
    },
  });
}

/**
 * Check for duplicate complaint
 */
export async function hasDuplicateComplaint(
  studentId: string,
  moduleCode: string | undefined,
  complaintType: string
): Promise<boolean> {
  const count = await prisma.sm_student_registration_complain.count({
    where: {
      StudentID: studentId,
      ModuleCode: moduleCode || null,
      ComplaintType: complaintType,
      Status: { in: ['Applied', 'Pending', 'Under Review'] },
    },
  });
  return count > 0;
}

/**
 * Create registration complaint
 */
export async function createRegistrationComplaint(
  studentId: string,
  complaintType: string,
  description: string,
  moduleCode?: string
) {
  return await prisma.sm_student_registration_complain.create({
    data: {
      StudentID: studentId,
      ComplaintType: complaintType,
      ModuleCode: moduleCode,
      Description: description,
      DateSubmitted: new Date(),
      Status: 'Applied',
    },
  });
}

// ==================== Registration Settings Queries ====================

/**
 * Get registration settings
 * Note: This assumes settings are stored in a settings table or config
 * Adjust based on actual implementation
 */
export async function getRegistrationSettings(): Promise<RegistrationSettings> {
  // Placeholder - replace with actual settings table query
  // For now, return default values
  return {
    minCredits: 12,
    maxCredits: 24,
    spilloverMaxCredits: 30,
    registrationStart: new Date('2024-01-01'),
    registrationEnd: new Date('2024-12-31'),
    addDropStart: new Date('2024-01-01'),
    addDropEnd: new Date('2024-12-31'),
    isActive: true,
  };
}

/**
 * Check if registration period is active
 */
export async function isRegistrationPeriodActive(): Promise<boolean> {
  const settings = await getRegistrationSettings();
  const now = new Date();
  return now >= settings.registrationStart && now <= settings.registrationEnd && settings.isActive;
}

/**
 * Check if add/drop period is active
 */
export async function isAddDropPeriodActive(): Promise<boolean> {
  const settings = await getRegistrationSettings();
  const now = new Date();
  return now >= settings.addDropStart && now <= settings.addDropEnd;
}

// ==================== Utility Queries ====================

/**
 * Get current semester code
 */
export async function getCurrentSemesterCode(): Promise<string | null> {
  const semester = await prisma.timetable_semester.findFirst({
    orderBy: { EntryID: 'desc' },
    select: { SemesterCode: true },
  });
  return semester?.SemesterCode || null;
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

/**
 * Calculate total credits for module codes
 */
export async function calculateTotalCredits(moduleCodes: string[]): Promise<number> {
  const modules = await getModulesByCodesBatch(moduleCodes);
  return modules.reduce((total, module) => total + (module.CreditUnit || 0), 0);
}
