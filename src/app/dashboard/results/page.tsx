'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Award, TrendingUp, BarChart3, Target } from 'lucide-react';

// Enhanced data fetching hook with better error handling
function useResultsData() {
  return useQuery({
    queryKey: ['results-summary'],
    queryFn: async () => {
      console.log('[FRONTEND] Fetching results data...');
      try {
        const response = await fetch('/api/results/summary', {
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          }
        });
        
        console.log('[FRONTEND] Response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const result = await response.json();
        console.log('[FRONTEND] API Response:', result);
        
        if (!result.success) {
          throw new Error(result.error || 'API returned unsuccessful response');
        }
        
        console.log('[FRONTEND] Results data loaded successfully');
        return result.data;
      } catch (error) {
        console.error('[FRONTEND] Results data error:', error);
        throw error; // Re-throw to let React Query handle it
      }
    },
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

// Safe results statistics component
function ResultsStats({ data }) {
  if (!data) return null;
  
  const stats = [
    {
      title: 'Current GPA',
      value: (data.currentSemesterGPA || 0).toFixed(2),
      icon: Target,
      color: 'text-blue-600',
    },
    {
      title: 'Cumulative GPA',
      value: (data.cumulativeGPA || 0).toFixed(2),
      icon: TrendingUp,
      color: 'text-green-600',
    },
    {
      title: 'Total Credits',
      value: data.totalCredits || 0,
      icon: BarChart3,
      color: 'text-purple-600',
    },
    {
      title: 'Modules Passed',
      value: data.results ? data.results.filter(r => r.status === 'passed').length : 0,
      icon: Award,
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

// Safe module result card
function ModuleResultCard({ result }) {
  if (!result) return null;
  
  const getGradeColor = (grade) => {
    const gradeColors = {
      'A': 'bg-green-500',
      'A-': 'bg-green-400',
      'B+': 'bg-blue-500',
      'B': 'bg-blue-400',
      'B-': 'bg-yellow-500',
      'C+': 'bg-yellow-400',
      'C': 'bg-orange-500',
      'D': 'bg-red-400',
      'F': 'bg-red-500'
    };
    return gradeColors[grade] || 'bg-gray-500';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{result.moduleCode}</CardTitle>
            <p className="text-sm text-muted-foreground">{result.moduleName}</p>
          </div>
          <Badge className={`${getGradeColor(result.grade)} text-white`}>
            {result.grade}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Score</span>
            <span>{result.score || 0}%</span>
          </div>
          <Progress value={result.score || 0} className="h-2" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Credits: {result.credits}</span>
            <span className="capitalize">{result.status}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Main stable results page
export default function ResultsPage() {
  const { data, isLoading, error } = useResultsData();
  
  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Academic Results</h1>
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

  if (error) {
    console.error('[FRONTEND] Error state:', error);
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Academic Results</h1>
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-red-800 mb-2">Failed to Load Results</h3>
                <p className="text-red-600 mb-4">
                  Error: {error?.message || 'Unknown error occurred'}
                </p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Refresh Page
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Academic Results</h1>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-muted-foreground">
                  No results data available. Results will appear when published.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const results = data.results || [];

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Academic Results</h1>
          <p className="text-muted-foreground">
            View your examination results and academic performance
          </p>
        </div>

        <ResultsStats data={data} />

        <div>
          <h2 className="text-2xl font-semibold mb-4">
            Current Semester Results - {data.currentSemester}
          </h2>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((result, index) => (
              <ModuleResultCard key={result.moduleCode || index} result={result} />
            ))}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-4 text-center">
              {Object.entries(data.gradeDistribution || {}).map(([grade, count]) => (
                <div key={grade}>
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm text-muted-foreground">Grade {grade}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}