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
  RefreshCw,
  AlertCircle,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { useFormatCurrency } from '@/hooks/use-payment';
import type { UploadedPaymentProof, PaymentStatus } from '@/types/payment';

interface UploadHistoryListProps {
  uploads: UploadedPaymentProof[];
  isLoading?: boolean;
  onViewProof?: (upload: UploadedPaymentProof) => void;
  onReupload?: (upload: UploadedPaymentProof) => void;
}

/**
 * Get status icon based on payment status
 */
function getStatusIcon(status: PaymentStatus) {
  switch (status) {
    case 'Verified':
      return CheckCircle2;
    case 'Pending':
      return Clock;
    case 'Rejected':
      return XCircle;
    default:
      return Clock;
  }
}

/**
 * Get status color classes
 */
function getStatusColor(status: PaymentStatus) {
  switch (status) {
    case 'Verified':
      return 'border-l-green-500 bg-green-50 dark:bg-green-950';
    case 'Pending':
      return 'border-l-warning-500 bg-warning-50 dark:bg-warning-950';
    case 'Rejected':
      return 'border-l-destructive bg-destructive/5';
    default:
      return 'border-l-muted';
  }
}

/**
 * UploadHistoryList Component
 *
 * Displays a list of uploaded payment proofs with:
 * - Status indicators (Pending, Verified, Rejected)
 * - Upload date and verification date
 * - Payment details
 * - Admin remarks display
 * - View proof action
 * - Re-upload option if rejected
 * - Responsive card layout
 */
export function UploadHistoryList({
  uploads,
  isLoading,
  onViewProof,
  onReupload,
}: UploadHistoryListProps) {
  const { formatCurrency } = useFormatCurrency();

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-48 w-full" />
        ))}
      </div>
    );
  }

  // Empty state
  if (!uploads || uploads.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Upload History</h3>
            <p className="text-muted-foreground text-sm">
              You haven&apos;t uploaded any payment proofs yet. Upload your first payment proof to
              see it here.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {uploads.map((upload, index) => {
        const StatusIcon = getStatusIcon(upload.status);
        const statusColor = getStatusColor(upload.status);

        return (
          <motion.div
            key={upload.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
          >
            <Card className={cn('border-l-4 transition-shadow hover:shadow-md', statusColor)}>
              <CardContent className="p-4 md:p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        upload.status === 'Verified' && 'bg-green-100 dark:bg-green-950',
                        upload.status === 'Pending' && 'bg-warning-100 dark:bg-warning-950',
                        upload.status === 'Rejected' && 'bg-destructive/10'
                      )}
                    >
                      <StatusIcon
                        className={cn(
                          'h-5 w-5',
                          upload.status === 'Verified' && 'text-green-600',
                          upload.status === 'Pending' && 'text-warning-600',
                          upload.status === 'Rejected' && 'text-destructive'
                        )}
                      />
                    </div>
                    <div>
                      <Badge
                        variant={
                          upload.status === 'Verified'
                            ? 'success'
                            : upload.status === 'Pending'
                            ? 'warning'
                            : 'destructive'
                        }
                        className="font-medium"
                      >
                        {upload.status}
                      </Badge>
                      {upload.status === 'Verified' && upload.dateVerified && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Verified on {new Date(upload.dateVerified).toLocaleDateString('en-GB')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(upload.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">Amount</p>
                  </div>
                </div>

                {/* Payment Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 pb-4 border-b">
                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
                      <FileText className="h-3 w-3" />
                      <span>Purpose</span>
                    </div>
                    <p className="font-medium text-sm">{upload.paymentFor}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
                      <CreditCard className="h-3 w-3" />
                      <span>Method</span>
                    </div>
                    <p className="font-medium text-sm">{upload.paymentMethod}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
                      <Calendar className="h-3 w-3" />
                      <span>Payment Date</span>
                    </div>
                    <p className="font-medium text-sm">
                      {new Date(upload.paymentDate).toLocaleDateString('en-GB')}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Semester</p>
                    <p className="font-medium text-sm">
                      {upload.session} - S{upload.semester}
                    </p>
                  </div>
                </div>

                {/* Reference Number */}
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-1">Reference Number</p>
                  <p className="font-mono text-sm font-medium">{upload.referenceNumber}</p>
                </div>

                {/* Description */}
                {upload.description && (
                  <div className="mb-4">
                    <p className="text-xs text-muted-foreground mb-1">Description</p>
                    <p className="text-sm bg-muted/30 p-2 rounded">{upload.description}</p>
                  </div>
                )}

                {/* Admin Remarks (if rejected or has remarks) */}
                {upload.adminRemarks && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-blue-600" />
                      <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 uppercase">
                        Admin Remarks
                      </p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 p-3 rounded-md">
                      <p className="text-sm text-blue-900 dark:text-blue-100">
                        {upload.adminRemarks}
                      </p>
                      {upload.verifiedBy && (
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                          - {upload.verifiedBy}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {onViewProof && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewProof(upload)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Proof
                    </Button>
                  )}

                  {upload.status === 'Rejected' && onReupload && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => onReupload(upload)}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Re-upload
                    </Button>
                  )}

                  <div className="ml-auto text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Uploaded {new Date(upload.dateUploaded).toLocaleDateString('en-GB')}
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

/**
 * Loading skeleton for upload history
 */
export function UploadHistoryListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-56 w-full" />
      ))}
    </div>
  );
}
