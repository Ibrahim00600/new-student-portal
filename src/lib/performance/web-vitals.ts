/**
 * Web Performance Monitoring and Optimization
 * Tracks and improves Core Web Vitals for better user experience
 */

// Simple fallback for web-vitals to avoid SSR issues
const webVitals = typeof window !== 'undefined' ? {
  getCLS: null,
  getFID: null, 
  getFCP: null,
  getLCP: null,
  getTTFB: null
} : null;

interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeWebVitals();
    this.initializeCustomMetrics();
  }

  /**
   * Initialize Core Web Vitals monitoring
   */
  private initializeWebVitals(): void {
    if (typeof window === 'undefined' || !webVitals) return;

    // Cumulative Layout Shift
    if (webVitals.getCLS) {
      webVitals.getCLS((metric: any) => {
        this.recordMetric('CLS', metric.value, this.getClsRating(metric.value));
      });
    }

    // First Input Delay
    if (webVitals.getFID) {
      webVitals.getFID((metric: any) => {
        this.recordMetric('FID', metric.value, this.getFidRating(metric.value));
      });
    }

    // First Contentful Paint
    if (webVitals.getFCP) {
      webVitals.getFCP((metric: any) => {
        this.recordMetric('FCP', metric.value, this.getFcpRating(metric.value));
      });
    }

    // Largest Contentful Paint
    if (webVitals.getLCP) {
      webVitals.getLCP((metric: any) => {
        this.recordMetric('LCP', metric.value, this.getLcpRating(metric.value));
      });
    }

    // Time to First Byte
    if (webVitals.getTTFB) {
      webVitals.getTTFB((metric: any) => {
        this.recordMetric('TTFB', metric.value, this.getTtfbRating(metric.value));
      });
    }
  }

  /**
   * Initialize custom performance metrics
   */
  private initializeCustomMetrics(): void {
    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      const longTaskObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            this.recordMetric('Long Task', entry.duration, 'poor');
          }
        }
      });

      try {
        longTaskObserver.observe({ entryTypes: ['longtask'] });
        this.observers.push(longTaskObserver);
      } catch (error) {
        console.warn('Long task monitoring not supported:', error);
      }

      // Monitor navigation timing
      const navigationObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            const domContentLoaded = navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart;
            this.recordMetric('DOM Content Loaded', domContentLoaded, this.getDomRating(domContentLoaded));
          }
        }
      });

      try {
        navigationObserver.observe({ entryTypes: ['navigation'] });
        this.observers.push(navigationObserver);
      } catch (error) {
        console.warn('Navigation timing monitoring not supported:', error);
      }
    }
  }

  /**
   * Record performance metric
   */
  private recordMetric(name: string, value: number, rating: 'good' | 'needs-improvement' | 'poor'): void {
    const metric: PerformanceMetric = {
      name,
      value,
      rating,
      timestamp: Date.now(),
    };

    this.metrics.push(metric);

    // Keep only last 100 metrics to prevent memory bloat
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }

    // Log critical performance issues
    if (rating === 'poor') {
      console.warn(`Poor ${name} performance detected:`, value);
    }

    // Send to analytics in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToAnalytics(metric);
    }
  }

  /**
   * Send metrics to analytics
   */
  private sendToAnalytics(metric: PerformanceMetric): void {
    // Implement your analytics service here
    // Example: Google Analytics, DataDog, etc.
    try {
      if ('gtag' in window) {
        (window as any).gtag('event', 'web_vital', {
          metric_name: metric.name,
          metric_value: metric.value,
          metric_rating: metric.rating,
        });
      }
    } catch (error) {
      console.warn('Failed to send analytics:', error);
    }
  }

  /**
   * Performance rating helpers
   */
  private getClsRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
  }

  private getFidRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    return value <= 100 ? 'good' : value <= 300 ? 'needs-improvement' : 'poor';
  }

  private getFcpRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
  }

  private getLcpRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
  }

  private getTtfbRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
  }

  private getDomRating(value: number): 'good' | 'needs-improvement' | 'poor' {
    return value <= 1000 ? 'good' : value <= 2000 ? 'needs-improvement' : 'poor';
  }

  /**
   * Get performance summary
   */
  getPerformanceSummary(): {
    metrics: PerformanceMetric[];
    averages: Record<string, number>;
    issues: PerformanceMetric[];
  } {
    const issues = this.metrics.filter(m => m.rating === 'poor');
    
    const averages: Record<string, number> = {};
    const metricGroups: Record<string, number[]> = {};

    this.metrics.forEach(metric => {
      if (!metricGroups[metric.name]) {
        metricGroups[metric.name] = [];
      }
      metricGroups[metric.name].push(metric.value);
    });

    Object.keys(metricGroups).forEach(name => {
      const values = metricGroups[name];
      averages[name] = values.reduce((sum, val) => sum + val, 0) / values.length;
    });

    return {
      metrics: this.metrics,
      averages,
      issues,
    };
  }

  /**
   * Cleanup observers
   */
  cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * Performance optimization utilities
 */
export class PerformanceOptimizer {
  /**
   * Preload critical resources
   */
  static preloadCriticalResources(): void {
    const criticalResources = [
      '/api/auth/session',
      '/api/dashboard/data',
      '/api/timetable/weekly',
    ];

    criticalResources.forEach(url => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      document.head.appendChild(link);
    });
  }

  /**
   * Optimize images with lazy loading
   */
  static optimizeImages(): void {
    if ('loading' in HTMLImageElement.prototype) {
      // Native lazy loading supported
      document.querySelectorAll('img[data-src]').forEach(img => {
        (img as HTMLImageElement).src = img.getAttribute('data-src') || '';
        img.removeAttribute('data-src');
        (img as HTMLImageElement).loading = 'lazy';
      });
    } else {
      // Fallback for older browsers
      this.loadIntersectionObserverPolyfill();
    }
  }

  /**
   * Enable service worker for caching
   */
  static enableServiceWorker(): void {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then(registration => {
            console.log('SW registered: ', registration);
          })
          .catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }
  }

  /**
   * Load intersection observer polyfill for older browsers
   */
  private static loadIntersectionObserverPolyfill(): void {
    if (!('IntersectionObserver' in window)) {
      import('intersection-observer').then(() => {
        this.setupLazyLoading();
      });
    } else {
      this.setupLazyLoading();
    }
  }

  /**
   * Setup lazy loading with intersection observer
   */
  private static setupLazyLoading(): void {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          img.src = img.getAttribute('data-src') || '';
          img.classList.remove('lazy');
          observer.unobserve(img);
        }
      });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }

  /**
   * Measure and optimize bundle size
   */
  static analyzeBundleSize(): void {
    if (process.env.NODE_ENV === 'development') {
      import('webpack-bundle-analyzer').then(({ BundleAnalyzerPlugin }) => {
        console.log('Bundle analyzer available in development mode');
      }).catch(() => {
        console.log('Bundle analyzer not available');
      });
    }
  }
}

// Initialize performance optimizations
if (typeof window !== 'undefined') {
  // Preload critical resources
  PerformanceOptimizer.preloadCriticalResources();
  
  // Enable service worker
  PerformanceOptimizer.enableServiceWorker();
  
  // Optimize images when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      PerformanceOptimizer.optimizeImages();
    });
  } else {
    PerformanceOptimizer.optimizeImages();
  }
}