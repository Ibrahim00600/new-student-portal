'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ResultData {
  id: string;
  moduleCode: string;
  moduleName: string;
  grade: string;
  creditUnits: number;
  gradePoint: number;
  wgp: number;
  decision: 'Pass' | 'Fail' | 'Pending';
}

interface ResultsTableProps {
  results: ResultData[];
  isLoading?: boolean;
}

type SortField = 'moduleCode' | 'moduleName' | 'grade' | 'creditUnits' | 'gradePoint';
type SortDirection = 'asc' | 'desc';

const gradeColors: Record<string, string> = {
  'A+': 'text-green-600 bg-green-50',
  'A': 'text-green-600 bg-green-50',
  'B+': 'text-blue-600 bg-blue-50',
  'B': 'text-blue-600 bg-blue-50',
  'C+': 'text-yellow-600 bg-yellow-50',
  'C': 'text-yellow-600 bg-yellow-50',
  'D': 'text-orange-600 bg-orange-50',
  'F': 'text-red-600 bg-red-50',
};

const decisionColors: Record<string, string> = {
  Pass: 'bg-green-100 text-green-800 border-green-200',
  Fail: 'bg-red-100 text-red-800 border-red-200',
  Pending: 'bg-gray-100 text-gray-800 border-gray-200',
};

export function ResultsTable({ results, isLoading }: ResultsTableProps) {
  const [sortField, setSortField] = useState<SortField>('moduleCode');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [complainingId, setComplainingId] = useState<string | null>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedResults = [...results].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const handleFileComplaint = (result: ResultData) => {
    // Store the module info in session storage for the complaint form
    sessionStorage.setItem('complaintModule', JSON.stringify({
      moduleCode: result.moduleCode,
      moduleName: result.moduleName,
      grade: result.grade,
    }));
    window.location.href = '/dashboard/results/complaint';
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 animate-pulse">
              <div className="h-10 bg-gray-200 rounded flex-1" />
              <div className="h-10 bg-gray-200 rounded w-20" />
              <div className="h-10 bg-gray-200 rounded w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <p className="text-gray-600">No results available for this semester</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('moduleName')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Module Details
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">
                <button
                  onClick={() => handleSort('grade')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors mx-auto"
                >
                  Grade
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">
                <button
                  onClick={() => handleSort('creditUnits')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors mx-auto"
                >
                  Credit Units
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">
                <button
                  onClick={() => handleSort('gradePoint')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors mx-auto"
                >
                  Grade Point
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-center">
                <span className="font-semibold text-sm text-gray-700">WGP</span>
              </th>
              <th className="px-4 py-3 text-center">
                <span className="font-semibold text-sm text-gray-700">Decision</span>
              </th>
              <th className="px-4 py-3 text-center print:hidden">
                <span className="font-semibold text-sm text-gray-700">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedResults.map((result, index) => (
              <motion.tr
                key={result.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                      {result.moduleName}
                    </span>
                    <span className="text-xs text-gray-500 mt-0.5">
                      {result.moduleCode}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={cn(
                      'inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold',
                      gradeColors[result.grade] || 'text-gray-600 bg-gray-50'
                    )}
                  >
                    {result.grade}
                  </span>
                </td>
                <td className="px-4 py-3 text-center text-sm text-gray-700">
                  {result.creditUnits}
                </td>
                <td className="px-4 py-3 text-center text-sm text-gray-700">
                  {result.gradePoint.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-center text-sm font-medium text-gray-900">
                  {result.wgp.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                      decisionColors[result.decision]
                    )}
                  >
                    {result.decision}
                  </span>
                </td>
                <td className="px-4 py-3 text-center print:hidden">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleFileComplaint(result)}
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  >
                    <AlertCircle className="h-4 w-4 mr-1" />
                    File Complaint
                  </Button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden divide-y divide-gray-200">
        {sortedResults.map((result, index) => (
          <motion.div
            key={result.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-semibold text-gray-900">{result.moduleName}</p>
                <p className="text-sm text-gray-600 mt-0.5">{result.moduleCode}</p>
              </div>
              <span
                className={cn(
                  'inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold',
                  gradeColors[result.grade] || 'text-gray-600 bg-gray-50'
                )}
              >
                {result.grade}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm mt-3">
              <div>
                <span className="text-gray-500">Credit Units:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {result.creditUnits}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Grade Point:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {result.gradePoint.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-gray-500">WGP:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {result.wgp.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Decision:</span>
                <span
                  className={cn(
                    'ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border',
                    decisionColors[result.decision]
                  )}
                >
                  {result.decision}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleFileComplaint(result)}
              className="w-full mt-3 text-blue-600 hover:text-blue-700 border-blue-200 hover:bg-blue-50 print:hidden"
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              File Complaint
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
