'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { RefreshCcw, Home, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useGreeting } from '@/hooks/useGreeting';
import {
  useDashboardData,
  useGPAData,
  useTimetable,
  useDashboardStats,
} from '@/hooks/useDashboardData';
import { Button } from '@/components/ui/button';
import { StudentInfoCard } from '@/components/dashboard/student-info-card';
import { GPACard } from '@/components/dashboard/gpa-card';
import { TimetableWidget } from '@/components/dashboard/timetable-widget';
import { ModuleStatusCard } from '@/components/dashboard/module-status-card';
import { SemesterProgressBar } from '@/components/dashboard/semester-progress-bar';
import { OutstandingPaymentAlert } from '@/components/dashboard/outstanding-payment-alert';
import { toast } from 'sonner';

// Dynamic import for heavy chart component with loading fallback
const PerformanceChart = dynamic(
  () => import('@/components/dashboard/performance-chart').then((mod) => ({ default: mod.PerformanceChart })),
  {
    loading: () => (
      <div className="h-[400px] animate-pulse rounded-lg border bg-white/80 p-6 shadow-lg backdrop-blur-md">
        <div className="h-full w-full rounded bg-gray-200" />
      </div>
    ),
    ssr: false,
  }
);

export default function DashboardPage() {
  const { user } = useAuthStore();
  const greeting = useGreeting();

  const { data: dashboardData, isLoading: isDashboardLoading, error: dashboardError, refetch: refetchDashboard } = useDashboardData();
  const { data: gpaData, isLoading: isGPALoading, error: gpaError, refetch: refetchGPA } = useGPAData();
  const { data: timetableData, isLoading: isTimetableLoading, error: timetableError, refetch: refetchTimetable } = useTimetable();
  const { data: statsData, isLoading: isStatsLoading, error: statsError, refetch: refetchStats } = useDashboardStats();

  const hasError = dashboardError || gpaError || timetableError || statsError;

  const handleRefreshAll = async () => {
    try {
      await Promise.all([
        refetchDashboard(),
        refetchGPA(),
        refetchTimetable(),
        refetchStats(),
      ]);
      toast.success('Dashboard data refreshed successfully');
    } catch (error) {
      toast.error('Failed to refresh dashboard data');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Dashboard</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {greeting}, {user?.firstName}!
            </h1>
            <p className="mt-1 text-gray-600">
              Welcome back to your student portal
            </p>
          </div>
          <Button
            onClick={handleRefreshAll}
            variant="outline"
            className="gap-2"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </Button>
        </motion.div>

        {/* Error State */}
        {hasError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p className="font-semibold">Error loading dashboard data</p>
            <p className="mt-1">
              Some dashboard widgets may not display correctly. Please try
              refreshing the page.
            </p>
            <Button
              onClick={handleRefreshAll}
              variant="outline"
              size="sm"
              className="mt-3"
            >
              Try Again
            </Button>
          </motion.div>
        )}

        {/* Outstanding Payment Alert - Only show if has outstanding payment */}
        {statsData?.outstandingPayment?.hasOutstanding && (
          <OutstandingPaymentAlert
            data={statsData.outstandingPayment}
            isLoading={isStatsLoading}
          />
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Row 1: Student Info, GPA, Module Status */}
          <div className="lg:col-span-4">
            <StudentInfoCard
              data={dashboardData?.student}
              isLoading={isDashboardLoading}
            />
          </div>
          <div className="lg:col-span-4">
            <GPACard data={gpaData} isLoading={isGPALoading} />
          </div>
          <div className="lg:col-span-4">
            <ModuleStatusCard
              data={statsData?.moduleStats}
              isLoading={isStatsLoading}
            />
          </div>

          {/* Row 2: Performance Chart and Timetable */}
          <div className="lg:col-span-8">
            <PerformanceChart data={gpaData} isLoading={isGPALoading} />
          </div>
          <div className="lg:col-span-4">
            <TimetableWidget
              data={timetableData}
              isLoading={isTimetableLoading}
            />
          </div>

          {/* Row 3: Semester Progress */}
          <div className="lg:col-span-12">
            <SemesterProgressBar
              data={statsData?.semesterProgress}
              isLoading={isStatsLoading}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="rounded-lg border bg-white/80 p-6 shadow-lg backdrop-blur-md"
        >
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              onClick={() => (window.location.href = '/dashboard/registration')}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-sm">Register</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              onClick={() => (window.location.href = '/dashboard/results')}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
              <span className="text-sm">View Results</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              onClick={() => (window.location.href = '/dashboard/payment')}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
              <span className="text-sm">Make Payment</span>
            </Button>
            <Button
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              onClick={() => (window.location.href = '/dashboard/timetable')}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="text-sm">Timetable</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
