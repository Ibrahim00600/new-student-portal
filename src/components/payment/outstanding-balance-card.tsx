'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import {
  Wallet,
  TrendingUp,
  AlertTriangle,
  Clock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useFormatCurrency } from '@/hooks/use-payment';
import type { OutstandingBalance } from '@/types/payment';

interface OutstandingBalanceCardProps {
  data?: OutstandingBalance;
  isLoading?: boolean;
  onPayNow?: () => void;
}

/**
 * OutstandingBalanceCard Component
 *
 * Displays the student's outstanding balance with visual indicators,
 * payment progress, and deadline warnings.
 *
 * Features:
 * - Large animated balance display
 * - Color-coded status (green/yellow/red)
 * - Payment completion progress bar
 * - Deadline warnings
 * - Payment statistics
 * - Quick "Pay Now" action
 */
export function OutstandingBalanceCard({
  data,
  isLoading,
  onPayNow,
}: OutstandingBalanceCardProps) {
  const { formatCurrency } = useFormatCurrency();

  // Animated counter effect for the balance
  const [displayBalance, setDisplayBalance] = React.useState(0);

  React.useEffect(() => {
    if (data && data.outstandingAmount !== displayBalance) {
      const duration = 1000; // 1 second animation
      const steps = 60;
      const increment = (data.outstandingAmount - displayBalance) / steps;
      const stepDuration = duration / steps;

      let currentStep = 0;
      const timer = setInterval(() => {
        currentStep++;
        if (currentStep >= steps) {
          setDisplayBalance(data.outstandingAmount);
          clearInterval(timer);
        } else {
          setDisplayBalance((prev) => prev + increment);
        }
      }, stepDuration);

      return () => clearInterval(timer);
    }
  }, [data?.outstandingAmount]);

  // Determine status color
  const getStatusColor = () => {
    if (!data) return 'default';
    if (data.isOverdue) return 'destructive';
    if (data.isDueSoon) return 'warning';
    if (data.outstandingAmount === 0) return 'success';
    return 'default';
  };

  const statusColor = getStatusColor();

  // Get status icon
  const StatusIcon = data?.isOverdue
    ? AlertTriangle
    : data?.isDueSoon
    ? Clock
    : data?.outstandingAmount === 0
    ? CheckCircle2
    : Wallet;

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>Unable to load balance information</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const hasOutstanding = data.outstandingAmount > 0;
  const isPaid = data.outstandingAmount === 0;

  return (
    <Card
      className={cn(
        'overflow-hidden border-2 transition-all duration-300',
        statusColor === 'destructive' &&
          'border-destructive bg-destructive/5 dark:bg-destructive/10',
        statusColor === 'warning' && 'border-warning-500 bg-warning-50 dark:bg-warning-950',
        statusColor === 'success' && 'border-green-500 bg-green-50 dark:bg-green-950',
        statusColor === 'default' && 'border-border'
      )}
    >
      {/* Warning Alert */}
      {data.isOverdue && (
        <Alert variant="destructive" className="rounded-none border-0 border-b">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Payment Overdue!</strong> Your payment deadline has passed. Please settle your
            outstanding balance immediately to avoid penalties.
          </AlertDescription>
        </Alert>
      )}

      {data.isDueSoon && !data.isOverdue && (
        <Alert className="rounded-none border-0 border-b bg-warning-100 text-warning-900 dark:bg-warning-950 dark:text-warning-100">
          <Clock className="h-4 w-4" />
          <AlertDescription>
            <strong>Payment Due Soon!</strong> Your payment deadline is approaching. Please make
            your payment before {new Date(data.paymentDeadline).toLocaleDateString()}.
          </AlertDescription>
        </Alert>
      )}

      {isPaid && (
        <Alert className="rounded-none border-0 border-b bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-100">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>All Paid!</strong> You have no outstanding balance. Keep up the great work!
          </AlertDescription>
        </Alert>
      )}

      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <StatusIcon
            className={cn(
              'h-5 w-5',
              statusColor === 'destructive' && 'text-destructive',
              statusColor === 'warning' && 'text-warning-600',
              statusColor === 'success' && 'text-green-600',
              statusColor === 'default' && 'text-muted-foreground'
            )}
          />
          Outstanding Balance
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Main Balance Display */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center py-6 rounded-lg bg-background/50"
        >
          <p className="text-sm text-muted-foreground mb-2">Current Outstanding</p>
          <motion.p
            className={cn(
              'text-5xl font-bold tracking-tight',
              statusColor === 'destructive' && 'text-destructive',
              statusColor === 'warning' && 'text-warning-600',
              statusColor === 'success' && 'text-green-600',
              statusColor === 'default' && 'text-foreground'
            )}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            {formatCurrency(displayBalance)}
          </motion.p>
          {data.paymentDeadline && (
            <p className="text-sm text-muted-foreground mt-2">
              Due by: {new Date(data.paymentDeadline).toLocaleDateString('en-GB')}
            </p>
          )}
        </motion.div>

        {/* Payment Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Payment Progress</span>
            <span className="font-semibold">{data.completionPercentage.toFixed(1)}%</span>
          </div>
          <Progress
            value={data.completionPercentage}
            className={cn(
              'h-3',
              data.completionPercentage === 100 && '[&>div]:bg-green-600',
              data.completionPercentage >= 50 &&
                data.completionPercentage < 100 &&
                '[&>div]:bg-blue-600',
              data.completionPercentage < 50 && '[&>div]:bg-warning-600'
            )}
          />
        </div>

        {/* Payment Statistics Grid */}
        <div className="grid grid-cols-3 gap-3">
          {/* Total Fees */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="p-3 rounded-lg bg-muted/50 text-center"
          >
            <TrendingUp className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground mb-1">Total Fees</p>
            <p className="text-sm font-bold">{formatCurrency(data.totalFees)}</p>
          </motion.div>

          {/* Total Paid */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="p-3 rounded-lg bg-green-100 dark:bg-green-950 text-center"
          >
            <CheckCircle2 className="h-4 w-4 mx-auto mb-1 text-green-600" />
            <p className="text-xs text-muted-foreground mb-1">Total Paid</p>
            <p className="text-sm font-bold text-green-600">{formatCurrency(data.totalPaid)}</p>
          </motion.div>

          {/* Outstanding */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className={cn(
              'p-3 rounded-lg text-center',
              hasOutstanding
                ? 'bg-destructive/10 dark:bg-destructive/20'
                : 'bg-muted/50'
            )}
          >
            <Wallet className={cn(
              'h-4 w-4 mx-auto mb-1',
              hasOutstanding ? 'text-destructive' : 'text-muted-foreground'
            )} />
            <p className="text-xs text-muted-foreground mb-1">Outstanding</p>
            <p className={cn(
              'text-sm font-bold',
              hasOutstanding ? 'text-destructive' : 'text-muted-foreground'
            )}>
              {formatCurrency(data.outstandingAmount)}
            </p>
          </motion.div>
        </div>

        {/* Pay Now Button */}
        {hasOutstanding && onPayNow && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            <Button
              onClick={onPayNow}
              className="w-full group"
              size="lg"
              variant={data.isOverdue ? 'destructive' : 'default'}
            >
              <Wallet className="mr-2 h-4 w-4" />
              {data.isOverdue ? 'Pay Now - Overdue' : 'Make Payment'}
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>
        )}

        {/* Breakdown Link */}
        {data.breakdown && data.breakdown.length > 0 && (
          <div className="pt-3 border-t">
            <details className="group">
              <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center justify-between">
                <span>View Balance Breakdown</span>
                <ArrowRight className="h-4 w-4 transition-transform group-open:rotate-90" />
              </summary>
              <div className="mt-3 space-y-2">
                {data.breakdown.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between text-sm p-2 rounded bg-muted/50"
                  >
                    <span className="text-muted-foreground">{item.category}</span>
                    <div className="text-right">
                      <span className="font-medium">{formatCurrency(item.outstanding)}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        of {formatCurrency(item.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Compact version of the outstanding balance card for use in dashboards
 */
export function OutstandingBalanceCardCompact({
  data,
  isLoading,
  onPayNow,
}: OutstandingBalanceCardProps) {
  const { formatCurrency } = useFormatCurrency();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const hasOutstanding = data.outstandingAmount > 0;

  return (
    <Card
      className={cn(
        'border-l-4 transition-all duration-300',
        data.isOverdue && 'border-l-destructive bg-destructive/5',
        data.isDueSoon && !data.isOverdue && 'border-l-warning-500 bg-warning-50 dark:bg-warning-950',
        !hasOutstanding && 'border-l-green-500 bg-green-50 dark:bg-green-950'
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">Outstanding Balance</p>
            <p
              className={cn(
                'text-2xl font-bold',
                data.isOverdue && 'text-destructive',
                !hasOutstanding && 'text-green-600'
              )}
            >
              {formatCurrency(data.outstandingAmount)}
            </p>
            {data.paymentDeadline && hasOutstanding && (
              <p className="text-xs text-muted-foreground mt-1">
                Due: {new Date(data.paymentDeadline).toLocaleDateString('en-GB')}
              </p>
            )}
          </div>
          {hasOutstanding && onPayNow && (
            <Button onClick={onPayNow} variant={data.isOverdue ? 'destructive' : 'default'}>
              Pay Now
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
