'use client';

import { motion } from 'framer-motion';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { Home, ChevronRight, ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useModuleAttendance } from '@/hooks/use-attendance';
import { format } from 'date-fns';

/**
 * Module Attendance Detail Page
 * Displays detailed attendance records for a specific module
 */
export default function ModuleAttendancePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const moduleCode = params.moduleCode as string;
  const semester = searchParams.get('semester') || undefined;

  const { data: moduleData, isLoading, error } = useModuleAttendance(moduleCode, semester);

  // Handle back navigation
  const handleBack = () => {
    router.push('/dashboard/attendance');
  };

  // Get status color
  const getStatusColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50';
    if (percentage >= 75) return 'text-blue-600 bg-blue-50';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <button
            onClick={handleBack}
            className="hover:text-gray-900 transition-colors"
          >
            Attendance
          </button>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">{moduleCode}</span>
        </nav>

        {/* Back Button */}
        <Button
          onClick={handleBack}
          variant="ghost"
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Attendance
        </Button>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            <Card className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-6 w-48 bg-gray-200 rounded" />
                <div className="h-4 w-64 bg-gray-100 rounded" />
              </div>
            </Card>
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="p-4">
                <div className="animate-pulse h-16 bg-gray-100 rounded" />
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="p-6 border-red-200 bg-red-50">
            <p className="text-red-800 font-semibold">Error loading module attendance</p>
            <p className="text-red-700 text-sm mt-1">
              Unable to load attendance details. Please try again later.
            </p>
          </Card>
        )}

        {/* Module Details */}
        {!isLoading && !error && moduleData && (
          <>
            {/* Module Header Card */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-6">
                <div className="space-y-4">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{moduleCode}</h1>
                    <p className="text-gray-600 mt-1">{moduleData.moduleName || 'Module Details'}</p>
                  </div>

                  {/* Statistics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                    {/* Attendance Percentage */}
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Attendance Rate</p>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-3xl font-bold ${getStatusColor(moduleData.percentage)}`}>
                          {moduleData.percentage?.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={moduleData.percentage} className="h-2" />
                    </div>

                    {/* Classes Attended */}
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Classes Attended</p>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="text-2xl font-bold text-gray-900">
                          {moduleData.classesAttended}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          / {moduleData.totalClasses}
                        </span>
                      </div>
                    </div>

                    {/* Classes Missed */}
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Classes Missed</p>
                      <div className="flex items-center gap-2">
                        <XCircle className="h-5 w-5 text-red-600" />
                        <span className="text-2xl font-bold text-gray-900">
                          {(moduleData.totalClasses || 0) - (moduleData.classesAttended || 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Warning if below 75% */}
                  {moduleData.percentage && moduleData.percentage < 75 && (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
                      <p className="text-sm text-red-800">
                        <span className="font-semibold">Warning:</span> Your attendance is below the required 75% minimum.
                        Please attend classes regularly to maintain eligibility for examinations.
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>

            {/* Attendance Records */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Attendance Records
                </h2>

                {moduleData.records && moduleData.records.length > 0 ? (
                  <div className="space-y-2">
                    {moduleData.records.map((record: any, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 rounded-lg border bg-white hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-4">
                          {record.attended ? (
                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100">
                              <CheckCircle className="h-6 w-6 text-green-600" />
                            </div>
                          ) : (
                            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100">
                              <XCircle className="h-6 w-6 text-red-600" />
                            </div>
                          )}

                          <div>
                            <p className="font-medium text-gray-900">
                              {record.classDate ? format(new Date(record.classDate), 'EEEE, MMMM d, yyyy') : 'N/A'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {record.classTime || 'Class session'}
                            </p>
                          </div>
                        </div>

                        <Badge variant={record.attended ? 'default' : 'destructive'}>
                          {record.attended ? 'Present' : 'Absent'}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Clock className="h-12 w-12 text-gray-300 mb-3" />
                    <h3 className="text-lg font-semibold text-gray-900">No Records Yet</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      No attendance records available for this module
                    </p>
                  </div>
                )}
              </Card>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
