/**
 * Attendance Module Types
 * Defines all TypeScript interfaces and types for the Attendance module
 */

/**
 * Overall attendance overview data for a student
 */
export interface AttendanceOverview {
  studentId: string;
  semester: string;
  overallPercentage: number;
  totalClassesAttended: number;
  totalClassesHeld: number;
  moduleAttendance: ModuleAttendance[];
  hasLowAttendance: boolean; // true if < 75%
}

/**
 * Attendance data for a specific module
 */
export interface ModuleAttendance {
  moduleCode: string;
  moduleName: string;
  classesAttended: number;
  totalClasses: number;
  percentage: number;
  status: 'excellent' | 'good' | 'warning' | 'critical'; // Based on percentage
  lastMarked?: string; // ISO date string
}

/**
 * Detailed attendance record for a specific class session
 */
export interface AttendanceRecord {
  id: string;
  moduleCode: string;
  moduleName: string;
  date: string; // ISO date string
  time: string;
  venue: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  markedAt?: string; // ISO date string
  markedBy?: string; // Lecturer name
}

/**
 * Request payload for marking attendance
 */
export interface MarkAttendanceRequest {
  code: string; // QR code or manual code
  location?: {
    latitude: number;
    longitude: number;
  };
  timestamp: string; // ISO date string
}

/**
 * Response after marking attendance
 */
export interface MarkAttendanceResponse {
  success: boolean;
  message: string;
  attendance?: {
    moduleCode: string;
    moduleName: string;
    date: string;
    time: string;
    venue: string;
  };
}

/**
 * Recent attendance list item
 */
export interface RecentAttendance {
  id: string;
  moduleCode: string;
  moduleName: string;
  date: string; // ISO date string
  time: string;
  status: 'present' | 'late';
}

/**
 * Attendance validation response
 */
export interface ValidateAttendanceCodeResponse {
  valid: boolean;
  message?: string;
  sessionDetails?: {
    moduleCode: string;
    moduleName: string;
    venue: string;
    startTime: string;
    endTime: string;
  };
}

/**
 * Attendance chart data point
 */
export interface AttendanceChartData {
  moduleCode: string;
  moduleName: string;
  percentage: number;
  attended: number;
  total: number;
}

/**
 * Attendance filter options
 */
export interface AttendanceFilters {
  semester?: string;
  moduleCode?: string;
  status?: 'present' | 'absent' | 'late' | 'excused';
  dateFrom?: string;
  dateTo?: string;
}

/**
 * Attendance status thresholds
 */
export const ATTENDANCE_THRESHOLDS = {
  EXCELLENT: 90,
  GOOD: 75,
  WARNING: 60,
  CRITICAL: 0,
} as const;

/**
 * Helper function to determine attendance status based on percentage
 */
export function getAttendanceStatus(percentage: number): 'excellent' | 'good' | 'warning' | 'critical' {
  if (percentage >= ATTENDANCE_THRESHOLDS.EXCELLENT) return 'excellent';
  if (percentage >= ATTENDANCE_THRESHOLDS.GOOD) return 'good';
  if (percentage >= ATTENDANCE_THRESHOLDS.WARNING) return 'warning';
  return 'critical';
}

/**
 * Helper function to get color for attendance status
 */
export function getAttendanceColor(percentage: number): string {
  const status = getAttendanceStatus(percentage);
  switch (status) {
    case 'excellent':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'good':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'warning':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'critical':
      return 'text-red-600 bg-red-50 border-red-200';
  }
}

/**
 * Helper function to get badge color for attendance status
 */
export function getAttendanceBadgeColor(percentage: number): 'default' | 'secondary' | 'destructive' | 'outline' {
  const status = getAttendanceStatus(percentage);
  switch (status) {
    case 'excellent':
    case 'good':
      return 'default';
    case 'warning':
      return 'secondary';
    case 'critical':
      return 'destructive';
  }
}
