'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { RegistrationComplaint, COMPLAINT_TYPES } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ComplaintTable } from '@/components/registration/complaint-table';
import { Badge } from '@/components/ui/badge';
import { registrationComplaintSchema } from '@/lib/validations/registration';
import { formatDate, getStatusColor } from '@/lib/registration-utils';

export default function RegistrationComplaintPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [complaintType, setComplaintType] = useState('');
  const [moduleCode, setModuleCode] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedComplaint, setSelectedComplaint] = useState<RegistrationComplaint | null>(null);

  // Fetch complaints
  const { data: complaints = [], isLoading } = useQuery<RegistrationComplaint[]>({
    queryKey: ['complaints', user?.StudentID],
    queryFn: async () => {
      const response = await fetch(`/api/registration/complaint/list`);
      if (!response.ok) throw new Error('Failed to fetch complaints');
      return response.json();
    },
  });

  // Submit complaint mutation
  const submitComplaintMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/registration/complaint/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user?.StudentID,
          type: complaintType,
          moduleCode: moduleCode || undefined,
          description,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit complaint');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      toast.success('Complaint Submitted', {
        description: 'Your complaint has been submitted successfully.',
      });
      setComplaintType('');
      setModuleCode('');
      setDescription('');
      setErrors({});
    },
    onError: (error: Error) => {
      toast.error('Submission Failed', {
        description: error.message,
      });
    },
  });

  const handleSubmit = () => {
    // Validate
    const result = registrationComplaintSchema.safeParse({
      studentId: user?.StudentID,
      type: complaintType,
      moduleCode,
      description,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((error) => {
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
    submitComplaintMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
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
            <BreadcrumbPage>Complaint</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Registration Complaint
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Submit complaints about registration issues
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Complaint Form */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Submit Complaint</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Complaint Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Complaint Type <span className="text-red-500">*</span>
                </label>
                <Select value={complaintType} onValueChange={setComplaintType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-xs text-red-600 mt-1">{errors.type}</p>
                )}
              </div>

              {/* Module Code */}
              <FloatLabelInput
                label="Module Code (Optional)"
                value={moduleCode}
                onChange={setModuleCode}
                placeholder="e.g., CSC101"
                error={errors.moduleCode}
              />

              {/* Description */}
              <FloatTextarea
                label="Description"
                value={description}
                onChange={setDescription}
                rows={6}
                maxLength={1000}
                showCount
                required
                error={errors.description}
              />

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={submitComplaintMutation.isPending}
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                {submitComplaintMutation.isPending ? 'Submitting...' : 'Submit Complaint'}
              </Button>

              {/* Info */}
              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  All complaints are reviewed by the academic office. You will receive a response within 3-5 working days.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Complaint History */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Complaint History</CardTitle>
            </CardHeader>
            <CardContent>
              <ComplaintTable
                complaints={complaints}
                onViewDetails={setSelectedComplaint}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Complaint Details Dialog */}
      <Dialog open={!!selectedComplaint} onOpenChange={() => setSelectedComplaint(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Complaint Details</DialogTitle>
            <DialogDescription>
              Complaint ID: #{selectedComplaint?.id.slice(0, 8)}
            </DialogDescription>
          </DialogHeader>
          {selectedComplaint && (
            <div className="space-y-4 py-4">
              {/* Status and Type */}
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(selectedComplaint.status)}>
                  {selectedComplaint.status}
                </Badge>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Type: {selectedComplaint.type}
                </span>
              </div>

              {/* Module */}
              {selectedComplaint.moduleCode && (
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Module
                  </p>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {selectedComplaint.moduleCode} - {selectedComplaint.moduleName}
                  </p>
                </div>
              )}

              {/* Description */}
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </p>
                <p className="text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                  {selectedComplaint.description}
                </p>
              </div>

              {/* Admin Response */}
              {selectedComplaint.adminResponse && (
                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-sm font-medium text-green-900 dark:text-green-100 mb-1">
                    Admin Response
                  </p>
                  <p className="text-sm text-green-800 dark:text-green-200 whitespace-pre-wrap">
                    {selectedComplaint.adminResponse}
                  </p>
                  {selectedComplaint.respondedBy && (
                    <p className="text-xs text-green-700 dark:text-green-300 mt-2">
                      Responded by: {selectedComplaint.respondedBy} on{' '}
                      {formatDate(selectedComplaint.responseDate!)}
                    </p>
                  )}
                </div>
              )}

              {/* Timeline */}
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Timeline
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Submitted</span>
                    <span className="font-medium">
                      {formatDate(selectedComplaint.submissionDate)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Last Updated</span>
                    <span className="font-medium">
                      {formatDate(selectedComplaint.lastUpdated)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
