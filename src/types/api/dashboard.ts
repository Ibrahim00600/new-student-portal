/**
 * TypeScript Type Definitions for Dashboard API
 *
 * Defines all request/response interfaces for dashboard endpoints.
 * Ensures type safety across the dashboard API layer.
 */

// ==================== Student Information Types ====================

export interface StudentInfo {
  studentId: string;
  name: string;
  email: string;
  phone: string | null;
  course: string;
  courseCode: string;
  level: string;
  semester: string;
  status: 'active' | 'inactive';
  photo: string | null;
}

export interface RegisteredModule {
  moduleCode: string;
  moduleName: string;
  credits: number;
  status: string;
  lecturer: string | null;
}

export interface DashboardDataResponse {
  success: boolean;
  data: {
    student: StudentInfo;
    modules: RegisteredModule[];
  };
  timestamp: string;
}

// ==================== GPA & Academic Performance Types ====================

export interface SemesterGPA {
  semester: string;
  semesterCode: string;
  gpa: number;
  credits: number;
  earnedCredits: number;
}

export interface GPAData {
  currentGPA: number;
  cgpa: number;
  creditsCompleted: number;
  creditsTotal: number;
  creditsRemaining: number;
  semesterGPAs: SemesterGPA[];
}

export interface GPAResponse {
  success: boolean;
  data: GPAData;
  timestamp: string;
}

// ==================== Timetable Types ====================

export interface TimetableClass {
  moduleCode: string;
  moduleName: string;
  startTime: string;
  endTime: string;
  venue: string;
  lecturer: string | null;
  day: string;
  type: string;
}

export interface TimetableResponse {
  success: boolean;
  data: TimetableClass[];
  timestamp: string;
}

// ==================== Payment & Finance Types ====================

export interface OutstandingPayment {
  outstandingAmount: number;
  totalExpectedAmount: number;
  amountPaid: number;
  deadline: string | null;
  isOverdue: boolean;
  lastPaymentDate: string | null;
  lastPaymentAmount: number | null;
}

export interface OutstandingResponse {
  success: boolean;
  data: OutstandingPayment;
  timestamp: string;
}

// ==================== Dashboard Statistics Types ====================

export interface DashboardStats {
  totalModules: number;
  modulesWithResults: number;
  pendingEvaluations: number;
  averageAttendance: number;
}

export interface StatsResponse {
  success: boolean;
  data: DashboardStats;
  timestamp: string;
}

// ==================== Semester Progress Types ====================

export interface SemesterMilestone {
  name: string;
  date: string;
}

export interface SemesterProgress {
  startDate: string;
  endDate: string;
  currentDate: string;
  daysRemaining: number;
  progressPercentage: number;
  milestones: SemesterMilestone[];
}

export interface SemesterProgressResponse {
  success: boolean;
  data: SemesterProgress;
  timestamp: string;
}

// ==================== Database Query Result Types ====================

export interface StudentInfoQueryResult {
  StudentID: string;
  FirstName: string | null;
  MiddleName: string | null;
  Surname: string | null;
  EmailAddress: string | null;
  PhoneNumber: string | null;
  CourseCode: string | null;
  StudentLevel: string | null;
  StudentSemester: string | null;
  Status: string | null;
  IsActive: number | null;
}

export interface ModuleQueryResult {
  ModuleCode: string | null;
  Status: string | null;
  IsLecturerRated: number | null;
}

export interface ModuleDetailQueryResult {
  ModuleCode: string;
  ModuleName: string | null;
  CreditUnit: number | null;
  ModuleType: string | null;
}

export interface CourseQueryResult {
  CourseCode: string | null;
  CourseName: string | null;
}

export interface AnalysedResultQueryResult {
  EntryID: number;
  StudentID: string | null;
  SemesterCode: string | null;
  CourseCode: string | null;
  CUR: number | null; // Credits Undertaken
  CUE: number | null; // Credits Earned
  WGP: number | null; // Weighted Grade Points
  GPA: number | null;
}

export interface ModuleResultQueryResult {
  StudentID: string | null;
  ModuleCode: string | null;
  StudentGrade: string | null;
  Decision: string | null;
  SemesterCode: string | null;
}

export interface TimetableQueryResult {
  EntryID: number;
  DayName: string | null;
  SemesterCode: string | null;
  StartTime: number | null;
  EndTime: number | null;
  VenueID: number | null;
  ModuleCode: string | null;
  ModuleType: string | null;
}

export interface VenueQueryResult {
  EntryID: number;
  VenueName: string | null;
  BlockID: number | null;
}

export interface AttendanceQueryResult {
  EntryID: number;
  StudentID: string | null;
  ModuleCode: string | null;
  ClassDate: Date;
}

export interface PaymentHistoryQueryResult {
  EntryID: number;
  StudentID: string | null;
  StudentLevel: string | null;
  StudentSemester: string | null;
  AmountPaid: number | null;
  OutStandingAmount: number | null;
  TotalExpectedAmount: number | null;
  SemesterCode: string | null;
  InsertedDate: Date | null;
}
