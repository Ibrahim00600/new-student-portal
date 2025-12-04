/**
 * useConflictDetection Hook
 *
 * Detects timetable conflicts between selected modules
 */

import { useMemo } from 'react';
import { Module, TimetableConflict, ModuleTimetable } from '@/types/registration';
import { detectConflicts } from '@/lib/registration-utils';

interface UseConflictDetectionProps {
  selectedModules: Module[];
  timetable: ModuleTimetable[];
}

export function useConflictDetection({
  selectedModules,
  timetable,
}: UseConflictDetectionProps) {
  const conflicts = useMemo(() => {
    if (!selectedModules.length || !timetable.length) {
      return [];
    }
    return detectConflicts(selectedModules, timetable);
  }, [selectedModules, timetable]);

  const hasConflicts = conflicts.length > 0;

  const getModuleConflicts = (moduleCode: string): TimetableConflict[] => {
    return conflicts.filter(
      (conflict) =>
        conflict.module1 === moduleCode || conflict.module2 === moduleCode
    );
  };

  return {
    conflicts,
    hasConflicts,
    conflictCount: conflicts.length,
    getModuleConflicts,
  };
}
