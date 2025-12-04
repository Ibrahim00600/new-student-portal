// ============================================
// Student Management Types
// ============================================

export interface Student {
  StudentID: string;
  Title: string;
  FirstName: string;
  MiddleName?: string;
  LastName: string;
  Gender: 'Male' | 'Female';
  DateOfBirth: Date | string;
  Email: string;
  PhoneNumber: string;
  CourseCode: string;
  Level: number;
  Semester: number;
  Duration: number;
  Session: string;
  EntryMode: string;
  PassportPath?: string;
  Status: 'Active' | 'Inactive' | 'Deferred' | 'Graduated';
  Password: string;
  DateRegistered: Date | string;
}

export interface Module {
  ModuleCode: string;
  ModuleName: string;
  ModuleCredit: number;
  ModuleType: 'Core' | 'Elective';
  Level: number;
  Semester: number;
  Description?: string;
}

export interface RegisteredModule {
  EntryID: number;
  StudentID: string;
  ModuleCode: string;
  Session: string;
  Level: number;
  Semester: number;
  Status: 'Fresh' | 'RM'; // Fresh or Re-Module
  RegistrationDate: Date | string;
  IsLecturerRated: boolean;
}

export interface ModuleResult {
  EntryID: number;
  StudentID: string;
  ModuleCode: string;
  Session: string;
  Semester: number;
  CA: number;
  Exam: number;
  Total: number;
  Grade: string;
  GradePoint: number;
  Decision: 'Pass' | 'Fail';
  DateEntered: Date | string;
}

export interface AnalysedResult {
  EntryID: number;
  StudentID: string;
  Session: string;
  Semester: number;
  Level: number;
  TotalCreditLoad: number;
  TotalGradePoint: number;
  GPA: number;
  CGPA: number;
  TotalCreditCompleted: number;
  DateAnalysed: Date | string;
}

// ============================================
// Registration Types
// ============================================

export interface RegistrationSettings {
  EntryID: number;
  MinCreditLoad: number;
  MaxCreditLoad: number;
  SpilloverCreditLoad: number;
  RegistrationStartDate: Date | string;
  RegistrationEndDate: Date | string;
  Session: string;
  Semester: number;
  IsActive: boolean;
}

export interface RegistrationComplaint {
  EntryID: number;
  StudentID: string;
  ComplaintType: string;
  ModuleCode?: string;
  Description: string;
  Status: 'Applied' | 'Approved' | 'Rejected';
  AdminRemarks?: string;
  DateSubmitted: Date | string;
  DateProcessed?: Date | string;
}

export interface DefermentApplication {
  EntryID: number;
  StudentID: string;
  Session: string;
  Semester: number;
  Reason: string;
  SupportingDocPath?: string;
  Status: 'Applied' | 'Approved' | 'Rejected';
  AdminRemarks?: string;
  DateSubmitted: Date | string;
  DateProcessed?: Date | string;
}

// ============================================
// Attendance Types
// ============================================

export interface Attendance {
  EntryID: number;
  StudentID: string;
  ModuleCode: string;
  AttendanceDate: Date | string;
  TimeMarked: string;
  CodeUsed: string;
  Status: 'Present' | 'Absent';
}

export interface AttendanceCode {
  EntryID: number;
  ModuleCode: string;
  Code: string;
  GeneratedDate: Date | string;
  ExpiryTime: Date | string;
  IsUsed: boolean;
  IsActive: boolean;
}

// ============================================
// Assessment Types
// ============================================

export interface CAScore {
  EntryID: number;
  StudentID: string;
  ModuleCode: string;
  CAComponent: string;
  ScoreObtained: number;
  MaxScore: number;
  PercentageWeight: number;
  DateEntered: Date | string;
}

export interface AssessmentComplaint {
  EntryID: number;
  StudentID: string;
  ModuleCode: string;
  Semester: number;
  ComplaintType: string;
  Description: string;
  Status: 'Applied' | 'Approved' | 'Rejected';
  AdminResponse?: string;
  DateSubmitted: Date | string;
}

// ============================================
// Payment Types
// ============================================

export interface Payment {
  EntryID: number;
  StudentID: string;
  PaymentReference: string;
  Amount: number;
  PaymentMethod: string;
  PaymentFor: string;
  Session: string;
  Semester: number;
  Status: 'Pending' | 'Verified' | 'Rejected';
  ProofPath?: string;
  DateSubmitted: Date | string;
  DateVerified?: Date | string;
}

export interface PaymentHistory {
  EntryID: number;
  StudentID: string;
  PaymentReference: string;
  AmountPaid: number;
  PaymentDate: Date | string;
  Description: string;
  OutstandingBalance: number;
  PaymentMethod: string;
  Status: string;
}

export interface PaymentRollover {
  EntryID: number;
  StudentID: string;
  OriginalPaymentID: number;
  FromSession: string;
  ToSession: string;
  Amount: number;
  Reason: string;
  Status: 'Applied' | 'Approved' | 'Rejected';
  AdminRemarks?: string;
  DateSubmitted: Date | string;
}

// ============================================
// Timetable Types
// ============================================

export interface Timetable {
  EntryID: number;
  ModuleCode: string;
  Day: string;
  StartTime: string;
  EndTime: string;
  Venue: string;
  LecturerID: string;
  Session: string;
  Semester: number;
  ClassType: 'Lecture' | 'Tutorial' | 'Lab';
}

export interface ExamTimetable {
  EntryID: number;
  ModuleCode: string;
  ExamDate: Date | string;
  StartTime: string;
  EndTime: string;
  Venue: string;
  Campus: string;
  Block: string;
  Session: string;
  Semester: number;
}

// ============================================
// Hostel Types
// ============================================

export interface Hostel {
  HostelID: string;
  HostelName: string;
  Gender: 'Male' | 'Female';
  ManagerName: string;
  ManagerPhone: string;
  TotalCapacity: number;
  AvailableBeds: number;
}

export interface HostelRoom {
  RoomID: string;
  HostelID: string;
  Floor: number;
  RoomNumber: string;
  Capacity: number;
}

export interface HostelBed {
  BedID: string;
  RoomID: string;
  BedNumber: string;
  Status: 'Available' | 'Reserved' | 'Occupied';
}

export interface HostelReservation {
  EntryID: number;
  StudentID: string;
  HostelID: string;
  RoomID: string;
  BedID: string;
  Session: string;
  Semester: number;
  ReservationDate: Date | string;
  Status: 'Active' | 'Cancelled';
}

// ============================================
// Internship Types
// ============================================

export interface InternshipApplication {
  EntryID: number;
  StudentID: string;
  CompanyName: string;
  CompanyAddress: string;
  CompanyState: string;
  SupervisorName?: string;
  SupervisorPhone?: string;
  AcceptanceDocPath?: string;
  Status: 'Applied' | 'Approved' | 'Rejected';
  InternshipLetterPath?: string;
  DateSubmitted: Date | string;
  DateApproved?: Date | string;
}

// ============================================
// Thesis Types
// ============================================

export interface Thesis {
  EntryID: number;
  StudentID: string;
  ThesisTitle: string;
  Supervisor1: string;
  Supervisor2?: string;
  Supervisor3?: string;
  ExternalExaminer?: string;
  ThesisFilePath?: string;
  PlagiarismReportPath?: string;
  Status: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
  DateSubmitted: Date | string;
}

// ============================================
// Service Desk Types
// ============================================

export interface ServiceTicket {
  EntryID: number;
  StudentID: string;
  TicketNumber: string;
  ComplaintType: string;
  Title: string;
  Description: string;
  Priority: 'Low' | 'Medium' | 'High';
  Status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  AttachmentPath?: string;
  AdminResponse?: string;
  DateSubmitted: Date | string;
  DateResolved?: Date | string;
}

// ============================================
// Course & Academic Types
// ============================================

export interface Course {
  CourseCode: string;
  CourseName: string;
  Duration: number;
  DurationType: 'Years' | 'Semesters';
  Department: string;
  Faculty: string;
}

export interface ChangeOfCourse {
  EntryID: number;
  StudentID: string;
  CurrentCourse: string;
  RequestedCourse: string;
  Reason: string;
  ParentName: string;
  ParentPhone: string;
  ParentEmail: string;
  Status: 'Applied' | 'Admin Approved' | 'Student Accepted' | 'Student Rejected' | 'Rejected';
  AdminRemarks?: string;
  DateSubmitted: Date | string;
  DateProcessed?: Date | string;
}

// ============================================
// Transcript Types
// ============================================

export interface TranscriptRequest {
  EntryID: number;
  StudentID: string;
  ApplicationType: 'Official' | 'Unofficial';
  InstitutionName: string;
  InstitutionEmail: string;
  InstitutionPhone: string;
  InstitutionAddress: string;
  ReceiptPath?: string;
  Status: 'Applied' | 'Processing' | 'Completed' | 'Rejected';
  TrackingNumber?: string;
  DateSubmitted: Date | string;
  DateCompleted?: Date | string;
}

// ============================================
// Progression Types
// ============================================

export interface ProgressionComplaint {
  EntryID: number;
  StudentID: string;
  CurrentLevel: number;
  CurrentSemester: number;
  RequestedLevel: number;
  RequestedSemester: number;
  Reason: string;
  SupportingDocPath?: string;
  Status: 'Applied' | 'Approved' | 'Rejected';
  AdminRemarks?: string;
  DateSubmitted: Date | string;
}

// ============================================
// Staff Evaluation Types
// ============================================

export interface StaffReview {
  EntryID: number;
  StudentID: string;
  ModuleCode: string;
  LecturerID: string;
  Session: string;
  Semester: number;
  Q1?: number;
  Q2?: number;
  Q3?: number;
  Q4?: number;
  Q5?: number;
  Q6?: number;
  Q7?: number;
  Q8?: number;
  Q9?: number;
  Q10?: number;
  Q11?: number;
  Q12?: number;
  Q13?: number;
  Q14?: number;
  Q15?: number;
  Q16?: number;
  Q17?: number;
  Q18?: number;
  Q19?: number;
  Q20?: number;
  Q21?: number;
  Q22?: number;
  Q23?: number;
  Q24?: number;
  Q25?: number;
  Q26?: number;
  Q27?: number;
  Q28?: number;
  Q29?: number;
  Q30?: number;
  Q31?: number;
  Q32?: number;
  Q33?: number;
  Q34?: number;
  AdditionalComments?: string;
  DateSubmitted: Date | string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================
// Form Types
// ============================================

export interface LoginFormData {
  identifier: string; // StudentID or Email
  password: string;
  rememberMe?: boolean;
}

export interface ResetPasswordFormData {
  token: string;
  newPassword: string;
  confirmPassword: string;
}
