'use client';

import { motion } from 'framer-motion';
import { Home, ChevronRight, Printer, Download } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface SemesterResult {
  semesterId: string;
  semesterName: string;
  academicYear: string;
  results: {
    moduleCode: string;
    moduleName: string;
    grade: string;
    creditUnits: number;
    gradePoint: number;
    wgp: number;
  }[];
  semesterGPA: number;
}

interface InterimTranscriptData {
  student: {
    studentId: string;
    firstName: string;
    lastName: string;
    courseName: string;
    level: string;
    faculty: string;
    department: string;
  };
  semesters: SemesterResult[];
  cgpa: number;
  totalCreditsCompleted: number;
  totalCreditsRequired: number;
  generatedDate: string;
}

const gradeColors: Record<string, string> = {
  'A+': 'text-green-600',
  'A': 'text-green-600',
  'B+': 'text-blue-600',
  'B': 'text-blue-600',
  'C+': 'text-yellow-600',
  'C': 'text-yellow-600',
  'D': 'text-orange-600',
  'F': 'text-red-600',
};

export default function InterimTranscriptPage() {
  const { data: transcriptData, isLoading, error } = useQuery<InterimTranscriptData>({
    queryKey: ['interim-transcript'],
    queryFn: async () => {
      const response = await fetch('/api/portals/interim-transcript');
      if (!response.ok) throw new Error('Failed to fetch transcript');
      return response.json();
    },
    staleTime: 4 * 60 * 1000,
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    // Trigger print dialog with PDF option
    window.print();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex justify-center py-12">
            <div className="text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent mx-auto"></div>
              <p className="mt-4 text-sm text-gray-600">Loading transcript...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !transcriptData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-800">Failed to load transcript data</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumbs - Hidden on Print */}
        <nav className="flex items-center gap-2 text-sm text-gray-600 print:hidden">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Interim Transcript</span>
        </nav>

        {/* Action Buttons - Hidden on Print */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex justify-end gap-3 print:hidden"
        >
          <Button onClick={handlePrint} variant="outline" className="gap-2">
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button onClick={handleDownloadPDF} className="gap-2">
            <Download className="h-4 w-4" />
            Download as PDF
          </Button>
        </motion.div>

        {/* Transcript Document */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white border border-gray-300 shadow-lg print:border-0 print:shadow-none"
        >
          {/* Header */}
          <div className="bg-blue-600 text-white p-6 text-center">
            <h1 className="text-2xl font-bold mb-2">COSMOPOLITAN UNIVERSITY</h1>
            <h2 className="text-lg font-semibold">INTERIM ACADEMIC TRANSCRIPT</h2>
            <p className="text-sm mt-2 opacity-90">
              This is an unofficial transcript for reference purposes only
            </p>
          </div>

          {/* Student Information */}
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-sm font-bold text-gray-700 uppercase mb-4">
              Student Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Student ID:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transcriptData.student.studentId}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Name:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transcriptData.student.firstName} {transcriptData.student.lastName}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Programme:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transcriptData.student.courseName}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Level:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transcriptData.student.level}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Faculty:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transcriptData.student.faculty}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Department:</span>
                <span className="ml-2 font-semibold text-gray-900">
                  {transcriptData.student.department}
                </span>
              </div>
            </div>
          </div>

          {/* Academic Records by Semester */}
          <div className="p-6">
            {transcriptData.semesters.map((semester, semIndex) => (
              <div
                key={semester.semesterId}
                className={semIndex > 0 ? 'mt-8' : ''}
              >
                {/* Semester Header */}
                <div className="bg-gray-100 px-4 py-2 mb-3">
                  <h3 className="text-sm font-bold text-gray-900">
                    {semester.semesterName} - {semester.academicYear}
                  </h3>
                </div>

                {/* Results Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-gray-300">
                      <tr>
                        <th className="text-left py-2 px-2 font-semibold text-gray-700">
                          Module Code
                        </th>
                        <th className="text-left py-2 px-2 font-semibold text-gray-700">
                          Module Name
                        </th>
                        <th className="text-center py-2 px-2 font-semibold text-gray-700">
                          Grade
                        </th>
                        <th className="text-center py-2 px-2 font-semibold text-gray-700">
                          Credits
                        </th>
                        <th className="text-center py-2 px-2 font-semibold text-gray-700">
                          Grade Point
                        </th>
                        <th className="text-center py-2 px-2 font-semibold text-gray-700">
                          WGP
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {semester.results.map((result, resultIndex) => (
                        <tr
                          key={resultIndex}
                          className="border-b border-gray-200 hover:bg-gray-50"
                        >
                          <td className="py-2 px-2 font-medium text-gray-900">
                            {result.moduleCode}
                          </td>
                          <td className="py-2 px-2 text-gray-700">
                            {result.moduleName}
                          </td>
                          <td className="py-2 px-2 text-center">
                            <span
                              className={`font-bold ${
                                gradeColors[result.grade] || 'text-gray-900'
                              }`}
                            >
                              {result.grade}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-center text-gray-900">
                            {result.creditUnits}
                          </td>
                          <td className="py-2 px-2 text-center text-gray-900">
                            {result.gradePoint.toFixed(2)}
                          </td>
                          <td className="py-2 px-2 text-center font-medium text-gray-900">
                            {result.wgp.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Semester GPA */}
                <div className="mt-3 flex justify-end">
                  <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded">
                    <span className="text-sm text-gray-700">Semester GPA: </span>
                    <span className="text-lg font-bold text-blue-600">
                      {semester.semesterGPA.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Section */}
          <div className="border-t-2 border-gray-300 p-6 bg-gray-50">
            <h3 className="text-sm font-bold text-gray-700 uppercase mb-4">
              Academic Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* CGPA */}
              <div className="bg-white border-2 border-blue-500 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-600 uppercase mb-1">
                  Cumulative GPA
                </p>
                <p className="text-4xl font-bold text-blue-600">
                  {transcriptData.cgpa.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {transcriptData.cgpa >= 3.5
                    ? 'First Class'
                    : transcriptData.cgpa >= 3.0
                    ? 'Second Upper'
                    : transcriptData.cgpa >= 2.5
                    ? 'Second Lower'
                    : transcriptData.cgpa >= 2.0
                    ? 'Third Class'
                    : 'Pass'}
                </p>
              </div>

              {/* Credits Completed */}
              <div className="bg-white border border-gray-300 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-600 uppercase mb-1">
                  Credits Completed
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {transcriptData.totalCreditsCompleted}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  of {transcriptData.totalCreditsRequired} required
                </p>
              </div>

              {/* Progress */}
              <div className="bg-white border border-gray-300 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-600 uppercase mb-1">
                  Completion
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {(
                    (transcriptData.totalCreditsCompleted /
                      transcriptData.totalCreditsRequired) *
                    100
                  ).toFixed(1)}
                  %
                </p>
                <p className="text-xs text-gray-500 mt-1">Programme Progress</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-6 text-center">
            <p className="text-xs text-gray-600">
              Generated on: {format(new Date(transcriptData.generatedDate), 'MMMM dd, yyyy')}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              This is a computer-generated document. No signature is required.
            </p>
            <p className="text-xs text-red-600 mt-2 font-medium">
              NOT VALID FOR OFFICIAL USE
            </p>
          </div>
        </motion.div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            margin: 0;
            padding: 0;
          }

          .print\\:hidden {
            display: none !important;
          }

          nav,
          button,
          .sidebar,
          header,
          footer {
            display: none !important;
          }

          main {
            margin: 0 !important;
            padding: 0 !important;
          }

          .bg-gradient-to-br {
            background: white !important;
          }

          .shadow-lg {
            box-shadow: none !important;
          }

          .border {
            border-width: 1px !important;
          }

          @page {
            margin: 1.5cm;
            size: A4 portrait;
          }

          /* Prevent page breaks inside tables */
          table {
            page-break-inside: avoid;
          }

          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }

          thead {
            display: table-header-group;
          }

          /* Ensure proper spacing */
          .p-6 {
            padding: 1rem !important;
          }

          /* Adjust font sizes for print */
          .text-2xl {
            font-size: 1.5rem !important;
          }

          .text-lg {
            font-size: 1.125rem !important;
          }

          .text-4xl {
            font-size: 2rem !important;
          }
        }

        @page {
          margin: 2cm;
        }
      `}</style>
    </div>
  );
}
