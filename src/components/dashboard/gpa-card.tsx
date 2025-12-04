'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Award, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { formatGPA, getGPAColor, calculatePercentage } from '@/lib/utils';
import type { GPAData } from '@/types/dashboard';

interface GPACardProps {
  data?: GPAData;
  isLoading?: boolean;
}

export function GPACard({ data, isLoading }: GPACardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-600" />
            Academic Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="text-sm text-gray-600">Current GPA</div>
              <Skeleton className="h-12 w-20" />
            </div>
            <div className="space-y-2">
              <div className="text-sm text-gray-600">CGPA</div>
              <Skeleton className="h-12 w-20" />
            </div>
          </div>
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="h-5 w-5 text-blue-600" />
            Academic Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-gray-500">
            <p>No GPA data available</p>
            <p className="text-sm">Register for courses to view your academic performance</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const completionPercentage = calculatePercentage(
    data.creditsCompleted,
    data.creditsTotal
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <Card className="h-full overflow-hidden border-0 bg-white/80 shadow-lg backdrop-blur-md transition-shadow hover:shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Award className="h-5 w-5 text-blue-600" />
            Academic Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* GPA Display */}
          <div className="grid grid-cols-2 gap-4">
            {/* Current Semester GPA */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <TrendingUp className="h-4 w-4" />
                <span>Current GPA</span>
              </div>
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
              >
                <div
                  className={`text-4xl font-bold ${getGPAColor(data.currentGPA)}`}
                  title="Grade Point Average"
                >
                  {formatGPA(data.currentGPA)}
                </div>
              </motion.div>
            </div>

            {/* CGPA */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Award className="h-4 w-4" />
                <span>CGPA</span>
              </div>
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
              >
                <div
                  className={`text-4xl font-bold ${getGPAColor(data.cgpa)}`}
                  title="Cumulative Grade Point Average"
                >
                  {formatGPA(data.cgpa)}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Credit Units Progress */}
          <div className="space-y-3 rounded-lg bg-gray-50 p-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 font-medium text-gray-700">
                <BookOpen className="h-4 w-4 text-blue-600" />
                <span>Credit Units Progress</span>
              </div>
              <span className="font-bold text-blue-600">
                {completionPercentage}%
              </span>
            </div>

            <Progress value={completionPercentage} className="h-2" />

            <div className="flex justify-between text-xs text-gray-600">
              <div>
                <span className="font-semibold text-gray-900">
                  {data.creditsCompleted}
                </span>{' '}
                completed
              </div>
              <div>
                <span className="font-semibold text-gray-900">
                  {data.creditsRemaining}
                </span>{' '}
                remaining
              </div>
              <div>
                <span className="font-semibold text-gray-900">
                  {data.creditsTotal}
                </span>{' '}
                total
              </div>
            </div>
          </div>

          {/* Circular Progress Indicator (Visual Alternative) */}
          <div className="flex items-center justify-center">
            <div className="relative h-32 w-32">
              <svg className="h-32 w-32 -rotate-90 transform">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-gray-200"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={351.68}
                  initial={{ strokeDashoffset: 351.68 }}
                  animate={{
                    strokeDashoffset:
                      351.68 - (351.68 * completionPercentage) / 100,
                  }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="text-blue-600"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-2xl font-bold text-gray-900">
                  {completionPercentage}%
                </div>
                <div className="text-xs text-gray-500">Complete</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
