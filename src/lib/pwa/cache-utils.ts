/**
 * Cache Utilities for Cosmopolitan Student Portal
 * Helper functions for caching API responses
 */

'use client';

import { ObjectStoreName, DEFAULT_TTL } from './db-schema';
import { getCache, setCache, deleteCache, clearCache } from './indexeddb-manager';
import { isOnline } from './connection-status';

/**
 * Cache API response
 */
export async function cacheApiResponse<T = any>(
  storeName: ObjectStoreName,
  key: string,
  data: T,
  ttl?: number
): Promise<void> {
  try {
    await setCache(storeName, key, data, ttl);
    console.log(`API response cached: ${storeName}:${key}`);
  } catch (error) {
    console.error('Error caching API response:', error);
  }
}

/**
 * Get cached data if not expired
 */
export async function getCachedData<T = any>(
  storeName: ObjectStoreName,
  key: string
): Promise<T | null> {
  try {
    const data = await getCache<T>(storeName, key);
    if (data) {
      console.log(`Cache hit: ${storeName}:${key}`);
      return data;
    }
    console.log(`Cache miss: ${storeName}:${key}`);
    return null;
  } catch (error) {
    console.error('Error getting cached data:', error);
    return null;
  }
}

/**
 * Invalidate specific cache entry
 */
export async function invalidateCache(storeName: ObjectStoreName, key: string): Promise<void> {
  try {
    await deleteCache(storeName, key);
    console.log(`Cache invalidated: ${storeName}:${key}`);
  } catch (error) {
    console.error('Error invalidating cache:', error);
  }
}

/**
 * Invalidate entire store
 */
export async function invalidateStore(storeName: ObjectStoreName): Promise<void> {
  try {
    await clearCache(storeName);
    console.log(`Store cleared: ${storeName}`);
  } catch (error) {
    console.error('Error clearing store:', error);
  }
}

/**
 * Fetch with cache strategy: Network First
 * Try network first, fall back to cache if offline or error
 */
export async function fetchWithNetworkFirst<T = any>(
  url: string,
  storeName: ObjectStoreName,
  key: string,
  options?: RequestInit,
  ttl?: number
): Promise<T | null> {
  try {
    // Try network first if online
    if (isOnline()) {
      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Cache the response
      await cacheApiResponse(storeName, key, data, ttl);

      return data as T;
    }

    // If offline, fall back to cache
    console.log('Offline, falling back to cache');
    return await getCachedData<T>(storeName, key);
  } catch (error) {
    console.error('Network request failed, trying cache:', error);
    // Fall back to cache on error
    return await getCachedData<T>(storeName, key);
  }
}

/**
 * Fetch with cache strategy: Cache First
 * Try cache first, fetch from network if not cached
 */
export async function fetchWithCacheFirst<T = any>(
  url: string,
  storeName: ObjectStoreName,
  key: string,
  options?: RequestInit,
  ttl?: number
): Promise<T | null> {
  try {
    // Try cache first
    const cachedData = await getCachedData<T>(storeName, key);
    if (cachedData) {
      // Update cache in background if online
      if (isOnline()) {
        fetchWithNetworkFirst(url, storeName, key, options, ttl).catch((error) =>
          console.error('Background cache update failed:', error)
        );
      }
      return cachedData;
    }

    // If not cached, fetch from network
    if (isOnline()) {
      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Cache the response
      await cacheApiResponse(storeName, key, data, ttl);

      return data as T;
    }

    // Offline and no cache
    return null;
  } catch (error) {
    console.error('Error fetching with cache first:', error);
    return null;
  }
}

/**
 * Fetch with cache strategy: Stale While Revalidate
 * Return cached data immediately, then fetch fresh data in background
 */
export async function fetchWithStaleWhileRevalidate<T = any>(
  url: string,
  storeName: ObjectStoreName,
  key: string,
  options?: RequestInit,
  ttl?: number,
  onUpdate?: (data: T) => void
): Promise<T | null> {
  try {
    // Get cached data first
    const cachedData = await getCachedData<T>(storeName, key);

    // Fetch fresh data in background if online
    if (isOnline()) {
      fetch(url, options)
        .then(async (response) => {
          if (response.ok) {
            const freshData = await response.json();
            await cacheApiResponse(storeName, key, freshData, ttl);

            // Notify about update
            if (onUpdate && JSON.stringify(freshData) !== JSON.stringify(cachedData)) {
              onUpdate(freshData as T);
            }
          }
        })
        .catch((error) => console.error('Background revalidation failed:', error));
    }

    return cachedData;
  } catch (error) {
    console.error('Error fetching with stale-while-revalidate:', error);
    return null;
  }
}

/**
 * Prefetch and cache data
 */
export async function prefetchAndCache<T = any>(
  url: string,
  storeName: ObjectStoreName,
  key: string,
  options?: RequestInit,
  ttl?: number
): Promise<boolean> {
  try {
    if (!isOnline()) {
      console.log('Offline, skipping prefetch');
      return false;
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    await cacheApiResponse(storeName, key, data, ttl);

    console.log(`Prefetched and cached: ${storeName}:${key}`);
    return true;
  } catch (error) {
    console.error('Error prefetching data:', error);
    return false;
  }
}

/**
 * Batch cache API responses
 */
export async function batchCacheApiResponses(
  items: Array<{
    storeName: ObjectStoreName;
    key: string;
    data: any;
    ttl?: number;
  }>
): Promise<void> {
  try {
    await Promise.all(
      items.map((item) => cacheApiResponse(item.storeName, item.key, item.data, item.ttl))
    );
    console.log(`Batch cached ${items.length} items`);
  } catch (error) {
    console.error('Error batch caching:', error);
  }
}

/**
 * Batch invalidate cache entries
 */
export async function batchInvalidateCache(
  items: Array<{
    storeName: ObjectStoreName;
    key: string;
  }>
): Promise<void> {
  try {
    await Promise.all(items.map((item) => invalidateCache(item.storeName, item.key)));
    console.log(`Batch invalidated ${items.length} items`);
  } catch (error) {
    console.error('Error batch invalidating cache:', error);
  }
}

/**
 * Get cache age in milliseconds
 */
export async function getCacheAge(storeName: ObjectStoreName, key: string): Promise<number | null> {
  try {
    const manager = await import('./indexeddb-manager').then((m) => m.getIndexedDBManager());
    await manager.init();

    // Access the raw cache entry with timestamp
    const db = (manager as any).db;
    if (!db) return null;

    const entry = await db.get(storeName, key);
    if (!entry) return null;

    return Date.now() - entry.timestamp;
  } catch (error) {
    console.error('Error getting cache age:', error);
    return null;
  }
}

/**
 * Check if cache is stale (older than specified time)
 */
export async function isCacheStale(
  storeName: ObjectStoreName,
  key: string,
  maxAge: number = DEFAULT_TTL
): Promise<boolean> {
  const age = await getCacheAge(storeName, key);
  if (age === null) return true;
  return age > maxAge;
}

/**
 * Refresh cache if stale
 */
export async function refreshCacheIfStale<T = any>(
  url: string,
  storeName: ObjectStoreName,
  key: string,
  maxAge: number = DEFAULT_TTL,
  options?: RequestInit,
  ttl?: number
): Promise<T | null> {
  try {
    const isStale = await isCacheStale(storeName, key, maxAge);

    if (isStale && isOnline()) {
      console.log(`Cache stale, refreshing: ${storeName}:${key}`);
      return await fetchWithNetworkFirst(url, storeName, key, options, ttl);
    }

    return await getCachedData<T>(storeName, key);
  } catch (error) {
    console.error('Error refreshing cache:', error);
    return await getCachedData<T>(storeName, key);
  }
}

/**
 * Cache with optimistic update
 * Update cache immediately, then sync with server
 */
export async function cacheWithOptimisticUpdate<T = any>(
  storeName: ObjectStoreName,
  key: string,
  optimisticData: T,
  syncFn: () => Promise<T>,
  ttl?: number
): Promise<T> {
  try {
    // Update cache immediately with optimistic data
    await cacheApiResponse(storeName, key, optimisticData, ttl);

    // Sync with server
    if (isOnline()) {
      try {
        const serverData = await syncFn();
        await cacheApiResponse(storeName, key, serverData, ttl);
        return serverData;
      } catch (error) {
        console.error('Server sync failed, keeping optimistic update:', error);
        return optimisticData;
      }
    }

    return optimisticData;
  } catch (error) {
    console.error('Error with optimistic update:', error);
    throw error;
  }
}
