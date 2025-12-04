'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type {
  AttendanceOverview,
  ModuleAttendance,
  AttendanceRecord,
  MarkAttendanceRequest,
  MarkAttendanceResponse,
  ValidateAttendanceCodeResponse,
  RecentAttendance,
} from '@/types/attendance';

const STALE_TIME = 4 * 60 * 1000; // 4 minutes

/**
 * Fetch attendance overview data for current semester
 */
async function fetchAttendanceOverview(semester?: string): Promise<AttendanceOverview> {
  const url = semester
    ? `/api/attendance/overview?semester=${encodeURIComponent(semester)}`
    : '/api/attendance/overview';

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch attendance overview');
  }

  const result = await response.json();

  // Transform API response to match AttendanceOverview interface
  if (result.success && result.data) {
    const apiData = result.data;
    return {
      studentId: '', // Not returned by API
      semester: apiData.semester || '',
      overallPercentage: apiData.overallPercentage || 0,
      totalClassesAttended: apiData.totalAttended || 0,
      totalClassesHeld: apiData.totalClasses || 0,
      moduleAttendance: (apiData.modules || []).map((mod: any) => ({
        moduleCode: mod.moduleCode,
        moduleName: mod.moduleName,
        classesAttended: mod.attended,
        totalClasses: mod.total,
        percentage: mod.percentage,
        status: getStatusFromPercentage(mod.percentage),
      })),
      hasLowAttendance: (apiData.overallPercentage || 0) < 75,
    };
  }

  throw new Error('Invalid API response');
}

/**
 * Helper to determine status from percentage
 */
function getStatusFromPercentage(percentage: number): 'excellent' | 'good' | 'warning' | 'critical' {
  if (percentage >= 90) return 'excellent';
  if (percentage >= 75) return 'good';
  if (percentage >= 60) return 'warning';
  return 'critical';
}

/**
 * Fetch detailed attendance records for a specific module
 */
async function fetchModuleAttendance(moduleCode: string, semester?: string): Promise<any> {
  const url = semester
    ? `/api/attendance/module/${encodeURIComponent(moduleCode)}?semester=${encodeURIComponent(semester)}`
    : `/api/attendance/module/${encodeURIComponent(moduleCode)}`;

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch module attendance');
  }

  const result = await response.json();

  // Transform API response to match component expectations
  if (result.success && result.data) {
    const apiData = result.data;
    return {
      moduleCode: apiData.moduleCode,
      moduleName: apiData.moduleName,
      classesAttended: apiData.attended || 0,
      totalClasses: apiData.total || 0,
      percentage: apiData.percentage || 0,
      records: (apiData.attendance || []).map((record: any) => ({
        classDate: record.date,
        classTime: record.time,
        venue: record.venue,
        attended: record.marked,
      })),
    };
  }

  throw new Error('Invalid API response');
}

/**
 * Validate attendance code before marking
 */
async function validateAttendanceCode(code: string): Promise<ValidateAttendanceCodeResponse> {
  const response = await fetch('/api/attendance/validate-code', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    throw new Error('Failed to validate attendance code');
  }

  return response.json();
}

/**
 * Mark attendance for a class session
 */
async function markAttendance(data: MarkAttendanceRequest): Promise<MarkAttendanceResponse> {
  const response = await fetch('/api/attendance/mark', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to mark attendance');
  }

  const result = await response.json();

  // Transform API response
  if (result.success && result.data) {
    return result.data;
  }

  throw new Error('Invalid API response');
}

/**
 * Fetch recent attendance records
 */
async function fetchRecentAttendance(): Promise<RecentAttendance[]> {
  const response = await fetch('/api/attendance/recent', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch recent attendance');
  }

  const result = await response.json();

  // Transform API response
  if (result.success && result.data) {
    return result.data;
  }

  return [];
}

/**
 * Hook to fetch attendance overview
 */
export function useAttendanceOverview(semester?: string) {
  return useQuery({
    queryKey: ['attendance', 'overview', semester],
    queryFn: () => fetchAttendanceOverview(semester),
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to fetch detailed attendance for a specific module
 */
export function useModuleAttendance(moduleCode: string, semester?: string) {
  return useQuery({
    queryKey: ['attendance', 'module', moduleCode, semester],
    queryFn: () => fetchModuleAttendance(moduleCode, semester),
    staleTime: STALE_TIME,
    enabled: !!moduleCode, // Only fetch if moduleCode is provided
    retry: 2,
  });
}

/**
 * Hook to fetch recent attendance records
 */
export function useRecentAttendance() {
  return useQuery({
    queryKey: ['attendance', 'recent'],
    queryFn: fetchRecentAttendance,
    staleTime: STALE_TIME,
    refetchInterval: 60000, // Refetch every minute
  });
}

/**
 * Hook to validate attendance code
 */
export function useValidateAttendanceCode() {
  return useMutation({
    mutationFn: validateAttendanceCode,
    onError: (error: Error) => {
      toast.error(error.message || 'Invalid attendance code');
    },
  });
}

/**
 * Hook to mark attendance
 */
export function useMarkAttendance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAttendance,
    onSuccess: (data) => {
      // Invalidate and refetch attendance queries
      queryClient.invalidateQueries({ queryKey: ['attendance'] });

      toast.success(data.message || 'Attendance marked successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to mark attendance');
    },
  });
}

/**
 * Hook to get attendance statistics
 */
export function useAttendanceStats(semester?: string) {
  const { data, isLoading, error } = useAttendanceOverview(semester);

  return {
    overallPercentage: data?.overallPercentage ?? 0,
    totalAttended: data?.totalClassesAttended ?? 0,
    totalClasses: data?.totalClassesHeld ?? 0,
    hasLowAttendance: data?.hasLowAttendance ?? false,
    moduleCount: data?.moduleAttendance?.length ?? 0,
    isLoading,
    error,
  };
}

/**
 * Helper hook to check if student can mark attendance at current location
 */
export function useLocationPermission() {
  const checkPermission = async (): Promise<boolean> => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return false;
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        });
      });

      return true;
    } catch (error) {
      toast.error('Location access denied. Please enable location services.');
      return false;
    }
  };

  return { checkPermission };
}

/**
 * Helper hook to get current location
 */
export function useCurrentLocation() {
  const getLocation = async (): Promise<{ latitude: number; longitude: number } | null> => {
    if (!navigator.geolocation) {
      return null;
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  };

  return { getLocation };
}

/**
 * Fetch available semesters for attendance
 */
async function fetchAttendanceSemesters(): Promise<Array<{ code: string; name: string; startDate?: string; endDate?: string }>> {
  const response = await fetch('/api/attendance/semesters', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch attendance semesters');
  }

  const result = await response.json();
  return result.data || [];
}

/**
 * Hook to fetch available semesters for attendance
 */
export function useAttendanceSemesters() {
  return useQuery({
    queryKey: ['attendance', 'semesters'],
    queryFn: fetchAttendanceSemesters,
    staleTime: STALE_TIME,
    retry: 2,
  });
}
