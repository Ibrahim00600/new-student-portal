'use client';

import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAttendanceStatus } from '@/types/attendance';
import type { ModuleAttendance } from '@/types/attendance';

interface AttendanceChartProps {
  data?: ModuleAttendance[];
  isLoading?: boolean;
}

/**
 * AttendanceChart Component
 * Bar chart showing attendance percentage by module with color-coding
 */
export function AttendanceChart({ data, isLoading }: AttendanceChartProps) {
  if (isLoading) {
    return (
      <Card className="p-6 h-full w-full flex flex-col">
        <Skeleton className="mb-4 h-6 w-48" />
        <Skeleton className="flex-1 w-full" />
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="p-6 h-full w-full flex flex-col">
        <div className="flex flex-col items-center justify-center flex-1 text-center">
          <div className="mb-2 text-4xl">📊</div>
          <h3 className="text-lg font-semibold text-gray-900">No Data Available</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            No attendance data to display in the chart
          </p>
        </div>
      </Card>
    );
  }

  // Transform data for chart
  const chartData = data.map((module) => ({
    name: module.moduleCode,
    fullName: module.moduleName,
    percentage: parseFloat(module.percentage.toFixed(1)),
    attended: module.classesAttended,
    total: module.totalClasses,
  }));

  // Get color based on percentage
  const getBarColor = (percentage: number): string => {
    const status = getAttendanceStatus(percentage);
    switch (status) {
      case 'excellent':
        return '#16a34a'; // green-600
      case 'good':
        return '#2563eb'; // blue-600
      case 'warning':
        return '#ca8a04'; // yellow-600
      case 'critical':
        return '#dc2626'; // red-600
    }
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload;

    return (
      <div className="rounded-lg border bg-white p-3 shadow-lg">
        <p className="mb-2 font-semibold text-gray-900">{data.name}</p>
        <p className="mb-1 text-sm text-muted-foreground">{data.fullName}</p>
        <div className="mt-2 space-y-1 border-t pt-2">
          <p className="text-sm">
            <span className="font-medium">Attendance:</span>{' '}
            <span className="font-bold">{data.percentage}%</span>
          </p>
          <p className="text-sm">
            <span className="font-medium">Classes:</span> {data.attended}/{data.total}
          </p>
        </div>
      </div>
    );
  };

  return (
    <Card className="p-6 h-full w-full flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col flex-1"
      >
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Attendance by Module
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Visual representation of your attendance across all modules
          </p>
        </div>

        {/* Chart */}
        <div className="flex-1 w-full min-h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12 }}
                label={{ value: 'Attendance %', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />
              <Legend
                verticalAlign="top"
                height={36}
                content={() => (
                  <div className="mb-4 flex flex-wrap justify-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded bg-green-600" />
                      <span>Excellent (&gt;90%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded bg-blue-600" />
                      <span>Good (75-90%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded bg-yellow-600" />
                      <span>Warning (60-75%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded bg-red-600" />
                      <span>Critical (&lt;60%)</span>
                    </div>
                  </div>
                )}
              />
              <Bar
                dataKey="percentage"
                radius={[8, 8, 0, 0]}
                animationDuration={800}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.percentage)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Reference Line Info */}
        <div className="mt-4 rounded-md border border-blue-200 bg-blue-50 p-3">
          <p className="text-xs text-blue-800">
            <span className="font-semibold">Note:</span> Minimum 75% attendance is
            required to be eligible for examinations.
          </p>
        </div>
      </motion.div>
    </Card>
  );
}
