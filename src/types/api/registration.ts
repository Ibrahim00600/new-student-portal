/**
 * TypeScript Type Definitions for Registration API
 *
 * Defines all request/response interfaces for registration endpoints.
 * Ensures type safety across the registration API layer.
 */

// ==================== Registration Settings Types ====================

export interface RegistrationSettings {
  minCredits: number;
  maxCredits: number;
  spilloverMaxCredits: number;
  registrationStart: Date;
  registrationEnd: Date;
  addDropStart: Date;
  addDropEnd: Date;
  isActive: boolean;
}

export interface RegistrationPeriod {
  isActive: boolean;
  startDate: string;
  endDate: string;
  daysRemaining: number;
  message: string;
}

// ==================== Module Types ====================

export interface Module {
  code: string;
  name: string;
  credits: number;
  type: 'Core' | 'Elective' | 'Required' | 'Optional';
  lecturer: string | null;
  semester: string;
  description?: string;
  courseCode?: string;
  level?: string;
}

export interface RegisteredModule extends Module {
  registrationDate: string;
  status: 'Fresh' | 'RM' | 'Deferred' | 'Dropped';
  isEvaluated: boolean;
}

export interface AvailableModule extends Module {
  availableSlots?: number;
  totalSlots?: number;
  prerequisites?: string[];
}

// ==================== Timetable & Conflict Types ====================

export interface TimetableEntry {
  day: string;
  startTime: number;
  endTime: number;
  venue: string;
  moduleCode: string;
  moduleType: string;
}

export interface TimetableConflict {
  module1: string;
  module2: string;
  day: string;
  startTime: string;
  endTime: string;
  venue1: string;
  venue2: string;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflicts: TimetableConflict[];
  message?: string;
}

// ==================== Financial Clearance Types ====================

export interface FinancialClearance {
  isCleared: boolean;
  outstandingAmount: number;
  totalExpectedAmount: number;
  amountPaid: number;
  clearanceStatus: 'Cleared' | 'Partial' | 'Outstanding';
  message?: string;
}

// ==================== Registration Request/Response Types ====================

export interface NewStudentRegistrationRequest {
  modules: string[];
}

export interface ModuleRegistrationRequest {
  freshModules: string[];
  carryOverModules: string[];
}

export interface RegistrationResponse {
  success: boolean;
  data: {
    registrationId: string;
    studentId: string;
    semester: string;
    totalCredits: number;
    modulesRegistered: number;
    registrationDate: string;
  };
  message: string;
  timestamp: string;
}

export interface RegistrationMetaResponse {
  success: boolean;
  data: {
    settings: {
      minCredits: number;
      maxCredits: number;
      spilloverMaxCredits: number;
      registrationStart: string;
      registrationEnd: string;
      isActive: boolean;
      daysRemaining: number;
    };
    financialClearance: FinancialClearance;
    freshModules: Module[];
    carryOverModules: Module[];
    alreadyRegistered: boolean;
    currentRegistration?: {
      modules: RegisteredModule[];
      totalCredits: number;
      registrationDate: string;
    };
    studentInfo: {
      studentId: string;
      name: string;
      course: string;
      level: string;
      semester: string;
    };
  };
  timestamp: string;
}

// ==================== Add/Drop Types ====================

export interface AddModuleRequest {
  moduleCode: string;
}

export interface DropModuleRequest {
  moduleCode: string;
}

export interface AddDropResponse {
  success: boolean;
  data: {
    moduleCode: string;
    action: 'added' | 'dropped';
    newTotalCredits: number;
  };
  message: string;
  timestamp: string;
}

// ==================== Defer Semester Types ====================

export interface DeferSemesterRequest {
  reason: string;
  supportingDocument?: string; // File path or base64
}

export interface DeferSemesterApplication {
  applicationId: string;
  studentId: string;
  semester: string;
  reason: string;
  status: 'Applied' | 'Approved' | 'Rejected' | 'Pending';
  applicationDate: string;
  reviewedDate?: string;
  reviewedBy?: string;
  reviewComments?: string;
  supportingDocumentPath?: string;
}

export interface DeferSemesterStatusResponse {
  success: boolean;
  data: {
    hasActiveApplication: boolean;
    canApply: boolean;
    currentApplication?: DeferSemesterApplication;
    history: DeferSemesterApplication[];
  };
  timestamp: string;
}

// ==================== Module Evaluation Types ====================

export interface ModuleForEvaluation {
  code: string;
  name: string;
  lecturer: string | null;
  isRated: boolean;
  semester: string;
}

export interface ModuleEvaluationRequest {
  moduleCode: string;
  semester: string;
  ratings: number[]; // Array of 34 ratings (1-5)
  comments?: string;
}

export interface ModuleEvaluationResponse {
  success: boolean;
  data: {
    moduleCode: string;
    evaluationDate: string;
    averageRating: number;
  };
  message: string;
  timestamp: string;
}

// ==================== Registration Complaint Types ====================

export interface RegistrationComplaint {
  complaintId: string;
  studentId: string;
  complaintType: string;
  moduleCode?: string;
  description: string;
  status: 'Applied' | 'Under Review' | 'Resolved' | 'Rejected';
  dateSubmitted: string;
  dateReviewed?: string;
  reviewedBy?: string;
  resolution?: string;
}

export interface RegistrationComplaintRequest {
  type: string;
  moduleCode?: string;
  description: string;
}

export interface ComplaintListResponse {
  success: boolean;
  data: RegistrationComplaint[];
  timestamp: string;
}

// ==================== Registration Summary Types ====================

export interface RegistrationSummary {
  student: {
    id: string;
    name: string;
    course: string;
    level: string;
    email: string;
  };
  semester: string;
  registrationDate: string;
  modules: {
    code: string;
    name: string;
    credits: number;
    type: string;
    status: 'Fresh' | 'RM';
    lecturer: string | null;
  }[];
  totalCredits: number;
  qrCodeData: string;
}

export interface RegistrationSummaryResponse {
  success: boolean;
  data: RegistrationSummary;
  timestamp: string;
}

// ==================== Credit Validation Types ====================

export interface CreditLoadValidation {
  valid: boolean;
  totalCredits: number;
  freshCredits: number;
  carryOverCredits: number;
  minRequired: number;
  maxAllowed: number;
  errors: string[];
  warnings: string[];
}

// ==================== Carry Over Module Types ====================

export interface CarryOverModule extends Module {
  failedSemester: string;
  grade: string;
  attempts: number;
}

// ==================== Database Query Result Types ====================

export interface ModuleRunningQueryResult {
  EntryID: number;
  ModuleCode: string | null;
  ModuleName: string | null;
  CreditLoad: number | null;
  ModuleType: string | null;
  CourseCode: string | null;
  CourseLevel: string | null;
  CourseSemester: string | null;
  StaffID: string | null;
}

export interface StudentRegistrationQueryResult {
  EntryID: number;
  StudentID: string | null;
  ModuleCode: string | null;
  SessionSemester: string | null;
  SemesterCode: string | null;
  RegistrationDate: Date | null;
  Status: string | null;
  IsLecturerRated: number | null;
}

export interface TimetableQueryResult {
  EntryID: number;
  DayName: string | null;
  StartTime: number | null;
  EndTime: number | null;
  VenueID: number | null;
  ModuleCode: string | null;
  ModuleType: string | null;
  SemesterCode: string | null;
}

export interface StaffQueryResult {
  StaffID: string;
  FirstName: string | null;
  MiddleName: string | null;
  Surname: string | null;
  EmailAddress: string | null;
}

export interface DeferSemesterQueryResult {
  EntryID: number;
  StudentID: string | null;
  SessionSemester: string | null;
  Reason: string | null;
  ApplicationDate: Date | null;
  Status: string | null;
  ReviewedBy: string | null;
  ReviewedDate: Date | null;
  ReviewComments: string | null;
  SupportingDocumentPath: string | null;
}

export interface StaffReviewQueryResult {
  EntryID: number;
  StudentID: string | null;
  ModuleCode: string | null;
  SessionSemester: string | null;
  Q1: number | null;
  Q2: number | null;
  Q3: number | null;
  Q4: number | null;
  Q5: number | null;
  Q6: number | null;
  Q7: number | null;
  Q8: number | null;
  Q9: number | null;
  Q10: number | null;
  Q11: number | null;
  Q12: number | null;
  Q13: number | null;
  Q14: number | null;
  Q15: number | null;
  Q16: number | null;
  Q17: number | null;
  Q18: number | null;
  Q19: number | null;
  Q20: number | null;
  Q21: number | null;
  Q22: number | null;
  Q23: number | null;
  Q24: number | null;
  Q25: number | null;
  Q26: number | null;
  Q27: number | null;
  Q28: number | null;
  Q29: number | null;
  Q30: number | null;
  Q31: number | null;
  Q32: number | null;
  Q33: number | null;
  Q34: number | null;
  Comments: string | null;
  ReviewDate: Date | null;
}

export interface ComplaintQueryResult {
  EntryID: number;
  StudentID: string | null;
  ComplaintType: string | null;
  ModuleCode: string | null;
  Description: string | null;
  DateSubmitted: Date | null;
  Status: string | null;
  ReviewedBy: string | null;
  DateReviewed: Date | null;
  Resolution: string | null;
}

export interface FinanceClearanceQueryResult {
  EntryID: number;
  StudentID: string | null;
  SemesterCode: string | null;
  ClearanceStatus: string | null;
  OutstandingAmount: number | null;
  ClearedDate: Date | null;
}
