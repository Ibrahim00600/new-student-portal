import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CachedData {
  data: unknown;
  timestamp: number;
  expiresIn: number; // in milliseconds
}

interface CacheState {
  cache: Record<string, CachedData>;
  setCache: (key: string, data: unknown, expiresIn?: number) => void;
  getCache: (key: string) => unknown | null;
  clearCache: (key?: string) => void;
  isCacheValid: (key: string) => boolean;
}

const DEFAULT_CACHE_TIME = 4 * 60 * 1000; // 4 minutes

export const useCacheStore = create<CacheState>()(
  persist(
    (set, get) => ({
      cache: {},
      setCache: (key, data, expiresIn = DEFAULT_CACHE_TIME) =>
        set((state) => ({
          cache: {
            ...state.cache,
            [key]: {
              data,
              timestamp: Date.now(),
              expiresIn,
            },
          },
        })),
      getCache: (key) => {
        const cached = get().cache[key];
        if (!cached) return null;

        const isValid = Date.now() - cached.timestamp < cached.expiresIn;
        if (!isValid) {
          // Remove expired cache
          set((state) => {
            const newCache = { ...state.cache };
            delete newCache[key];
            return { cache: newCache };
          });
          return null;
        }

        return cached.data;
      },
      isCacheValid: (key) => {
        const cached = get().cache[key];
        if (!cached) return false;
        return Date.now() - cached.timestamp < cached.expiresIn;
      },
      clearCache: (key) =>
        set((state) => {
          if (key) {
            const newCache = { ...state.cache };
            delete newCache[key];
            return { cache: newCache };
          }
          return { cache: {} };
        }),
    }),
    {
      name: 'cache-storage',
    }
  )
);
