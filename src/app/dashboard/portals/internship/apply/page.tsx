'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import { InternshipApplicationForm } from '@/components/internship/application-form';
import { InternshipStatusTracker } from '@/components/internship/status-tracker';
import { InternshipLetterView } from '@/components/internship/letter-view';
import { AcceptanceUploadForm } from '@/components/internship/acceptance-upload';
import {
  useInternshipStatus,
  useApplyInternship,
  useInternshipLetter,
  useUploadAcceptance,
} from '@/hooks/use-internship';
import { toast } from 'sonner';
import type { InternshipFormData, AcceptanceUploadData } from '@/types/portals';

export default function InternshipApplyPage() {
  const [activeTab, setActiveTab] = useState('application');
  const [showLetterModal, setShowLetterModal] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  // Fetch data
  const { data: application, isLoading } = useInternshipStatus();
  const applyMutation = useApplyInternship();
  const uploadMutation = useUploadAcceptance();
  const { data: internshipLetter } = useInternshipLetter(application?.id || 0);

  // Check if user has an existing application
  const hasApplication = !!application;
  const isApproved = application?.status === 'Approved';

  // Handle new application submission
  const handleApplicationSubmit = async (data: InternshipFormData) => {
    try {
      await applyMutation.mutateAsync(data);
      toast.success('Application Submitted Successfully', {
        description:
          'Your internship application has been submitted and is under review.',
      });
      setActiveTab('status');
    } catch (error) {
      toast.error('Application Failed', {
        description:
          error instanceof Error
            ? error.message
            : 'Unable to submit internship application',
      });
    }
  };

  // Handle acceptance upload
  const handleAcceptanceUpload = async (data: AcceptanceUploadData) => {
    if (!application) return;

    try {
      await uploadMutation.mutateAsync({
        entryId: application.id,
        data,
      });
      toast.success('Acceptance Document Uploaded', {
        description:
          'Your acceptance document and supervisor details have been submitted successfully.',
      });
      setShowUploadForm(false);
    } catch (error) {
      toast.error('Upload Failed', {
        description:
          error instanceof Error
            ? error.message
            : 'Unable to upload acceptance document',
      });
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Internship Application</h1>
        <p className="text-muted-foreground mt-2">
          {hasApplication
            ? 'View your internship application status and download your letter'
            : 'Apply for an internship letter to begin your industrial training'}
        </p>
      </div>

      {/* Status Alert */}
      {hasApplication && (
        <Alert
          className={
            application.status === 'Approved'
              ? 'border-success-500 bg-success-500/10'
              : application.status === 'Rejected'
              ? 'border-destructive bg-destructive/10'
              : 'border-blue-500 bg-blue-500/10'
          }
        >
          {application.status === 'Approved' ? (
            <CheckCircle2 className="h-5 w-5 text-success-500" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
          <AlertTitle>
            Application {application.status === 'Approved' && 'Approved'}
            {application.status === 'Rejected' && 'Rejected'}
            {application.status === 'Applied' && 'Submitted'}
            {application.status === 'Under Review' && 'Under Review'}
          </AlertTitle>
          <AlertDescription>
            {application.status === 'Approved' &&
              'Your internship application has been approved. You can now download your internship letter.'}
            {application.status === 'Rejected' &&
              'Your internship application was not approved. Please review the admin remarks below.'}
            {application.status === 'Applied' &&
              'Your application has been submitted and is awaiting admin review.'}
            {application.status === 'Under Review' &&
              'Your application is currently being reviewed by the administration.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="application" disabled={hasApplication}>
            {hasApplication ? 'Application Submitted' : 'Application Form'}
          </TabsTrigger>
          <TabsTrigger value="status" disabled={!hasApplication}>
            My Application Status
          </TabsTrigger>
        </TabsList>

        {/* Application Form Tab */}
        <TabsContent value="application" className="mt-6">
          {hasApplication ? (
            <Alert>
              <FileText className="h-4 w-4" />
              <AlertTitle>Application Already Submitted</AlertTitle>
              <AlertDescription>
                You have already submitted an internship application. Switch to the
                &quot;My Application Status&quot; tab to view your application
                details.
              </AlertDescription>
            </Alert>
          ) : (
            <InternshipApplicationForm
              onSubmit={handleApplicationSubmit}
              isLoading={applyMutation.isPending}
            />
          )}
        </TabsContent>

        {/* Status Tab */}
        <TabsContent value="status" className="mt-6">
          {hasApplication ? (
            <div className="space-y-6">
              {/* Upload Form (if approved and not uploaded) */}
              {showUploadForm && isApproved && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <AcceptanceUploadForm
                    onSubmit={handleAcceptanceUpload}
                    isLoading={uploadMutation.isPending}
                  />
                </motion.div>
              )}

              {/* Status Tracker */}
              {!showUploadForm && (
                <InternshipStatusTracker
                  application={application}
                  onDownloadLetter={() => setShowLetterModal(true)}
                  onShowUploadForm={() => setShowUploadForm(true)}
                />
              )}

              {/* Show upload form button if hidden */}
              {showUploadForm && (
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowUploadForm(false)}
                    className="text-sm text-muted-foreground hover:text-foreground underline"
                  >
                    Hide Upload Form
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>No Application Found</AlertTitle>
              <AlertDescription>
                You have not submitted an internship application yet. Please
                fill out the application form to get started.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>
      </Tabs>

      {/* Letter View Modal */}
      {isApproved && internshipLetter && (
        <InternshipLetterView
          isOpen={showLetterModal}
          onClose={() => setShowLetterModal(false)}
          letter={internshipLetter}
        />
      )}
    </div>
  );
}
