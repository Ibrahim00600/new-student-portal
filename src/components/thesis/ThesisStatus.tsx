'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FileText, Download, CheckCircle, Clock, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { ThesisStatusResponse } from '@/types/api/thesis';

export function ThesisStatus() {
  const { data, isLoading, error } = useQuery<{ success: boolean; data: ThesisStatusResponse }>({
    queryKey: ['thesis-status'],
    queryFn: async () => {
      const response = await fetch('/api/thesis/status');
      if (!response.ok) throw new Error('Failed to fetch thesis status');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        Failed to load thesis status. Please try again later.
      </div>
    );
  }

  if (!data?.data.hasSubmission) {
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-6 text-center">
        <FileText className="mx-auto h-12 w-12 text-blue-600 mb-4" />
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          No Thesis Submitted
        </h3>
        <p className="text-sm text-blue-700">
          You haven't submitted your thesis yet. Complete the form above to submit your
          thesis.
        </p>
      </div>
    );
  }

  const thesis = data.data.submission!;

  const statusColors = {
    Submitted: 'bg-blue-100 text-blue-800',
    'Under Review': 'bg-yellow-100 text-yellow-800',
    Approved: 'bg-green-100 text-green-800',
    Rejected: 'bg-red-100 text-red-800',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Thesis Submission</h3>
          <p className="text-sm text-gray-600 mt-1">
            Submitted on {new Date(thesis.dateSubmitted).toLocaleDateString()}
          </p>
        </div>
        <Badge className={statusColors[thesis.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-800'}>
          {thesis.status}
        </Badge>
      </div>

      <div className="space-y-4">
        {/* Thesis Title */}
        <div>
          <label className="text-sm font-medium text-gray-700">Thesis Title</label>
          <p className="mt-1 text-sm text-gray-900">{thesis.thesisTitle}</p>
        </div>

        {/* Supervisors */}
        <div>
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-2">
            <Users className="h-4 w-4" />
            Supervisors
          </label>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">Primary</Badge>
              <span className="text-sm text-gray-900">{thesis.supervisor1.name}</span>
              <span className="text-xs text-gray-500">({thesis.supervisor1.email})</span>
            </div>
            {thesis.supervisor2 && (
              <div className="flex items-center gap-2">
                <Badge variant="outline">Second</Badge>
                <span className="text-sm text-gray-900">{thesis.supervisor2.name}</span>
                <span className="text-xs text-gray-500">({thesis.supervisor2.email})</span>
              </div>
            )}
            {thesis.supervisor3 && (
              <div className="flex items-center gap-2">
                <Badge variant="outline">Third</Badge>
                <span className="text-sm text-gray-900">{thesis.supervisor3.name}</span>
                <span className="text-xs text-gray-500">({thesis.supervisor3.email})</span>
              </div>
            )}
          </div>
        </div>

        {/* External Examiner */}
        {thesis.externalExaminer && (
          <div>
            <label className="text-sm font-medium text-gray-700">External Examiner</label>
            <p className="mt-1 text-sm text-gray-900">{thesis.externalExaminer}</p>
          </div>
        )}

        {/* Files */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Thesis Document</p>
                <p className="text-xs text-gray-500">
                  {thesis.thesisFilePath ? 'Uploaded' : 'Not uploaded'}
                </p>
              </div>
            </div>
            {thesis.thesisFilePath && (
              <Button size="sm" variant="ghost">
                <Download className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm font-medium text-gray-900">Plagiarism Report</p>
                <p className="text-xs text-gray-500">
                  {thesis.plagiarismReportPath ? 'Uploaded' : 'Not uploaded'}
                </p>
              </div>
            </div>
            {thesis.plagiarismReportPath && (
              <Button size="sm" variant="ghost">
                <Download className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
