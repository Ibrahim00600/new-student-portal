'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useFormatCurrency } from '@/hooks/use-payment';
import { AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';
import type { EligiblePayment } from '@/types/payment';

interface RolloverConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  payment: EligiblePayment | null;
  targetSemester: string;
  targetSession: string;
  reason: string;
  isSubmitting?: boolean;
}

/**
 * RolloverConfirmationModal Component
 *
 * Confirmation dialog for rollover request with:
 * - Summary of rollover details
 * - Original and target semester display
 * - Amount confirmation
 * - Terms and conditions
 * - Confirm/Cancel actions
 */
export function RolloverConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  payment,
  targetSemester,
  targetSession,
  reason,
  isSubmitting,
}: RolloverConfirmationModalProps) {
  const { formatCurrency } = useFormatCurrency();

  if (!payment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Confirm Rollover Request
          </DialogTitle>
          <DialogDescription>
            Please review the details before submitting your rollover request
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Warning Alert */}
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Once submitted, this rollover request will be pending admin approval. You cannot
              modify the request after submission.
            </AlertDescription>
          </Alert>

          {/* Payment Summary */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Payment Details
            </h3>
            <div className="bg-muted/50 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Amount to Rollover</span>
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Reference Number</p>
                  <p className="font-mono font-medium">{payment.referenceNumber}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Payment Purpose</p>
                  <p className="font-medium">{payment.purpose}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Payment Date</p>
                  <p className="font-medium">
                    {new Date(payment.date).toLocaleDateString('en-GB')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Rollover Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Rollover Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                <p className="text-xs text-muted-foreground mb-1">From (Original)</p>
                <p className="font-semibold">
                  {payment.session} - Semester {payment.semester}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-green-100 dark:bg-green-950 border border-green-200 dark:border-green-900">
                <p className="text-xs text-muted-foreground mb-1">To (Target)</p>
                <p className="font-semibold text-green-900 dark:text-green-100">
                  {targetSession} - Semester {targetSemester}
                </p>
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Reason for Request
            </h3>
            <div className="bg-muted/30 p-3 rounded-md text-sm">{reason}</div>
          </div>

          {/* Terms */}
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Terms & Conditions
            </h3>
            <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
              <li>The rollover request is subject to admin approval</li>
              <li>Processing may take 3-5 business days</li>
              <li>You will be notified via email once processed</li>
              <li>Rejected requests may be resubmitted with modifications</li>
              <li>Approved rollovers cannot be reversed</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Confirm & Submit
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
