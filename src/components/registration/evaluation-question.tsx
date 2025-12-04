'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EvaluationQuestionProps {
  questionNumber: number;
  questionText: string;
  value: number | null;
  onChange: (value: number) => void;
  required?: boolean;
  category?: string;
}

export function EvaluationQuestion({
  questionNumber,
  questionText,
  value,
  onChange,
  required = true,
  category,
}: EvaluationQuestionProps) {
  const ratings = [
    { value: 1, label: 'Strongly Disagree' },
    { value: 2, label: 'Disagree' },
    { value: 3, label: 'Neutral' },
    { value: 4, label: 'Agree' },
    { value: 5, label: 'Strongly Agree' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      {/* Question Header */}
      <div className="mb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold flex-shrink-0">
            {questionNumber}
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {questionText}
              {required && (
                <span className="text-red-500 ml-1" aria-label="required">
                  *
                </span>
              )}
            </p>
            {category && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {category}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Rating Options */}
      <div className="space-y-2">
        {ratings.map((rating) => (
          <motion.button
            key={rating.value}
            onClick={() => onChange(rating.value)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              'w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all duration-200',
              value === rating.value
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                : 'border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700'
            )}
          >
            {/* Star Rating */}
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className={cn(
                    'h-4 w-4 transition-all',
                    index < rating.value
                      ? value === rating.value
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'fill-gray-300 text-gray-300 dark:fill-gray-700 dark:text-gray-700'
                      : 'text-gray-300 dark:text-gray-700'
                  )}
                />
              ))}
            </div>

            {/* Label */}
            <span
              className={cn(
                'text-sm font-medium',
                value === rating.value
                  ? 'text-blue-700 dark:text-blue-300'
                  : 'text-gray-700 dark:text-gray-300'
              )}
            >
              {rating.label}
            </span>

            {/* Radio Indicator */}
            <div className="ml-auto">
              <div
                className={cn(
                  'h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all',
                  value === rating.value
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300 dark:border-gray-700'
                )}
              >
                {value === rating.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="h-2 w-2 rounded-full bg-white"
                  />
                )}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Validation Message */}
      {required && value === null && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-xs text-gray-500 dark:text-gray-400"
        >
          Please select a rating to continue
        </motion.p>
      )}
    </motion.div>
  );
}
