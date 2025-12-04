'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { TimetableConflict } from '@/types/registration';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ConflictWarningProps {
  conflicts: TimetableConflict[];
  onDismiss?: () => void;
  className?: string;
}

export function ConflictWarning({ conflicts, onDismiss, className }: ConflictWarningProps) {
  if (conflicts.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -20, height: 0 }}
        transition={{ duration: 0.3 }}
        className={className}
      >
        <Alert variant="destructive" className="relative">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle className="flex items-center justify-between pr-8">
            <span>Timetable Conflicts Detected</span>
            <Badge variant="destructive" className="ml-2">
              {conflicts.length}
            </Badge>
          </AlertTitle>
          <AlertDescription className="mt-3">
            <p className="mb-3 text-sm">
              The following modules have conflicting schedules. Please remove one of the
              conflicting modules to proceed.
            </p>
            <div className="space-y-2">
              {conflicts.map((conflict, index) => (
                <motion.div
                  key={`${conflict.module1}-${conflict.module2}-${index}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 bg-white/10 dark:bg-black/10 rounded-md border border-red-300 dark:border-red-800"
                >
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {conflict.module1}
                        </Badge>
                        <span className="text-xs text-gray-700 dark:text-gray-300">
                          &
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {conflict.module2}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-700 dark:text-gray-300">
                        Both scheduled on <strong>{conflict.day}</strong> at{' '}
                        <strong>{conflict.timeSlot}</strong>
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AlertDescription>
          {onDismiss && (
            <Button
              onClick={onDismiss}
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </Alert>
      </motion.div>
    </AnimatePresence>
  );
}
