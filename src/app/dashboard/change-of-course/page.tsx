'use client';

import { motion } from 'framer-motion';
import { Home, ChevronRight, RefreshCw, ClipboardCheck } from 'lucide-react';
import { ChangeOfCourseForm } from '@/components/change-of-course/ChangeOfCourseForm';
import { ChangeOfCourseStatus } from '@/components/change-of-course/ChangeOfCourseStatus';

export default function ChangeOfCoursePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Change of Course</span>
        </nav>

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <h1 className="text-3xl font-bold text-gray-900">Change of Course</h1>
          <p className="mt-1 text-gray-600">Apply to change your current course with parental consent</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ClipboardCheck className="h-5 w-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Application Status</h2>
          </div>
          <ChangeOfCourseStatus />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <RefreshCw className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Apply for Course Change</h2>
          </div>
          <ChangeOfCourseForm />
        </motion.div>
      </div>
    </div>
  );
}
