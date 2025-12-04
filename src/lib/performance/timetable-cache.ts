/**
 * Timetable Performance Cache Utilities
 * Implements intelligent caching and performance optimizations for timetable data
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class TimetableCache {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly DEFAULT_TTL = 10 * 60 * 1000; // 10 minutes

  /**
   * Set cache entry with TTL
   */
  set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): void {
    const timestamp = Date.now();
    const expiresAt = timestamp + ttl;
    
    this.cache.set(key, {
      data,
      timestamp,
      expiresAt,
    });

    // Clean expired entries periodically
    this.cleanExpired();
  }

  /**
   * Get cache entry if not expired
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clean expired entries
   */
  private cleanExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Get cache stats
   */
  getStats() {
    const now = Date.now();
    const entries = Array.from(this.cache.values());
    const validEntries = entries.filter(entry => now <= entry.expiresAt);
    
    return {
      totalEntries: this.cache.size,
      validEntries: validEntries.length,
      expiredEntries: entries.length - validEntries.length,
      memoryUsage: JSON.stringify(Array.from(this.cache.entries())).length,
    };
  }
}

// Global timetable cache instance
export const timetableCache = new TimetableCache();

/**
 * Cache key generators
 */
export const getCacheKey = {
  weekly: (studentId?: string) => `timetable:weekly:${studentId || 'current'}`,
  daily: (studentId?: string, day?: string) => `timetable:daily:${studentId || 'current'}:${day || 'today'}`,
  current: (studentId?: string) => `timetable:current:${studentId || 'current'}`,
  stats: (studentId?: string) => `timetable:stats:${studentId || 'current'}`,
};

/**
 * Pre-load timetable data for better performance
 */
export async function preloadTimetableData(studentId?: string): Promise<void> {
  try {
    const cacheKey = getCacheKey.weekly(studentId);
    
    if (timetableCache.has(cacheKey)) {
      return; // Already cached
    }

    const response = await fetch('/api/timetable/weekly', {
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Cache-Control': 'max-age=600'
      },
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data) {
        timetableCache.set(cacheKey, result.data);
      }
    }
  } catch (error) {
    console.warn('Failed to preload timetable data:', error);
  }
}

/**
 * Background sync for timetable data
 */
export function startTimetableBackgroundSync(): () => void {
  const syncInterval = setInterval(() => {
    preloadTimetableData().catch(console.warn);
  }, 5 * 60 * 1000); // Sync every 5 minutes

  // Return cleanup function
  return () => clearInterval(syncInterval);
}