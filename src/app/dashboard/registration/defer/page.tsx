'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Upload, Download, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { DefermentApplication } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { formatDate, getStatusColor, formatFileSize } from '@/lib/registration-utils';
import { deferSemesterSchema } from '@/lib/validations/registration';

export default function DeferSemesterPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch deferment data
  const { data, isLoading } = useQuery({
    queryKey: ['deferment-status', user?.StudentID],
    queryFn: async () => {
      const response = await fetch(`/api/registration/defer/status`);
      if (!response.ok) throw new Error('Failed to fetch deferment data');
      return response.json();
    },
  });

  // Submit deferment mutation
  const deferMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('studentId', user?.StudentID || '');
      formData.append('semester', data?.currentSemester || '');
      formData.append('reason', reason);
      formData.append('acceptedTerms', acceptedTerms.toString());
      if (selectedFile) {
        formData.append('supportingDocument', selectedFile);
      }

      const response = await fetch('/api/registration/defer/submit', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit deferment');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deferment-status'] });
      toast.success('Deferment Application Submitted', {
        description: 'Your application has been submitted successfully.',
      });
      setReason('');
      setAcceptedTerms(false);
      setSelectedFile(null);
      setErrors({});
    },
    onError: (error: Error) => {
      toast.error('Submission Failed', {
        description: error.message,
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large', {
        description: 'File size must be less than 5MB',
      });
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type', {
        description: 'Only PDF, JPG, and PNG files are allowed',
      });
      return;
    }

    setSelectedFile(file);
    toast.success('File selected', {
      description: file.name,
    });
  };

  const handleSubmit = () => {
    // Validate
    const result = deferSemesterSchema.safeParse({
      studentId: user?.StudentID,
      semester: data?.currentSemester,
      reason,
      acceptedTerms,
      supportingDocument: selectedFile,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          fieldErrors[error.path[0].toString()] = error.message;
        }
      });
      setErrors(fieldErrors);
      toast.error('Validation Error', {
        description: 'Please fill in all required fields correctly.',
      });
      return;
    }

    setErrors({});
    deferMutation.mutate();
  };

  const hasPendingApplication = data?.currentApplication?.status === 'Applied' || data?.currentApplication?.status === 'Under Review';

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6 max-w-4xl">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/registration">Registration</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Defer Semester</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Defer Semester
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Apply to defer your current semester
        </p>
      </motion.div>

      {/* Pending Application Warning */}
      {hasPendingApplication && (
        <Card className="border-yellow-300 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-950/20">
          <CardContent className="flex items-start gap-3 pt-6">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">
                Pending Application
              </h3>
              <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
                You have a pending deferment application. You cannot submit another application until this one is reviewed.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Deferment Form */}
      <Card>
        <CardHeader>
          <CardTitle>Deferment Application Form</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Reason */}
          <FloatTextarea
            label="Reason for Deferment"
            value={reason}
            onChange={setReason}
            rows={6}
            maxLength={500}
            showCount
            required
            error={errors.reason}
            disabled={hasPendingApplication}
          />

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Supporting Document (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
              {selectedFile ? (
                <div className="space-y-3">
                  <FileText className="h-12 w-12 mx-auto text-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    Remove File
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="h-12 w-12 mx-auto text-gray-400" />
                  <div>
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Choose a file
                    </label>
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileSelect}
                      disabled={hasPendingApplication}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      PDF, JPG, or PNG (Max 5MB)
                    </p>
                  </div>
                </div>
              )}
            </div>
            {errors.supportingDocument && (
              <p className="text-xs text-red-600 mt-1">{errors.supportingDocument}</p>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <Checkbox
              id="terms"
              checked={acceptedTerms}
              onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
              disabled={hasPendingApplication}
            />
            <div className="flex-1">
              <label
                htmlFor="terms"
                className="text-sm font-medium text-gray-900 dark:text-gray-100 cursor-pointer"
              >
                I accept the terms and conditions
              </label>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                By submitting this application, I understand that:
              </p>
              <ul className="text-xs text-gray-600 dark:text-gray-400 mt-1 ml-4 list-disc space-y-1">
                <li>My deferment must be approved by the academic office</li>
                <li>I will not be able to attend classes or take exams during the deferred period</li>
                <li>I must resume my studies in the next available semester</li>
              </ul>
            </div>
          </div>
          {errors.acceptedTerms && (
            <p className="text-xs text-red-600 mt-1">{errors.acceptedTerms}</p>
          )}

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={hasPendingApplication || deferMutation.isPending}
            className="w-full"
            size="lg"
          >
            {deferMutation.isPending ? 'Submitting...' : 'Submit Application'}
          </Button>
        </CardContent>
      </Card>

      {/* Deferment History */}
      <Card>
        <CardHeader>
          <CardTitle>Application History</CardTitle>
        </CardHeader>
        <CardContent>
          {data?.history?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mb-3" />
              <p className="text-sm text-muted-foreground">No previous applications</p>
            </div>
          ) : (
            <div className="space-y-4">
              {data?.history?.map((application: DefermentApplication) => (
                <Card key={application.id} className="border-gray-200 dark:border-gray-800">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {application.semester}
                          </span>
                          <Badge className={getStatusColor(application.status)}>
                            {application.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Applied: {formatDate(application.applicationDate)}
                        </p>
                      </div>
                      {application.supportingDocument && (
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Document
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Reason:</p>
                        <p className="text-gray-700 dark:text-gray-300">{application.reason}</p>
                      </div>

                      {application.adminRemarks && (
                        <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                          <p className="text-gray-500 dark:text-gray-400 text-xs mb-1">Admin Remarks:</p>
                          <p className="text-gray-700 dark:text-gray-300">{application.adminRemarks}</p>
                          {application.reviewedBy && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Reviewed by: {application.reviewedBy} on {formatDate(application.reviewedDate!)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
