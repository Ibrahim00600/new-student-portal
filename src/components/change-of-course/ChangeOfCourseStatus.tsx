'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import type { ChangeOfCourseStatusResponse } from '@/types/api/change-of-course';

export function ChangeOfCourseStatus() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<{ success: boolean; data: ChangeOfCourseStatusResponse }>({
    queryKey: ['change-of-course-status'],
    queryFn: async () => {
      const response = await fetch('/api/change-of-course/status');
      if (!response.ok) throw new Error('Failed to fetch status');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  const acceptMutation = useMutation({
    mutationFn: async (entryId: number) => {
      const response = await fetch('/api/change-of-course/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId }),
      });
      if (!response.ok) throw new Error('Failed to accept');
      return response.json();
    },
    onSuccess: () => {
      toast.success('Change of course accepted successfully');
      queryClient.invalidateQueries({ queryKey: ['change-of-course-status'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (entryId: number) => {
      const response = await fetch('/api/change-of-course/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId }),
      });
      if (!response.ok) throw new Error('Failed to reject');
      return response.json();
    },
    onSuccess: () => {
      toast.success('Change of course rejected');
      queryClient.invalidateQueries({ queryKey: ['change-of-course-status'] });
    },
  });

  if (isLoading) return <Skeleton className="h-32 w-full" />;
  if (!data?.data.hasApplication) {
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-blue-600 mb-4" />
        <h3 className="text-lg font-semibold text-blue-900 mb-2">No Application Found</h3>
        <p className="text-sm text-blue-700">You haven't submitted a change of course application yet.</p>
      </div>
    );
  }

  const app = data.data.application!;
  const statusIcons = {
    Applied: <Clock className="h-5 w-5 text-blue-600" />,
    'Admin Approved': <CheckCircle className="h-5 w-5 text-green-600" />,
    'Student Accepted': <CheckCircle className="h-5 w-5 text-green-600" />,
    'Student Rejected': <XCircle className="h-5 w-5 text-red-600" />,
    Rejected: <XCircle className="h-5 w-5 text-red-600" />,
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Change of Course Application</h3>
          <p className="text-sm text-gray-600 mt-1">Submitted on {new Date(app.dateSubmitted).toLocaleDateString()}</p>
        </div>
        <div className="flex items-center gap-2">
          {statusIcons[app.status as keyof typeof statusIcons]}
          <Badge>{app.status}</Badge>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Current Course</label>
            <p className="mt-1 text-sm text-gray-900">{app.currentCourse.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Requested Course</label>
            <p className="mt-1 text-sm text-gray-900 font-semibold text-blue-600">{app.requestedCourse.name}</p>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Reason</label>
          <p className="mt-1 text-sm text-gray-900">{app.reason}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Parent/Guardian</label>
            <p className="mt-1 text-sm text-gray-900">{app.parentName}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Phone</label>
            <p className="mt-1 text-sm text-gray-900">{app.parentPhone}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <p className="mt-1 text-sm text-gray-900">{app.parentEmail}</p>
          </div>
        </div>

        {app.adminRemarks && (
          <div className="bg-gray-50 rounded-lg p-4">
            <label className="text-sm font-medium text-gray-700">Admin Remarks</label>
            <p className="mt-1 text-sm text-gray-900">{app.adminRemarks}</p>
          </div>
        )}

        {app.status === 'Admin Approved' && (
          <div className="flex gap-4 pt-4 border-t">
            <Button onClick={() => acceptMutation.mutate(app.entryId)} disabled={acceptMutation.isPending} className="flex-1">
              {acceptMutation.isPending ? 'Accepting...' : 'Accept Change'}
            </Button>
            <Button onClick={() => rejectMutation.mutate(app.entryId)} disabled={rejectMutation.isPending} variant="outline" className="flex-1">
              {rejectMutation.isPending ? 'Rejecting...' : 'Reject Change'}
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
