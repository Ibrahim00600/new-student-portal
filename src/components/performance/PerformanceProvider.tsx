'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { performanceMonitor } from '@/lib/performance/web-vitals';

interface PerformanceContextType {
  isOptimized: boolean;
  metrics: any[];
  issues: any[];
}

const PerformanceContext = createContext<PerformanceContextType>({
  isOptimized: false,
  metrics: [],
  issues: [],
});

export const usePerformance = () => useContext(PerformanceContext);

interface PerformanceProviderProps {
  children: React.ReactNode;
}

export function PerformanceProvider({ children }: PerformanceProviderProps) {
  const [performanceState, setPerformanceState] = useState({
    isOptimized: false,
    metrics: [],
    issues: [],
  });

  useEffect(() => {
    // Initialize performance monitoring
    const updatePerformanceState = () => {
      const summary = performanceMonitor.getPerformanceSummary();
      setPerformanceState({
        isOptimized: summary.issues.length === 0,
        metrics: summary.metrics,
        issues: summary.issues,
      });
    };

    // Update performance state every 30 seconds
    const interval = setInterval(updatePerformanceState, 30000);
    
    // Initial update
    setTimeout(updatePerformanceState, 1000);

    return () => {
      clearInterval(interval);
      performanceMonitor.cleanup();
    };
  }, []);

  return (
    <PerformanceContext.Provider value={performanceState}>
      {children}
    </PerformanceContext.Provider>
  );
}