'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Eye,
  Printer,
  Download,
  FileText,
  CreditCard,
  Banknote,
  Smartphone,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Receipt,
} from 'lucide-react';
import { useFormatCurrency } from '@/hooks/use-payment';
import type { Payment, PaymentStatus, PaymentMethod } from '@/types/payment';

interface PaymentHistoryTableProps {
  payments: Payment[];
  isLoading?: boolean;
  onViewDetails?: (payment: Payment) => void;
  onPrintReceipt?: (paymentId: string) => void;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

/**
 * Get payment status badge variant
 */
function getStatusVariant(status: PaymentStatus): 'default' | 'success' | 'warning' | 'destructive' {
  switch (status) {
    case 'Verified':
      return 'success';
    case 'Pending':
      return 'warning';
    case 'Rejected':
      return 'destructive';
    default:
      return 'default';
  }
}

/**
 * Get payment method icon
 */
function getPaymentMethodIcon(method: PaymentMethod) {
  switch (method) {
    case 'Bank Transfer':
      return Banknote;
    case 'Card':
      return CreditCard;
    case 'Online':
      return Smartphone;
    case 'Cash':
      return Wallet;
    default:
      return Wallet;
  }
}

/**
 * PaymentHistoryTable Component
 *
 * Displays a comprehensive table of payment history with:
 * - Sortable columns
 * - Status badges
 * - Payment method icons
 * - Action buttons (View, Print)
 * - Pagination
 * - Responsive mobile card view
 * - Loading skeletons
 * - Empty state
 */
export function PaymentHistoryTable({
  payments,
  isLoading,
  onViewDetails,
  onPrintReceipt,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}: PaymentHistoryTableProps) {
  const { formatCurrency } = useFormatCurrency();

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-3">
        {/* Desktop skeleton */}
        <div className="hidden md:block rounded-md border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16">SN</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead className="text-center">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell className="text-center">
                    <Skeleton className="h-4 w-8 mx-auto" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile skeleton */}
        <div className="md:hidden space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (!payments || payments.length === 0) {
    return (
      <Card>
        <CardContent className="py-16">
          <div className="text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Payment History</h3>
            <p className="text-muted-foreground text-sm">
              You haven&apos;t made any payments yet. Your payment history will appear here once
              you make your first payment.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold w-16">SN</TableHead>
              <TableHead className="font-semibold">Description</TableHead>
              <TableHead className="font-semibold">Amount</TableHead>
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Balance</TableHead>
              <TableHead className="font-semibold text-center">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment, index) => {
              const PaymentIcon = getPaymentMethodIcon(payment.method);

              return (
                <motion.tr
                  key={payment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  className="hover:bg-muted/50 transition-colors"
                >
                  {/* SN */}
                  <TableCell className="font-medium text-center">
                    {index + 1}
                  </TableCell>

                  {/* Description with Reference Number below */}
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{payment.description}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        Ref: {payment.referenceNumber}
                      </p>
                    </div>
                  </TableCell>

                  {/* Amount with Method below */}
                  <TableCell>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-green-600">
                        {formatCurrency(payment.amount)}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <PaymentIcon className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{payment.method}</span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Date */}
                  <TableCell className="text-sm">
                    {new Date(payment.date).toLocaleDateString('en-GB')}
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Badge variant={getStatusVariant(payment.status)} className="font-medium">
                      {payment.status}
                    </Badge>
                  </TableCell>

                  {/* Balance */}
                  <TableCell className="font-medium">
                    {formatCurrency(payment.outstandingAfter)}
                  </TableCell>

                  {/* View Actions */}
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      {onViewDetails && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewDetails(payment)}
                          title="View Details"
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      )}
                      {onPrintReceipt && payment.status === 'Verified' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onPrintReceipt(payment.id)}
                          title="Print Receipt"
                          className="h-8 w-8 p-0"
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </motion.tr>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {payments.map((payment, index) => {
          const PaymentIcon = getPaymentMethodIcon(payment.method);

          return (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <Card className="overflow-hidden hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground mb-1">Reference Number</p>
                      <p className="font-mono text-sm font-medium">{payment.referenceNumber}</p>
                    </div>
                    <Badge variant={getStatusVariant(payment.status)} className="font-medium">
                      {payment.status}
                    </Badge>
                  </div>

                  {/* Amount and Date */}
                  <div className="grid grid-cols-2 gap-3 mb-3 pb-3 border-b">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Amount Paid</p>
                      <p className="text-lg font-bold text-green-600">
                        {formatCurrency(payment.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Payment Date</p>
                      <p className="text-sm font-medium">
                        {new Date(payment.date).toLocaleDateString('en-GB')}
                      </p>
                    </div>
                  </div>

                  {/* Payment Method and Description */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2">
                      <PaymentIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Payment Method:</span>
                      <span className="text-sm font-medium">{payment.method}</span>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Description</p>
                      <p className="text-sm">{payment.description}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Balance After Payment</p>
                      <p className="text-sm font-medium">{formatCurrency(payment.outstandingAfter)}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {onViewDetails && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewDetails(payment)}
                        className="flex-1"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    )}
                    {onPrintReceipt && payment.status === 'Verified' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPrintReceipt(payment.id)}
                        className="flex-1"
                      >
                        <Printer className="h-4 w-4 mr-2" />
                        Print
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between px-2">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Loading skeleton for the table
 */
export function PaymentHistoryTableSkeleton() {
  return (
    <div className="space-y-3">
      <div className="hidden md:block rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-16">SN</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead className="text-center">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell className="text-center">
                  <Skeleton className="h-4 w-8 mx-auto" />
                </TableCell>
                <TableCell>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </TableCell>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="md:hidden space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-64 w-full" />
        ))}
      </div>
    </div>
  );
}
