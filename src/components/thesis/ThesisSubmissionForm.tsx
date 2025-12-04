'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Send, Upload, CheckCircle2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { FileUploader } from '@/components/ui/file-uploader';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { SupervisorInfo } from '@/types/api/thesis';

const thesisSchema = z.object({
  thesisTitle: z.string().min(10, 'Thesis title must be at least 10 characters'),
  supervisor1: z.string().min(1, 'Primary supervisor is required'),
  supervisor2: z.string().optional(),
  supervisor3: z.string().optional(),
  externalExaminer: z.string().optional(),
});

type ThesisFormData = z.infer<typeof thesisSchema>;

export function ThesisSubmissionForm() {
  const queryClient = useQueryClient();
  const [thesisFile, setThesisFile] = useState<File | null>(null);
  const [plagiarismFile, setPlagiarismFile] = useState<File | null>(null);
  const [entryId, setEntryId] = useState<number | null>(null);
  const [step, setStep] = useState<'details' | 'files'>('details');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ThesisFormData>({
    resolver: zodResolver(thesisSchema),
    defaultValues: {
      thesisTitle: '',
      supervisor1: '',
      supervisor2: '',
      supervisor3: '',
      externalExaminer: '',
    },
  });

  const thesisTitle = watch('thesisTitle');
  const supervisor1 = watch('supervisor1');
  const supervisor2 = watch('supervisor2');
  const supervisor3 = watch('supervisor3');
  const externalExaminer = watch('externalExaminer');

  // Fetch supervisors
  const { data: supervisorsData, isLoading: loadingSupervisors } = useQuery({
    queryKey: ['thesis-supervisors'],
    queryFn: async () => {
      const response = await fetch('/api/thesis/supervisors');
      if (!response.ok) throw new Error('Failed to fetch supervisors');
      const result = await response.json();
      return result.data as SupervisorInfo[];
    },
    staleTime: 4 * 60 * 1000,
  });

  const supervisorOptions = (supervisorsData || []).map((supervisor) => ({
    value: supervisor.staffId,
    label: supervisor.fullName,
  }));

  // Submit thesis details
  const submitDetailsMutation = useMutation({
    mutationFn: async (data: ThesisFormData) => {
      const response = await fetch('/api/thesis/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to submit thesis details');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setEntryId(data.data.entryId);
      setStep('files');
      toast.success('Thesis details saved successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to submit thesis details', {
        description: error.message,
      });
    },
  });

  // Upload thesis file
  const uploadThesisMutation = useMutation({
    mutationFn: async ({ entryId, file }: { entryId: number; file: File }) => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`/api/thesis/upload-thesis/${entryId}`, {
        method: 'PATCH',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to upload thesis file');
      }

      return response.json();
    },
  });

  // Upload plagiarism report
  const uploadPlagiarismMutation = useMutation({
    mutationFn: async ({ entryId, file }: { entryId: number; file: File }) => {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`/api/thesis/upload-plagiarism/${entryId}`, {
        method: 'PATCH',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to upload plagiarism report');
      }

      return response.json();
    },
    onSuccess: () => {
      setShowSuccessModal(true);
      queryClient.invalidateQueries({ queryKey: ['thesis-status'] });
      setTimeout(() => setShowSuccessModal(false), 5000);
    },
  });

  const onSubmitDetails = (data: ThesisFormData) => {
    submitDetailsMutation.mutate(data);
  };

  const onSubmitFiles = async () => {
    if (!entryId) {
      toast.error('Please complete thesis details first');
      return;
    }

    if (!thesisFile) {
      toast.error('Thesis file is required');
      return;
    }

    if (!plagiarismFile) {
      toast.error('Plagiarism report is required');
      return;
    }

    try {
      await uploadThesisMutation.mutateAsync({ entryId, file: thesisFile });
      await uploadPlagiarismMutation.mutateAsync({ entryId, file: plagiarismFile });
    } catch (error) {
      // Error already handled in mutation callbacks
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold',
                step === 'details'
                  ? 'bg-blue-600 text-white'
                  : 'bg-green-100 text-green-600'
              )}
            >
              {step === 'files' ? '✓' : '1'}
            </div>
            <span className="text-sm font-medium">Thesis Details</span>
          </div>
          <div className="w-16 h-0.5 bg-gray-200" />
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold',
                step === 'files'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-500'
              )}
            >
              2
            </div>
            <span className="text-sm font-medium">Upload Files</span>
          </div>
        </div>

        {/* Step 1: Thesis Details */}
        {step === 'details' && (
          <form onSubmit={handleSubmit(onSubmitDetails)} className="space-y-6">
            <FloatLabelInput
              label="Thesis Title"
              value={thesisTitle}
              onChange={(value) => setValue('thesisTitle', value)}
              required
              error={errors.thesisTitle?.message}
            />

            <SearchableSelect
              label="Primary Supervisor"
              options={supervisorOptions}
              value={supervisor1}
              onChange={(value) => setValue('supervisor1', value)}
              required
              error={errors.supervisor1?.message}
              placeholder="Select primary supervisor"
            />

            <SearchableSelect
              label="Second Supervisor (Optional)"
              options={supervisorOptions}
              value={supervisor2 || ''}
              onChange={(value) => setValue('supervisor2', value)}
              placeholder="Select second supervisor"
            />

            <SearchableSelect
              label="Third Supervisor (Optional)"
              options={supervisorOptions}
              value={supervisor3 || ''}
              onChange={(value) => setValue('supervisor3', value)}
              placeholder="Select third supervisor"
            />

            <FloatLabelInput
              label="External Examiner (Optional)"
              value={externalExaminer || ''}
              onChange={(value) => setValue('externalExaminer', value)}
              error={errors.externalExaminer?.message}
              placeholder="Enter external examiner name"
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={submitDetailsMutation.isPending || loadingSupervisors}
                size="lg"
                className="gap-2"
              >
                {submitDetailsMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Saving...
                  </>
                ) : (
                  <>
                    Continue to File Upload
                    <Send className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </form>
        )}

        {/* Step 2: File Uploads */}
        {step === 'files' && (
          <div className="space-y-6">
            <FileUploader
              label="Thesis Document (PDF)"
              onFileSelect={setThesisFile}
              acceptedFileTypes={['.pdf']}
              maxSizeMB={50}
              required
            />

            <FileUploader
              label="Plagiarism Report (PDF)"
              onFileSelect={setPlagiarismFile}
              acceptedFileTypes={['.pdf']}
              maxSizeMB={10}
              required
            />

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">
                Important Information
              </h4>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Thesis document must be in PDF format (Max 50MB)</li>
                <li>• Plagiarism report must be in PDF format (Max 10MB)</li>
                <li>• Ensure all documents are properly formatted and complete</li>
                <li>
                  • Your graduation clearance will be updated once files are uploaded
                </li>
              </ul>
            </div>

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('details')}
              >
                Back to Details
              </Button>
              <Button
                type="button"
                onClick={onSubmitFiles}
                disabled={
                  uploadThesisMutation.isPending ||
                  uploadPlagiarismMutation.isPending ||
                  !thesisFile ||
                  !plagiarismFile
                }
                size="lg"
                className="gap-2"
              >
                {uploadThesisMutation.isPending ||
                uploadPlagiarismMutation.isPending ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Submit Thesis
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowSuccessModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full"
          >
            <div className="text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Thesis Submitted Successfully!
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Your thesis and plagiarism report have been uploaded. Your graduation
                clearance has been updated.
              </p>
              <Button onClick={() => setShowSuccessModal(false)} className="w-full">
                Close
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
