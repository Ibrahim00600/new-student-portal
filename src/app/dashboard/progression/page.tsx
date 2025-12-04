'use client';

import { motion } from 'framer-motion';
import { Home, ChevronRight, TrendingUp, History } from 'lucide-react';
import { ProgressionComplaintForm } from '@/components/progression/ProgressionComplaintForm';
import { ProgressionComplaintHistory } from '@/components/progression/ProgressionComplaintHistory';

export default function ProgressionPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Progression Complaint</span>
        </nav>

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h1 className="text-3xl font-bold text-gray-900">Progression Complaint</h1>
          <p className="mt-1 text-gray-600">Request progression to a different level or semester</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Submit Complaint</h2>
          </div>
          <ProgressionComplaintForm />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <History className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Complaint History</h2>
          </div>
          <ProgressionComplaintHistory />
        </motion.div>
      </div>
    </div>
  );
}
