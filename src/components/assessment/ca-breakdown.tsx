'use client';

import { motion } from 'framer-motion';
import { Target, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { calculateCABreakdown, getCAStatusColor } from '@/types/assessment';
import type { ModuleCAScores } from '@/types/assessment';

interface CABreakdownProps {
  data?: ModuleCAScores;
  isLoading?: boolean;
}

/**
 * CABreakdown Component
 * Displays detailed breakdown of CA components with progress bars
 */
export function CABreakdown({ data, isLoading }: CABreakdownProps) {
  if (isLoading) {
    return (
      <Card className="p-6">
        <Skeleton className="mb-4 h-6 w-48" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-2 text-4xl">📊</div>
          <h3 className="text-lg font-semibold text-gray-900">No Data Available</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a module to view CA breakdown
          </p>
        </div>
      </Card>
    );
  }

  const breakdownItems = calculateCABreakdown(data.components, data.totalCAWeight);
  const totalPercentage = data.totalCAWeight > 0
    ? (data.totalCAScore / data.totalCAWeight) * 100
    : 0;

  return (
    <Card className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Target className="h-5 w-5" />
              CA Components Breakdown
            </h3>
            <Badge variant="secondary" className="text-sm">
              {data.components.length} Components
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.moduleCode} - {data.moduleName}
          </p>
        </div>

        {/* Overall Summary */}
        <div className="mb-6 rounded-lg border bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Total CA Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.totalCAScore.toFixed(1)}
                <span className="text-lg text-muted-foreground">
                  {' '}
                  / {data.totalCAWeight}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">Percentage</p>
              <p className="text-2xl font-bold text-blue-600">
                {totalPercentage.toFixed(1)}%
              </p>
            </div>
          </div>
          <Progress value={totalPercentage} className="mt-3 h-2" />
        </div>

        {/* Components List */}
        <div className="space-y-4">
          {breakdownItems.map((item, index) => {
            const component = item.component;
            const hasScore = component.obtainedScore !== undefined;

            return (
              <motion.div
                key={component.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={cn(
                  'rounded-lg border p-4 transition-all',
                  getCAStatusColor(item.status)
                )}
              >
                {/* Component Header */}
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-900">
                        {component.name}
                      </h4>
                      <Badge
                        variant={component.status === 'graded' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {component.status}
                      </Badge>
                    </div>
                    {component.type && (
                      <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                        {component.type.replace('_', ' ')}
                      </p>
                    )}
                  </div>

                  {/* Score Display */}
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {hasScore ? component.obtainedScore!.toFixed(1) : '-'}
                      <span className="text-sm font-normal text-muted-foreground">
                        /{component.maxScore}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Weight: {component.weight}%
                    </p>
                  </div>
                </div>

                {/* Progress & Stats */}
                {hasScore ? (
                  <>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Achievement</span>
                      <span className="font-medium text-gray-900">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={item.percentage} className="mb-2 h-1.5" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Contribution to Total CA
                      </span>
                      <span className="flex items-center gap-1 font-medium text-gray-900">
                        <TrendingUp className="h-3 w-3" />
                        {item.contribution.toFixed(2)} pts
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-orange-600">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Score not yet available</span>
                  </div>
                )}

                {/* Due Date */}
                {component.dueDate && (
                  <div className="mt-3 border-t pt-2 text-xs text-muted-foreground">
                    Due: {new Date(component.dueDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Class Average Comparison */}
        {data.averageScore !== undefined && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="mt-6 rounded-lg border bg-gray-50 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Your Performance vs Class Average
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Class Average: {data.averageScore.toFixed(1)}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-700">Difference</p>
                <p
                  className={cn(
                    'text-lg font-bold',
                    totalPercentage >= data.averageScore
                      ? 'text-green-600'
                      : 'text-red-600'
                  )}
                >
                  {totalPercentage >= data.averageScore ? '+' : ''}
                  {(totalPercentage - data.averageScore).toFixed(1)}%
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </Card>
  );
}
