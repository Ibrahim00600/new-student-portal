'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { FileUploader } from '@/components/ui/file-uploader';
import { toast } from 'sonner';

const progressionSchema = z.object({
  requestedLevel: z.string().min(1, 'Requested level is required'),
  requestedSemester: z.string().min(1, 'Requested semester is required'),
  reason: z.string().min(20, 'Reason must be at least 20 characters'),
});

type ProgressionFormData = z.infer<typeof progressionSchema>;

export function ProgressionComplaintForm() {
  const queryClient = useQueryClient();
  const [supportingDoc, setSupportingDoc] = useState<File | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const { handleSubmit, formState: { errors }, setValue, watch } = useForm<ProgressionFormData>({
    resolver: zodResolver(progressionSchema),
    defaultValues: { requestedLevel: '', requestedSemester: '', reason: '' },
  });

  const requestedLevel = watch('requestedLevel');
  const requestedSemester = watch('requestedSemester');
  const reason = watch('reason');

  const submitMutation = useMutation({
    mutationFn: async (data: ProgressionFormData) => {
      const formData = new FormData();
      formData.append('requestedLevel', data.requestedLevel);
      formData.append('requestedSemester', data.requestedSemester);
      formData.append('reason', data.reason);
      if (supportingDoc) {
        formData.append('file', supportingDoc);
      }

      const response = await fetch('/api/progression/submit', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to submit complaint');
      }

      return response.json();
    },
    onSuccess: () => {
      setShowSuccessModal(true);
      queryClient.invalidateQueries({ queryKey: ['progression-complaints'] });
      setTimeout(() => setShowSuccessModal(false), 5000);
    },
    onError: (error: Error) => {
      toast.error('Failed to submit complaint', { description: error.message });
    },
  });

  return (
    <>
      <form onSubmit={handleSubmit((data) => submitMutation.mutate(data))} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FloatLabelInput
            label="Requested Level"
            type="number"
            value={requestedLevel}
            onChange={(value) => setValue('requestedLevel', value)}
            required
            error={errors.requestedLevel?.message}
          />
          <FloatLabelInput
            label="Requested Semester"
            type="number"
            value={requestedSemester}
            onChange={(value) => setValue('requestedSemester', value)}
            required
            error={errors.requestedSemester?.message}
          />
        </div>

        <FloatTextarea
          label="Reason for Progression Request"
          value={reason}
          onChange={(value) => setValue('reason', value)}
          required
          rows={5}
          maxLength={500}
          showCount
          error={errors.reason?.message}
        />

        <FileUploader
          label="Supporting Documents (Optional)"
          onFileSelect={setSupportingDoc}
          acceptedFileTypes={['.pdf', '.jpg', '.jpeg', '.png']}
          maxSizeMB={10}
        />

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-amber-900 mb-2">Important Information</h4>
          <ul className="text-xs text-amber-800 space-y-1">
            <li>• Progression complaints are reviewed by the academic board</li>
            <li>• Provide detailed reasons and supporting evidence</li>
            <li>• Failed modules must be addressed before progression</li>
            <li>• Processing may take 5-10 business days</li>
          </ul>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={submitMutation.isPending} size="lg" className="gap-2">
            {submitMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Complaint
              </>
            )}
          </Button>
        </div>
      </form>

      {showSuccessModal && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowSuccessModal(false)}>
          <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
            <div className="text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Complaint Submitted!</h3>
              <p className="text-sm text-gray-600 mb-6">Your progression complaint has been submitted for review.</p>
              <Button onClick={() => setShowSuccessModal(false)} className="w-full">Close</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
