'use client';

import { motion } from 'framer-motion';
import { Users, CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { AttendanceOverview } from '@/types/attendance';

interface AttendanceStatsCardProps {
  data?: AttendanceOverview;
  isLoading?: boolean;
}

/**
 * AttendanceStatsCard Component
 * Displays overall attendance statistics with animated circular progress indicator
 */
export function AttendanceStatsCard({ data, isLoading }: AttendanceStatsCardProps) {
  if (isLoading) {
    return (
      <Card className="p-6 h-full w-full flex flex-col">
        <div className="flex flex-col flex-1 space-y-4">
          <Skeleton className="h-6 w-32" />
          <div className="flex items-center justify-center flex-1">
            <Skeleton className="h-40 w-40 rounded-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="p-6 h-full w-full flex flex-col">
        <div className="flex items-center justify-center flex-1 text-muted-foreground">
          <p>No attendance data available</p>
        </div>
      </Card>
    );
  }

  const percentage = data.overallPercentage;
  const circumference = 2 * Math.PI * 70; // radius = 70
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine color based on percentage
  const getColor = () => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 75) return 'text-blue-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStrokeColor = () => {
    if (percentage >= 90) return '#16a34a'; // green-600
    if (percentage >= 75) return '#2563eb'; // blue-600
    if (percentage >= 60) return '#ca8a04'; // yellow-600
    return '#dc2626'; // red-600
  };

  return (
    <Card className="p-6 h-full w-full flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col flex-1"
      >
        {/* Header */}
        <div className="mb-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <Users className="h-5 w-5" />
            Overall Attendance
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Current semester performance
          </p>
        </div>

        {/* Circular Progress */}
        <div className="flex items-center justify-center py-4">
          <div className="relative h-40 w-40">
            <svg
              className="h-40 w-40 -rotate-90 transform"
              viewBox="0 0 160 160"
              aria-label={`Attendance percentage: ${percentage.toFixed(1)}%`}
            >
              {/* Background circle */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                className="text-gray-200"
              />

              {/* Progress circle */}
              <motion.circle
                cx="80"
                cy="80"
                r="70"
                stroke={getStrokeColor()}
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: 'easeInOut' }}
              />
            </svg>

            {/* Percentage text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.span
                className={cn('text-3xl font-bold', getColor())}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
              >
                {percentage.toFixed(1)}%
              </motion.span>
              <span className="text-xs text-muted-foreground">Attendance</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-auto space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Classes Attended</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {data.totalClassesAttended}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <XCircle className="h-4 w-4 text-red-600" />
              <span>Classes Missed</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {data.totalClassesHeld - data.totalClassesAttended}
            </span>
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Total Classes</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {data.totalClassesHeld}
            </span>
          </div>
        </div>

        {/* Low Attendance Warning */}
        {data.hasLowAttendance && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 rounded-md border border-red-200 bg-red-50 p-3"
          >
            <p className="text-xs font-medium text-red-800">
              Warning: Your attendance is below 75%. This may affect your eligibility
              to sit for examinations.
            </p>
          </motion.div>
        )}
      </motion.div>
    </Card>
  );
}
