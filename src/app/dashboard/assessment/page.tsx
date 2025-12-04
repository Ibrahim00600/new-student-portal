'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart3, TrendingUp, BookOpen, Target } from 'lucide-react';

// Safe data fetching hook
function useAssessmentData() {
  return useQuery({
    queryKey: ['assessment-summary'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/assessment/summary');
        if (!response.ok) {
          throw new Error('Failed to fetch');
        }
        const data = await response.json();
        return data.success ? data.data : null;
      } catch (error) {
        console.error('Assessment data error:', error);
        return null;
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Safe statistics component
function AssessmentStats({ data }) {
  if (!data) return null;
  
  const stats = [
    {
      title: 'Total Modules',
      value: data.totalModules || 0,
      icon: BookOpen,
      color: 'text-blue-600',
    },
    {
      title: 'Average Score',
      value: `${(data.averageScore || 0).toFixed(1)}%`,
      icon: Target,
      color: 'text-green-600',
    },
    {
      title: 'Completed',
      value: data.completedAssessments || 0,
      icon: TrendingUp,
      color: 'text-purple-600',
    },
    {
      title: 'Pending',
      value: data.pendingAssessments || 0,
      icon: BarChart3,
      color: 'text-orange-600',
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

// Safe module card component
function SimpleModuleCard({ module }) {
  if (!module) return null;
  
  const percentage = module.percentage || 0;
  const status = percentage >= 80 ? 'excellent' : percentage >= 70 ? 'good' : percentage >= 60 ? 'average' : 'poor';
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
          </div>
          <Badge className={`${statusColor} text-white`}>
            {percentage.toFixed(1)}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>CA Score</span>
            <span>{module.obtainedCA || 0}/{module.totalCA || 40}</span>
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

// Main stable assessment page
export default function AssessmentPage() {
  const { data, isLoading, error } = useAssessmentData();
  
  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Assessment Dashboard</h1>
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
          <h1 className="text-3xl font-bold">Assessment Dashboard</h1>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground">
                  Unable to load assessment data. Please refresh the page.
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
          <h1 className="text-3xl font-bold">Assessment Dashboard</h1>
          <p className="text-muted-foreground">
            View your continuous assessment scores and performance
          </p>
        </div>

        <AssessmentStats data={data} />

        <div>
          <h2 className="text-2xl font-semibold mb-4">Module Performance</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((module, index) => (
              <SimpleModuleCard key={module.moduleCode || index} module={module} />
            ))}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {data.totalModules || 0}
                </div>
                <div className="text-sm text-muted-foreground">Total Modules</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {(data.averageScore || 0).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Average Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {data.semesterGPA || 0}
                </div>
                <div className="text-sm text-muted-foreground">Semester GPA</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}