'use client';

import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { TimetableCard } from './TimetableCard';
import type { WeeklyTimetable, DayOfWeek, TimetableClass } from '@/types/timetable';
import { cn } from '@/lib/utils';

interface TimetableGridProps {
  weeklyData: WeeklyTimetable;
  currentDay?: DayOfWeek | null;
  currentTime?: string | null;
}

/**
 * Check if a class is currently ongoing
 */
function isClassOngoing(
  classInfo: TimetableClass,
  currentDay: DayOfWeek | null,
  currentTime: string | null
): boolean {
  if (!currentDay || !currentTime) return false;
  if (classInfo.day !== currentDay) return false;

  return currentTime >= classInfo.startTime && currentTime < classInfo.endTime;
}

/**
 * TimetableGrid Component
 *
 * Displays the weekly timetable in a grid layout with days as columns.
 * Designed for desktop view.
 */
export function TimetableGrid({
  weeklyData,
  currentDay,
  currentTime,
}: TimetableGridProps) {
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1000px]">
        {/* Day headers */}
        <div className="mb-4 grid grid-cols-5 gap-4">
          {days.map((day) => {
            const isToday = currentDay === day;
            const classCount = weeklyData[day]?.length || 0;

            return (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card
                  className={cn(
                    'p-3 text-center',
                    isToday &&
                      'border-blue-500 bg-blue-50/50 ring-2 ring-blue-200'
                  )}
                >
                  <h3
                    className={cn(
                      'text-lg font-bold',
                      isToday ? 'text-blue-700' : 'text-gray-900'
                    )}
                  >
                    {day}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {classCount} {classCount === 1 ? 'class' : 'classes'}
                  </p>
                  {isToday && (
                    <p className="mt-1 text-xs font-medium text-blue-600">
                      Today
                    </p>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Classes grid */}
        <div className="grid grid-cols-5 gap-4">
          {days.map((day, dayIndex) => {
            const dayClasses = weeklyData[day] || [];

            return (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: dayIndex * 0.05 }}
                className="space-y-3"
              >
                {dayClasses.length === 0 ? (
                  <Card className="p-8 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <div className="mb-2 text-4xl">📅</div>
                      <p className="text-sm">No classes</p>
                    </div>
                  </Card>
                ) : (
                  dayClasses.map((classInfo, classIndex) => (
                    <motion.div
                      key={`${classInfo.moduleCode}-${classInfo.startTime}-${classIndex}`}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        duration: 0.2,
                        delay: dayIndex * 0.05 + classIndex * 0.05,
                      }}
                    >
                      <TimetableCard
                        classInfo={classInfo}
                        isCurrentClass={isClassOngoing(
                          classInfo,
                          currentDay,
                          currentTime
                        )}
                      />
                    </motion.div>
                  ))
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * TimetableGrid Skeleton - Loading state
 */
export function TimetableGridSkeleton() {
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1000px]">
        {/* Day headers skeleton */}
        <div className="mb-4 grid grid-cols-5 gap-4">
          {days.map((day) => (
            <Card key={day} className="p-3">
              <div className="h-6 w-24 animate-pulse rounded bg-gray-200 mx-auto" />
              <div className="mt-2 h-4 w-16 animate-pulse rounded bg-gray-100 mx-auto" />
            </Card>
          ))}
        </div>

        {/* Classes grid skeleton */}
        <div className="grid grid-cols-5 gap-4">
          {days.map((day) => (
            <div key={day} className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4">
                  <div className="space-y-3">
                    <div className="h-6 w-20 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                    <div className="space-y-2">
                      <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
                      <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Empty Timetable State
 */
export function EmptyTimetableState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="p-12">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="mb-4 text-6xl">📚</div>
          <h3 className="text-xl font-semibold text-gray-900">
            No Classes Scheduled
          </h3>
          <p className="mt-2 text-muted-foreground max-w-md">
            You don't have any classes scheduled for this week. Your timetable
            will appear here once classes are added.
          </p>
        </div>
      </Card>
    </motion.div>
  );
}
