/**
 * API Types for Thesis Module
 * Module 11: My Thesis Module
 */

// ============================================
// Request Types
// ============================================

export interface ThesisSubmitRequest {
  thesisTitle: string;
  supervisor1: string;
  supervisor2?: string;
  supervisor3?: string;
  externalExaminer?: string;
}

export interface ThesisUploadRequest {
  entryId: number;
  file: File;
}

// ============================================
// Response Types
// ============================================

export interface SupervisorInfo {
  staffId: string;
  title: string;
  firstName: string;
  surname: string;
  email: string;
  department: string;
  fullName: string;
}

export interface ThesisSubmissionResponse {
  entryId: number;
  studentId: string;
  thesisTitle: string;
  supervisor1: string;
  supervisor2: string | null;
  supervisor3: string | null;
  externalExaminer: string | null;
  thesisFilePath: string | null;
  plagiarismReportPath: string | null;
  status: string;
  dateSubmitted: string;
}

export interface ThesisStatusResponse {
  hasSubmission: boolean;
  submission?: {
    entryId: number;
    thesisTitle: string;
    supervisor1: {
      staffId: string;
      name: string;
      email: string;
    };
    supervisor2?: {
      staffId: string;
      name: string;
      email: string;
    };
    supervisor3?: {
      staffId: string;
      name: string;
      email: string;
    };
    externalExaminer: string | null;
    thesisFilePath: string | null;
    plagiarismReportPath: string | null;
    status: string;
    dateSubmitted: string;
  };
}

// ============================================
// Validation Types
// ============================================

export interface ThesisValidationError {
  field: string;
  message: string;
}
