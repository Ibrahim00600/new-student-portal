'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { TimetableCard } from './TimetableCard';
import type { WeeklyTimetable, DayOfWeek, TimetableClass } from '@/types/timetable';
import { cn } from '@/lib/utils';
import { Calendar } from 'lucide-react';

interface MobileTimetableViewProps {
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
 * MobileTimetableView Component
 *
 * Displays the weekly timetable in a tabbed list view optimized for mobile devices.
 * Shows one day at a time with easy navigation between days.
 */
export function MobileTimetableView({
  weeklyData,
  currentDay,
  currentTime,
}: MobileTimetableViewProps) {
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(currentDay || 'Monday');

  const selectedDayClasses = weeklyData[selectedDay] || [];

  return (
    <div className="space-y-4">
      {/* Day selector tabs */}
      <Tabs
        value={selectedDay}
        onValueChange={(value) => setSelectedDay(value as DayOfWeek)}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-5 h-auto">
          {days.map((day) => {
            const isToday = currentDay === day;
            const classCount = weeklyData[day]?.length || 0;
            const dayShort = day.substring(0, 3);

            return (
              <TabsTrigger
                key={day}
                value={day}
                className={cn(
                  'flex flex-col gap-1 py-2 px-1 relative',
                  isToday && 'data-[state=active]:bg-blue-50'
                )}
              >
                <span className="text-xs font-bold">{dayShort}</span>
                <Badge
                  variant={selectedDay === day ? 'default' : 'secondary'}
                  className="text-xs px-1.5 py-0"
                >
                  {classCount}
                </Badge>
                {isToday && (
                  <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-blue-500" />
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {days.map((day) => (
          <TabsContent key={day} value={day} className="mt-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={day}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <DayClassesList
                  day={day}
                  classes={weeklyData[day] || []}
                  currentDay={currentDay}
                  currentTime={currentTime}
                />
              </motion.div>
            </AnimatePresence>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

/**
 * DayClassesList - Shows classes for a specific day
 */
interface DayClassesListProps {
  day: DayOfWeek;
  classes: TimetableClass[];
  currentDay: DayOfWeek | null;
  currentTime: string | null;
}

function DayClassesList({
  day,
  classes,
  currentDay,
  currentTime,
}: DayClassesListProps) {
  if (classes.length === 0) {
    return (
      <Card className="p-8">
        <div className="flex flex-col items-center justify-center text-center text-gray-400">
          <Calendar className="h-12 w-12 mb-3" />
          <p className="text-sm font-medium">No classes on {day}</p>
          <p className="text-xs mt-1">Enjoy your free day!</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {/* Day header */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-lg font-bold text-gray-900">{day}</h3>
        <Badge variant="outline" className="text-xs">
          {classes.length} {classes.length === 1 ? 'class' : 'classes'}
        </Badge>
      </div>

      {/* Classes list - Full width cards */}
      <div className="space-y-3">
        {classes.map((classInfo, index) => (
          <motion.div
            key={`${classInfo.moduleCode}-${classInfo.startTime}-${index}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
          >
            <TimetableCard
              classInfo={classInfo}
              isCurrentClass={isClassOngoing(classInfo, currentDay, currentTime)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/**
 * MobileTimetableView Skeleton - Loading state
 */
export function MobileTimetableViewSkeleton() {
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="space-y-4">
      {/* Tabs skeleton */}
      <div className="grid grid-cols-5 gap-2">
        {days.map((day) => (
          <Card key={day} className="p-2">
            <div className="h-4 w-8 animate-pulse rounded bg-gray-200 mx-auto" />
            <div className="mt-1 h-3 w-6 animate-pulse rounded bg-gray-100 mx-auto" />
          </Card>
        ))}
      </div>

      {/* Classes skeleton */}
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-1.5 animate-pulse rounded bg-gray-200" />
              <div className="flex flex-col gap-2">
                <div className="h-3 w-16 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-12 animate-pulse rounded bg-gray-100" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-32 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/**
 * Simple list view (alternative to tabs)
 */
export function SimpleMobileListView({
  weeklyData,
  currentDay,
  currentTime,
}: MobileTimetableViewProps) {
  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="space-y-6">
      {days.map((day, dayIndex) => {
        const classes = weeklyData[day] || [];
        const isToday = currentDay === day;

        if (classes.length === 0) return null;

        return (
          <motion.div
            key={day}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: dayIndex * 0.1 }}
            className="space-y-3"
          >
            {/* Day header */}
            <div
              className={cn(
                'flex items-center justify-between rounded-lg p-3',
                isToday ? 'bg-blue-50' : 'bg-gray-50'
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
              <div className="flex items-center gap-2">
                {isToday && (
                  <Badge variant="default" className="bg-blue-500">
                    Today
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs">
                  {classes.length}
                </Badge>
              </div>
            </div>

            {/* Classes */}
            <div className="space-y-3">
              {classes.map((classInfo, index) => (
                <motion.div
                  key={`${classInfo.moduleCode}-${classInfo.startTime}-${index}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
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
              ))}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
