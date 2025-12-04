/**
 * Instant API - Lightning Fast Data Fetching
 * Implements aggressive caching and instant responses
 */

interface CacheEntry {
  data: any;
  timestamp: number;
  expiry: number;
}

class InstantAPI {
  private cache = new Map<string, CacheEntry>();
  private preloadQueue = new Set<string>();
  private readonly INSTANT_CACHE_TIME = 30 * 60 * 1000; // 30 minutes
  
  constructor() {
    this.preloadCriticalAPIs();
  }

  /**
   * Preload critical APIs for instant access
   */
  private async preloadCriticalAPIs() {
    const criticalAPIs = [
      '/api/auth/session',
      '/api/dashboard/data',
      '/api/dashboard/gpa',
      '/api/results/summary',
      '/api/dashboard/stats'
    ];

    console.log('⚡ InstantAPI: Preloading critical endpoints...');
    const startTime = Date.now();

    const preloadPromises = criticalAPIs.map(async (endpoint) => {
      try {
        const response = await this.fetchWithInstantCache(endpoint);
        console.log(`⚡ Preloaded ${endpoint}:`, response ? 'SUCCESS' : 'FAILED');
      } catch (error) {
        console.warn(`⚡ Preload failed for ${endpoint}:`, error);
      }
    });

    await Promise.allSettled(preloadPromises);
    const loadTime = Date.now() - startTime;
    console.log(`⚡ InstantAPI: All critical APIs preloaded in ${loadTime}ms`);
  }

  /**
   * Fetch with instant cache - returns cached data immediately if available
   */
  async fetchWithInstantCache(url: string, options: RequestInit = {}): Promise<any> {
    const cacheKey = this.getCacheKey(url, options);
    
    // INSTANT: Return cached data immediately if available
    const cached = this.getCachedData(cacheKey);
    if (cached) {
      console.log(`⚡ INSTANT CACHE HIT: ${url}`);
      
      // Update in background if cache is getting old
      if (this.shouldBackgroundUpdate(cached)) {
        this.backgroundUpdate(url, options, cacheKey);
      }
      
      return cached.data;
    }

    // First time or expired - fetch fresh data
    console.log(`⚡ FRESH FETCH: ${url}`);
    return this.fetchAndCache(url, options, cacheKey);
  }

  /**
   * Get cached data if valid
   */
  private getCachedData(cacheKey: string): CacheEntry | null {
    const cached = this.cache.get(cacheKey);
    if (!cached) return null;
    
    if (Date.now() > cached.expiry) {
      this.cache.delete(cacheKey);
      return null;
    }
    
    return cached;
  }

  /**
   * Check if cache should be updated in background
   */
  private shouldBackgroundUpdate(cached: CacheEntry): boolean {
    const age = Date.now() - cached.timestamp;
    const halfLife = this.INSTANT_CACHE_TIME / 2;
    return age > halfLife;
  }

  /**
   * Background update - don't wait for completion
   */
  private backgroundUpdate(url: string, options: RequestInit, cacheKey: string) {
    if (this.preloadQueue.has(cacheKey)) return; // Already updating
    
    this.preloadQueue.add(cacheKey);
    
    this.fetchAndCache(url, options, cacheKey)
      .then(() => {
        console.log(`⚡ BACKGROUND UPDATE: ${url}`);
      })
      .catch((error) => {
        console.warn(`⚡ Background update failed for ${url}:`, error);
      })
      .finally(() => {
        this.preloadQueue.delete(cacheKey);
      });
  }

  /**
   * Fetch fresh data and cache it
   */
  private async fetchAndCache(url: string, options: RequestInit, cacheKey: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Accept': 'application/json',
          'Cache-Control': 'max-age=1800', // 30 minutes
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const fetchTime = Date.now() - startTime;
      
      // Cache the successful response
      this.cache.set(cacheKey, {
        data,
        timestamp: Date.now(),
        expiry: Date.now() + this.INSTANT_CACHE_TIME,
      });

      console.log(`⚡ CACHED: ${url} (${fetchTime}ms)`);
      return data;
      
    } catch (error) {
      console.error(`⚡ FETCH ERROR: ${url}`, error);
      
      // Return stale cache if available as fallback
      const staleCache = this.cache.get(cacheKey);
      if (staleCache) {
        console.log(`⚡ STALE FALLBACK: ${url}`);
        return staleCache.data;
      }
      
      throw error;
    }
  }

  /**
   * Generate cache key from URL and options
   */
  private getCacheKey(url: string, options: RequestInit): string {
    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : '';
    return `${method}:${url}:${body}`;
  }

  /**
   * Clear specific cache entry
   */
  clearCache(url: string, options: RequestInit = {}) {
    const cacheKey = this.getCacheKey(url, options);
    this.cache.delete(cacheKey);
    console.log(`⚡ CACHE CLEARED: ${url}`);
  }

  /**
   * Clear all cache
   */
  clearAllCache() {
    this.cache.clear();
    console.log('⚡ ALL CACHE CLEARED');
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    const entries = Array.from(this.cache.entries());
    const validEntries = entries.filter(([_, entry]) => Date.now() <= entry.expiry);
    
    return {
      totalEntries: this.cache.size,
      validEntries: validEntries.length,
      expiredEntries: entries.length - validEntries.length,
      memoryUsage: JSON.stringify(entries).length,
      hitRate: this.cache.size > 0 ? (validEntries.length / this.cache.size) * 100 : 0,
    };
  }

  /**
   * Warmup specific endpoints
   */
  async warmup(endpoints: string[]) {
    console.log(`⚡ WARMING UP ${endpoints.length} endpoints...`);
    const startTime = Date.now();
    
    const warmupPromises = endpoints.map(endpoint => 
      this.fetchWithInstantCache(endpoint).catch(() => null)
    );
    
    await Promise.allSettled(warmupPromises);
    const warmupTime = Date.now() - startTime;
    
    console.log(`⚡ WARMUP COMPLETE: ${warmupTime}ms`);
  }
}

// Global instant API instance
export const instantAPI = new InstantAPI();

// Enhanced fetch function with instant caching
export async function instantFetch(url: string, options: RequestInit = {}) {
  return instantAPI.fetchWithInstantCache(url, options);
}

// Preload critical data immediately
export function preloadCriticalData() {
  const criticalEndpoints = [
    '/api/auth/session',
    '/api/dashboard/data',
    '/api/dashboard/gpa'
  ];
  
  return instantAPI.warmup(criticalEndpoints);
}

export default InstantAPI;