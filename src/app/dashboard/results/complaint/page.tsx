'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Home, ChevronRight, Send, History } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { FloatLabelInput } from '@/components/ui/float-label-input';
import { FloatTextarea } from '@/components/ui/float-textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ComplaintHistoryList } from '@/components/results/ComplaintHistoryList';
import { toast } from 'sonner';

const complaintSchema = z.object({
  moduleId: z.string().min(1, 'Please select a module'),
  semesterId: z.string().min(1, 'Please select a semester'),
  complaintType: z.enum(['Grade Dispute', 'Missing Score', 'Incorrect Grade', 'Other'], {
    message: 'Please select a complaint type',
  }),
  message: z.string().min(10, 'Message must be at least 10 characters').max(500, 'Message cannot exceed 500 characters'),
});

type ComplaintFormData = z.infer<typeof complaintSchema>;

interface Module {
  id: string;
  code: string;
  name: string;
  grade?: string;
}

interface Semester {
  id: string;
  name: string;
  academicYear: string;
}

export default function ResultComplaintPage() {
  const queryClient = useQueryClient();
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [complaintType, setComplaintType] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      message: '',
    },
  });

  const message = watch('message');

  // Fetch semesters
  const { data: semesters, isLoading: loadingSemesters } = useQuery<Semester[]>({
    queryKey: ['semesters'],
    queryFn: async () => {
      const response = await fetch('/api/results/semesters');
      if (!response.ok) throw new Error('Failed to fetch semesters');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  // Fetch modules for selected semester
  const { data: modules, isLoading: loadingModules } = useQuery<Module[]>({
    queryKey: ['modules', selectedSemester],
    queryFn: async () => {
      if (!selectedSemester) return [];
      const response = await fetch(`/api/results/modules?semesterId=${selectedSemester}`);
      if (!response.ok) throw new Error('Failed to fetch modules');
      return response.json();
    },
    enabled: !!selectedSemester,
    staleTime: 4 * 60 * 1000,
  });

  // Submit complaint mutation
  const submitComplaintMutation = useMutation({
    mutationFn: async (data: ComplaintFormData) => {
      const response = await fetch('/api/results/complaint/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to submit complaint');
      return response.json();
    },
    onSuccess: () => {
      toast.success('Complaint submitted successfully', {
        description: 'Your complaint has been received and will be reviewed shortly.',
      });
      reset();
      setSelectedModule('');
      setSelectedSemester('');
      setComplaintType('');
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
    },
    onError: (error: Error) => {
      toast.error('Failed to submit complaint', {
        description: error.message || 'Please try again later.',
      });
    },
  });

  const onSubmit = (data: ComplaintFormData) => {
    submitComplaintMutation.mutate(data);
  };

  // Check for pre-selected module from results page
  useEffect(() => {
    const storedModule = sessionStorage.getItem('complaintModule');
    if (storedModule) {
      try {
        const moduleData = JSON.parse(storedModule);
        // Auto-populate if possible
        toast.info('Pre-selected module loaded', {
          description: `${moduleData.moduleCode} - ${moduleData.moduleName}`,
        });
        sessionStorage.removeItem('complaintModule');
      } catch (error) {
        // Ignore parse errors
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span>Results</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">File Complaint</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-3xl font-bold text-gray-900">Result Complaint</h1>
          <p className="mt-1 text-gray-600">
            Submit a complaint regarding your examination results
          </p>
        </motion.div>

        {/* Complaint Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Send className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              File a New Complaint
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Semester Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Semester <span className="text-red-500">*</span>
              </label>
              <Select
                value={selectedSemester}
                onValueChange={(value) => {
                  setSelectedSemester(value);
                  setValue('semesterId', value);
                  setSelectedModule('');
                  setValue('moduleId', '');
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {loadingSemesters ? (
                    <SelectItem value="loading" disabled>
                      Loading semesters...
                    </SelectItem>
                  ) : semesters && semesters.length > 0 ? (
                    semesters.map((semester) => (
                      <SelectItem key={semester.id} value={semester.id}>
                        {semester.name} ({semester.academicYear})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No semesters available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {errors.semesterId && (
                <p className="mt-1 text-xs text-red-600">{errors.semesterId.message}</p>
              )}
            </div>

            {/* Module Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Module <span className="text-red-500">*</span>
              </label>
              <Select
                value={selectedModule}
                onValueChange={(value) => {
                  setSelectedModule(value);
                  setValue('moduleId', value);
                }}
                disabled={!selectedSemester}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={selectedSemester ? "Select module" : "Select semester first"} />
                </SelectTrigger>
                <SelectContent>
                  {loadingModules ? (
                    <SelectItem value="loading" disabled>
                      Loading modules...
                    </SelectItem>
                  ) : modules && modules.length > 0 ? (
                    modules.map((module) => (
                      <SelectItem key={module.id} value={module.id}>
                        {module.code} - {module.name} {module.grade && `(Grade: ${module.grade})`}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No modules available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {errors.moduleId && (
                <p className="mt-1 text-xs text-red-600">{errors.moduleId.message}</p>
              )}
            </div>

            {/* Complaint Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Complaint Type <span className="text-red-500">*</span>
              </label>
              <Select
                value={complaintType}
                onValueChange={(value) => {
                  setComplaintType(value);
                  setValue('complaintType', value as any);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select complaint type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Grade Dispute">Grade Dispute</SelectItem>
                  <SelectItem value="Missing Score">Missing Score</SelectItem>
                  <SelectItem value="Incorrect Grade">Incorrect Grade</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.complaintType && (
                <p className="mt-1 text-xs text-red-600">{errors.complaintType.message}</p>
              )}
            </div>

            {/* Complaint Message */}
            <div>
              <FloatTextarea
                label="Complaint Details"
                value={message}
                onChange={(value) => setValue('message', value)}
                required
                maxLength={500}
                showCount
                rows={6}
                error={errors.message?.message}
              />
              <p className="mt-1 text-xs text-gray-500">
                Provide detailed information about your complaint. Be specific and factual.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={submitComplaintMutation.isPending}
                className="gap-2"
              >
                {submitComplaintMutation.isPending ? (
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
        </motion.div>

        {/* Complaint History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <History className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              Complaint History
            </h2>
          </div>
          <ComplaintHistoryList />
        </motion.div>
      </div>
    </div>
  );
}
