'use client';

import { useEffect } from 'react';

export function PreloadOptimizer() {
  useEffect(() => {
    // Preload critical API endpoints
    const criticalAPIs = [
      '/api/dashboard/data',
      '/api/dashboard/stats',
      '/api/registration/settings'
    ];
    
    criticalAPIs.forEach(api => {
      fetch(api, { 
        method: 'GET',
        headers: { 'Cache-Control': 'max-age=300' }
      }).catch(() => {
        // Silent fail for preloading
      });
    });
    
    // Preload next pages
    const router = require('next/router');
    if (router.router) {
      router.router.prefetch('/dashboard');
      router.router.prefetch('/dashboard/registration');
    }
  }, []);
  
  return null;
}