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
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const transcriptSchema = z.object({
  applicationType: z.enum(['Official', 'Unofficial'], {
    required_error: 'Please select an application type',
  }),
  institutionName: z.string().min(2, 'Institution name is required'),
  institutionEmail: z.string().email('Please enter a valid email address'),
  institutionPhone: z.string().min(10, 'Please enter a valid phone number'),
  institutionAddress: z.string().min(10, 'Institution address is required'),
  paymentReceipt: z.instanceof(File).optional(),
});

type TranscriptFormData = z.infer<typeof transcriptSchema>;

export function TranscriptRequestForm() {
  const queryClient = useQueryClient();
  const [applicationType, setApplicationType] = useState<'Official' | 'Unofficial'>(
    'Official'
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TranscriptFormData>({
    resolver: zodResolver(transcriptSchema),
    defaultValues: {
      applicationType: 'Official',
      institutionName: '',
      institutionEmail: '',
      institutionPhone: '',
      institutionAddress: '',
    },
  });

  const institutionName = watch('institutionName');
  const institutionEmail = watch('institutionEmail');
  const institutionPhone = watch('institutionPhone');
  const institutionAddress = watch('institutionAddress');

  const submitTranscriptMutation = useMutation({
    mutationFn: async (data: TranscriptFormData) => {
      const formData = new FormData();
      formData.append('applicationType', data.applicationType);
      formData.append('institutionName', data.institutionName);
      formData.append('institutionEmail', data.institutionEmail);
      formData.append('institutionPhone', data.institutionPhone);
      formData.append('institutionAddress', data.institutionAddress);
      if (selectedFile) {
        formData.append('paymentReceipt', selectedFile);
      }

      const response = await fetch('/api/portals/transcript/request', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit request');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setShowSuccessModal(true);
      reset();
      setApplicationType('Official');
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ['transcript-requests'] });

      // Auto-hide modal after 5 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 5000);
    },
    onError: (error: Error) => {
      toast.error('Failed to submit request', {
        description: error.message || 'Please try again later.',
      });
    },
  });

  const onSubmit = (data: TranscriptFormData) => {
    if (applicationType === 'Official' && !selectedFile) {
      toast.error('Payment receipt is required for official transcripts');
      return;
    }
    submitTranscriptMutation.mutate(data);
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Application Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Application Type <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-4">
            {(['Official', 'Unofficial'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setApplicationType(type);
                  setValue('applicationType', type);
                }}
                className={cn(
                  'relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200',
                  applicationType === type
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                )}
              >
                <div
                  className={cn(
                    'w-5 h-5 rounded-full border-2 mb-2 flex items-center justify-center',
                    applicationType === type
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  )}
                >
                  {applicationType === type && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <span className="text-sm font-medium text-gray-900">{type}</span>
                <span className="text-xs text-gray-500 mt-1">
                  {type === 'Official' ? 'Sealed & Stamped' : 'For Reference'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Institution Details */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 uppercase">
            Institution Details
          </h3>

          <FloatLabelInput
            label="Institution Name"
            value={institutionName}
            onChange={(value) => setValue('institutionName', value)}
            required
            error={errors.institutionName?.message}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FloatLabelInput
              label="Institution Email"
              type="email"
              value={institutionEmail}
              onChange={(value) => setValue('institutionEmail', value)}
              required
              error={errors.institutionEmail?.message}
            />

            <FloatLabelInput
              label="Institution Phone"
              type="tel"
              value={institutionPhone}
              onChange={(value) => setValue('institutionPhone', value)}
              required
              error={errors.institutionPhone?.message}
            />
          </div>

          <FloatTextarea
            label="Institution Address"
            value={institutionAddress}
            onChange={(value) => setValue('institutionAddress', value)}
            required
            rows={3}
            error={errors.institutionAddress?.message}
          />
        </div>

        {/* Payment Receipt Upload (Official Only) */}
        {applicationType === 'Official' && (
          <div>
            <FileUploader
              label="Payment Receipt"
              onFileSelect={setSelectedFile}
              acceptedFileTypes={['.pdf', '.jpg', '.jpeg', '.png']}
              maxSizeMB={5}
              required
            />
            <p className="mt-2 text-xs text-gray-500">
              Upload proof of payment for transcript processing fee. Accepted
              formats: PDF, JPG, PNG (Max 5MB)
            </p>
          </div>
        )}

        {/* Important Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">
            Important Information
          </h4>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>
              • Official transcripts will be sealed and sent directly to the
              institution
            </li>
            <li>
              • Processing time: 5-7 business days for official transcripts
            </li>
            <li>
              • Unofficial transcripts are available for immediate download
            </li>
            <li>
              • Ensure all institution details are accurate before submission
            </li>
          </ul>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={submitTranscriptMutation.isPending}
            className="gap-2"
            size="lg"
          >
            {submitTranscriptMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Request
              </>
            )}
          </Button>
        </div>
      </form>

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
                Request Submitted Successfully!
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Your transcript request has been received. You will receive an email
                notification once your transcript is ready.
              </p>
              <Button
                onClick={() => setShowSuccessModal(false)}
                className="w-full"
              >
                Close
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
