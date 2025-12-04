'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpDown, ArrowUp, ArrowDown, Eye } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { getAttendanceStatus, getAttendanceColor } from '@/types/attendance';
import type { ModuleAttendance } from '@/types/attendance';

interface AttendanceTableProps {
  data?: ModuleAttendance[];
  isLoading?: boolean;
  onViewDetails?: (moduleCode: string) => void;
}

type SortField = 'moduleCode' | 'moduleName' | 'percentage';
type SortDirection = 'asc' | 'desc';

/**
 * AttendanceTable Component
 * Displays module-wise attendance in a sortable table with color-coded percentages
 */
export function AttendanceTable({ data, isLoading, onViewDetails }: AttendanceTableProps) {
  const [sortField, setSortField] = useState<SortField>('moduleCode');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Sort data
  const sortedData = useMemo(() => {
    if (!data) return [];

    return [...data].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'moduleCode':
          aValue = a.moduleCode;
          bValue = b.moduleCode;
          break;
        case 'moduleName':
          aValue = a.moduleName;
          bValue = b.moduleName;
          break;
        case 'percentage':
          aValue = a.percentage;
          bValue = b.percentage;
          break;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortDirection === 'asc'
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });
  }, [data, sortField, sortDirection]);

  // Toggle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Render sort icon
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    );
  };

  // Get percentage badge color
  const getPercentageBadge = (percentage: number) => {
    const status = getAttendanceStatus(percentage);
    let variant: 'default' | 'secondary' | 'destructive' = 'default';
    let colorClass = '';

    if (status === 'excellent') {
      colorClass = 'bg-green-100 text-green-700 hover:bg-green-200';
    } else if (status === 'good') {
      colorClass = 'bg-blue-100 text-blue-700 hover:bg-blue-200';
    } else if (status === 'warning') {
      colorClass = 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200';
    } else {
      variant = 'destructive';
    }

    return (
      <Badge variant={variant} className={variant === 'default' ? colorClass : ''}>
        {percentage.toFixed(1)}%
      </Badge>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <div className="p-6">
          <Skeleton className="mb-4 h-6 w-48" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  // Empty state
  if (!data || data.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-2 text-4xl">📚</div>
          <h3 className="text-lg font-semibold text-gray-900">No Attendance Records</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            No attendance data available for this semester
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        {/* Desktop Table View */}
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Button
                    variant="ghost"
                    className="flex items-center font-semibold"
                    onClick={() => handleSort('moduleCode')}
                  >
                    Module Code
                    {renderSortIcon('moduleCode')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    className="flex items-center font-semibold"
                    onClick={() => handleSort('moduleName')}
                  >
                    Module Name
                    {renderSortIcon('moduleName')}
                  </Button>
                </TableHead>
                <TableHead className="text-center">Classes</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    className="flex items-center font-semibold"
                    onClick={() => handleSort('percentage')}
                  >
                    Percentage
                    {renderSortIcon('percentage')}
                  </Button>
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence mode="wait">
                {sortedData.map((module) => (
                  <motion.tr
                    key={module.moduleCode}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <TableCell className="font-medium">{module.moduleCode}</TableCell>
                    <TableCell>{module.moduleName}</TableCell>
                    <TableCell className="text-center">
                      <span className="text-sm">
                        {module.classesAttended}/{module.totalClasses}
                      </span>
                    </TableCell>
                    <TableCell>{getPercentageBadge(module.percentage)}</TableCell>
                    <TableCell className="text-right">
                      {onViewDetails && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewDetails(module.moduleCode)}
                          className="gap-1"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="hidden lg:inline">View Details</span>
                        </Button>
                      )}
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>

        {/* Mobile Card View */}
        <div className="space-y-3 p-4 md:hidden">
          <AnimatePresence mode="wait">
            {sortedData.map((module) => (
              <motion.div
                key={module.moduleCode}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  'rounded-lg border p-4 transition-all',
                  getAttendanceColor(module.percentage)
                )}
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold">{module.moduleCode}</h4>
                    <p className="text-sm text-muted-foreground">{module.moduleName}</p>
                  </div>
                  {getPercentageBadge(module.percentage)}
                </div>

                <div className="mb-3 flex items-center justify-between border-t pt-3 text-sm">
                  <span className="text-muted-foreground">Classes Attended:</span>
                  <span className="font-medium">
                    {module.classesAttended} / {module.totalClasses}
                  </span>
                </div>

                {onViewDetails && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewDetails(module.moduleCode)}
                    className="w-full gap-1"
                  >
                    <Eye className="h-4 w-4" />
                    View Details
                  </Button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}
