'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, MapPin, Clock, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isToday, differenceInDays, parseISO } from 'date-fns';

interface ExamData {
  id: string;
  moduleCode: string;
  moduleName: string;
  date: string;
  time: string;
  venue: string;
  campus: string;
  block: string;
  room: string;
  seatNumber: string;
}

interface ExamTimetableTableProps {
  exams: ExamData[];
  isLoading?: boolean;
}

type SortField = 'moduleCode' | 'moduleName' | 'date' | 'time';
type SortDirection = 'asc' | 'desc';

export function ExamTimetableTable({ exams, isLoading }: ExamTimetableTableProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedExams = [...exams].sort((a, b) => {
    let aValue: any = a[sortField];
    let bValue: any = b[sortField];

    // Special handling for date sorting
    if (sortField === 'date') {
      aValue = new Date(a.date).getTime();
      bValue = new Date(b.date).getTime();
    }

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

  const getDateColor = (dateString: string) => {
    try {
      const examDate = parseISO(dateString);
      const today = new Date();

      if (isToday(examDate)) {
        return 'bg-green-100 text-green-800 border-green-200';
      }

      const daysUntil = differenceInDays(examDate, today);

      if (daysUntil > 0 && daysUntil <= 7) {
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      }

      return 'bg-gray-100 text-gray-800 border-gray-200';
    } catch {
      return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatExamDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, 'EEE, MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 animate-pulse">
              <div className="h-10 bg-gray-200 rounded flex-1" />
              <div className="h-10 bg-gray-200 rounded w-32" />
              <div className="h-10 bg-gray-200 rounded w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!exams || exams.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">No exams scheduled for this semester</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('moduleCode')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Module Code
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('moduleName')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Module Name
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('date')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Date
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('time')}
                  className="flex items-center gap-1 font-semibold text-sm text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Time
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="font-semibold text-sm text-gray-700">Venue</span>
              </th>
              <th className="px-4 py-3 text-center">
                <span className="font-semibold text-sm text-gray-700">Seat</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedExams.map((exam, index) => (
              <motion.tr
                key={exam.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {exam.moduleCode}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {exam.moduleName}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
                      getDateColor(exam.date)
                    )}
                  >
                    {formatExamDate(exam.date)}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-gray-400" />
                    {exam.time}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm">
                    <div className="flex items-start gap-1">
                      <MapPin className="h-3 w-3 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900">{exam.venue}</p>
                        <p className="text-xs text-gray-500">
                          {exam.campus} - {exam.block} - {exam.room}
                        </p>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="inline-flex items-center px-2.5 py-1 rounded bg-blue-100 text-blue-800 text-xs font-semibold">
                    {exam.seatNumber}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden divide-y divide-gray-200">
        {sortedExams.map((exam, index) => (
          <motion.div
            key={exam.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-semibold text-gray-900">{exam.moduleCode}</p>
                <p className="text-sm text-gray-600 mt-0.5">{exam.moduleName}</p>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-blue-100 text-blue-800 text-xs font-semibold">
                Seat {exam.seatNumber}
              </span>
            </div>

            <div className="space-y-2">
              {/* Date */}
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
                      getDateColor(exam.date)
                    )}
                  >
                    {formatExamDate(exam.date)}
                  </span>
                </div>
              </div>

              {/* Time */}
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span className="text-gray-700">{exam.time}</span>
              </div>

              {/* Venue */}
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">{exam.venue}</p>
                  <p className="text-xs text-gray-500">
                    {exam.campus} - {exam.block} - {exam.room}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Legend */}
      <div className="bg-gray-50 border-t border-gray-200 px-4 py-3">
        <div className="flex items-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full bg-green-500"></span>
            <span className="text-gray-600">Today</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full bg-yellow-500"></span>
            <span className="text-gray-600">Within 7 days</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded-full bg-gray-400"></span>
            <span className="text-gray-600">Later</span>
          </div>
        </div>
      </div>
    </div>
  );
}
