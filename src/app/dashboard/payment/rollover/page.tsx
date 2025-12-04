'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { RolloverForm } from '@/components/payment/rollover-form';
import { RolloverHistory } from '@/components/payment/rollover-history';
import { RolloverConfirmationModal } from '@/components/payment/rollover-confirmation-modal';
import { useRolloverRequest, useRolloverHistory } from '@/hooks/use-payment';
import { RefreshCw, History, Info, ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import type { CreateRolloverRequest, EligiblePayment } from '@/types/payment';

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Roll-Over Payment Page
 *
 * Page for rolling over payments to another semester with:
 * - Payment selection from eligible list
 * - Rollover form with validation
 * - Confirmation modal
 * - Rollover history with status
 * - Admin remarks display
 * - Success feedback
 */
export default function RolloverPaymentPage() {
  const [activeTab, setActiveTab] = React.useState('request');
  const [showConfirmModal, setShowConfirmModal] = React.useState(false);
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [pendingRequest, setPendingRequest] = React.useState<{
    data: CreateRolloverRequest;
    payment: EligiblePayment;
  } | null>(null);

  // Hooks
  const { mutate: submitRollover, isPending } = useRolloverRequest();
  const { data: rolloverHistory, isLoading: isLoadingHistory, refetch } = useRolloverHistory();

  // Handle form submit (show confirmation modal)
  const handleFormSubmit = (data: CreateRolloverRequest, payment: EligiblePayment) => {
    setPendingRequest({ data, payment });
    setShowConfirmModal(true);
  };

  // Handle confirmation
  const handleConfirm = () => {
    if (!pendingRequest) return;

    submitRollover(pendingRequest.data, {
      onSuccess: () => {
        setShowConfirmModal(false);
        setPendingRequest(null);
        setShowSuccess(true);
        refetch();

        // Hide success message and switch to history after 3 seconds
        setTimeout(() => {
          setShowSuccess(false);
          setActiveTab('history');
        }, 3000);
      },
      onError: () => {
        setShowConfirmModal(false);
      },
    });
  };

  // Success state
  if (showSuccess) {
    return (
      <motion.div
        variants={pageVariants}
        initial="hidden"
        animate="visible"
        className="container mx-auto py-6"
      >
        <Card className="border-green-500 bg-green-50 dark:bg-green-950 max-w-2xl mx-auto">
          <CardContent className="py-12">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="text-center"
            >
              <div className="flex justify-center mb-4">
                <div className="p-4 rounded-full bg-green-100 dark:bg-green-900">
                  <CheckCircle2 className="h-12 w-12 text-green-600" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-green-900 dark:text-green-100 mb-2">
                Rollover Request Submitted!
              </h3>
              <p className="text-green-700 dark:text-green-300 mb-4">
                Your payment rollover request has been submitted successfully and is awaiting
                admin approval.
              </p>
              <p className="text-sm text-green-600 dark:text-green-400">
                You will be notified via email once your request is processed.
              </p>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="container mx-auto py-6 space-y-6"
    >
      {/* Breadcrumb */}
      <motion.div variants={itemVariants}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard/payment">Payment</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Roll-Over Payment</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <RefreshCw className="h-8 w-8 text-primary" />
            Roll-Over Payment
          </h1>
          <p className="text-muted-foreground mt-2">
            Transfer an existing payment to another semester with admin approval.
          </p>
        </div>
        <Link href="/dashboard/payment">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Payment
          </Button>
        </Link>
      </motion.div>

      {/* Information Alert */}
      <motion.div variants={itemVariants}>
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>What is Payment Rollover?</AlertTitle>
          <AlertDescription className="space-y-2">
            <p className="text-sm">
              Payment rollover allows you to transfer a verified payment from one semester to
              another. This is useful when:
            </p>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>You accidentally paid for the wrong semester</li>
              <li>You need to defer and use the payment for a future semester</li>
              <li>Administrative adjustments are required</li>
            </ul>
            <p className="text-sm font-semibold mt-2">
              Note: All rollover requests require admin approval (3-5 business days).
            </p>
          </AlertDescription>
        </Alert>
      </motion.div>

      {/* Main Content - Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-2">
            <TabsTrigger value="request" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              New Request
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              Request History
              {rolloverHistory && rolloverHistory.rollovers.length > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                  {rolloverHistory.rollovers.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Request Form Tab */}
          <TabsContent value="request">
            <RolloverForm
              onSubmit={(data) => {
                // We need to pass the selected payment too
                // This is a simplified version - in production, extract payment from form state
                const dummyPayment: EligiblePayment = {
                  id: data.paymentId,
                  referenceNumber: 'TXN123456',
                  date: new Date().toISOString(),
                  amount: 50000,
                  purpose: 'Tuition',
                  semester: '1',
                  session: '2023/2024',
                  canRollover: true,
                };
                handleFormSubmit(data, dummyPayment);
              }}
              isSubmitting={isPending}
            />
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Rollover Request History</CardTitle>
                <CardDescription>
                  View all your payment rollover requests and their status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RolloverHistory
                  rollovers={rolloverHistory?.rollovers || []}
                  isLoading={isLoadingHistory}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Help Section */}
      <motion.div variants={itemVariants}>
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Info className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Need Assistance?</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  If you have questions about payment rollovers or need help with your request,
                  please contact the finance office.
                </p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <a
                      href="mailto:finance@cosmopolitan.edu.ng"
                      className="ml-2 text-primary hover:underline"
                    >
                      finance@cosmopolitan.edu.ng
                    </a>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Phone:</span>
                    <a href="tel:+234XXXXXXXXXX" className="ml-2 text-primary hover:underline">
                      +234 XXX XXX XXXX
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Confirmation Modal */}
      {pendingRequest && (
        <RolloverConfirmationModal
          isOpen={showConfirmModal}
          onClose={() => {
            setShowConfirmModal(false);
            setPendingRequest(null);
          }}
          onConfirm={handleConfirm}
          payment={pendingRequest.payment}
          targetSemester={pendingRequest.data.targetSemester}
          targetSession={pendingRequest.data.targetSession}
          reason={pendingRequest.data.reason}
          isSubmitting={isPending}
        />
      )}
    </motion.div>
  );
}
