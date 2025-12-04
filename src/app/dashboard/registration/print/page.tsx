'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Printer, Download, Mail, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { RegistrationSummary } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDate } from '@/lib/registration-utils';
import { useState } from 'react';

export default function RegistrationPrintPage() {
  const { user } = useAuthStore();
  const printRef = useRef<HTMLDivElement>(null);
  const [selectedSemester, setSelectedSemester] = useState('');

  // Fetch registration summary
  const { data: summary, isLoading } = useQuery<RegistrationSummary>({
    queryKey: ['registration-summary', selectedSemester],
    queryFn: async () => {
      if (!selectedSemester) throw new Error('No semester selected');
      const response = await fetch(`/api/registration/summary/${selectedSemester}`);
      if (!response.ok) throw new Error('Failed to fetch summary');
      return response.json();
    },
    enabled: !!selectedSemester,
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      const response = await fetch(`/api/registration/summary/${selectedSemester}/pdf`);
      if (!response.ok) throw new Error('Failed to generate PDF');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `registration-summary-${selectedSemester}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('PDF Downloaded');
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const handleEmailToMe = async () => {
    try {
      const response = await fetch(`/api/registration/summary/${selectedSemester}/email`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to send email');

      toast.success('Email Sent', {
        description: 'Registration summary has been sent to your email.',
      });
    } catch (error) {
      toast.error('Failed to send email');
    }
  };

  if (isLoading && selectedSemester) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <>
      {/* Header (hidden on print) */}
      <div className="print:hidden container mx-auto p-6 space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/registration">Registration</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Print Summary</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Page Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Registration Summary
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                View and print your registration details
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handlePrint} variant="outline">
                <Printer className="h-4 w-4 mr-2" />
                Print
              </Button>
              {summary && (
                <>
                  <Button onClick={handleDownloadPDF} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    PDF
                  </Button>
                  <Button onClick={handleEmailToMe} variant="outline">
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* Semester Selection */}
        <Card>
          <CardContent className="pt-6">
            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="w-full sm:w-[300px]">
                <SelectValue placeholder="Select semester to view" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024/First">2024 First Semester</SelectItem>
                <SelectItem value="2024/Second">2024 Second Semester</SelectItem>
                <SelectItem value="2023/First">2023 First Semester</SelectItem>
                <SelectItem value="2023/Second">2023 Second Semester</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {/* Printable Content */}
      {summary && (
        <div
          ref={printRef}
          className="container mx-auto p-6 print:p-0 print:m-0 print:max-w-none"
        >
          <Card className="print:shadow-none print:border-0">
            <CardContent className="p-8 print:p-12">
              {/* Header */}
              <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <Avatar className="h-24 w-24 border-2 border-blue-500">
                    <AvatarImage src={summary.studentPhoto} alt={summary.studentName} />
                    <AvatarFallback className="text-2xl">
                      {summary.studentName
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      COSMOPOLITAN EDUCATION
                    </h2>
                    <p className="text-lg font-semibold text-blue-600 dark:text-blue-400 mt-1">
                      Student Registration Summary
                    </p>
                  </div>
                </div>
                {summary.qrCode && (
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-24 w-24 bg-gray-200 dark:bg-gray-800 rounded flex items-center justify-center">
                      <QrCode className="h-20 w-20" />
                    </div>
                    <p className="text-xs text-gray-500">Verification Code</p>
                  </div>
                )}
              </div>

              {/* Student Information */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-8">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Student ID</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {summary.studentId}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Full Name</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {summary.studentName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Course</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {summary.course}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Level</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {summary.level}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Semester</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {summary.semester}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Session</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {summary.session}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Registration Date</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    {formatDate(summary.registrationDate)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    {summary.registrationStatus}
                  </Badge>
                </div>
              </div>

              {/* Registered Modules Table */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
                  Registered Modules
                </h3>
                <div className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                          #
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Code
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Module Name
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Credits
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Type
                        </th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {summary.modules.map((module, index) => (
                        <tr key={module.code}>
                          <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                            {module.code}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                            {module.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-center text-gray-700 dark:text-gray-300">
                            {module.credits}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge
                              variant={module.type === 'Core' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {module.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge
                              variant={module.status === 'Fresh' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {module.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        <td
                          colSpan={3}
                          className="px-4 py-3 text-sm font-bold text-gray-900 dark:text-gray-100 text-right"
                        >
                          Total Credit Load
                        </td>
                        <td className="px-4 py-3 text-center text-base font-bold text-blue-600 dark:text-blue-400">
                          {summary.totalCredits}
                        </td>
                        <td colSpan={2}></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-8 border-t-2 border-gray-200 dark:border-gray-800">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Generated on: {formatDate(new Date().toISOString())}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      This is an official registration summary
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Cosmopolitan Education
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Student Portal
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* No Data Message */}
      {!summary && selectedSemester && !isLoading && (
        <div className="print:hidden container mx-auto p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-sm text-muted-foreground">
                No registration data found for the selected semester
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          @page {
            size: A4;
            margin: 0;
          }
        }
      `}</style>
    </>
  );
}
