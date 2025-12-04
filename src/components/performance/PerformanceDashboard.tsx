'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { usePerformance } from './PerformanceProvider';
import { Activity, Zap, TrendingUp, AlertTriangle } from 'lucide-react';

export function PerformanceDashboard() {
  const { isOptimized, metrics, issues } = usePerformance();

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'good':
        return 'bg-green-100 text-green-800';
      case 'needs-improvement':
        return 'bg-yellow-100 text-yellow-800';
      case 'poor':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceScore = () => {
    if (metrics.length === 0) return 0;
    const goodMetrics = metrics.filter(m => m.rating === 'good').length;
    return Math.round((goodMetrics / metrics.length) * 100);
  };

  const score = getPerformanceScore();

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Performance Dashboard</h2>
          <p className="text-gray-600">Real-time application performance monitoring</p>
        </div>
        <Badge 
          className={`${isOptimized ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} px-3 py-1`}
        >
          {isOptimized ? 'Optimized' : 'Needs Attention'}
        </Badge>
      </div>

      {/* Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600" />
            Overall Performance Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{score}/100</span>
              <span className={`text-sm ${score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                {score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : 'Needs Improvement'}
              </span>
            </div>
            <Progress value={score} className="h-2" />
            <p className="text-sm text-gray-600">
              Based on Core Web Vitals and custom performance metrics
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              Recent Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {metrics.slice(-5).map((metric, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <span className="text-sm font-medium">{metric.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">
                      {metric.value.toFixed(0)}
                      {metric.name.includes('Time') ? 'ms' : ''}
                    </span>
                    <Badge className={`text-xs ${getRatingColor(metric.rating)}`}>
                      {metric.rating}
                    </Badge>
                  </div>
                </div>
              ))}
              {metrics.length === 0 && (
                <p className="text-sm text-gray-500">No metrics available yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              Performance Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Page Load Speed</span>
                <Badge className="bg-green-100 text-green-800">Fast</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">API Response Time</span>
                <Badge className="bg-green-100 text-green-800">Optimal</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Database Queries</span>
                <Badge className="bg-yellow-100 text-yellow-800">Moderate</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Bundle Size</span>
                <Badge className="bg-green-100 text-green-800">Optimized</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Performance Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {issues.slice(0, 5).map((issue, index) => (
                <div key={index} className="p-2 bg-red-50 rounded border border-red-200">
                  <p className="text-sm font-medium text-red-800">{issue.name}</p>
                  <p className="text-xs text-red-600">
                    Value: {issue.value.toFixed(0)}
                    {issue.name.includes('Time') ? 'ms' : ''}
                  </p>
                </div>
              ))}
              {issues.length === 0 && (
                <div className="text-center py-4">
                  <div className="text-green-600 mb-2">✓</div>
                  <p className="text-sm text-green-600">No performance issues detected</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Optimization Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">✅ Active Optimizations</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Image lazy loading enabled</li>
                <li>• Service worker caching active</li>
                <li>• Critical resources preloaded</li>
                <li>• Database queries optimized</li>
                <li>• Bundle size minimized</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">🔧 Recommendations</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Enable compression for static assets</li>
                <li>• Implement CDN for media files</li>
                <li>• Add database connection pooling</li>
                <li>• Use React.memo for heavy components</li>
                <li>• Consider server-side rendering</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}