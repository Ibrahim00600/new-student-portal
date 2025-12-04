'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Clock, MapPin, ArrowRight, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getTimeStatus } from '@/lib/utils';
import type { TimetableEntry } from '@/types/dashboard';

interface TimetableWidgetProps {
  data?: TimetableEntry[];
  isLoading?: boolean;
}

export function TimetableWidget({ data, isLoading }: TimetableWidgetProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Today's Schedule</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  // Filter today's classes
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  
  // Handle both array format (legacy) and object format (new)
  let todayClasses = [];
  if (data) {
    if (Array.isArray(data)) {
      todayClasses = data.filter((entry) => entry.day === today);
    } else if (data[today]) {
      todayClasses = data[today];
    }
  }

  // Add status to each class
  const classesWithStatus = todayClasses.map((cls) => ({
    ...cls,
    status: getTimeStatus(cls.startTime, cls.endTime),
  }));

  // Sort by time
  classesWithStatus.sort((a, b) => {
    const [aHour, aMin] = a.startTime.split(':').map(Number);
    const [bHour, bMin] = b.startTime.split(':').map(Number);
    return aHour * 60 + aMin - (bHour * 60 + bMin);
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Progress':
        return 'success';
      case 'Completed':
        return 'secondary';
      default:
        return 'default';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card className="overflow-hidden border-0 bg-white/80 shadow-lg backdrop-blur-md transition-shadow hover:shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarIcon className="h-5 w-5 text-blue-600" />
              Today's Schedule
            </CardTitle>
            <Link href="/dashboard/timetable">
              <Button variant="ghost" size="sm" className="gap-2">
                View Full
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <p className="text-xs text-gray-500">
            {today}, {new Date().toLocaleDateString()}
          </p>
        </CardHeader>
        <CardContent>
          {classesWithStatus.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-gray-500">
              <div className="text-center">
                <Clock className="mx-auto h-12 w-12 text-gray-300" />
                <p className="mt-4 text-sm">No classes scheduled for today</p>
                <p className="mt-2 text-xs">Enjoy your free day!</p>
              </div>
            </div>
          ) : (
            <div className="max-h-96 space-y-3 overflow-y-auto">
              {classesWithStatus.map((cls, index) => (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className={`rounded-lg border-l-4 p-4 transition-all ${
                    cls.status === 'In Progress'
                      ? 'border-green-500 bg-green-50'
                      : cls.status === 'Completed'
                      ? 'border-gray-300 bg-gray-50'
                      : 'border-blue-500 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">
                          {cls.moduleCode}
                        </h4>
                        <Badge variant={getStatusColor(cls.status)} className="text-xs">
                          {cls.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">
                        {cls.moduleName}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>
                            {cls.startTime} - {cls.endTime}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span>{cls.venue}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
