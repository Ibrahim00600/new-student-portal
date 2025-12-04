'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Award, BookOpen } from 'lucide-react';

interface GpaCardProps {
  gpa: number;
  cgpa: number;
  creditsCompleted: number;
  totalCredits: number;
}

export function GpaCard({ gpa, cgpa, creditsCompleted, totalCredits }: GpaCardProps) {
  const progressPercentage = (creditsCompleted / totalCredits) * 100;

  const getGradeColor = (value: number) => {
    if (value >= 3.5) return 'text-green-600';
    if (value >= 3.0) return 'text-blue-600';
    if (value >= 2.5) return 'text-yellow-600';
    if (value >= 2.0) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-gradient-to-br from-white to-blue-50 p-6 shadow-lg">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">
        Academic Performance Summary
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Semester GPA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-lg p-4 border border-blue-100 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Semester GPA</p>
              <p className={`text-3xl font-bold ${getGradeColor(gpa)}`}>
                {gpa.toFixed(2)}
              </p>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500">Current semester performance</p>
          </div>
        </motion.div>

        {/* Cumulative GPA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="bg-white rounded-lg p-4 border border-green-100 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <Award className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">CGPA</p>
              <p className={`text-3xl font-bold ${getGradeColor(cgpa)}`}>
                {cgpa.toFixed(2)}
              </p>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-500">Overall cumulative average</p>
          </div>
        </motion.div>

        {/* Credits Progress */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white rounded-lg p-4 border border-purple-100 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BookOpen className="h-5 w-5 text-purple-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 mb-1">Credit Progress</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-gray-900">
                  {creditsCompleted}
                </span>
                <span className="text-sm text-gray-500">/ {totalCredits}</span>
              </div>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500">Progress</span>
              <span className="text-xs font-medium text-purple-600">
                {progressPercentage.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Performance Indicators */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Classification</p>
          <p className="text-sm font-semibold text-gray-900">
            {cgpa >= 3.5
              ? 'First Class'
              : cgpa >= 3.0
              ? 'Second Upper'
              : cgpa >= 2.5
              ? 'Second Lower'
              : cgpa >= 2.0
              ? 'Third Class'
              : 'Pass'}
          </p>
        </div>
        <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Status</p>
          <p className="text-sm font-semibold text-green-600">
            {cgpa >= 2.0 ? 'Good Standing' : 'Probation'}
          </p>
        </div>
        <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Credits Remaining</p>
          <p className="text-sm font-semibold text-gray-900">
            {totalCredits - creditsCompleted}
          </p>
        </div>
        <div className="text-center p-3 bg-white rounded-lg border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Completion</p>
          <p className="text-sm font-semibold text-blue-600">
            {progressPercentage >= 100 ? 'Complete' : `${progressPercentage.toFixed(0)}%`}
          </p>
        </div>
      </div>
    </div>
  );
}
