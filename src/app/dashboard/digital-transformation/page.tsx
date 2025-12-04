'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, ChevronRight, RefreshCcw, Download, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

/**
 * Digital Transformation Reports Page
 * Displays teaching compliance reports for student's registered modules
 */
export default function DigitalTransformationPage() {
  const [selectedSemester, setSelectedSemester] = useState<string>('current');

  // Fetch compliance report data
  const {
    data: reportData,
    isLoading: isReportLoading,
    error: reportError,
    refetch: refetchReport,
  } = useQuery({
    queryKey: ['digital-transformation-report', selectedSemester],
    queryFn: async () => {
      const params = selectedSemester !== 'current' ? `?semester=${selectedSemester}` : '';
      const response = await fetch(`/api/digital-transformation/report${params}`);
      if (!response.ok) throw new Error('Failed to fetch report data');
      const result = await response.json();
      return result.data;
    },
  });

  // Fetch weekly compliance data
  const {
    data: weeklyData,
    isLoading: isWeeklyLoading,
  } = useQuery({
    queryKey: ['digital-transformation-weekly', selectedSemester],
    queryFn: async () => {
      const params = selectedSemester !== 'current' ? `?semester=${selectedSemester}` : '';
      const response = await fetch(`/api/digital-transformation/weekly${params}`);
      if (!response.ok) throw new Error('Failed to fetch weekly data');
      const result = await response.json();
      return result.data;
    },
  });

  // Handle refresh
  const handleRefresh = async () => {
    try {
      await refetchReport();
      toast.success('Report data refreshed successfully');
    } catch (error) {
      toast.error('Failed to refresh report data');
    }
  };

  // Handle export
  const handleExport = () => {
    if (!reportData?.modules) {
      toast.error('No data to export');
      return;
    }

    // Create CSV content
    const headers = ['Module Code', 'Module Name', 'Status', 'Google Classroom', 'Enrollment Key', 'Meeting URL', 'Students'];
    const rows = reportData.modules.map((module: any) => [
      module.moduleCode,
      module.moduleName,
      module.status,
      module.isGoogleClassroom ? 'Yes' : 'No',
      module.enrollmentKey || 'N/A',
      module.meetingUrl ? 'Yes' : 'No',
      module.numberOfStudents,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row: any[]) => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digital-transformation-report-${reportData.semester}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast.success('Report exported successfully');
  };

  // Prepare chart data
  const complianceChartData = reportData?.modules?.map((module: any) => ({
    name: module.moduleCode,
    compliant: module.isCompliant ? 1 : 0,
    nonCompliant: module.isCompliant ? 0 : 1,
  })) || [];

  const pieChartData = [
    { name: 'Compliant', value: reportData?.compliantModules || 0, color: '#22c55e' },
    { name: 'Non-compliant', value: reportData?.nonCompliantModules || 0, color: '#ef4444' },
  ];

  const weeklyChartData = weeklyData?.weeklyData?.map((week: any) => ({
    week: `Week ${week.weekNumber}`,
    complianceRate: week.complianceRate,
  })) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <span>Dashboard</span>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Digital Transformation</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Digital Transformation Reports
            </h1>
            <p className="mt-1 text-gray-600">
              Teaching compliance status for your registered modules
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Semester Selector */}
            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Semester</SelectItem>
                <SelectItem value="2024-1">Semester 1, 2024</SelectItem>
                <SelectItem value="2023-2">Semester 2, 2023</SelectItem>
                <SelectItem value="2023-1">Semester 1, 2023</SelectItem>
              </SelectContent>
            </Select>

            <Button
              onClick={handleRefresh}
              variant="outline"
              className="gap-2"
              disabled={isReportLoading}
            >
              <RefreshCcw className={`h-4 w-4 ${isReportLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            <Button
              onClick={handleExport}
              variant="default"
              className="gap-2"
              disabled={isReportLoading || !reportData?.modules?.length}
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </motion.div>

        {/* Error State */}
        {reportError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            <p className="font-semibold">Error loading report data</p>
            <p className="mt-1">
              Unable to load compliance reports. Please try refreshing the page.
            </p>
            <Button
              onClick={handleRefresh}
              variant="outline"
              size="sm"
              className="mt-3"
            >
              Try Again
            </Button>
          </motion.div>
        )}

        {/* Overall Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-blue-100 p-3">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Overall Compliance
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reportData?.overallCompliance || 0}%
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Compliant Modules
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reportData?.compliantModules || 0}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-red-100 p-3">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Non-compliant Modules
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {reportData?.nonCompliantModules || 0}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </motion.div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Compliance Distribution Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Compliance Distribution</CardTitle>
                <CardDescription>Overall compliance status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                {isReportLoading ? (
                  <div className="h-64 animate-pulse bg-gray-100 rounded" />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value, percent }) =>
                          `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Weekly Compliance Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Weekly Compliance Trend</CardTitle>
                <CardDescription>Compliance rate over time</CardDescription>
              </CardHeader>
              <CardContent>
                {isWeeklyLoading ? (
                  <div className="h-64 animate-pulse bg-gray-100 rounded" />
                ) : weeklyChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={weeklyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="complianceRate"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        name="Compliance Rate (%)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-64 items-center justify-center text-gray-500">
                    <p>No weekly data available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Module Compliance Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Module-wise Compliance Status</CardTitle>
              <CardDescription>
                Detailed compliance information for each registered module
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isReportLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 animate-pulse bg-gray-100 rounded" />
                  ))}
                </div>
              ) : !reportData?.modules || reportData.modules.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <AlertCircle className="h-12 w-12 text-gray-400 mb-3" />
                  <h3 className="text-xl font-semibold text-gray-900">
                    No Compliance Data
                  </h3>
                  <p className="mt-2 text-muted-foreground">
                    No compliance reports available for this semester
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="py-3 px-4 text-left font-medium text-gray-700">
                          Module Code
                        </th>
                        <th className="py-3 px-4 text-left font-medium text-gray-700">
                          Module Name
                        </th>
                        <th className="py-3 px-4 text-center font-medium text-gray-700">
                          Status
                        </th>
                        <th className="py-3 px-4 text-center font-medium text-gray-700">
                          Google Classroom
                        </th>
                        <th className="py-3 px-4 text-center font-medium text-gray-700">
                          Enrollment Key
                        </th>
                        <th className="py-3 px-4 text-center font-medium text-gray-700">
                          Meeting URL
                        </th>
                        <th className="py-3 px-4 text-center font-medium text-gray-700">
                          Students
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.modules.map((module: any, index: number) => (
                        <motion.tr
                          key={module.moduleCode}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.05 }}
                          className="border-b hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-3 px-4 font-medium">
                            {module.moduleCode}
                          </td>
                          <td className="py-3 px-4">{module.moduleName}</td>
                          <td className="py-3 px-4 text-center">
                            <Badge
                              className={
                                module.isCompliant
                                  ? 'bg-green-100 text-green-700 hover:bg-green-100'
                                  : 'bg-red-100 text-red-700 hover:bg-red-100'
                              }
                            >
                              {module.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {module.isGoogleClassroom ? (
                              <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-600 mx-auto" />
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {module.enrollmentKey ? (
                              <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-600 mx-auto" />
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {module.meetingUrl ? (
                              <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-600 mx-auto" />
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {module.numberOfStudents}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="rounded-lg border bg-blue-50/50 p-6"
        >
          <h3 className="mb-3 text-lg font-semibold text-gray-900">
            About Digital Transformation Compliance
          </h3>
          <div className="space-y-2 text-sm text-gray-700">
            <p>
              <span className="font-medium">Compliance Status:</span> A module is
              considered compliant when it has Google Classroom setup, enrollment key,
              and meeting URL configured.
            </p>
            <p>
              <span className="font-medium">Google Classroom:</span> Indicates whether
              the module uses Google Classroom for digital learning management.
            </p>
            <p>
              <span className="font-medium">Enrollment Key:</span> Required for students
              to join the module's online learning platform.
            </p>
            <p>
              <span className="font-medium">Meeting URL:</span> Link for online lectures
              and virtual classroom sessions.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
