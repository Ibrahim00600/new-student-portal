'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FileText, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { ProgressionComplaintInfo } from '@/types/api/progression';

export function ProgressionComplaintHistory() {
  const { data, isLoading } = useQuery<{ success: boolean; data: ProgressionComplaintInfo[] }>({
    queryKey: ['progression-complaints'],
    queryFn: async () => {
      const response = await fetch('/api/progression/complaints');
      if (!response.ok) throw new Error('Failed to fetch complaints');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  const complaints = data?.data || [];

  if (complaints.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-sm text-gray-600">No complaints submitted yet</p>
      </div>
    );
  }

  const statusIcons = {
    Applied: <Clock className="h-5 w-5 text-blue-600" />,
    Approved: <CheckCircle className="h-5 w-5 text-green-600" />,
    Rejected: <XCircle className="h-5 w-5 text-red-600" />,
  };

  return (
    <div className="space-y-4">
      {complaints.map((complaint, index) => (
        <motion.div
          key={complaint.entryId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {statusIcons[complaint.status as keyof typeof statusIcons]}
                <Badge>{complaint.status}</Badge>
              </div>
              <p className="text-xs text-gray-500">
                Submitted on {new Date(complaint.dateSubmitted).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="text-xs font-medium text-gray-700">Current</label>
              <p className="text-sm text-gray-900">
                Level {complaint.currentLevel}, Sem {complaint.currentSemester}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700">Requested</label>
              <p className="text-sm text-blue-600 font-semibold">
                Level {complaint.requestedLevel}, Sem {complaint.requestedSemester}
              </p>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700">Reason</label>
            <p className="text-sm text-gray-900 mt-1">{complaint.reason}</p>
          </div>

          {complaint.adminRemarks && (
            <div className="mt-4 bg-gray-50 rounded-lg p-3">
              <label className="text-xs font-medium text-gray-700">Admin Remarks</label>
              <p className="text-sm text-gray-900 mt-1">{complaint.adminRemarks}</p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
