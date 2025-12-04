'use client';

import { motion } from 'framer-motion';
import { Home, ChevronRight, FileText, History } from 'lucide-react';
import { TranscriptRequestForm } from '@/components/transcript/TranscriptRequestForm';
import { TranscriptRequestHistory } from '@/components/transcript/TranscriptRequestHistory';

export default function TranscriptRequestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span>Portals</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Transcript Request</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-3xl font-bold text-gray-900">Transcript Request</h1>
          <p className="mt-1 text-gray-600">
            Request official or unofficial transcripts for external institutions
          </p>
        </motion.div>

        {/* Request Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              New Transcript Request
            </h2>
          </div>
          <TranscriptRequestForm />
        </motion.div>

        {/* Request History */}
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
              Request History
            </h2>
          </div>
          <TranscriptRequestHistory />
        </motion.div>
      </div>
    </div>
  );
}
