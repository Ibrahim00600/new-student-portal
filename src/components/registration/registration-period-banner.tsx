'use client';

import { motion } from 'framer-motion';
import { Calendar, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { RegistrationPeriod, RegistrationPeriodStatus } from '@/types/registration';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/registration-utils';
import { cn } from '@/lib/utils';

interface RegistrationPeriodBannerProps {
  period: RegistrationPeriod;
  className?: string;
}

export function RegistrationPeriodBanner({
  period,
  className,
}: RegistrationPeriodBannerProps) {
  const { name, startDate, endDate, status, daysRemaining } = period;

  const getStatusConfig = (
    status: RegistrationPeriodStatus
  ): {
    variant: 'default' | 'destructive' | 'warning';
    icon: React.ElementType;
    badgeColor: string;
    message: string;
  } => {
    switch (status) {
      case 'Open':
        return {
          variant: 'default',
          icon: CheckCircle,
          badgeColor: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
          message:
            daysRemaining > 3
              ? `${daysRemaining} days remaining`
              : daysRemaining === 1
              ? 'Last day!'
              : `Only ${daysRemaining} days left!`,
        };
      case 'Not Started':
        return {
          variant: 'warning',
          icon: Clock,
          badgeColor:
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
          message: `Opens on ${formatDate(startDate)}`,
        };
      case 'Closed':
      case 'Expired':
        return {
          variant: 'destructive',
          icon: XCircle,
          badgeColor: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
          message: `Closed on ${formatDate(endDate)}`,
        };
      default:
        return {
          variant: 'default',
          icon: AlertCircle,
          badgeColor: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
          message: 'Status unknown',
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;
  const isUrgent = status === 'Open' && daysRemaining <= 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={className}
    >
      <Alert
        variant={config.variant}
        className={cn(
          'relative overflow-hidden',
          isUrgent && 'animate-pulse-slow border-2'
        )}
      >
        {/* Animated background for urgent alerts */}
        {isUrgent && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-transparent to-red-500/10"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}

        <div className="relative">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <AlertTitle className="flex items-center gap-2 mb-2">
                  <span>{name}</span>
                  <Badge className={config.badgeColor}>{status}</Badge>
                </AlertTitle>
                <AlertDescription>
                  <div className="space-y-2">
                    {/* Date Range */}
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {formatDate(startDate)} - {formatDate(endDate)}
                      </span>
                    </div>

                    {/* Status Message */}
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Clock className="h-4 w-4" />
                      <span>{config.message}</span>
                    </div>
                  </div>
                </AlertDescription>
              </div>
            </div>

            {/* Days Remaining Indicator */}
            {status === 'Open' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={cn(
                  'flex flex-col items-center justify-center rounded-lg p-3 min-w-[80px]',
                  isUrgent
                    ? 'bg-red-100 dark:bg-red-900/30'
                    : 'bg-green-100 dark:bg-green-900/30'
                )}
              >
                <div
                  className={cn(
                    'text-2xl font-bold',
                    isUrgent
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-green-600 dark:text-green-400'
                  )}
                >
                  {daysRemaining}
                </div>
                <div
                  className={cn(
                    'text-xs font-medium',
                    isUrgent
                      ? 'text-red-700 dark:text-red-300'
                      : 'text-green-700 dark:text-green-300'
                  )}
                >
                  day{daysRemaining !== 1 ? 's' : ''} left
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </Alert>
    </motion.div>
  );
}
