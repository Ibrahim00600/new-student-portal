/**
 * TypeScript Type Definitions for Timetable Module
 *
 * Defines all interfaces and types for the timetable system.
 * Ensures type safety across the timetable feature.
 */

// ==================== Timetable Class Types ====================

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export type ClassType = 'Lecture' | 'Tutorial' | 'Lab' | 'Practical' | 'Seminar';

export interface TimetableClass {
  moduleCode: string;
  moduleName: string;
  startTime: string; // Format: "HH:MM" (e.g., "08:00", "14:30")
  endTime: string;   // Format: "HH:MM"
  venue: string;
  lecturer: string | null;
  day: DayOfWeek;
  type: ClassType | string;
  color?: string; // Color for visual display (generated from module code)
}

export interface WeeklyTimetable {
  Monday: TimetableClass[];
  Tuesday: TimetableClass[];
  Wednesday: TimetableClass[];
  Thursday: TimetableClass[];
  Friday: TimetableClass[];
}

// ==================== API Response Types ====================

export interface WeeklyTimetableResponse {
  success: boolean;
  data: WeeklyTimetable;
  timestamp: string;
}

export interface TimetableExportResponse {
  success: boolean;
  data: {
    icsContent: string;
    filename: string;
  };
  timestamp: string;
}

// ==================== Time Slot Configuration ====================

export interface TimeSlot {
  hour: number;
  label: string; // e.g., "08:00", "09:00"
}

// ==================== Component Props Types ====================

export interface TimetableCardProps {
  classInfo: TimetableClass;
  isCurrentClass?: boolean;
  onClick?: () => void;
}

export interface TimetableGridProps {
  weeklyData: WeeklyTimetable;
  currentDay?: DayOfWeek | null;
  currentTime?: string | null;
}

export interface DayColumnProps {
  day: DayOfWeek;
  classes: TimetableClass[];
  isToday: boolean;
  currentTime?: string | null;
}

export interface TimeSlotHeaderProps {
  timeSlots: TimeSlot[];
}

export interface MobileListViewProps {
  weeklyData: WeeklyTimetable;
  currentDay?: DayOfWeek | null;
}

// ==================== Utility Types ====================

export interface ClassTimeInfo {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  durationMinutes: number;
}

export interface CurrentClassInfo {
  isOngoing: boolean;
  currentClass: TimetableClass | null;
  nextClass: TimetableClass | null;
  minutesUntilNext: number | null;
}

// ==================== Database Query Result Types ====================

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

export interface ModuleQueryResult {
  ModuleCode: string;
  ModuleName: string | null;
  CreditUnit: number | null;
}

export interface LecturerQueryResult {
  StaffID: string;
  StaffName: string | null;
  TimetableID: number | null;
}
