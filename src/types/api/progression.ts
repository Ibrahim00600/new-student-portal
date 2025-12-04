/**
 * API Types for Progression Complaint Module
 * Module 13: Progression Complaint Module
 */

// ============================================
// Request Types
// ============================================

export interface ProgressionComplaintRequest {
  requestedLevel: number;
  requestedSemester: number;
  reason: string;
  supportingDocument?: File;
}

// ============================================
// Response Types
// ============================================

export interface FailedModuleInfo {
  moduleCode: string;
  moduleName: string;
  semester: number;
  level: number;
  grade: string;
  decision: string;
}

export interface ProgressionComplaintInfo {
  entryId: number;
  studentId: string;
  currentLevel: number;
  currentSemester: number;
  requestedLevel: number;
  requestedSemester: number;
  reason: string;
  supportingDocPath: string | null;
  status: 'Applied' | 'Approved' | 'Rejected';
  adminRemarks: string | null;
  dateSubmitted: string;
}

export interface ProgressionComplaintSubmitResponse {
  entryId: number;
  message: string;
}

// ============================================
// Validation Types
// ============================================

export interface ProgressionComplaintValidationError {
  field: string;
  message: string;
}
