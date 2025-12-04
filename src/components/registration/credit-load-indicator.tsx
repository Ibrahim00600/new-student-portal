'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { CreditLoadStatus } from '@/types/registration';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface CreditLoadIndicatorProps {
  status: CreditLoadStatus;
  className?: string;
}

export function CreditLoadIndicator({ status, className }: CreditLoadIndicatorProps) {
  const { current, minimum, maximum, isValid, message } = status;

  // Calculate progress percentage (relative to maximum)
  const progressPercentage = (current / maximum) * 100;

  // Determine color based on status
  const getColor = () => {
    if (current < minimum) return 'red';
    if (current > maximum) return 'red';
    if (current >= minimum && current <= maximum * 0.9) return 'green';
    return 'yellow'; // Near maximum
  };

  const color = getColor();

  const colorClasses = {
    red: {
      bg: 'bg-red-500',
      text: 'text-red-600 dark:text-red-500',
      border: 'border-red-300 dark:border-red-700',
      bgLight: 'bg-red-50 dark:bg-red-950/20',
    },
    green: {
      bg: 'bg-green-500',
      text: 'text-green-600 dark:text-green-500',
      border: 'border-green-300 dark:border-green-700',
      bgLight: 'bg-green-50 dark:bg-green-950/20',
    },
    yellow: {
      bg: 'bg-yellow-500',
      text: 'text-yellow-600 dark:text-yellow-500',
      border: 'border-yellow-300 dark:border-yellow-700',
      bgLight: 'bg-yellow-50 dark:bg-yellow-950/20',
    },
  };

  const Icon = isValid
    ? current >= minimum && current <= maximum * 0.9
      ? CheckCircle
      : AlertTriangle
    : XCircle;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'rounded-lg border-2 p-4',
        colorClasses[color].border,
        colorClasses[color].bgLight,
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className={cn('h-5 w-5', colorClasses[color].text)} />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Credit Load Status
          </h3>
        </div>
        <motion.div
          key={current}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={cn('text-2xl font-bold', colorClasses[color].text)}
        >
          {current}
        </motion.div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <Progress
          value={Math.min(progressPercentage, 100)}
          className="h-2"
          indicatorClassName={colorClasses[color].bg}
        />

        {/* Min/Max Labels */}
        <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
          <span>Min: {minimum}</span>
          <span>Max: {maximum}</span>
        </div>
      </div>

      {/* Status Message */}
      <motion.p
        key={message}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={cn('mt-3 text-sm font-medium', colorClasses[color].text)}
      >
        {message}
      </motion.p>

      {/* Validation Messages */}
      {!isValid && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700"
        >
          <p className="text-xs text-gray-700 dark:text-gray-300">
            {current < minimum && (
              <>
                You need to add{' '}
                <span className="font-semibold">{minimum - current} more credits</span>{' '}
                to meet the minimum requirement.
              </>
            )}
            {current > maximum && (
              <>
                You need to remove{' '}
                <span className="font-semibold">{current - maximum} credits</span> to
                meet the maximum limit.
              </>
            )}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
