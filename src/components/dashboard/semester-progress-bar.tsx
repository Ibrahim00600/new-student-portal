'use client';

import { motion } from 'framer-motion';
import { Calendar, Clock, Flag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { SemesterProgress } from '@/types/dashboard';

interface SemesterProgressBarProps {
  data?: SemesterProgress;
  isLoading?: boolean;
}

export function SemesterProgressBar({
  data,
  isLoading,
}: SemesterProgressBarProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Semester Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.4 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card className="overflow-hidden border-0 bg-white/80 shadow-lg backdrop-blur-md transition-shadow hover:shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
              Semester Progress
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span className="font-medium">
                {data.daysRemaining} days remaining
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Overall Progress</span>
              <span className="text-2xl font-bold text-blue-600">
                {data.percentageComplete}%
              </span>
            </div>
            <div className="relative">
              <Progress
                value={data.percentageComplete}
                className="h-4"
              />
              {/* Current Date Indicator */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="absolute top-1/2 -translate-y-1/2"
                style={{ left: `${data.percentageComplete}%` }}
              >
                <div className="relative">
                  <div className="h-8 w-0.5 bg-red-500" />
                  <div className="absolute -left-2 -top-2 h-1 w-1 rounded-full bg-red-500 ring-4 ring-red-100" />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Date Range */}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div className="text-center">
              <p className="text-xs text-gray-500">Start Date</p>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                {formatDate(data.startDate)}
              </p>
            </div>
            <div className="h-8 w-px bg-gray-300" />
            <div className="text-center">
              <p className="text-xs text-gray-500">Current Date</p>
              <p className="mt-1 text-sm font-semibold text-blue-600">
                {formatDate(data.currentDate)}
              </p>
            </div>
            <div className="h-8 w-px bg-gray-300" />
            <div className="text-center">
              <p className="text-xs text-gray-500">End Date</p>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                {formatDate(data.endDate)}
              </p>
            </div>
          </div>

          {/* Milestones */}
          <div className="space-y-2">
            <h4 className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Flag className="h-4 w-4 text-blue-600" />
              Key Milestones
            </h4>
            <div className="grid gap-2">
              {data.milestones.map((milestone, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
                  className={`flex items-center justify-between rounded-lg border p-3 transition-all ${
                    milestone.isPassed
                      ? 'border-gray-300 bg-gray-50'
                      : 'border-blue-500 bg-blue-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        milestone.isPassed
                          ? 'bg-gray-300 text-gray-600'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {milestone.isPassed ? (
                        <motion.svg
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.7 + index * 0.1 }}
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </motion.svg>
                      ) : (
                        <Flag className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          milestone.isPassed
                            ? 'text-gray-600'
                            : 'text-gray-900'
                        }`}
                      >
                        {milestone.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(milestone.date)}
                      </p>
                    </div>
                  </div>
                  {milestone.isPassed ? (
                    <span className="text-xs text-gray-500">Completed</span>
                  ) : (
                    <span className="text-xs font-medium text-blue-600">
                      Upcoming
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
