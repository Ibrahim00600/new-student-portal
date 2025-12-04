'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { CheckCircle2, Calendar, FileText, ArrowRight } from 'lucide-react';
import { useFormatCurrency } from '@/hooks/use-payment';
import type { EligiblePayment } from '@/types/payment';

interface EligiblePaymentsTableProps {
  payments: EligiblePayment[];
  isLoading?: boolean;
  onSelectPayment?: (payment: EligiblePayment) => void;
  selectedPaymentId?: string;
}

/**
 * EligiblePaymentsTable Component
 *
 * Displays payments eligible for rollover with:
 * - Payment details (date, amount, purpose)
 * - Original semester information
 * - Eligibility status
 * - Selection functionality
 * - Filter options
 * - Responsive card layout
 */
export function EligiblePaymentsTable({
  payments,
  isLoading,
  onSelectPayment,
  selectedPaymentId,
}: EligiblePaymentsTableProps) {
  const { formatCurrency } = useFormatCurrency();

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  // Empty state
  if (!payments || payments.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Eligible Payments</h3>
            <p className="text-muted-foreground text-sm">
              You don&apos;t have any payments eligible for rollover at this time.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {payments.map((payment, index) => {
        const isSelected = selectedPaymentId === payment.id;
        const canRollover = payment.canRollover;

        return (
          <motion.div
            key={payment.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
          >
            <Card
              className={cn(
                'transition-all duration-200 cursor-pointer',
                isSelected && 'border-primary shadow-md ring-2 ring-primary/20',
                !canRollover && 'opacity-60',
                canRollover && 'hover:border-primary/50 hover:shadow-sm'
              )}
              onClick={() => canRollover && onSelectPayment?.(payment)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  {/* Payment Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'p-2 rounded-lg',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                      >
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-mono text-sm font-medium">
                            {payment.referenceNumber}
                          </p>
                          {!canRollover && (
                            <Badge variant="outline" className="text-xs">
                              Not Eligible
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(payment.date).toLocaleDateString('en-GB')}
                          </span>
                          <span>{payment.purpose}</span>
                        </div>
                      </div>
                    </div>

                    {/* Original Semester */}
                    <div className="ml-11 text-xs text-muted-foreground">
                      <span>Original: </span>
                      <span className="font-medium">
                        {payment.session} - Semester {payment.semester}
                      </span>
                    </div>

                    {/* Rollover reason (if not eligible) */}
                    {!canRollover && payment.rolloverReason && (
                      <div className="ml-11 text-xs text-destructive">
                        {payment.rolloverReason}
                      </div>
                    )}
                  </div>

                  {/* Amount and Select Button */}
                  <div className="text-right space-y-2">
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(payment.amount)}
                    </p>
                    {canRollover && onSelectPayment && (
                      <Button
                        variant={isSelected ? 'default' : 'outline'}
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPayment(payment);
                        }}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Selected
                          </>
                        ) : (
                          <>
                            Select
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
