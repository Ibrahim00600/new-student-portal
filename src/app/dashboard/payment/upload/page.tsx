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
import { UploadPaymentForm } from '@/components/payment/upload-payment-form';
import { UploadHistoryList } from '@/components/payment/upload-history';
import { useUploadHistory } from '@/hooks/use-payment';
import { Upload, History, Info, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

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
 * Upload Payment Page
 *
 * Page for uploading payment proof with:
 * - Upload form with file dropzone
 * - Upload history list
 * - Status tracking
 * - Re-upload option for rejected proofs
 * - Instructions and guidelines
 * - Tabs for form and history
 */
export default function UploadPaymentPage() {
  const [activeTab, setActiveTab] = React.useState('upload');

  // Fetch upload history
  const { data: uploadHistory, isLoading, refetch } = useUploadHistory();

  const handleUploadSuccess = () => {
    // Switch to history tab and refetch
    setActiveTab('history');
    refetch();
  };

  const handleViewProof = (upload: any) => {
    // Open proof in new window
    if (upload.proofPath) {
      window.open(upload.proofPath, '_blank');
    }
  };

  const handleReupload = (upload: any) => {
    // Switch to upload tab
    setActiveTab('upload');
    // TODO: Pre-fill form with existing data
  };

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
              <BreadcrumbPage>Upload Payment Proof</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Upload className="h-8 w-8 text-primary" />
            Upload Payment Proof
          </h1>
          <p className="text-muted-foreground mt-2">
            Submit your payment evidence for verification by the finance office.
          </p>
        </div>
        <Link href="/dashboard/payment">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Payment
          </Button>
        </Link>
      </motion.div>

      {/* Instructions Alert */}
      <motion.div variants={itemVariants}>
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Important Instructions</AlertTitle>
          <AlertDescription className="space-y-2">
            <ul className="list-disc list-inside text-sm space-y-1 mt-2">
              <li>Ensure your payment proof is clear and readable</li>
              <li>The reference number must match your bank transaction</li>
              <li>Upload files in PDF, JPG, or PNG format (max 5MB)</li>
              <li>Allow 24-48 hours for verification</li>
              <li>You will receive a notification once verified</li>
            </ul>
          </AlertDescription>
        </Alert>
      </motion.div>

      {/* Main Content - Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-2">
            <TabsTrigger value="upload" className="gap-2">
              <Upload className="h-4 w-4" />
              Upload Proof
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              Upload History
              {uploadHistory && uploadHistory.uploads.length > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                  {uploadHistory.uploads.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Upload Form Tab */}
          <TabsContent value="upload" className="space-y-6">
            <UploadPaymentForm onSuccess={handleUploadSuccess} />
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload History</CardTitle>
                <CardDescription>
                  View all your uploaded payment proofs and their verification status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UploadHistoryList
                  uploads={uploadHistory?.uploads || []}
                  isLoading={isLoading}
                  onViewProof={handleViewProof}
                  onReupload={handleReupload}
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
                <h3 className="font-semibold mb-2">Need Help?</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  If you encounter any issues or have questions about the payment verification
                  process, please contact the finance office.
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
                  <div>
                    <span className="text-muted-foreground">Office Hours:</span>
                    <span className="ml-2">Mon-Fri, 8:00 AM - 4:00 PM</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
