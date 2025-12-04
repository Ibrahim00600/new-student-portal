'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { toast } from 'sonner';
import type { CourseInfo } from '@/types/api/change-of-course';

const courseChangeSchema = z.object({
  requestedCourse: z.string().min(1, 'Requested course is required'),
  reason: z.string().min(20, 'Reason must be at least 20 characters'),
  parentName: z.string().min(2, 'Parent/Guardian name is required'),
  parentPhone: z.string().min(10, 'Valid phone number is required'),
  parentEmail: z.string().email('Valid email address is required'),
});

type CourseChangeFormData = z.infer<typeof courseChangeSchema>;

export function ChangeOfCourseForm() {
  const queryClient = useQueryClient();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const { handleSubmit, formState: { errors }, setValue, watch } = useForm<CourseChangeFormData>({
    resolver: zodResolver(courseChangeSchema),
    defaultValues: { requestedCourse: '', reason: '', parentName: '', parentPhone: '', parentEmail: '' },
  });

  const requestedCourse = watch('requestedCourse');
  const reason = watch('reason');
  const parentName = watch('parentName');
  const parentPhone = watch('parentPhone');
  const parentEmail = watch('parentEmail');

  const { data: coursesData, isLoading } = useQuery({
    queryKey: ['change-of-course-courses'],
    queryFn: async () => {
      const response = await fetch('/api/change-of-course/courses');
      if (!response.ok) throw new Error('Failed to fetch courses');
      const result = await response.json();
      return result.data as CourseInfo[];
    },
    staleTime: 4 * 60 * 1000,
  });

  const courseOptions = (coursesData || []).map((course) => ({
    value: course.courseCode,
    label: `${course.courseName} (${course.duration} ${course.durationType})`,
  }));

  const submitMutation = useMutation({
    mutationFn: async (data: CourseChangeFormData) => {
      const response = await fetch('/api/change-of-course/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to submit application');
      }
      return response.json();
    },
    onSuccess: () => {
      setShowSuccessModal(true);
      queryClient.invalidateQueries({ queryKey: ['change-of-course-status'] });
      setTimeout(() => setShowSuccessModal(false), 5000);
    },
    onError: (error: Error) => {
      toast.error('Failed to submit application', { description: error.message });
    },
  });

  return (
    <>
      <form onSubmit={handleSubmit((data) => submitMutation.mutate(data))} className="space-y-6">
        <SearchableSelect
          label="Requested Course"
          options={courseOptions}
          value={requestedCourse}
          onChange={(value) => setValue('requestedCourse', value)}
          required
          error={errors.requestedCourse?.message}
          placeholder="Select new course"
        />

        <FloatTextarea
          label="Reason for Change"
          value={reason}
          onChange={(value) => setValue('reason', value)}
          required
          rows={4}
          maxLength={500}
          showCount
          error={errors.reason?.message}
        />

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 uppercase">Parent/Guardian Details</h3>
          <FloatLabelInput
            label="Parent/Guardian Name"
            value={parentName}
            onChange={(value) => setValue('parentName', value)}
            required
            error={errors.parentName?.message}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FloatLabelInput
              label="Parent/Guardian Phone"
              type="tel"
              value={parentPhone}
              onChange={(value) => setValue('parentPhone', value)}
              required
              error={errors.parentPhone?.message}
            />
            <FloatLabelInput
              label="Parent/Guardian Email"
              type="email"
              value={parentEmail}
              onChange={(value) => setValue('parentEmail', value)}
              required
              error={errors.parentEmail?.message}
            />
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-amber-900 mb-2">Important Notice</h4>
          <ul className="text-xs text-amber-800 space-y-1">
            <li>• Change of course requires admin approval and parental consent</li>
            <li>• You must accept the approved change to complete the process</li>
            <li>• Previously completed modules may not transfer to the new course</li>
            <li>• Additional fees may apply for the new course</li>
          </ul>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={submitMutation.isPending || isLoading} size="lg" className="gap-2">
            {submitMutation.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Application
              </>
            )}
          </Button>
        </div>
      </form>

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
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Application Submitted!</h3>
              <p className="text-sm text-gray-600 mb-6">
                Your change of course application has been submitted. You will be notified once admin reviews it.
              </p>
              <Button onClick={() => setShowSuccessModal(false)} className="w-full">Close</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
