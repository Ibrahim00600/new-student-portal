'use client';

import { useQuery } from '@tanstack/react-query';
import type {
  WeeklyTimetable,
  TimetableClass,
  DayOfWeek,
  CurrentClassInfo,
} from '@/types/timetable';

const STALE_TIME = 10 * 60 * 1000; // 10 minutes - increased for better performance
const CACHE_TIME = 15 * 60 * 1000; // 15 minutes

/**
 * Fetch weekly timetable data with performance optimizations
 */
async function fetchWeeklyTimetable(): Promise<WeeklyTimetable> {
  const response = await fetch('/api/timetable/weekly', {
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
      'Cache-Control': 'max-age=600' // Client-side cache for 10 minutes
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to fetch timetable: ${response.status} ${errorText}`);
  }

  const result = await response.json();
  
  // Validate data structure
  if (!result.success || !result.data) {
    throw new Error('Invalid timetable data received');
  }
  
  return result.data;
}

/**
 * Get current day of the week
 */
function getCurrentDay(): DayOfWeek | null {
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const today = new Date();
  const dayIndex = today.getDay(); // 0 = Sunday, 1 = Monday, etc.

  // Return null for Saturday (6) and Sunday (0)
  if (dayIndex === 0 || dayIndex === 6) {
    return null;
  }

  return days[dayIndex - 1]; // Adjust index (Monday = 0 in our array)
}

/**
 * Get current time in HH:MM format
 */
function getCurrentTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Check if a class is currently ongoing
 */
function isClassOngoing(classInfo: TimetableClass, currentTime: string): boolean {
  return currentTime >= classInfo.startTime && currentTime < classInfo.endTime;
}

/**
 * Calculate minutes until a class starts
 */
function getMinutesUntilClass(classStartTime: string, currentTime: string): number {
  const [startHour, startMin] = classStartTime.split(':').map(Number);
  const [currentHour, currentMin] = currentTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMin;
  const currentMinutes = currentHour * 60 + currentMin;

  return startMinutes - currentMinutes;
}

/**
 * Hook to fetch weekly timetable with performance optimizations
 */
export function useWeeklyTimetable() {
  return useQuery({
    queryKey: ['timetable', 'weekly'],
    queryFn: fetchWeeklyTimetable,
    staleTime: STALE_TIME,
    gcTime: CACHE_TIME,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: 'always',
  });
}

/**
 * Main timetable hook for backward compatibility
 */
export function useTimetable() {
  return useWeeklyTimetable();
}

/**
 * Hook to get current class information
 */
export function useCurrentClass() {
  const { data: weeklyData, isLoading } = useWeeklyTimetable();
  const currentDay = getCurrentDay();
  const currentTime = getCurrentTime();

  if (!weeklyData || !currentDay || isLoading) {
    return {
      isOngoing: false,
      currentClass: null,
      nextClass: null,
      minutesUntilNext: null,
      isLoading,
    };
  }

  const todayClasses = weeklyData[currentDay] || [];

  // Find ongoing class
  const ongoingClass = todayClasses.find((cls) =>
    isClassOngoing(cls, currentTime)
  );

  if (ongoingClass) {
    return {
      isOngoing: true,
      currentClass: ongoingClass,
      nextClass: null,
      minutesUntilNext: null,
      isLoading: false,
    };
  }

  // Find next class
  const upcomingClasses = todayClasses.filter(
    (cls) => cls.startTime > currentTime
  );

  if (upcomingClasses.length > 0) {
    const nextClass = upcomingClasses[0];
    const minutesUntil = getMinutesUntilClass(nextClass.startTime, currentTime);

    return {
      isOngoing: false,
      currentClass: null,
      nextClass,
      minutesUntilNext: minutesUntil,
      isLoading: false,
    };
  }

  return {
    isOngoing: false,
    currentClass: null,
    nextClass: null,
    minutesUntilNext: null,
    isLoading: false,
  };
}

/**
 * Hook to get today's classes
 */
export function useTodayClasses() {
  const { data: weeklyData, isLoading, error } = useWeeklyTimetable();
  const currentDay = getCurrentDay();

  if (!weeklyData || !currentDay) {
    return {
      classes: [],
      isLoading,
      error,
      hasClasses: false,
    };
  }

  const todayClasses = weeklyData[currentDay] || [];

  return {
    classes: todayClasses,
    isLoading,
    error,
    hasClasses: todayClasses.length > 0,
  };
}

/**
 * Hook to get classes for a specific day
 */
export function useDayClasses(day: DayOfWeek) {
  const { data: weeklyData, isLoading, error } = useWeeklyTimetable();

  if (!weeklyData) {
    return {
      classes: [],
      isLoading,
      error,
      hasClasses: false,
    };
  }

  const dayClasses = weeklyData[day] || [];

  return {
    classes: dayClasses,
    isLoading,
    error,
    hasClasses: dayClasses.length > 0,
  };
}

/**
 * Hook to check if a class is currently active
 */
export function useIsClassActive(classInfo: TimetableClass) {
  const currentDay = getCurrentDay();
  const currentTime = getCurrentTime();

  const isToday = currentDay === classInfo.day;
  const isOngoing = isToday && isClassOngoing(classInfo, currentTime);

  return {
    isActive: isOngoing,
    isToday,
  };
}

/**
 * Hook to get timetable statistics
 */
export function useTimetableStats() {
  const { data: weeklyData, isLoading } = useWeeklyTimetable();

  if (!weeklyData || isLoading) {
    return {
      totalClasses: 0,
      classesPerDay: {
        Monday: 0,
        Tuesday: 0,
        Wednesday: 0,
        Thursday: 0,
        Friday: 0,
      },
      busiestDay: null as DayOfWeek | null,
      uniqueModules: 0,
      isLoading,
    };
  }

  const classesPerDay = {
    Monday: weeklyData.Monday.length,
    Tuesday: weeklyData.Tuesday.length,
    Wednesday: weeklyData.Wednesday.length,
    Thursday: weeklyData.Thursday.length,
    Friday: weeklyData.Friday.length,
  };

  const totalClasses = Object.values(classesPerDay).reduce((sum, count) => sum + count, 0);

  // Find busiest day
  let busiestDay: DayOfWeek | null = null;
  let maxClasses = 0;

  Object.entries(classesPerDay).forEach(([day, count]) => {
    if (count > maxClasses) {
      maxClasses = count;
      busiestDay = day as DayOfWeek;
    }
  });

  // Count unique modules
  const allClasses = [
    ...weeklyData.Monday,
    ...weeklyData.Tuesday,
    ...weeklyData.Wednesday,
    ...weeklyData.Thursday,
    ...weeklyData.Friday,
  ];

  const uniqueModules = new Set(allClasses.map((cls) => cls.moduleCode)).size;

  return {
    totalClasses,
    classesPerDay,
    busiestDay,
    uniqueModules,
    isLoading: false,
  };
}

/**
 * Hook to export timetable to calendar
 */
export function useExportTimetable() {
  const exportToCalendar = async () => {
    try {
      const response = await fetch('/api/timetable/export', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to export timetable');
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
      const filename = filenameMatch ? filenameMatch[1] : 'timetable.ics';

      // Download file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { success: true };
    } catch (error) {
      console.error('Export failed:', error);
      return { success: false, error };
    }
  };

  return { exportToCalendar };
}

/**
 * Hook to get time slots for grid display (8 AM to 6 PM)
 */
export function useTimeSlots() {
  const timeSlots = [];

  for (let hour = 8; hour <= 18; hour++) {
    timeSlots.push({
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
    });
  }

  return timeSlots;
}

/**
 * Hook to get all days with classes
 */
export function useDaysWithClasses() {
  const { data: weeklyData, isLoading } = useWeeklyTimetable();

  if (!weeklyData || isLoading) {
    return {
      days: [] as DayOfWeek[],
      isLoading,
    };
  }

  const days: DayOfWeek[] = [];
  const allDays: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  allDays.forEach((day) => {
    if (weeklyData[day] && weeklyData[day].length > 0) {
      days.push(day);
    }
  });

  return {
    days,
    isLoading: false,
  };
}
