'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Calendar, MessageSquare } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface Complaint {
  id: string;
  moduleCode: string;
  moduleName: string;
  complaintType: string;
  message: string;
  status: 'Applied' | 'Under Review' | 'Resolved' | 'Rejected';
  submittedDate: string;
  adminResponse?: string;
  responseDate?: string;
}

const statusColors: Record<string, string> = {
  Applied: 'bg-blue-100 text-blue-800 border-blue-200',
  'Under Review': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Resolved: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

export function ComplaintHistoryList() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: complaints, isLoading, error } = useQuery<Complaint[]>({
    queryKey: ['complaints'],
    queryFn: async () => {
      const response = await fetch('/api/results/complaint/list');
      if (!response.ok) throw new Error('Failed to fetch complaints');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-gray-200 bg-white p-4 animate-pulse"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
              <div className="h-6 bg-gray-200 rounded w-24" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm text-red-800">Failed to load complaint history</p>
      </div>
    );
  }

  if (!complaints || complaints.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">No complaints filed yet</p>
        <p className="text-sm text-gray-500 mt-1">
          Your complaint history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {complaints.map((complaint, index) => (
        <motion.div
          key={complaint.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: index * 0.05 }}
          className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow"
        >
          {/* Complaint Header */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">
                    {complaint.moduleCode}
                  </h3>
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                      statusColors[complaint.status]
                    )}
                  >
                    {complaint.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {complaint.moduleName}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(complaint.submittedDate), 'MMM dd, yyyy')}
                  </div>
                  <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-700">
                    {complaint.complaintType}
                  </span>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleExpand(complaint.id)}
                className="flex-shrink-0"
              >
                {expandedId === complaint.id ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Expanded Details */}
          <AnimatePresence>
            {expandedId === complaint.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 border-t border-gray-100 pt-4">
                  {/* Complaint Message */}
                  <div className="mb-4">
                    <h4 className="text-xs font-semibold text-gray-700 uppercase mb-2">
                      Your Complaint
                    </h4>
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {complaint.message}
                      </p>
                    </div>
                  </div>

                  {/* Admin Response */}
                  {complaint.adminResponse && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-semibold text-gray-700 uppercase">
                          Admin Response
                        </h4>
                        {complaint.responseDate && (
                          <span className="text-xs text-gray-500">
                            {format(new Date(complaint.responseDate), 'MMM dd, yyyy')}
                          </span>
                        )}
                      </div>
                      <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {complaint.adminResponse}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Status Message */}
                  {complaint.status === 'Under Review' && !complaint.adminResponse && (
                    <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <MessageSquare className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-yellow-800">
                        Your complaint is currently being reviewed by the academic office.
                        You will be notified once a response is available.
                      </p>
                    </div>
                  )}

                  {complaint.status === 'Applied' && !complaint.adminResponse && (
                    <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-blue-800">
                        Your complaint has been submitted and is awaiting review.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
