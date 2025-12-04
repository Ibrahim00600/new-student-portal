/**
 * Attendance API Response Types
 */

export interface AttendanceOverviewResponse {
  overallPercentage: number;
  totalAttended: number;
  totalClasses: number;
  modules: Array<{
    moduleCode: string;
    moduleName: string;
    attended: number;
    total: number;
    percentage: number;
  }>;
  semester: string;
}

export interface AttendanceModuleDetailsResponse {
  moduleCode: string;
  moduleName: string;
  attendance: Array<{
    date: string;
    time: string;
    venue: string;
    marked: boolean;
  }>;
  attended: number;
  total: number;
  percentage: number;
}

export interface ValidateCodeResponse {
  valid: boolean;
  message: string;
  classDetails?: {
    moduleCode: string;
    moduleName: string;
    venue: string;
    time: string;
  };
}

export interface MarkAttendanceResponse {
  success: boolean;
  message: string;
  attendance: {
    moduleCode: string;
    moduleName: string;
    date: string;
    time: string;
    venue: string;
  };
}
