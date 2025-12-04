'use client';

import { motion } from 'framer-motion';
import { Clock, MapPin, User, BookOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { TimetableClass } from '@/types/timetable';
import { cn } from '@/lib/utils';

interface TimetableCardProps {
  classInfo: TimetableClass;
  isCurrentClass?: boolean;
  onClick?: () => void;
}

/**
 * TimetableCard Component
 *
 * Displays a single class entry with module details, time, venue, and lecturer.
 * Highlights if the class is currently ongoing.
 */
export function TimetableCard({
  classInfo,
  isCurrentClass = false,
  onClick,
}: TimetableCardProps) {
  const {
    moduleCode,
    moduleName,
    startTime,
    endTime,
    venue,
    lecturer,
    type,
    color,
  } = classInfo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      whileHover={{ scale: 1.02 }}
      className={cn('transition-all duration-200', onClick && 'cursor-pointer')}
      onClick={onClick}
    >
      <Card
        className={cn(
          'relative overflow-hidden p-4',
          isCurrentClass &&
            'border-green-500 border-2 bg-green-50/50 shadow-lg ring-2 ring-green-200'
        )}
      >
        {/* Color indicator bar */}
        <div
          className="absolute left-0 top-0 h-full w-1.5"
          style={{ backgroundColor: color || '#3b82f6' }}
        />

        {/* Current class indicator */}
        {isCurrentClass && (
          <div className="absolute right-2 top-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Badge variant="default" className="bg-green-500 text-white">
                In Progress
              </Badge>
            </motion.div>
          </div>
        )}

        <div className="flex items-start justify-between gap-4 pl-2">
          {/* Left side - Module info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
              {moduleCode}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-2 mt-1">{moduleName}</p>

            {/* Type badge */}
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                {type}
              </Badge>
            </div>
          </div>

          {/* Right side - Time, venue, and lecturer info */}
          <div className="space-y-1 text-sm text-right flex-shrink-0">
            {/* Time */}
            <div className="font-medium text-gray-900">
              {startTime} - {endTime}
            </div>

            {/* Venue */}
            <div className="text-gray-700">
              {venue}
            </div>

            {/* Lecturer */}
            {lecturer ? (
              <div className="text-gray-700">
                {lecturer}
              </div>
            ) : (
              <div className="text-gray-400 italic">
                Lecturer TBA
              </div>
            )}
          </div>
        </div>

        {/* Hover effect overlay */}
        {onClick && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-blue-50/0 opacity-0 transition-opacity duration-200 hover:opacity-100" />
        )}
      </Card>
    </motion.div>
  );
}

/**
 * TimetableCard Skeleton - Loading state
 */
export function TimetableCardSkeleton() {
  return (
    <Card className="relative overflow-hidden p-4">
      <div className="absolute left-0 top-0 h-full w-1.5 animate-pulse bg-gray-200" />

      <div className="flex items-start justify-between gap-4 pl-2">
        {/* Left side skeleton */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="h-6 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
          <div className="h-5 w-16 animate-pulse rounded bg-gray-200" />
        </div>

        {/* Right side skeleton */}
        <div className="flex-shrink-0 space-y-1 text-right">
          <div className="h-4 w-32 animate-pulse rounded bg-gray-200 ml-auto" />
          <div className="h-4 w-28 animate-pulse rounded bg-gray-100 ml-auto" />
          <div className="h-4 w-24 animate-pulse rounded bg-gray-100 ml-auto" />
        </div>
      </div>
    </Card>
  );
}

/**
 * Compact Timetable Card - For mobile list view
 */
export function CompactTimetableCard({
  classInfo,
  isCurrentClass = false,
}: Omit<TimetableCardProps, 'onClick'>) {
  const { moduleCode, startTime, endTime, venue, type, color } = classInfo;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-white p-3 shadow-sm',
        isCurrentClass && 'border-green-500 bg-green-50/50'
      )}
    >
      {/* Color indicator */}
      <div
        className="h-12 w-1.5 rounded-full"
        style={{ backgroundColor: color || '#3b82f6' }}
      />

      {/* Time */}
      <div className="flex flex-col items-center">
        <span className="text-xs font-medium text-gray-500">
          {startTime}
        </span>
        <span className="text-xs text-gray-400">-</span>
        <span className="text-xs font-medium text-gray-500">
          {endTime}
        </span>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="font-bold text-gray-900 text-sm">{moduleCode}</h4>
          {isCurrentClass && (
            <Badge variant="default" className="bg-green-500 text-xs">
              Now
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 mt-1">
          <MapPin className="h-3 w-3 text-gray-400" />
          <span className="text-xs text-gray-600 line-clamp-1">{venue}</span>
        </div>
        <Badge variant="secondary" className="text-xs mt-1">
          {type}
        </Badge>
      </div>
    </motion.div>
  );
}
