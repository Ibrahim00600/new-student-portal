/**
 * Ultra-Fast Performance Loader
 * Implements aggressive optimizations for sub-second load times
 */

interface LoaderConfig {
  preloadResources: string[];
  criticalAPIs: string[];
  backgroundAPIs: string[];
  cacheStrategy: 'aggressive' | 'moderate' | 'conservative';
}

class UltraFastLoader {
  private config: LoaderConfig;
  private preloadedData = new Map<string, any>();
  private loadStartTime = Date.now();

  constructor(config: LoaderConfig) {
    this.config = config;
    this.initializeUltraFastLoading();
  }

  /**
   * Initialize ultra-fast loading with aggressive optimizations
   */
  private async initializeUltraFastLoading() {
    console.log('🚀 UltraFastLoader: Initializing lightning-fast performance...');
    
    // Start all optimizations in parallel
    await Promise.all([
      this.preloadCriticalResources(),
      this.setupServiceWorkerCaching(),
      this.initializeDOMOptimizations(),
      this.setupNetworkOptimizations(),
    ]);

    console.log(`⚡ UltraFastLoader: Ready in ${Date.now() - this.loadStartTime}ms`);
  }

  /**
   * Preload critical resources immediately
   */
  private async preloadCriticalResources() {
    const criticalResources = [
      '/api/auth/session',
      '/api/dashboard/data',
      '/api/dashboard/gpa',
      '/api/results/summary',
      '/api/timetable/weekly'
    ];

    // Use Promise.allSettled to prevent one failure from blocking others
    const results = await Promise.allSettled(
      criticalResources.map(async (url) => {
        const startTime = Date.now();
        try {
          const response = await fetch(url, {
            credentials: 'include',
            headers: {
              'Accept': 'application/json',
              'Cache-Control': 'max-age=3600',
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            this.preloadedData.set(url, data);
            console.log(`⚡ Preloaded ${url} in ${Date.now() - startTime}ms`);
            return data;
          }
        } catch (error) {
          console.warn(`⚠️ Failed to preload ${url}:`, error);
        }
        return null;
      })
    );

    console.log(`🚀 Preloaded ${results.length} critical resources`);
  }

  /**
   * Setup aggressive service worker caching
   */
  private async setupServiceWorkerCaching() {
    if ('serviceWorker' in navigator && 'caches' in window) {
      try {
        // Register service worker with aggressive caching
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'all'
        });

        // Setup cache-first strategy for static assets
        if ('caches' in window) {
          const cache = await caches.open('ultra-fast-v1');
          
          const staticAssets = [
            '/',
            '/dashboard',
            '/dashboard/results',
            '/dashboard/timetable',
            '/manifest.json'
          ];

          await cache.addAll(staticAssets);
        }

        console.log('⚡ Service Worker: Aggressive caching enabled');
      } catch (error) {
        console.warn('⚠️ Service Worker setup failed:', error);
      }
    }
  }

  /**
   * DOM and rendering optimizations
   */
  private initializeDOMOptimizations() {
    // Optimize critical rendering path
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', this.optimizeInitialRender.bind(this));
    } else {
      this.optimizeInitialRender();
    }

    // Setup intersection observer for lazy loading
    this.setupIntersectionObserver();
    
    // Optimize images
    this.optimizeImages();
  }

  /**
   * Optimize initial render
   */
  private optimizeInitialRender() {
    // Hide non-critical elements initially
    const nonCriticalElements = document.querySelectorAll('[data-non-critical]');
    nonCriticalElements.forEach(el => {
      (el as HTMLElement).style.visibility = 'hidden';
    });

    // Show them after critical content loads
    requestAnimationFrame(() => {
      setTimeout(() => {
        nonCriticalElements.forEach(el => {
          (el as HTMLElement).style.visibility = 'visible';
        });
      }, 100);
    });

    // Optimize font loading
    this.optimizeFonts();
  }

  /**
   * Setup intersection observer for ultra-lazy loading
   */
  private setupIntersectionObserver() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const target = entry.target as HTMLElement;
              
              // Load component data
              const dataUrl = target.dataset.lazyLoad;
              if (dataUrl && !this.preloadedData.has(dataUrl)) {
                this.loadComponentData(dataUrl);
              }
              
              observer.unobserve(target);
            }
          });
        },
        { 
          rootMargin: '50px',
          threshold: 0.1
        }
      );

      // Observe all lazy-loadable elements
      document.querySelectorAll('[data-lazy-load]').forEach(el => {
        observer.observe(el);
      });
    }
  }

  /**
   * Optimize images for instant loading
   */
  private optimizeImages() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      // Use low-quality placeholders
      if (!img.dataset.optimized) {
        img.loading = 'lazy';
        img.decoding = 'async';
        img.dataset.optimized = 'true';
      }
    });
  }

  /**
   * Optimize font loading
   */
  private optimizeFonts() {
    // Preload critical fonts
    const fontPreloads = [
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
    ];

    fontPreloads.forEach(font => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = font;
      link.as = 'style';
      link.onload = () => {
        link.rel = 'stylesheet';
      };
      document.head.appendChild(link);
    });
  }

  /**
   * Setup network optimizations
   */
  private setupNetworkOptimizations() {
    // Setup HTTP/2 server push simulation
    const criticalResources = [
      { url: '/api/dashboard/data', type: 'fetch' },
      { url: '/api/auth/session', type: 'fetch' },
    ];

    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource.url;
      link.as = resource.type;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    // Setup DNS prefetching
    const domains = ['localhost', 'fonts.googleapis.com', 'fonts.gstatic.com'];
    domains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = `//${domain}`;
      document.head.appendChild(link);
    });
  }

  /**
   * Load component data with caching
   */
  private async loadComponentData(url: string) {
    if (this.preloadedData.has(url)) {
      return this.preloadedData.get(url);
    }

    try {
      const response = await fetch(url, {
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        this.preloadedData.set(url, data);
        return data;
      }
    } catch (error) {
      console.warn(`Failed to load component data for ${url}:`, error);
    }
    
    return null;
  }

  /**
   * Get preloaded data
   */
  getPreloadedData(url: string) {
    return this.preloadedData.get(url);
  }

  /**
   * Performance metrics
   */
  getPerformanceMetrics() {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    return {
      totalLoadTime: Date.now() - this.loadStartTime,
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
      firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
      preloadedResources: this.preloadedData.size,
    };
  }
}

// Global ultra-fast loader instance
export const ultraFastLoader = new UltraFastLoader({
  preloadResources: [
    '/api/auth/session',
    '/api/dashboard/data',
    '/api/dashboard/gpa',
    '/api/results/summary'
  ],
  criticalAPIs: [
    '/api/auth/session',
    '/api/dashboard/data'
  ],
  backgroundAPIs: [
    '/api/dashboard/stats',
    '/api/timetable/weekly'
  ],
  cacheStrategy: 'aggressive'
});

// Export for use in components
export default UltraFastLoader;