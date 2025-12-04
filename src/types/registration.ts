/**
 * Registration Module Types
 *
 * TypeScript interfaces for all registration-related entities
 */

// Module Types
export interface Module {
  code: string;
  name: string;
  credits: number;
  type: 'Core' | 'Elective';
  lecturer: string;
  lecturerEmail?: string;
  semester: string;
  department?: string;
  description?: string;
  prerequisites?: string[];
}

export interface RegisteredModule extends Module {
  registrationId: string;
  status: 'Fresh' | 'RM' | 'Spillover';
  registrationDate: string;
}

// Registration Settings
export interface RegistrationSettings {
  minCredits: number;
  maxCredits: number;
  spilloverMaxCredits: number;
  registrationStart: string;
  registrationEnd: string;
  addDropStart: string;
  addDropEnd: string;
  evaluationStart: string;
  evaluationEnd: string;
  defermentDeadline: string;
  currentSemester: string;
  currentSession: string;
}

// Registration Period Status
export type RegistrationPeriodStatus = 'Not Started' | 'Open' | 'Closed' | 'Expired';

export interface RegistrationPeriod {
  name: string;
  startDate: string;
  endDate: string;
  status: RegistrationPeriodStatus;
  daysRemaining: number;
}

// Timetable and Conflicts
export interface TimetableSlot {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  venue?: string;
  type?: 'Lecture' | 'Tutorial' | 'Practical';
}

export interface ModuleTimetable extends TimetableSlot {
  moduleCode: string;
  moduleName: string;
}

export interface TimetableConflict {
  module1: string;
  module2: string;
  day: string;
  timeSlot: string;
  details: string;
}

// Student Registration Info
export interface StudentRegistrationInfo {
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  course: string;
  level: string;
  semester: string;
  currentCredits: number;
  isFinanciallyCleared: boolean;
  canRegister: boolean;
  registrationStatus: 'Not Registered' | 'Pending' | 'Approved' | 'Rejected';
}

// Registration Request/Response
export interface ModuleRegistrationRequest {
  studentId: string;
  semester: string;
  freshModules: string[];
  carryOverModules: string[];
  totalCredits: number;
}

export interface ModuleRegistrationResponse {
  success: boolean;
  message: string;
  registrationId?: string;
  registeredModules?: RegisteredModule[];
}

// Add/Drop
export interface AddDropAction {
  id: string;
  moduleCode: string;
  moduleName: string;
  action: 'Add' | 'Drop';
  timestamp: string;
  credits: number;
  status: 'Pending' | 'Completed' | 'Failed';
}

// Deferment
export interface DefermentApplication {
  id: string;
  studentId: string;
  semester: string;
  reason: string;
  supportingDocument?: string;
  documentName?: string;
  status: 'Applied' | 'Under Review' | 'Approved' | 'Rejected';
  applicationDate: string;
  reviewedDate?: string;
  adminRemarks?: string;
  reviewedBy?: string;
}

export interface DefermentRequest {
  studentId: string;
  semester: string;
  reason: string;
  acceptedTerms: boolean;
  supportingDocument?: File;
}

// Module Evaluation
export interface EvaluationQuestion {
  id: number;
  text: string;
  category: 'Teaching Quality' | 'Course Content' | 'Assessment' | 'Resources' | 'General';
  required: boolean;
}

export interface ModuleEvaluation {
  moduleCode: string;
  moduleName: string;
  lecturer: string;
  semester: string;
  isEvaluated: boolean;
  evaluationDate?: string;
}

export interface EvaluationSubmission {
  studentId: string;
  moduleCode: string;
  semester: string;
  ratings: number[]; // 34 ratings (1-5)
  comments?: string;
}

export interface EvaluationResponse {
  success: boolean;
  message: string;
}

// Registration Complaint
export interface RegistrationComplaint {
  id: string;
  studentId: string;
  type: string;
  moduleCode?: string;
  moduleName?: string;
  description: string;
  status: 'Applied' | 'Under Review' | 'Resolved' | 'Rejected';
  submissionDate: string;
  lastUpdated: string;
  adminResponse?: string;
  respondedBy?: string;
  responseDate?: string;
  timeline?: ComplaintTimelineItem[];
}

export interface ComplaintTimelineItem {
  status: string;
  date: string;
  remarks?: string;
  user?: string;
}

export interface ComplaintSubmission {
  studentId: string;
  type: string;
  moduleCode?: string;
  description: string;
}

export const COMPLAINT_TYPES = [
  'Late Registration',
  'Wrong Module Registered',
  'Missing Module',
  'Timetable Conflict',
  'System Error',
  'Credit Load Issue',
  'Other',
] as const;

export type ComplaintType = typeof COMPLAINT_TYPES[number];

// Registration Summary
export interface RegistrationSummary {
  studentId: string;
  studentName: string;
  studentPhoto?: string;
  course: string;
  level: string;
  semester: string;
  session: string;
  registrationDate: string;
  modules: RegisteredModule[];
  totalCredits: number;
  registrationStatus: string;
  qrCode?: string;
}

// Credit Load Status
export interface CreditLoadStatus {
  current: number;
  minimum: number;
  maximum: number;
  isValid: boolean;
  status: 'Below Minimum' | 'Valid' | 'Above Maximum';
  message: string;
}

// Module Search/Filter
export interface ModuleFilter {
  searchQuery: string;
  type?: 'Core' | 'Elective' | 'All';
  department?: string;
  semester?: string;
  level?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
