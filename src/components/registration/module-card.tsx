'use client';

import { motion } from 'framer-motion';
import { Plus, X, AlertTriangle, User, BookOpen } from 'lucide-react';
import { Module } from '@/types/registration';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ModuleCardProps {
  module: Module;
  onAdd?: () => void;
  onRemove?: () => void;
  isSelected?: boolean;
  isConflict?: boolean;
  conflictDetails?: string;
  disabled?: boolean;
}

export function ModuleCard({
  module,
  onAdd,
  onRemove,
  isSelected = false,
  isConflict = false,
  conflictDetails,
  disabled = false,
}: ModuleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className={cn(
          'relative overflow-hidden transition-all duration-200',
          isSelected && 'ring-2 ring-blue-500 bg-blue-50/50 dark:bg-blue-950/20',
          isConflict && 'ring-2 ring-red-500 bg-red-50/50 dark:bg-red-950/20',
          disabled && 'opacity-60 cursor-not-allowed'
        )}
      >
        <CardContent className="p-4">
          {/* Module Code and Type Badge */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {module.code}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                {module.name}
              </p>
            </div>
            <Badge
              variant={module.type === 'Core' ? 'default' : 'secondary'}
              className={cn(
                'ml-2',
                module.type === 'Core'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
              )}
            >
              {module.type}
            </Badge>
          </div>

          {/* Module Details */}
          <div className="space-y-2 mb-4">
            {/* Lecturer */}
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <User className="h-4 w-4 text-gray-500" />
              <span>{module.lecturer}</span>
            </div>

            {/* Credits */}
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <BookOpen className="h-4 w-4 text-gray-500" />
              <span>{module.credits} Credits</span>
            </div>

            {/* Semester */}
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Semester: {module.semester}
            </div>
          </div>

          {/* Conflict Warning */}
          {isConflict && conflictDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-3 p-2 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-md"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-red-700 dark:text-red-400">
                  {conflictDetails}
                </p>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            {onAdd && !isSelected && (
              <Button
                onClick={onAdd}
                disabled={disabled}
                className="flex-1"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Module
              </Button>
            )}

            {onRemove && isSelected && (
              <Button
                onClick={onRemove}
                disabled={disabled}
                variant="destructive"
                className="flex-1"
                size="sm"
              >
                <X className="h-4 w-4 mr-1" />
                Remove
              </Button>
            )}

            {isSelected && !onRemove && (
              <Badge className="flex-1 justify-center bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                Selected
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
