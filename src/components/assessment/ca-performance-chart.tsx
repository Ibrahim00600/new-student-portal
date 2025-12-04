'use client';

import { motion } from 'framer-motion';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import type { CAPerformanceChartData } from '@/types/assessment';

interface CAPerformanceChartProps {
  data?: CAPerformanceChartData[];
  isLoading?: boolean;
  showAverage?: boolean;
}

/**
 * CAPerformanceChart Component
 * Radar chart showing CA performance across modules
 */
export function CAPerformanceChart({
  data,
  isLoading,
  showAverage = true,
}: CAPerformanceChartProps) {
  if (isLoading) {
    return (
      <Card className="p-6">
        <Skeleton className="mb-4 h-6 w-48" />
        <Skeleton className="h-96 w-full" />
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-2 text-4xl">📈</div>
          <h3 className="text-lg font-semibold text-gray-900">No Data Available</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            CA performance data will appear here once scores are available
          </p>
        </div>
      </Card>
    );
  }

  // Transform data for radar chart
  const chartData = data.map((item) => ({
    module: item.moduleCode,
    fullName: item.moduleName,
    score: item.percentage ? parseFloat(item.percentage.toFixed(1)) : 0,
    average: item.average ? parseFloat(item.average.toFixed(1)) : undefined,
  }));

  // Calculate overall stats
  const overallScore = data.reduce((sum, item) => sum + (item.percentage || 0), 0) / data.length;
  const highestScore = Math.max(...data.map((item) => item.percentage || 0));
  const lowestScore = Math.min(...data.map((item) => item.percentage || 0));

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload;

    return (
      <div className="rounded-lg border bg-white p-3 shadow-lg">
        <p className="mb-2 font-semibold text-gray-900">{data.module}</p>
        <p className="mb-1 text-xs text-muted-foreground">{data.fullName}</p>
        <div className="mt-2 space-y-1 border-t pt-2">
          <p className="text-sm">
            <span className="font-medium">Your Score:</span>{' '}
            <span className="font-bold text-blue-600">{data.score}%</span>
          </p>
          {data.average !== undefined && (
            <p className="text-sm">
              <span className="font-medium">Class Average:</span>{' '}
              <span className="font-bold text-green-600">{data.average}%</span>
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            CA Performance Overview
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Comparative analysis of your CA performance across modules
          </p>
        </div>

        {/* Stats Summary */}
        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="rounded-lg border bg-blue-50/50 p-3 text-center">
            <p className="text-xs font-medium text-muted-foreground">Overall Avg</p>
            <p className="mt-1 text-2xl font-bold text-blue-600">
              {overallScore.toFixed(1)}%
            </p>
          </div>
          <div className="rounded-lg border bg-green-50/50 p-3 text-center">
            <p className="text-xs font-medium text-muted-foreground">Highest</p>
            <p className="mt-1 text-2xl font-bold text-green-600">
              {highestScore.toFixed(1)}%
            </p>
          </div>
          <div className="rounded-lg border bg-orange-50/50 p-3 text-center">
            <p className="text-xs font-medium text-muted-foreground">Lowest</p>
            <p className="mt-1 text-2xl font-bold text-orange-600">
              {lowestScore.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis
                dataKey="module"
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fontSize: 10 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                wrapperStyle={{ paddingBottom: '20px' }}
              />
              <Radar
                name="Your Score"
                dataKey="score"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.6}
                strokeWidth={2}
              />
              {showAverage && (
                <Radar
                  name="Class Average"
                  dataKey="average"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.3}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              )}
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Insights */}
        <div className="mt-6 space-y-2">
          <h4 className="text-sm font-semibold text-gray-900">Performance Insights</h4>
          <div className="space-y-2 text-sm">
            {overallScore >= 80 && (
              <div className="flex items-start gap-2 rounded-md bg-green-50 p-3">
                <Badge className="bg-green-100 text-green-700">Excellent</Badge>
                <p className="text-gray-700">
                  You are performing exceptionally well across all modules. Keep up
                  the great work!
                </p>
              </div>
            )}
            {overallScore >= 70 && overallScore < 80 && (
              <div className="flex items-start gap-2 rounded-md bg-blue-50 p-3">
                <Badge className="bg-blue-100 text-blue-700">Good</Badge>
                <p className="text-gray-700">
                  You are maintaining good performance. Focus on weaker areas to
                  improve further.
                </p>
              </div>
            )}
            {overallScore >= 60 && overallScore < 70 && (
              <div className="flex items-start gap-2 rounded-md bg-yellow-50 p-3">
                <Badge className="bg-yellow-100 text-yellow-700">Fair</Badge>
                <p className="text-gray-700">
                  Your performance is fair. Consider dedicating more time to studies
                  and seek help if needed.
                </p>
              </div>
            )}
            {overallScore < 60 && (
              <div className="flex items-start gap-2 rounded-md bg-red-50 p-3">
                <Badge variant="destructive">Needs Improvement</Badge>
                <p className="text-gray-700">
                  Your performance needs improvement. Please consult with your
                  lecturers and consider academic support services.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Card>
  );
}
