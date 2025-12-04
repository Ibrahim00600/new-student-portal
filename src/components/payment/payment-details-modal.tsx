'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Download,
  Printer,
  Receipt,
  Calendar,
  CreditCard,
  FileText,
  User,
  CheckCircle2,
  XCircle,
  Clock,
  QrCode,
} from 'lucide-react';
import { usePaymentReceipt, useFormatCurrency, usePrintReceipt } from '@/hooks/use-payment';
import type { Payment, PaymentStatus } from '@/types/payment';

interface PaymentDetailsModalProps {
  payment: Payment | null;
  isOpen: boolean;
  onClose: () => void;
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
      return 'text-green-600 bg-green-100 dark:bg-green-950';
    case 'Pending':
      return 'text-warning-600 bg-warning-100 dark:bg-warning-950';
    case 'Rejected':
      return 'text-destructive bg-destructive/10';
    default:
      return 'text-muted-foreground bg-muted';
  }
}

/**
 * PaymentDetailsModal Component
 *
 * Displays comprehensive payment information including:
 * - Full payment details
 * - Payment breakdown (line items)
 * - Receipt preview
 * - Print and download options
 * - QR code for verification
 * - Status information and remarks
 */
export function PaymentDetailsModal({ payment, isOpen, onClose }: PaymentDetailsModalProps) {
  const { formatCurrency } = useFormatCurrency();
  const { printReceipt } = usePrintReceipt();

  // Fetch receipt details if payment is verified
  const {
    data: receiptData,
    isLoading: isLoadingReceipt,
  } = usePaymentReceipt(payment?.id || '');

  if (!payment) return null;

  const StatusIcon = getStatusIcon(payment.status);
  const statusColor = getStatusColor(payment.status);

  const handlePrint = () => {
    if (payment.status === 'Verified') {
      printReceipt(payment.id);
    }
  };

  const handleDownload = async () => {
    // TODO: Implement PDF download
    console.log('Download receipt:', payment.id);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Payment Details
          </DialogTitle>
          <DialogDescription>
            Reference: {payment.referenceNumber}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status Banner */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'flex items-center justify-between p-4 rounded-lg',
              statusColor
            )}
          >
            <div className="flex items-center gap-3">
              <StatusIcon className="h-6 w-6" />
              <div>
                <p className="font-semibold">Status: {payment.status}</p>
                {payment.status === 'Verified' && payment.verifiedDate && (
                  <p className="text-sm opacity-90">
                    Verified on {new Date(payment.verifiedDate).toLocaleDateString('en-GB')}
                  </p>
                )}
                {payment.status === 'Pending' && (
                  <p className="text-sm opacity-90">
                    Awaiting verification from admin
                  </p>
                )}
              </div>
            </div>
            {payment.status === 'Verified' && (
              <Badge variant="success" className="text-sm">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Verified
              </Badge>
            )}
          </motion.div>

          {/* Payment Information Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Calendar className="h-4 w-4" />
                <span>Payment Date</span>
              </div>
              <p className="font-medium">
                {new Date(payment.date).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <CreditCard className="h-4 w-4" />
                <span>Payment Method</span>
              </div>
              <p className="font-medium">{payment.method}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <FileText className="h-4 w-4" />
                <span>Purpose</span>
              </div>
              <p className="font-medium">{payment.purpose}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Receipt className="h-4 w-4" />
                <span>Semester</span>
              </div>
              <p className="font-medium">
                {payment.session} - Semester {payment.semester}
              </p>
            </div>
          </div>

          <Separator />

          {/* Amount Details */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-3">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Payment Summary
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="text-2xl font-bold text-green-600">
                  {formatCurrency(payment.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Outstanding Balance After</span>
                <span className="font-semibold">
                  {formatCurrency(payment.outstandingAfter)}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          {payment.description && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold text-sm mb-2 text-muted-foreground uppercase tracking-wide">
                  Description
                </h3>
                <p className="text-sm bg-muted/30 p-3 rounded-md">{payment.description}</p>
              </div>
            </>
          )}

          {/* Receipt Details (if verified) */}
          {payment.status === 'Verified' && receiptData && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wide">
                  Receipt Details
                </h3>
                {isLoadingReceipt ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">Receipt Number:</span>
                        <p className="font-mono font-medium">{receiptData.receiptNumber}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Issue Date:</span>
                        <p className="font-medium">
                          {new Date(receiptData.issueDate).toLocaleDateString('en-GB')}
                        </p>
                      </div>
                    </div>

                    {/* Line Items */}
                    {receiptData.lineItems && receiptData.lineItems.length > 0 && (
                      <div className="border rounded-md overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-muted/50">
                            <tr>
                              <th className="text-left p-2 font-medium">Description</th>
                              <th className="text-right p-2 font-medium">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {receiptData.lineItems.map((item, index) => (
                              <tr key={index} className="border-t">
                                <td className="p-2">{item.description}</td>
                                <td className="p-2 text-right font-medium">
                                  {formatCurrency(item.amount)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-muted/30 border-t-2">
                            <tr>
                              <td className="p-2 font-semibold">Total</td>
                              <td className="p-2 text-right font-bold text-green-600">
                                {formatCurrency(payment.amount)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Admin Remarks */}
          {payment.remarks && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold text-sm mb-2 text-muted-foreground uppercase tracking-wide">
                  Admin Remarks
                </h3>
                <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-900 p-3 rounded-md">
                  <p className="text-sm text-blue-900 dark:text-blue-100">{payment.remarks}</p>
                  {payment.verifiedBy && (
                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                      - {payment.verifiedBy}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* QR Code (if available) */}
          {payment.status === 'Verified' && receiptData?.qrCode && (
            <>
              <Separator />
              <div className="text-center">
                <h3 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wide">
                  Verification Code
                </h3>
                <div className="inline-flex items-center justify-center p-4 bg-white rounded-lg border-2 border-muted">
                  <QrCode className="h-32 w-32 text-muted-foreground" />
                  {/* In production, render actual QR code here */}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Scan to verify payment authenticity
                </p>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {payment.status === 'Verified' && (
            <>
              <Button variant="outline" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              <Button onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print Receipt
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
