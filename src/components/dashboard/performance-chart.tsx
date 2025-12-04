'use client';

import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { GPAData } from '@/types/dashboard';

interface PerformanceChartProps {
  data?: GPAData;
  isLoading?: boolean;
}

export function PerformanceChart({ data, isLoading }: PerformanceChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || !data.semesterGPAs || data.semesterGPAs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            Performance Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center text-gray-500">
            <div className="text-center">
              <TrendingUp className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-4 text-sm">No GPA data available yet</p>
              <p className="mt-2 text-xs">
                Performance data will appear after your first semester results
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleExport = () => {
    console.log('Export chart data:', data.semesterGPAs);
    // Future implementation: Export to CSV or PDF
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-white p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-900">
            {payload[0].payload.semester}
          </p>
          <p className="text-sm text-blue-600">
            GPA: <span className="font-bold">{payload[0].value.toFixed(2)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <Card className="overflow-hidden border-0 bg-white/80 shadow-lg backdrop-blur-md transition-shadow hover:shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Performance Trend
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="gap-2"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data.semesterGPAs}
                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="semester"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#9ca3af"
                />
                <YAxis
                  domain={[0, 4.0]}
                  ticks={[0, 1.0, 2.0, 3.0, 4.0]}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#9ca3af"
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                />
                <Line
                  type="monotone"
                  dataKey="gpa"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{
                    fill: '#2563eb',
                    strokeWidth: 2,
                    r: 5,
                    stroke: '#fff',
                  }}
                  activeDot={{
                    r: 7,
                    stroke: '#2563eb',
                    strokeWidth: 2,
                    fill: '#fff',
                  }}
                  name="GPA"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Summary Statistics */}
          <div className="mt-4 grid grid-cols-3 gap-4 rounded-lg bg-gray-50 p-4">
            <div className="text-center">
              <p className="text-xs text-gray-500">Highest GPA</p>
              <p className="text-lg font-bold text-green-600">
                {Math.max(...data.semesterGPAs.map((s) => s.gpa)).toFixed(2)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Average GPA</p>
              <p className="text-lg font-bold text-blue-600">
                {(
                  data.semesterGPAs.reduce((sum, s) => sum + s.gpa, 0) /
                  data.semesterGPAs.length
                ).toFixed(2)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Total Semesters</p>
              <p className="text-lg font-bold text-gray-900">
                {data.semesterGPAs.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
