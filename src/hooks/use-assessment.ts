'use client';

import { useQuery } from '@tanstack/react-query';
import type {
  AssessmentModule,
  ModuleCAScores,
  CAPerformanceSummary,
  CAPerformanceChartData,
} from '@/types/assessment';

const STALE_TIME = 4 * 60 * 1000; // 4 minutes

/**
 * Fetch available semesters for assessment
 */
async function fetchAssessmentSemesters(): Promise<Array<{ code: string; name: string; startDate: string; endDate: string }>> {
  const response = await fetch('/api/assessment/semesters', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch assessment semesters');
  }

  const result = await response.json();
  return result.data;
}

/**
 * Fetch registered modules for assessment
 */
async function fetchAssessmentModules(semester?: string): Promise<AssessmentModule[]> {
  const url = semester
    ? `/api/assessment/modules?semester=${encodeURIComponent(semester)}`
    : '/api/assessment/modules';

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch assessment modules');
  }

  const result = await response.json();
  return result.data.modules;
}

/**
 * Fetch CA scores for a specific module
 */
async function fetchModuleCAScores(moduleCode: string, semester?: string): Promise<ModuleCAScores> {
  const url = semester
    ? `/api/assessment/scores/${encodeURIComponent(moduleCode)}?semester=${encodeURIComponent(semester)}`
    : `/api/assessment/scores/${encodeURIComponent(moduleCode)}`;

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch CA scores');
  }

  const result = await response.json();
  return result.data;
}

/**
 * Fetch CA performance summary for all modules
 */
async function fetchCAPerformanceSummary(semester?: string): Promise<CAPerformanceSummary> {
  const url = semester
    ? `/api/assessment/summary?semester=${encodeURIComponent(semester)}`
    : '/api/assessment/summary';

  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch CA performance summary');
  }

  const result = await response.json();
  return result.data;
}

/**
 * Hook to fetch registered modules for assessment
 */
export function useAssessmentModules(semester?: string) {
  return useQuery({
    queryKey: ['assessment', 'modules', semester],
    queryFn: () => fetchAssessmentModules(semester),
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to fetch CA scores for a specific module
 */
export function useModuleCAScores(moduleCode: string, semester?: string) {
  return useQuery({
    queryKey: ['assessment', 'scores', moduleCode, semester],
    queryFn: () => fetchModuleCAScores(moduleCode, semester),
    staleTime: STALE_TIME,
    enabled: !!moduleCode, // Only fetch if moduleCode is provided
    retry: 2,
  });
}

/**
 * Hook to fetch CA performance summary
 */
export function useCAPerformanceSummary(semester?: string) {
  return useQuery({
    queryKey: ['assessment', 'summary', semester],
    queryFn: () => fetchCAPerformanceSummary(semester),
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to get CA performance chart data
 */
export function useCAPerformanceChart(semester?: string) {
  const { data: summary, isLoading, error } = useCAPerformanceSummary(semester);

  const chartData: CAPerformanceChartData[] = summary?.modules.map((module) => ({
    moduleCode: module.moduleCode,
    moduleName: module.moduleName,
    score: module.weightedCAScore,
    maxScore: module.totalCAWeight,
    percentage: module.caPercentage,
    average: module.averageScore,
  })) ?? [];

  return {
    data: chartData,
    isLoading,
    error,
  };
}

/**
 * Hook to get CA statistics
 */
export function useCAStats(semester?: string) {
  const { data: summary, isLoading, error } = useCAPerformanceSummary(semester);

  return {
    overallAverage: summary?.overallAverage ?? 0,
    highestScore: summary?.highestScore ?? 0,
    lowestScore: summary?.lowestScore ?? 0,
    moduleCount: summary?.modules?.length ?? 0,
    modulesWithMissingScores: summary?.modulesWithMissingScores ?? [],
    hasMissingScores: (summary?.modulesWithMissingScores?.length ?? 0) > 0,
    isLoading,
    error,
  };
}

/**
 * Hook to get CA breakdown for a specific module
 */
export function useModuleCABreakdown(moduleCode: string, semester?: string) {
  const { data, isLoading, error } = useModuleCAScores(moduleCode, semester);

  return {
    components: data?.components ?? [],
    totalScore: data?.totalCAScore ?? 0,
    totalWeight: data?.totalCAWeight ?? 0,
    percentage: data?.totalCAWeight ? (data.totalCAScore / data.totalCAWeight) * 100 : 0,
    averageScore: data?.averageScore,
    rank: data?.rank,
    totalStudents: data?.totalStudents,
    lastUpdated: data?.lastUpdated,
    isLoading,
    error,
  };
}

/**
 * Hook to get missing CA components across all modules
 */
export function useMissingCAComponents(semester?: string) {
  const { data: summary, isLoading } = useCAPerformanceSummary(semester);

  const missingComponents = summary?.modules.flatMap((module) =>
    module.components
      .filter((component) => component.status === 'missing' || component.status === 'pending')
      .map((component) => ({
        moduleCode: module.moduleCode,
        moduleName: module.moduleName,
        component,
      }))
  ) ?? [];

  return {
    missingComponents,
    count: missingComponents.length,
    isLoading,
  };
}

/**
 * Hook to get upcoming CA deadlines
 */
export function useUpcomingCADeadlines(semester?: string) {
  const { data: summary, isLoading } = useCAPerformanceSummary(semester);

  const now = new Date();
  const upcomingDeadlines = summary?.modules.flatMap((module) =>
    module.components
      .filter((component) => {
        if (!component.dueDate) return false;
        const dueDate = new Date(component.dueDate);
        return dueDate > now && component.status !== 'graded';
      })
      .map((component) => ({
        moduleCode: module.moduleCode,
        moduleName: module.moduleName,
        component,
        daysUntilDue: Math.ceil((new Date(component.dueDate!).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      }))
  )
    .sort((a, b) => {
      const dateA = new Date(a.component.dueDate!);
      const dateB = new Date(b.component.dueDate!);
      return dateA.getTime() - dateB.getTime();
    }) ?? [];

  return {
    upcomingDeadlines,
    count: upcomingDeadlines.length,
    urgentCount: upcomingDeadlines.filter((item) => item.daysUntilDue <= 3).length,
    isLoading,
  };
}

/**
 * Hook to calculate overall CA performance status
 */
export function useCAPerformanceStatus(semester?: string) {
  const { data: summary, isLoading } = useCAPerformanceSummary(semester);

  if (!summary || isLoading) {
    return {
      status: 'loading' as const,
      message: 'Loading CA performance data...',
      isLoading,
    };
  }

  const average = summary.overallAverage;

  if (average >= 80) {
    return {
      status: 'excellent' as const,
      message: 'Excellent performance! Keep it up!',
      isLoading: false,
    };
  }

  if (average >= 70) {
    return {
      status: 'good' as const,
      message: 'Good performance. Well done!',
      isLoading: false,
    };
  }

  if (average >= 60) {
    return {
      status: 'fair' as const,
      message: 'Fair performance. There is room for improvement.',
      isLoading: false,
    };
  }

  return {
    status: 'poor' as const,
    message: 'Performance needs improvement. Consider seeking academic support.',
    isLoading: false,
  };
}

/**
 * Hook to fetch available semesters for assessment
 */
export function useAssessmentSemesters() {
  return useQuery({
    queryKey: ['assessment', 'semesters'],
    queryFn: fetchAssessmentSemesters,
    staleTime: STALE_TIME,
    retry: 2,
  });
}
