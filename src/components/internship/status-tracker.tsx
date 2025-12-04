'use client';

import { motion } from 'framer-motion';
import { Check, Clock, XCircle, FileText, Upload, Download, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { InternshipApplication } from '@/types/portals';

interface InternshipStatusTrackerProps {
  application: InternshipApplication;
  onDownloadLetter?: () => void;
  onShowUploadForm?: () => void;
}

const statusColors = {
  Applied: 'bg-blue-500',
  'Under Review': 'bg-warning-500',
  Approved: 'bg-success-500',
  Rejected: 'bg-destructive',
};

const statusIcons = {
  Applied: Clock,
  'Under Review': Clock,
  Approved: Check,
  Rejected: XCircle,
};

export function InternshipStatusTracker({
  application,
  onDownloadLetter,
  onShowUploadForm,
}: InternshipStatusTrackerProps) {
  const steps = [
    {
      label: 'Applied',
      date: application.applicationDate,
      isCompleted: true,
      isCurrent: application.status === 'Applied',
    },
    {
      label: 'Under Review',
      date: application.status !== 'Applied' ? application.applicationDate : undefined,
      isCompleted: application.status !== 'Applied',
      isCurrent: application.status === 'Under Review',
    },
    {
      label: application.status === 'Rejected' ? 'Rejected' : 'Approved',
      date: application.approvalDate,
      isCompleted: application.status === 'Approved' || application.status === 'Rejected',
      isCurrent: application.status === 'Approved' || application.status === 'Rejected',
    },
  ];

  const isApproved = application.status === 'Approved';
  const isRejected = application.status === 'Rejected';
  const hasUploadedAcceptance = !!application.acceptanceDocPath;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Status Badge */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Application Status</h2>
        <Badge
          className={cn(
            'text-base px-4 py-1',
            application.status === 'Applied' && 'bg-blue-500',
            application.status === 'Under Review' && 'bg-warning-500',
            application.status === 'Approved' && 'bg-success-500',
            application.status === 'Rejected' && 'bg-destructive'
          )}
        >
          {application.status}
        </Badge>
      </div>

      {/* Status Stepper */}
      <Card>
        <CardHeader>
          <CardTitle>Application Progress</CardTitle>
          <CardDescription>Track the status of your internship application</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {steps.map((step, index) => {
              const Icon = statusIcons[step.label as keyof typeof statusIcons] || Clock;
              const isLast = index === steps.length - 1;

              return (
                <div key={step.label} className="relative">
                  <div className="flex items-start gap-4 pb-8">
                    {/* Icon */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.2 }}
                      className={cn(
                        'relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-4 border-background',
                        step.isCompleted
                          ? statusColors[step.label as keyof typeof statusColors] ||
                              'bg-primary'
                          : 'bg-muted'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-6 w-6',
                          step.isCompleted ? 'text-white' : 'text-muted-foreground'
                        )}
                      />
                    </motion.div>

                    {/* Content */}
                    <div className="flex-1 pt-2">
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.2 + 0.1 }}
                      >
                        <h3
                          className={cn(
                            'font-semibold text-lg',
                            step.isCompleted ? 'text-foreground' : 'text-muted-foreground'
                          )}
                        >
                          {step.label}
                        </h3>
                        {step.date && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(new Date(step.date), 'MMM dd, yyyy')}
                          </p>
                        )}
                        {step.isCurrent && !step.isCompleted && (
                          <p className="text-sm text-muted-foreground mt-1">In Progress...</p>
                        )}
                      </motion.div>
                    </div>
                  </div>

                  {/* Connector Line */}
                  {!isLast && (
                    <div
                      className={cn(
                        'absolute left-6 top-12 -ml-0.5 h-full w-0.5',
                        step.isCompleted ? 'bg-primary' : 'bg-muted'
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Application Details */}
      <Card>
        <CardHeader>
          <CardTitle>Application Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Company Name</p>
              <p className="font-medium">{application.companyName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Position</p>
              <p className="font-medium">{application.position}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Location</p>
              <p className="font-medium">{application.companyState}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="font-medium">{application.duration} Months</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Start Date</p>
              <p className="font-medium">
                {format(new Date(application.startDate), 'MMM dd, yyyy')}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Industry Sector</p>
              <p className="font-medium">{application.industrySector}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm text-muted-foreground">Company Address</p>
            <p className="font-medium">{application.companyAddress}</p>
          </div>

          {/* Admin Remarks (if rejected or has remarks) */}
          {application.adminRemarks && (
            <>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-2">Admin Remarks</p>
                <div
                  className={cn(
                    'p-4 rounded-lg',
                    isRejected ? 'bg-destructive/10' : 'bg-muted/50'
                  )}
                >
                  <p className="text-sm">{application.adminRemarks}</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Actions - Download Letter or Upload Acceptance */}
      {isApproved && (
        <Card>
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
            <CardDescription>
              {hasUploadedAcceptance
                ? 'Your acceptance document has been submitted'
                : 'Download your internship letter and upload the company acceptance document'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Download Letter Button */}
            <Button className="w-full gap-2" size="lg" onClick={onDownloadLetter}>
              <Download className="h-5 w-5" />
              Download Internship Letter
            </Button>

            {/* Upload Acceptance Section */}
            {hasUploadedAcceptance ? (
              <div className="bg-success-500/10 border border-success-500 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-success-500 flex items-center justify-center">
                    <Check className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-success-700 dark:text-success-400">
                      Acceptance Document Submitted
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Supervisor: {application.supervisorName}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-warning-500/10 border border-warning-500 rounded-lg p-4">
                <div className="flex items-start gap-3 mb-3">
                  <Upload className="h-5 w-5 text-warning-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-warning-700 dark:text-warning-400">
                      Upload Required
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Please upload your company acceptance document and supervisor details to
                      complete your internship registration.
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={onShowUploadForm}
                >
                  <Upload className="h-4 w-4" />
                  Upload Acceptance Document
                </Button>
              </div>
            )}

            {/* Supervisor Details (if uploaded) */}
            {hasUploadedAcceptance && application.supervisorName && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-3">Supervisor Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Supervisor Name</p>
                      <p className="font-medium">{application.supervisorName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Supervisor Phone</p>
                      <p className="font-medium">{application.supervisorPhone}</p>
                    </div>
                    {application.supervisorEmail && (
                      <div>
                        <p className="text-sm text-muted-foreground">Supervisor Email</p>
                        <p className="font-medium">{application.supervisorEmail}</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
