'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { AlertCircle, X, CreditCard, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import type { OutstandingPayment } from '@/types/dashboard';

interface OutstandingPaymentAlertProps {
  data?: OutstandingPayment;
  isLoading?: boolean;
}

export function OutstandingPaymentAlert({
  data,
  isLoading,
}: OutstandingPaymentAlertProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if alert was previously dismissed in this session
    const dismissed = sessionStorage.getItem('payment-alert-dismissed');
    if (dismissed === 'true') {
      setIsDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('payment-alert-dismissed', 'true');
  };

  if (isLoading || !data || !data.hasOutstanding || isDismissed) {
    return null;
  }

  const formatDeadline = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysUntilDeadline = () => {
    const deadline = new Date(data.deadline);
    const today = new Date();
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysUntilDeadline();
  const isUrgent = data.isOverdue || daysRemaining <= 7;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
        className="w-full"
      >
        <Alert
          variant={isUrgent ? 'destructive' : 'warning'}
          className={`relative border-2 ${
            isUrgent
              ? 'animate-pulse border-red-500 bg-red-50'
              : 'border-yellow-500 bg-yellow-50'
          }`}
        >
          {/* Close Button */}
          <button
            onClick={handleDismiss}
            className="absolute right-2 top-2 rounded-md p-1 transition-colors hover:bg-black/10"
            aria-label="Dismiss alert"
          >
            <X className="h-4 w-4" />
          </button>

          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="mb-2 pr-8 text-base font-bold">
            {data.isOverdue
              ? 'Payment Overdue!'
              : 'Outstanding Payment Required'}
          </AlertTitle>
          <AlertDescription>
            <div className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm">
                    You have an outstanding balance of{' '}
                    <span className="text-lg font-bold">
                      {formatCurrency(data.amount, data.currency)}
                    </span>
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <Clock className="h-3 w-3" />
                    <span>
                      {data.isOverdue ? (
                        <span className="font-semibold">
                          Overdue since {formatDeadline(data.deadline)}
                        </span>
                      ) : (
                        <span>
                          Due by {formatDeadline(data.deadline)}{' '}
                          {daysRemaining > 0 && (
                            <span
                              className={`font-semibold ${
                                daysRemaining <= 3
                                  ? 'text-red-600'
                                  : 'text-yellow-600'
                              }`}
                            >
                              ({daysRemaining} day
                              {daysRemaining !== 1 ? 's' : ''} remaining)
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <Link href="/dashboard/payment">
                  <Button
                    variant={isUrgent ? 'destructive' : 'default'}
                    className={`gap-2 ${
                      isUrgent
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-yellow-600 hover:bg-yellow-700'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay Now
                  </Button>
                </Link>
              </div>

              {data.isOverdue && (
                <div className="rounded-md border border-red-300 bg-red-100 p-2 text-xs text-red-800">
                  <p className="font-semibold">Warning:</p>
                  <p>
                    Your payment is overdue. Please settle your outstanding
                    balance immediately to avoid service interruption or
                    penalties.
                  </p>
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>
      </motion.div>
    </AnimatePresence>
  );
}
