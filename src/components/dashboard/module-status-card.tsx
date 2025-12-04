'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import type { ModuleStats } from '@/types/dashboard';

interface ModuleStatusCardProps {
  data?: ModuleStats;
  isLoading?: boolean;
}

const StatBox = ({
  icon: Icon,
  label,
  value,
  color,
  onClick,
  delay,
  subValue,
}: {
  icon: any;
  label: string;
  value: number | string;
  color: string;
  onClick?: () => void;
  delay: number;
  subValue?: string;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3, delay }}
    whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
    onClick={onClick}
    className={`cursor-pointer rounded-lg border-l-4 p-4 transition-all hover:shadow-md ${color}`}
  >
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5" />
          <p className="text-xs font-medium uppercase tracking-wide text-gray-600">
            {label}
          </p>
        </div>
        <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
        {subValue && (
          <p className="mt-1 text-xs text-gray-500">{subValue}</p>
        )}
      </div>
      <ArrowRight className="h-4 w-4 text-gray-400" />
    </div>
  </motion.div>
);

export function ModuleStatusCard({ data, isLoading }: ModuleStatusCardProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Module Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <Card className="h-full overflow-hidden border-0 bg-white/80 shadow-lg backdrop-blur-md transition-shadow hover:shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5 text-blue-600" />
            Module Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Total Registered Modules */}
            <StatBox
              icon={BookOpen}
              label="Registered Modules"
              value={data.totalRegistered}
              color="border-blue-500 bg-blue-50"
              onClick={() => router.push('/dashboard/registration')}
              delay={0.1}
              subValue="This semester"
            />

            {/* Modules with Results */}
            <StatBox
              icon={CheckCircle}
              label="Modules with Results"
              value={data.modulesWithResults}
              color="border-green-500 bg-green-50"
              onClick={() => router.push('/dashboard/results')}
              delay={0.2}
              subValue="All time"
            />

            {/* Pending Evaluations */}
            <StatBox
              icon={AlertCircle}
              label="Pending Evaluations"
              value={data.pendingEvaluations}
              color={
                data.pendingEvaluations > 0
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-gray-300 bg-gray-50'
              }
              onClick={() => router.push('/dashboard/evaluations')}
              delay={0.3}
              subValue={
                data.pendingEvaluations > 0 ? 'Action required' : 'All up to date'
              }
            />

            {/* Average Attendance */}
            <StatBox
              icon={TrendingUp}
              label="Average Attendance"
              value={`${data.averageAttendance}%`}
              color={
                data.averageAttendance >= 75
                  ? 'border-green-500 bg-green-50'
                  : data.averageAttendance >= 50
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-red-500 bg-red-50'
              }
              onClick={() => router.push('/dashboard/attendance')}
              delay={0.4}
              subValue={
                data.averageAttendance >= 75
                  ? 'Excellent'
                  : data.averageAttendance >= 50
                  ? 'Needs improvement'
                  : 'Critical'
              }
            />
          </div>

          {/* Attendance Progress Bar */}
          <div className="mt-4 rounded-lg bg-gray-50 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">
                Overall Attendance
              </span>
              <span
                className={`font-bold ${
                  data.averageAttendance >= 75
                    ? 'text-green-600'
                    : data.averageAttendance >= 50
                    ? 'text-yellow-600'
                    : 'text-red-600'
                }`}
              >
                {data.averageAttendance}%
              </span>
            </div>
            <Progress
              value={data.averageAttendance}
              className="mt-2 h-2"
            />
            <p className="mt-2 text-xs text-gray-500">
              {data.averageAttendance >= 75
                ? 'You are meeting the attendance requirement (75%)'
                : `You need ${75 - data.averageAttendance}% more to meet the requirement`}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
