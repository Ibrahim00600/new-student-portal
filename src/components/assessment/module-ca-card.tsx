'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, TrendingUp, Award, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { getCAComponentStatus, getCAStatusColor } from '@/types/assessment';
import type { ModuleCAScores } from '@/types/assessment';

interface ModuleCACardProps {
  data: ModuleCAScores;
  defaultExpanded?: boolean;
}

/**
 * ModuleCACard Component
 * Displays CA scores for a module with expandable breakdown
 */
export function ModuleCACard({ data, defaultExpanded = false }: ModuleCACardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Calculate raw percentage
  const rawPercentage = (data.rawMaxScore || 0) > 0
    ? ((data.rawTotalScore || 0) / (data.rawMaxScore || 1)) * 100
    : 0;

  // Use CA percentage for status determination
  const status = getCAComponentStatus(data.caPercentage || 0);

  // Count missing scores - safely handle undefined components
  const missingCount = (data.components || []).filter(
    (c) => c.obtainedScore === undefined || c.status === 'missing'
  ).length;

  // Get status color
  const getStatusBadge = () => {
    if (status === 'excellent') {
      return <Badge className="bg-green-100 text-green-700">Excellent</Badge>;
    }
    if (status === 'good') {
      return <Badge className="bg-blue-100 text-blue-700">Good</Badge>;
    }
    if (status === 'fair') {
      return <Badge className="bg-yellow-100 text-yellow-700">Fair</Badge>;
    }
    return <Badge variant="destructive">Needs Improvement</Badge>;
  };

  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg">
      {/* Card Header - Always Visible */}
      <div
        className={cn(
          'cursor-pointer p-6 transition-colors',
          isExpanded && 'bg-gray-50'
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-4">
          {/* Module Info */}
          <div className="flex-1">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {data.moduleCode}
                </h3>
                <p className="text-sm text-muted-foreground">{data.moduleName}</p>
              </div>
              {getStatusBadge()}
            </div>

            {/* Score Display */}
            <div className="mt-4 space-y-3 rounded-lg bg-gray-50 p-3">
              {/* Raw CA Score */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600">
                  Raw CA Score:
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-gray-900">
                    {(data.rawTotalScore || 0).toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500">
                    / {data.rawMaxScore || 0}
                  </span>
                  <span className="ml-1 text-xs text-gray-500">
                    ({rawPercentage.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* CA Percentage */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-600">
                  CA Percentage:
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-purple-600">
                    {data.caPercentage.toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500">
                    / 100
                  </span>
                  <span className="ml-1 text-xs text-gray-500">
                    ({data.caPercentage.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Weighted CA Score */}
              <div className="flex items-center justify-between border-t border-gray-200 pt-2">
                <span className="text-xs font-semibold text-blue-700">
                  Weighted CA Score:
                </span>
                <div className="flex items-baseline gap-1">
                  <motion.span
                    className="text-2xl font-bold text-blue-600"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  >
                    {data.weightedCAScore.toFixed(1)}
                  </motion.span>
                  <span className="text-lg text-gray-500">
                    / {data.totalCAWeight}
                  </span>
                  <span className="ml-1 text-sm text-gray-500">
                    ({data.caPercentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <Progress value={data.caPercentage} className="h-2" />
            </div>

            {/* Meta Info */}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              {data.averageScore !== undefined && (
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>Class Avg: {data.averageScore.toFixed(1)}%</span>
                </div>
              )}
              {data.rank !== undefined && data.totalStudents !== undefined && (
                <div className="flex items-center gap-1">
                  <Award className="h-3 w-3" />
                  <span>
                    Rank: {data.rank}/{data.totalStudents}
                  </span>
                </div>
              )}
              {missingCount > 0 && (
                <div className="flex items-center gap-1 text-red-600">
                  <AlertCircle className="h-3 w-3" />
                  <span>{missingCount} pending</span>
                </div>
              )}
            </div>
          </div>

          {/* Expand Button */}
          <Button
            variant="ghost"
            size="sm"
            className="flex-shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Expanded Content - Components Breakdown */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t"
          >
            <div className="space-y-3 p-6">
              <h4 className="text-sm font-semibold text-gray-900">
                CA Components Breakdown
              </h4>

              {(data.components || []).map((component, index) => {
                const componentPercentage =
                  component.obtainedScore !== undefined && component.maxScore > 0
                    ? (component.obtainedScore / component.maxScore) * 100
                    : 0;

                const componentStatus =
                  component.obtainedScore === undefined
                    ? 'missing'
                    : getCAComponentStatus(componentPercentage);

                return (
                  <motion.div
                    key={component.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                    className={cn(
                      'rounded-lg border p-4',
                      getCAStatusColor(componentStatus)
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h5 className="font-medium text-gray-900">
                            {component.name}
                          </h5>
                          <Badge
                            variant={component.status === 'graded' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {component.status}
                          </Badge>
                        </div>
                        {component.description && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {component.description}
                          </p>
                        )}
                      </div>

                      {/* Score */}
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-900">
                          {component.obtainedScore !== undefined
                            ? component.obtainedScore.toFixed(1)
                            : '-'}
                          <span className="text-sm text-muted-foreground">
                            /{component.maxScore}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Weight: {component.weight}%
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {component.obtainedScore !== undefined && (
                      <div className="mt-3">
                        <Progress value={componentPercentage} className="h-1.5" />
                        <p className="mt-1 text-xs text-muted-foreground">
                          {componentPercentage.toFixed(1)}% achieved
                        </p>
                      </div>
                    )}

                    {/* Feedback */}
                    {component.feedback && (
                      <div className="mt-3 rounded-md bg-white/50 p-2">
                        <p className="text-xs font-medium text-gray-700">Feedback:</p>
                        <p className="mt-1 text-xs text-gray-600">{component.feedback}</p>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
