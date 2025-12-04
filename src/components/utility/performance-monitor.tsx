'use client';

import { useEffect } from 'react';

export function PerformanceMonitor() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Monitor Core Web Vitals
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'navigation') {
          const navigation = entry as PerformanceNavigationTiming;
          const metrics = {
            ttfb: navigation.responseStart - navigation.requestStart,
            fcp: navigation.loadEventEnd - navigation.loadEventStart,
            domLoad: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
            fullLoad: navigation.loadEventEnd - navigation.navigationStart,
          };
          
          console.log('⚡ Performance Metrics:', {
            'Time to First Byte': `${metrics.ttfb.toFixed(2)}ms`,
            'First Contentful Paint': `${metrics.fcp.toFixed(2)}ms`,
            'DOM Content Loaded': `${metrics.domLoad.toFixed(2)}ms`,
            'Full Page Load': `${metrics.fullLoad.toFixed(2)}ms`
          });

          // Warn if performance is below expectations
          if (metrics.fullLoad > 3000) {
            console.warn('⚠️ Slow page load detected:', `${metrics.fullLoad.toFixed(2)}ms`);
          }
          if (metrics.ttfb > 500) {
            console.warn('⚠️ Slow server response:', `${metrics.ttfb.toFixed(2)}ms`);
          }
        }
      });
    });

    observer.observe({ entryTypes: ['navigation'] });

    // Monitor API response times
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const start = performance.now();
      try {
        const response = await originalFetch(...args);
        const end = performance.now();
        const duration = end - start;
        
        if (args[0]?.toString().includes('/api/')) {
          console.log(`🚀 API Call: ${args[0]} - ${duration.toFixed(2)}ms`);
          if (duration > 1000) {
            console.warn(`⚠️ Slow API response: ${args[0]} - ${duration.toFixed(2)}ms`);
          }
        }
        
        return response;
      } catch (error) {
        const end = performance.now();
        console.error(`❌ API Error: ${args[0]} - ${(end - start).toFixed(2)}ms`, error);
        throw error;
      }
    };

    return () => {
      observer.disconnect();
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}