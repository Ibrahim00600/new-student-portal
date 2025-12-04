'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, ChevronRight, Download, Calendar as CalendarIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ExamTimetableTable } from '@/components/timetable/ExamTimetableTable';
import { toast } from 'sonner';

interface Semester {
  id: string;
  name: string;
  academicYear: string;
}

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

interface ExamTimetableResponse {
  exams: ExamData[];
  semester: {
    name: string;
    academicYear: string;
  };
}

export default function ExamTimetablePage() {
  const [selectedSemester, setSelectedSemester] = useState<string>('');

  // Fetch available semesters
  const { data: semesters, isLoading: loadingSemesters } = useQuery<Semester[]>({
    queryKey: ['semesters'],
    queryFn: async () => {
      const response = await fetch('/api/results/semesters');
      if (!response.ok) throw new Error('Failed to fetch semesters');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  // Fetch exam timetable for selected semester
  const {
    data: timetableData,
    isLoading: loadingTimetable,
    error,
  } = useQuery<ExamTimetableResponse>({
    queryKey: ['exam-timetable', selectedSemester],
    queryFn: async () => {
      if (!selectedSemester) throw new Error('No semester selected');
      const response = await fetch(`/api/timetable/exam?semesterId=${selectedSemester}`);
      if (!response.ok) throw new Error('Failed to fetch exam timetable');
      return response.json();
    },
    enabled: !!selectedSemester,
    staleTime: 4 * 60 * 1000,
  });

  // Auto-select first semester when loaded
  if (semesters && semesters.length > 0 && !selectedSemester) {
    setSelectedSemester(semesters[0].id);
  }

  const handleDownloadTimetable = () => {
    if (!timetableData) return;

    let content = `EXAM TIMETABLE\n`;
    content += `${timetableData.semester.name} - ${timetableData.semester.academicYear}\n\n`;
    content += `=================================================\n\n`;

    timetableData.exams.forEach((exam) => {
      content += `Module: ${exam.moduleCode} - ${exam.moduleName}\n`;
      content += `Date: ${exam.date}\n`;
      content += `Time: ${exam.time}\n`;
      content += `Venue: ${exam.campus} - ${exam.block} - ${exam.room} (${exam.venue})\n`;
      content += `Seat Number: ${exam.seatNumber}\n`;
      content += `=================================================\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam-timetable-${timetableData.semester.name.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Timetable downloaded successfully');
  };

  const handleAddToCalendar = () => {
    if (!timetableData) return;

    try {
      let icsContent = 'BEGIN:VCALENDAR\n';
      icsContent += 'VERSION:2.0\n';
      icsContent += 'PRODID:-//Cosmopolitan University//Exam Timetable//EN\n';
      icsContent += 'CALSCALE:GREGORIAN\n';
      icsContent += 'METHOD:PUBLISH\n';
      icsContent += `X-WR-CALNAME:Exam Timetable - ${timetableData.semester.name}\n`;
      icsContent += 'X-WR-TIMEZONE:Africa/Lusaka\n';

      timetableData.exams.forEach((exam) => {
        // Parse date and time
        const examDate = new Date(exam.date);
        const [timeStart, timeEnd] = exam.time.split(' - ');

        // Parse start time
        const [startHour, startMinute] = timeStart.split(':');
        const startDateTime = new Date(examDate);
        startDateTime.setHours(parseInt(startHour), parseInt(startMinute), 0);

        // Parse end time (or assume 2 hours if not provided)
        let endDateTime = new Date(startDateTime);
        if (timeEnd) {
          const [endHour, endMinute] = timeEnd.split(':');
          endDateTime.setHours(parseInt(endHour), parseInt(endMinute), 0);
        } else {
          endDateTime.setHours(startDateTime.getHours() + 2);
        }

        // Format dates for iCalendar (YYYYMMDDTHHMMSS)
        const formatICalDate = (date: Date) => {
          return date
            .toISOString()
            .replace(/[-:]/g, '')
            .split('.')[0] + 'Z';
        };

        const uid = `exam-${exam.id}@cosmopolitan.edu`;
        const dtstart = formatICalDate(startDateTime);
        const dtend = formatICalDate(endDateTime);
        const dtstamp = formatICalDate(new Date());

        icsContent += 'BEGIN:VEVENT\n';
        icsContent += `UID:${uid}\n`;
        icsContent += `DTSTAMP:${dtstamp}\n`;
        icsContent += `DTSTART:${dtstart}\n`;
        icsContent += `DTEND:${dtend}\n`;
        icsContent += `SUMMARY:Exam: ${exam.moduleCode} - ${exam.moduleName}\n`;
        icsContent += `LOCATION:${exam.campus} - ${exam.block} - ${exam.room} (${exam.venue})\\nSeat: ${exam.seatNumber}\n`;
        icsContent += `DESCRIPTION:Examination for ${exam.moduleName} (${exam.moduleCode})\\nSeat Number: ${exam.seatNumber}\n`;
        icsContent += 'STATUS:CONFIRMED\n';
        icsContent += 'SEQUENCE:0\n';
        icsContent += 'BEGIN:VALARM\n';
        icsContent += 'TRIGGER:-PT24H\n';
        icsContent += 'ACTION:DISPLAY\n';
        icsContent += `DESCRIPTION:Exam reminder: ${exam.moduleCode}\n`;
        icsContent += 'END:VALARM\n';
        icsContent += 'END:VEVENT\n';
      });

      icsContent += 'END:VCALENDAR\n';

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `exam-timetable-${timetableData.semester.name.replace(/\s+/g, '-')}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Calendar file downloaded', {
        description: 'Import this file to your calendar app (Google Calendar, Outlook, etc.)',
      });
    } catch (error) {
      toast.error('Failed to generate calendar file', {
        description: 'Please try again later.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span>Timetable</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Exam Timetable</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Examination Timetable</h1>
            <p className="mt-1 text-gray-600">
              View your exam schedule and add to calendar
            </p>
          </div>
          {timetableData && timetableData.exams.length > 0 && (
            <div className="flex gap-2">
              <Button
                onClick={handleDownloadTimetable}
                variant="outline"
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button onClick={handleAddToCalendar} className="gap-2">
                <CalendarIcon className="h-4 w-4" />
                Add to Calendar
              </Button>
            </div>
          )}
        </motion.div>

        {/* Semester Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">
              Select Semester:
            </label>
            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="w-full max-w-sm bg-white">
                <SelectValue placeholder="Choose semester" />
              </SelectTrigger>
              <SelectContent>
                {loadingSemesters ? (
                  <SelectItem value="loading" disabled>
                    Loading semesters...
                  </SelectItem>
                ) : semesters && semesters.length > 0 ? (
                  semesters.map((semester) => (
                    <SelectItem key={semester.id} value={semester.id}>
                      {semester.name} ({semester.academicYear})
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No semesters available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Exam Timetable Table */}
        {selectedSemester && timetableData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <ExamTimetableTable
              exams={timetableData.exams}
              isLoading={loadingTimetable}
            />
          </motion.div>
        )}

        {/* Loading State */}
        {loadingTimetable && selectedSemester && (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-sm text-gray-600">Loading timetable...</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedSemester && !loadingSemesters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-gray-200 bg-white p-12 text-center"
          >
            <p className="text-gray-600">
              Please select a semester to view your exam timetable
            </p>
          </motion.div>
        )}

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="text-sm text-red-800">
              Failed to load exam timetable. Please try again later.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
