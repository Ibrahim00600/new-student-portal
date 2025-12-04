'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, Mail, Phone, Building2, QrCode, AlertCircle, AlertTriangle } from 'lucide-react';
import { useFormatCurrency } from '@/hooks/use-payment';
import type { PaymentReceipt } from '@/types/payment';
import Image from 'next/image';

interface PaymentReceiptProps {
  data: PaymentReceipt;
  className?: string;
}

// Determine receipt status based on outstanding balance
function getReceiptStatus(outstandingAfter: number, totalBilled: number = 0) {
  if (outstandingAfter === 0) {
    return {
      type: 'completed' as const,
      color: 'green',
      bgClass: 'bg-green-50',
      borderClass: 'border-green-500',
      textClass: 'text-green-700',
      accentClass: 'bg-green-500',
      icon: CheckCircle2,
      label: 'Fully Paid - No Outstanding Balance',
    };
  } else if (outstandingAfter < totalBilled * 0.5) {
    return {
      type: 'partial' as const,
      color: 'orange',
      bgClass: 'bg-orange-50',
      borderClass: 'border-orange-500',
      textClass: 'text-orange-700',
      accentClass: 'bg-orange-500',
      icon: AlertTriangle,
      label: 'Partial Payment - Outstanding Balance Remaining',
    };
  } else {
    return {
      type: 'incomplete' as const,
      color: 'red',
      bgClass: 'bg-red-50',
      borderClass: 'border-red-500',
      textClass: 'text-red-700',
      accentClass: 'bg-red-500',
      icon: AlertCircle,
      label: 'Incomplete Payment - Significant Balance Outstanding',
    };
  }
}

/**
 * PaymentReceipt Component
 *
 * A beautiful, print-optimized receipt with:
 * - Color-coded status (green/orange/red)
 * - School branding with logo
 * - Student profile with photo
 * - Payment details
 * - Responsive and print-friendly
 */
export function PaymentReceipt({ data: receipt, className }: PaymentReceiptProps) {
  const { formatCurrency } = useFormatCurrency();

  const totalBilled = receipt.lineItems.reduce((sum, item) => sum + item.amount, 0);
  const status = getReceiptStatus(receipt.payment.outstandingAfter, totalBilled);
  const StatusIcon = status.icon;

  return (
    <div className={cn('payment-receipt max-w-3xl mx-auto', className)}>
      {/* Receipt Container with Color-Coded Border */}
      <div className={cn('bg-white text-black shadow-lg rounded-lg overflow-hidden border-4', status.borderClass)}>
        {/* Color-Coded Header Stripe */}
        <div className={cn('h-2', status.accentClass)} />

        <div className="p-6">
          {/* Header with Logo */}
          <div className="text-center mb-4 pb-3 border-b-2 border-gray-200">
            <div className="flex items-center justify-center mb-2">
              {/* Logo */}
              <div className="relative w-16 h-16">
                <Image
                  src="/logo.png"
                  alt="Cosmopolitan University"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Cosmopolitan University
            </h1>
            <p className="text-sm font-semibold text-blue-600">Payment Receipt</p>
            <p className="text-xs text-gray-600 mt-1">
              Plot 432, Yakubu J. Pam Street, CBD, Abuja | Tel: +234 805 208 0828
            </p>
          </div>

          {/* Receipt Info Header with Status */}
          <div className="flex items-start justify-between mb-3 pb-2 border-b border-gray-200">
            <div>
              <p className="text-xs text-gray-500">Receipt Number</p>
              <p className="font-mono text-sm font-semibold text-gray-900">
                {receipt.receiptNumber}
              </p>
            </div>
            <div className="text-right">
              <div className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold', status.bgClass, status.textClass)}>
                <StatusIcon className={cn('h-3.5 w-3.5', status.textClass)} />
                {status.type === 'completed' && 'FULLY PAID'}
                {status.type === 'partial' && 'PARTIAL'}
                {status.type === 'incomplete' && 'INCOMPLETE'}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(receipt.issueDate).toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>

          {/* Student Profile Section - Compact */}
          <div className="mb-3 pb-3 border-b border-gray-200">
            <div className="grid grid-cols-4 gap-x-4 gap-y-1.5 text-xs">
              <div>
                <p className="text-gray-500">Student ID</p>
                <p className="font-bold text-gray-900">{receipt.student.id}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-500">Name</p>
                <p className="font-bold text-gray-900">{receipt.student.name}</p>
              </div>
              <div>
                <p className="text-gray-500">Level/Semester</p>
                <p className="font-semibold text-gray-900">
                  L{receipt.student.level}/S{receipt.student.semester}
                </p>
              </div>
            </div>
          </div>

        {/* Payment Details - Compact */}
        <div className="mb-3 pb-2 border-b border-gray-200">
          <div className="grid grid-cols-5 gap-x-3 gap-y-1.5 text-xs">
            <div className="col-span-2">
              <p className="text-gray-500">Ref Number</p>
              <p className="font-mono font-semibold text-gray-900 text-xs">
                {receipt.payment.referenceNumber}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Date</p>
              <p className="font-semibold text-gray-900">
                {new Date(receipt.payment.date).toLocaleDateString('en-GB')}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Method</p>
              <p className="font-semibold text-gray-900">{receipt.payment.method}</p>
            </div>
            <div>
              <p className="text-gray-500">Purpose</p>
              <p className="font-semibold text-gray-900">{receipt.payment.purpose}</p>
            </div>
          </div>
        </div>

        {/* Line Items Table - Compact */}
        <div className="mb-3">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 border-y border-gray-300">
                <th className="text-left p-1.5 font-semibold text-gray-700">
                  Description
                </th>
                {receipt.lineItems[0]?.quantity && (
                  <>
                    <th className="text-center p-1.5 font-semibold text-gray-700">
                      Qty
                    </th>
                    <th className="text-right p-1.5 font-semibold text-gray-700">
                      Unit Price
                    </th>
                  </>
                )}
                <th className="text-right p-1.5 font-semibold text-gray-700">Amount</th>
              </tr>
            </thead>
            <tbody>
              {receipt.lineItems.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="p-1.5 text-gray-900">{item.description}</td>
                  {item.quantity && (
                    <>
                      <td className="p-1.5 text-center text-gray-900">{item.quantity}</td>
                      <td className="p-1.5 text-right text-gray-900">
                        {item.unitPrice && formatCurrency(item.unitPrice)}
                      </td>
                    </>
                  )}
                  <td className="p-1.5 text-right font-semibold text-gray-900">
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t-2 border-gray-300">
                <td
                  colSpan={receipt.lineItems[0]?.quantity ? 3 : 1}
                  className="p-1.5 text-right font-bold text-gray-900 text-sm"
                >
                  TOTAL AMOUNT PAID
                </td>
                <td className="p-1.5 text-right font-bold text-green-600 text-base">
                  {formatCurrency(receipt.payment.amount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

          {/* Outstanding Balance After Payment - Compact */}
          <div className={cn('mb-3 p-3 rounded border-2', status.bgClass, status.borderClass)}>
            <div className="flex items-center justify-between">
              <div>
                <p className={cn('text-xs font-semibold mb-1', status.textClass)}>
                  Outstanding Balance
                </p>
                <p className={cn('text-2xl font-bold', status.textClass)}>
                  {formatCurrency(receipt.payment.outstandingAfter)}
                </p>
              </div>
              <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold', status.bgClass, status.textClass)}>
                <StatusIcon className={cn('h-4 w-4', status.textClass)} />
                {status.type === 'completed' && 'Cleared'}
                {status.type === 'partial' && 'Partial'}
                {status.type === 'incomplete' && 'Due'}
              </div>
            </div>
          </div>

        {/* Footer - Compact */}
        <div className="mt-3 pt-2 border-t border-gray-200 text-xs text-gray-500">
          <div className="text-center">
            <p className="font-semibold text-gray-700 mb-1">This is an official computer-generated receipt.</p>
            <p className="mb-1">Date: {new Date().toLocaleDateString('en-GB')} | Time: {new Date().toLocaleTimeString('en-GB')}</p>
            <p>Contact: +234 805 208 0828 | finance@cosmopolitan.edu.ng</p>
          </div>
        </div>
        </div>
      </div>

      {/* Print Styles - Optimized for one page */}
      <style jsx>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm;
          }

          .payment-receipt {
            max-width: 100%;
            margin: 0;
            padding: 0;
          }

          .payment-receipt > div {
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }

          /* Hide navigation and other UI elements */
          nav,
          header,
          footer,
          .no-print,
          button {
            display: none !important;
          }

          /* Optimize for printing */
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
            margin: 0;
            padding: 0;
          }

          /* Prevent page breaks inside elements */
          table,
          .border-b,
          .border-t {
            page-break-inside: avoid;
          }

          /* Keep borders visible but thinner for print */
          .border,
          .border-t,
          .border-b,
          .border-gray-200,
          .border-gray-300 {
            border-color: #000 !important;
            border-width: 1px !important;
          }

          /* Ensure everything fits on one page */
          html,
          body {
            height: auto;
            overflow: visible;
          }
        }
      `}</style>
    </div>
  );
}
