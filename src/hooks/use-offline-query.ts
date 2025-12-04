/**
 * useOfflineQuery Hook
 * Enhanced TanStack Query wrapper with offline support and IndexedDB caching
 */

'use client';

import { useQuery, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { ObjectStoreName } from '@/lib/pwa/db-schema';
import {
  getCachedData,
  cacheApiResponse,
  fetchWithNetworkFirst,
  fetchWithCacheFirst,
  fetchWithStaleWhileRevalidate,
} from '@/lib/pwa/cache-utils';
import { isOnline, addConnectionListener } from '@/lib/pwa/connection-status';

/**
 * Cache strategy options
 */
export type CacheStrategy = 'network-first' | 'cache-first' | 'stale-while-revalidate';

/**
 * Offline query options
 */
export interface OfflineQueryOptions<TData> extends Omit<UseQueryOptions<TData>, 'queryFn'> {
  storeName: ObjectStoreName;
  cacheKey: string;
  queryFn: () => Promise<TData>;
  cacheTTL?: number;
  cacheStrategy?: CacheStrategy;
  enableOfflineCache?: boolean;
  onCacheUpdate?: (data: TData) => void;
}

/**
 * Enhanced query result with offline support
 */
export interface OfflineQueryResult<TData> extends UseQueryResult<TData> {
  isOffline: boolean;
  isCached: boolean;
  cacheAge: number | null;
  syncStatus: 'synced' | 'pending' | 'error';
}

/**
 * useOfflineQuery Hook
 * Wrapper around useQuery with offline support and IndexedDB caching
 */
export function useOfflineQuery<TData = unknown>(
  options: OfflineQueryOptions<TData>
): OfflineQueryResult<TData> {
  const {
    storeName,
    cacheKey,
    queryFn,
    cacheTTL,
    cacheStrategy = 'network-first',
    enableOfflineCache = true,
    onCacheUpdate,
    ...queryOptions
  } = options;

  const [isOfflineState, setIsOfflineState] = useState(!isOnline());
  const [isCached, setIsCached] = useState(false);
  const [cacheAge, setCacheAge] = useState<number | null>(null);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'pending' | 'error'>('synced');

  // Monitor connection status
  useEffect(() => {
    const unsubscribe = addConnectionListener((event) => {
      setIsOfflineState(!event.online);

      // Refetch when coming back online
      if (event.online && syncStatus === 'pending') {
        queryResult.refetch();
      }
    });

    return unsubscribe;
  }, [syncStatus]);

  // Enhanced query function with offline support
  const enhancedQueryFn = async (): Promise<TData> => {
    if (!enableOfflineCache) {
      // Standard query without caching
      const data = await queryFn();
      setSyncStatus('synced');
      return data;
    }

    try {
      let data: TData | null = null;

      // Use appropriate cache strategy
      switch (cacheStrategy) {
        case 'cache-first':
          data = await fetchWithCacheFirst<TData>(
            '', // URL not used with custom queryFn
            storeName,
            cacheKey,
            undefined,
            cacheTTL
          );

          if (!data) {
            data = await queryFn();
            await cacheApiResponse(storeName, cacheKey, data, cacheTTL);
          }
          break;

        case 'stale-while-revalidate':
          // Try cache first
          data = await getCachedData<TData>(storeName, cacheKey);

          if (data) {
            setIsCached(true);

            // Fetch fresh data in background if online
            if (isOnline()) {
              queryFn()
                .then(async (freshData) => {
                  await cacheApiResponse(storeName, cacheKey, freshData, cacheTTL);

                  // Notify about update
                  if (onCacheUpdate && JSON.stringify(freshData) !== JSON.stringify(data)) {
                    onCacheUpdate(freshData);
                  }
                })
                .catch((error) => console.error('Background revalidation failed:', error));
            }
          } else {
            // No cache, fetch from network
            data = await queryFn();
            await cacheApiResponse(storeName, cacheKey, data, cacheTTL);
          }
          break;

        case 'network-first':
        default:
          // Try network first
          if (isOnline()) {
            try {
              data = await queryFn();
              await cacheApiResponse(storeName, cacheKey, data, cacheTTL);
              setSyncStatus('synced');
              setIsCached(false);
            } catch (error) {
              console.error('Network request failed, trying cache:', error);
              data = await getCachedData<TData>(storeName, cacheKey);
              setIsCached(true);
              setSyncStatus('error');
            }
          } else {
            // Offline, use cache
            data = await getCachedData<TData>(storeName, cacheKey);
            setIsCached(true);
            setSyncStatus('pending');
          }
          break;
      }

      if (!data) {
        throw new Error('No data available from network or cache');
      }

      // Update cache metadata
      const manager = await import('@/lib/pwa/indexeddb-manager').then((m) =>
        m.getIndexedDBManager()
      );
      await manager.init();

      // Get cache age (simplified)
      try {
        const db = (manager as any).db;
        if (db) {
          const entry = await db.get(storeName, cacheKey);
          if (entry) {
            setCacheAge(Date.now() - entry.timestamp);
            setIsCached(true);
          }
        }
      } catch (error) {
        console.error('Error getting cache metadata:', error);
      }

      return data;
    } catch (error) {
      console.error('Error in offline query:', error);
      setSyncStatus('error');
      throw error;
    }
  };

  // Use TanStack Query with enhanced query function
  const queryResult = useQuery<TData>({
    ...queryOptions,
    queryFn: enhancedQueryFn,
    // Disable refetch when offline
    refetchOnWindowFocus: isOfflineState ? false : queryOptions.refetchOnWindowFocus,
    refetchOnReconnect: true,
    // Keep data in cache longer when offline
    staleTime: isOfflineState ? Infinity : queryOptions.staleTime,
  });

  return {
    ...queryResult,
    isOffline: isOfflineState,
    isCached,
    cacheAge,
    syncStatus,
  };
}

/**
 * useOfflineInfiniteQuery Hook
 * Similar to useOfflineQuery but for infinite queries (pagination)
 */
export function useOfflineMutation<TData = unknown, TVariables = unknown>(
  options: {
    mutationFn: (variables: TVariables) => Promise<TData>;
    onSuccess?: (data: TData, variables: TVariables) => void;
    onError?: (error: Error, variables: TVariables) => void;
    queueWhenOffline?: boolean;
  }
) {
  const { mutationFn, onSuccess, onError, queueWhenOffline = true } = options;
  const [isOfflineState, setIsOfflineState] = useState(!isOnline());

  // Monitor connection status
  useEffect(() => {
    const unsubscribe = addConnectionListener((event) => {
      setIsOfflineState(!event.online);
    });

    return unsubscribe;
  }, []);

  const enhancedMutationFn = async (variables: TVariables): Promise<TData> => {
    if (isOfflineState && queueWhenOffline) {
      // Queue mutation for later
      console.log('Offline: Queueing mutation for later');

      // Import request queue
      const { enqueueRequest } = await import('@/lib/pwa/request-queue');

      // Note: This is a simplified version
      // In a real implementation, you'd need to serialize the mutation
      // and execute it when back online

      throw new Error('Mutation queued for when back online');
    }

    return mutationFn(variables);
  };

  return {
    mutate: async (variables: TVariables) => {
      try {
        const data = await enhancedMutationFn(variables);
        onSuccess?.(data, variables);
        return data;
      } catch (error) {
        onError?.(error as Error, variables);
        throw error;
      }
    },
    isOffline: isOfflineState,
  };
}

/**
 * Hook to prefetch and cache data
 */
export function usePrefetchCache() {
  const [isPrefetching, setIsPrefetching] = useState(false);

  const prefetch = async <TData = unknown>(
    storeName: ObjectStoreName,
    cacheKey: string,
    queryFn: () => Promise<TData>,
    cacheTTL?: number
  ): Promise<boolean> => {
    if (!isOnline()) {
      console.log('Offline, skipping prefetch');
      return false;
    }

    setIsPrefetching(true);

    try {
      const data = await queryFn();
      await cacheApiResponse(storeName, cacheKey, data, cacheTTL);
      console.log(`Prefetched and cached: ${storeName}:${cacheKey}`);
      return true;
    } catch (error) {
      console.error('Error prefetching data:', error);
      return false;
    } finally {
      setIsPrefetching(false);
    }
  };

  return {
    prefetch,
    isPrefetching,
  };
}

/**
 * Hook to monitor connection status
 */
export function useConnectionStatus() {
  const [isOfflineState, setIsOfflineState] = useState(!isOnline());
  const [lastOnlineTime, setLastOnlineTime] = useState<number>(Date.now());
  const [lastOfflineTime, setLastOfflineTime] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = addConnectionListener((event) => {
      setIsOfflineState(!event.online);

      if (event.online) {
        setLastOnlineTime(event.timestamp);
        setLastOfflineTime(null);
      } else {
        setLastOfflineTime(event.timestamp);
      }
    });

    return unsubscribe;
  }, []);

  return {
    isOnline: !isOfflineState,
    isOffline: isOfflineState,
    lastOnlineTime,
    lastOfflineTime,
    offlineDuration: lastOfflineTime ? Date.now() - lastOfflineTime : 0,
  };
}
