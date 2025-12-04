/**
 * API Types for Change of Course Module
 * Module 12: Change of Course Module
 */

// ============================================
// Request Types
// ============================================

export interface ChangeOfCourseRequest {
  requestedCourse: string;
  reason: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
}

export interface ChangeOfCourseActionRequest {
  entryId: number;
}

// ============================================
// Response Types
// ============================================

export interface CourseInfo {
  courseCode: string;
  courseName: string;
  duration: number;
  durationType: string;
  department: string;
  faculty: string;
}

export interface ChangeOfCourseStatusResponse {
  hasApplication: boolean;
  application?: {
    entryId: number;
    studentId: string;
    currentCourse: {
      code: string;
      name: string;
    };
    requestedCourse: {
      code: string;
      name: string;
    };
    reason: string;
    parentName: string;
    parentPhone: string;
    parentEmail: string;
    status: 'Applied' | 'Admin Approved' | 'Student Accepted' | 'Student Rejected' | 'Rejected';
    adminRemarks: string | null;
    dateSubmitted: string;
    dateProcessed: string | null;
  };
}

export interface ChangeOfCourseApplicationResponse {
  entryId: number;
  message: string;
}

// ============================================
// Validation Types
// ============================================

export interface ChangeOfCourseValidationError {
  field: string;
  message: string;
}
