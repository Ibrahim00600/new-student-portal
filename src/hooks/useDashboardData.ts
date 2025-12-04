'use client';

import { useQuery } from '@tanstack/react-query';
import { instantFetch } from '@/lib/performance/instant-api';
import type { DashboardData, GPAData, TimetableEntry, DashboardStats } from '@/types/dashboard';

const STALE_TIME = 30 * 60 * 1000; // 30 minutes for ultra-fast caching

async function fetchDashboardData(): Promise<DashboardData> {
  console.log('⚡ Fetching dashboard data with instant cache...');
  const result = await instantFetch('/api/dashboard/data');
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch dashboard data');
  }
  return result.data;
}

async function fetchGPAData(): Promise<GPAData> {
  console.log('⚡ Fetching GPA data with instant cache...');
  const result = await instantFetch('/api/dashboard/gpa');
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch GPA data');
  }
  const apiData = result.data;
  
  // Transform API response to match GPAData interface
  return {
    currentGPA: apiData.currentSemester?.gpa || 0,
    cgpa: apiData.cumulativeGPA || 0,
    creditsCompleted: apiData.totalCredits || 0,
    creditsTotal: 120, // Default total credits for degree program
    creditsRemaining: 120 - (apiData.totalCredits || 0),
    semesterGPAs: apiData.semesterHistory?.map((sem: any) => ({
      semester: sem.semester,
      gpa: sem.gpa
    })) || []
  };
}

async function fetchTimetable(): Promise<TimetableEntry[]> {
  console.log('⚡ Fetching timetable with instant cache...');
  const result = await instantFetch('/api/timetable/weekly');
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch timetable');
  }
  return Object.values(result.data || {}).flat().filter(Array.isArray) || [];
}

async function fetchStats(): Promise<DashboardStats> {
  console.log('⚡ Fetching stats with instant cache...');
  const result = await instantFetch('/api/dashboard/stats');
  if (!result.success) {
    throw new Error(result.error || 'Failed to fetch stats');
  }
  return result.data;
}

export function useDashboardData() {
  const dashboardQuery = useQuery({
    queryKey: ['dashboard', 'data'],
    queryFn: fetchDashboardData,
    staleTime: STALE_TIME,
    gcTime: STALE_TIME * 2, // Keep in memory longer
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1, // Minimize retry delays
  });

  return {
    data: dashboardQuery.data,
    isLoading: dashboardQuery.isLoading,
    error: dashboardQuery.error,
    refetch: dashboardQuery.refetch,
  };
}

export function useGPAData() {
  const gpaQuery = useQuery({
    queryKey: ['dashboard', 'gpa'],
    queryFn: fetchGPAData,
    staleTime: STALE_TIME,
  });

  return {
    data: gpaQuery.data,
    isLoading: gpaQuery.isLoading,
    error: gpaQuery.error,
    refetch: gpaQuery.refetch,
  };
}

export function useTimetable() {
  const timetableQuery = useQuery({
    queryKey: ['dashboard', 'timetable'],
    queryFn: fetchTimetable,
    staleTime: STALE_TIME,
    refetchInterval: 60000, // Refetch every minute for time-based status updates
  });

  return {
    data: timetableQuery.data,
    isLoading: timetableQuery.isLoading,
    error: timetableQuery.error,
    refetch: timetableQuery.refetch,
  };
}

export function useDashboardStats() {
  const statsQuery = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: fetchStats,
    staleTime: STALE_TIME,
  });

  return {
    data: statsQuery.data,
    isLoading: statsQuery.isLoading,
    error: statsQuery.error,
    refetch: statsQuery.refetch,
  };
}
