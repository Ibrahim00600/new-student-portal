'use client';

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { usePaymentReceipt } from '@/hooks/use-payment';
import { PaymentReceipt } from '@/components/payment/payment-receipt';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Printer } from 'lucide-react';

/**
 * Payment Receipt Page
 *
 * Displays and prints payment receipts
 */
export default function PaymentReceiptPage() {
  const params = useParams();
  const paymentId = params.paymentId as string;

  const { data: receiptData, isLoading, error } = usePaymentReceipt(paymentId);

  // Auto-print when loaded (if opened for printing)
  useEffect(() => {
    if (receiptData && !isLoading) {
      // Small delay to ensure content is rendered
      setTimeout(() => {
        window.print();
      }, 500);
    }
  }, [receiptData, isLoading]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-4xl">
          <CardContent className="p-8">
            <div className="space-y-4">
              <Skeleton className="h-8 w-64 mx-auto" />
              <Skeleton className="h-4 w-48 mx-auto" />
              <div className="space-y-2 mt-8">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (error || !receiptData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Receipt Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The payment receipt you're looking for could not be found or you don't have permission to view it.
            </p>
            <Button onClick={() => window.close()} variant="outline">
              Close Window
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Action buttons - hidden when printing */}
        <div className="mb-4 print:hidden flex justify-end gap-2">
          <Button onClick={() => window.print()} className="gap-2">
            <Printer className="h-4 w-4" />
            Print Receipt
          </Button>
          <Button onClick={() => window.close()} variant="outline">
            Close
          </Button>
        </div>

        {/* Receipt Component */}
        <PaymentReceipt data={receiptData} />
      </div>

      {/* Print styles */}
      <style jsx global>{`
        @media print {
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          button,
          .print\\:hidden {
            display: none !important;
          }

          * {
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}
