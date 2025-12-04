'use client';

import { motion } from 'framer-motion';
import { Clock, CheckCircle2, AlertCircle, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { RecentAttendance } from '@/types/attendance';

interface RecentAttendanceListProps {
  data?: RecentAttendance[];
  isLoading?: boolean;
  limit?: number;
}

/**
 * RecentAttendanceList Component
 * Displays a list of recently marked attendance records
 */
export function RecentAttendanceList({
  data,
  isLoading,
  limit = 5,
}: RecentAttendanceListProps) {
  // Limit the data if provided
  const displayData = data?.slice(0, limit);

  if (isLoading) {
    return (
      <Card className="p-4">
        <Skeleton className="mb-4 h-6 w-40" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // Empty state
  if (!displayData || displayData.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Recent Attendance
        </h3>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-2 text-4xl">📋</div>
          <h4 className="font-semibold text-gray-900">No Recent Attendance</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            Your recent attendance records will appear here
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <Clock className="h-5 w-5" />
          Recent Attendance
        </h3>
        <Badge variant="secondary" className="text-xs">
          Last {displayData.length}
        </Badge>
      </div>

      {/* List */}
      <div className="space-y-3">
        {displayData.map((attendance, index) => {
          const date = new Date(attendance.date);
          const isPresent = attendance.status === 'present';
          const isLate = attendance.status === 'late';

          return (
            <motion.div
              key={attendance.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className={cn(
                'flex items-start gap-3 rounded-lg border p-3 transition-all hover:shadow-md',
                isPresent && 'border-green-200 bg-green-50/50',
                isLate && 'border-yellow-200 bg-yellow-50/50'
              )}
            >
              {/* Status Icon */}
              <div
                className={cn(
                  'mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full',
                  isPresent && 'bg-green-100',
                  isLate && 'bg-yellow-100'
                )}
              >
                {isPresent && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                {isLate && <AlertCircle className="h-5 w-5 text-yellow-600" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* Module */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-gray-900">
                      {attendance.moduleCode}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {attendance.moduleName}
                    </p>
                  </div>
                  <Badge
                    variant={isPresent ? 'default' : 'secondary'}
                    className={cn(
                      'flex-shrink-0',
                      isPresent && 'bg-green-100 text-green-700 hover:bg-green-200',
                      isLate && 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                    )}
                  >
                    {isPresent ? 'Present' : 'Late'}
                  </Badge>
                </div>

                {/* Date & Time */}
                <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {attendance.time}
                  </span>
                  <span title={format(date, 'MMMM d, yyyy')}>
                    {formatDistanceToNow(date, { addSuffix: true })}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* View All Link */}
      {data && data.length > limit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 border-t pt-3 text-center"
        >
          <button
            className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
            onClick={() => {
              // Navigate to full attendance history
              window.location.href = '/dashboard/attendance';
            }}
          >
            View All Attendance Records
          </button>
        </motion.div>
      )}
    </Card>
  );
}
