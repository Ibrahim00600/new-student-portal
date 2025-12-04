'use client';

import { motion } from 'framer-motion';
import { Eye, Download, FileText, Calendar, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface TranscriptRequest {
  id: string;
  requestId: string;
  applicationType: 'Official' | 'Unofficial';
  institutionName: string;
  institutionEmail: string;
  institutionAddress: string;
  status: 'Applied' | 'Processing' | 'Completed' | 'Rejected';
  applicationDate: string;
  completedDate?: string;
  trackingNumber?: string;
}

const statusColors: Record<string, string> = {
  Applied: 'bg-blue-100 text-blue-800 border-blue-200',
  Processing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Completed: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

const typeColors: Record<string, string> = {
  Official: 'bg-purple-100 text-purple-800',
  Unofficial: 'bg-gray-100 text-gray-800',
};

export function TranscriptRequestHistory() {
  const { data: requests, isLoading, error } = useQuery<TranscriptRequest[]>({
    queryKey: ['transcript-requests'],
    queryFn: async () => {
      const response = await fetch('/api/portals/transcript/list');
      if (!response.ok) throw new Error('Failed to fetch transcript requests');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  const handleViewDetails = (requestId: string) => {
    // Navigate to details page or show modal
    console.log('View details for:', requestId);
  };

  const handleDownload = (requestId: string) => {
    // Download transcript
    window.open(`/api/portals/transcript/download/${requestId}`, '_blank');
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
                <div className="h-6 bg-gray-200 rounded w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm text-red-800">Failed to load request history</p>
      </div>
    );
  }

  if (!requests || requests.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">No transcript requests yet</p>
        <p className="text-sm text-gray-500 mt-1">
          Your request history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Request ID
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Type
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Institution
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
                Status
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
                Application Date
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request, index) => (
              <motion.tr
                key={request.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {request.requestId}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                      typeColors[request.applicationType]
                    )}
                  >
                    {request.applicationType}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {request.institutionName}
                    </p>
                    <p className="text-xs text-gray-500 truncate max-w-xs">
                      {request.institutionEmail}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                      statusColors[request.status]
                    )}
                  >
                    {request.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-sm text-gray-700">
                  {format(new Date(request.applicationDate), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewDetails(request.id)}
                      className="h-8 px-2"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    {request.status === 'Completed' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownload(request.id)}
                        className="h-8 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {requests.map((request, index) => (
          <motion.div
            key={request.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {request.requestId}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                      typeColors[request.applicationType]
                    )}
                  >
                    {request.applicationType}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                      statusColors[request.status]
                    )}
                  >
                    {request.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm mb-3">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">
                    {request.institutionName}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {request.institutionEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar className="h-3 w-3" />
                {format(new Date(request.applicationDate), 'MMM dd, yyyy')}
              </div>

              {request.trackingNumber && (
                <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs">
                  <span className="text-gray-600">Tracking: </span>
                  <span className="font-mono font-medium text-blue-900">
                    {request.trackingNumber}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleViewDetails(request.id)}
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-2" />
                View Details
              </Button>
              {request.status === 'Completed' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(request.id)}
                  className="flex-1 text-blue-600 hover:text-blue-700 border-blue-200 hover:bg-blue-50"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
