'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  Eye,
  AlertCircle,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { useFormatCurrency } from '@/hooks/use-payment';
import type { RolloverRequest, RolloverStatus } from '@/types/payment';

interface RolloverHistoryProps {
  rollovers: RolloverRequest[];
  isLoading?: boolean;
  onViewDetails?: (rollover: RolloverRequest) => void;
}

function getStatusIcon(status: RolloverStatus) {
  switch (status) {
    case 'Approved':
      return CheckCircle2;
    case 'Applied':
      return Clock;
    case 'Rejected':
      return XCircle;
    default:
      return Clock;
  }
}

function getStatusColor(status: RolloverStatus) {
  switch (status) {
    case 'Approved':
      return 'border-l-green-500 bg-green-50 dark:bg-green-950';
    case 'Applied':
      return 'border-l-warning-500 bg-warning-50 dark:bg-warning-950';
    case 'Rejected':
      return 'border-l-destructive bg-destructive/5';
    default:
      return 'border-l-muted';
  }
}

export function RolloverHistory({ rollovers, isLoading, onViewDetails }: RolloverHistoryProps) {
  const { formatCurrency } = useFormatCurrency();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    );
  }

  if (!rollovers || rollovers.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Rollover History</h3>
            <p className="text-muted-foreground text-sm">
              You haven&apos;t made any rollover requests yet.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {rollovers.map((rollover, index) => {
        const StatusIcon = getStatusIcon(rollover.status);
        const statusColor = getStatusColor(rollover.status);

        return (
          <motion.div
            key={rollover.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
          >
            <Card className={cn('border-l-4 transition-shadow hover:shadow-md', statusColor)}>
              <CardContent className="p-4 md:p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        rollover.status === 'Approved' && 'bg-green-100 dark:bg-green-950',
                        rollover.status === 'Applied' && 'bg-warning-100 dark:bg-warning-950',
                        rollover.status === 'Rejected' && 'bg-destructive/10'
                      )}
                    >
                      <StatusIcon
                        className={cn(
                          'h-5 w-5',
                          rollover.status === 'Approved' && 'text-green-600',
                          rollover.status === 'Applied' && 'text-warning-600',
                          rollover.status === 'Rejected' && 'text-destructive'
                        )}
                      />
                    </div>
                    <div>
                      <Badge
                        variant={
                          rollover.status === 'Approved'
                            ? 'success'
                            : rollover.status === 'Applied'
                            ? 'warning'
                            : 'destructive'
                        }
                      >
                        {rollover.status}
                      </Badge>
                      {rollover.status === 'Approved' && rollover.dateProcessed && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Approved on {new Date(rollover.dateProcessed).toLocaleDateString('en-GB')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(rollover.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">Amount</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 pb-4 border-b">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Original</p>
                    <p className="font-medium text-sm">
                      {rollover.originalSession} - S{rollover.originalSemester}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Target</p>
                    <p className="font-medium text-sm">
                      {rollover.targetSession} - S{rollover.targetSemester}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-1">Reason</p>
                  <p className="text-sm bg-muted/30 p-2 rounded">{rollover.reason}</p>
                </div>

                {rollover.adminRemarks && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 uppercase">
                        Admin Remarks
                      </p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 p-3 rounded-md">
                      <p className="text-sm text-blue-900 dark:text-blue-100">
                        {rollover.adminRemarks}
                      </p>
                      {rollover.processedBy && (
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                          - {rollover.processedBy}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Applied {new Date(rollover.dateApplied).toLocaleDateString('en-GB')}
                  </span>
                  {onViewDetails && (
                    <Button variant="ghost" size="sm" onClick={() => onViewDetails(rollover)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
