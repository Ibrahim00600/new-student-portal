'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, Clock, Users, TrendingUp, CheckCircle, XCircle } from 'lucide-react';

// Safe data fetching hook
function useAttendanceData() {
  return useQuery({
    queryKey: ['attendance-overview'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/attendance/overview');
        if (!response.ok) {
          throw new Error('Failed to fetch');
        }
        const data = await response.json();
        return data.success ? data.data : null;
      } catch (error) {
        console.error('Attendance data error:', error);
        return null;
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Safe recent attendance hook
function useRecentAttendance() {
  return useQuery({
    queryKey: ['attendance-recent'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/attendance/recent');
        if (!response.ok) {
          throw new Error('Failed to fetch');
        }
        const data = await response.json();
        return data.success ? data.data : [];
      } catch (error) {
        console.error('Recent attendance error:', error);
        return [];
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
}

// Safe statistics component
function AttendanceStats({ data }) {
  if (!data) return null;
  
  const stats = [
    {
      title: 'Total Sessions',
      value: data.totalSessions || 0,
      icon: Calendar,
      color: 'text-blue-600',
    },
    {
      title: 'Attended',
      value: data.attendedSessions || 0,
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      title: 'Absent',
      value: data.absentSessions || 0,
      icon: XCircle,
      color: 'text-red-600',
    },
    {
      title: 'Attendance Rate',
      value: `${(data.attendanceRate || 0).toFixed(1)}%`,
      icon: TrendingUp,
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Safe module attendance card
function ModuleAttendanceCard({ module }) {
  if (!module) return null;
  
  const percentage = module.attendanceRate || 0;
  const status = percentage >= 95 ? 'excellent' : percentage >= 85 ? 'good' : percentage >= 75 ? 'average' : 'poor';
  const statusColor = {
    excellent: 'bg-green-500',
    good: 'bg-blue-500', 
    average: 'bg-yellow-500',
    poor: 'bg-red-500'
  }[status] || 'bg-gray-500';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{module.moduleCode}</CardTitle>
            <p className="text-sm text-muted-foreground">{module.moduleName}</p>
            <p className="text-xs text-muted-foreground">{module.lecturer}</p>
          </div>
          <Badge className={`${statusColor} text-white`}>
            {percentage.toFixed(1)}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Attended</span>
            <span>{module.attendedSessions || 0}/{module.totalSessions || 0}</span>
          </div>
          <Progress value={percentage} className="h-2" />
          <div className="text-xs text-muted-foreground">
            Status: {status.charAt(0).toUpperCase() + status.slice(1)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Safe recent sessions component
function RecentSessions({ sessions }) {
  if (!sessions || sessions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            No recent sessions available
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sessions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sessions.slice(0, 5).map((session, index) => (
            <div key={session.id || index} className="flex items-center space-x-3 p-2 rounded-lg border">
              <div className={`w-3 h-3 rounded-full ${session.status === 'present' ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <div className="flex-1">
                <p className="text-sm font-medium">{session.moduleCode} - {session.moduleName}</p>
                <p className="text-xs text-muted-foreground">{session.topic}</p>
                <p className="text-xs text-muted-foreground">{session.date} • {session.time} • {session.venue}</p>
              </div>
              <Badge variant={session.status === 'present' ? 'default' : 'destructive'}>
                {session.status === 'present' ? 'Present' : 'Absent'}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Main stable attendance page
export default function AttendancePage() {
  const { data, isLoading, error } = useAttendanceData();
  const { data: recentSessions, isLoading: isRecentLoading } = useRecentAttendance();
  
  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Attendance Dashboard</h1>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-gray-200 rounded w-16"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Attendance Dashboard</h1>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground">
                  Unable to load attendance data. Please refresh the page.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const modules = data.modules || [];

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Attendance Dashboard</h1>
          <p className="text-muted-foreground">
            View your class attendance records and statistics
          </p>
        </div>

        <AttendanceStats data={data} />

        <div>
          <h2 className="text-2xl font-semibold mb-4">Module Attendance</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((module, index) => (
              <ModuleAttendanceCard key={module.moduleCode || index} module={module} />
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RecentSessions sessions={recentSessions} />
          
          <Card>
            <CardHeader>
              <CardTitle>Attendance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Overall Rate</span>
                  <span className="text-2xl font-bold text-green-600">
                    {(data.attendanceRate || 0).toFixed(1)}%
                  </span>
                </div>
                <Progress value={data.attendanceRate || 0} className="h-3" />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-green-600">
                      {data.attendedSessions || 0}
                    </div>
                    <div className="text-muted-foreground">Sessions Attended</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-red-600">
                      {data.absentSessions || 0}
                    </div>
                    <div className="text-muted-foreground">Sessions Missed</div>
                  </div>
                </div>
                <div className="text-center mt-4">
                  <Badge className={`${data.attendanceRate >= 95 ? 'bg-green-500' : data.attendanceRate >= 85 ? 'bg-blue-500' : 'bg-yellow-500'} text-white`}>
                    {data.status || 'Good'} Attendance
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}