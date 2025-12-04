/**
 * IndexedDB Manager for Cosmopolitan Student Portal
 * Provides CRUD operations for caching data
 */

'use client';

import { openDB, IDBPDatabase, DBSchema } from 'idb';
import {
  DB_NAME,
  DB_VERSION,
  OBJECT_STORES,
  ObjectStoreName,
  CacheEntry,
  upgradeDatabase,
  getStoreTTL,
  isExpired,
  calculateExpiresAt,
  DEFAULT_TTL,
} from './db-schema';

/**
 * Database schema interface
 */
interface CacheDB extends DBSchema {
  [key: string]: {
    key: string;
    value: CacheEntry;
    indexes: {
      timestamp: number;
      expiresAt: number;
    };
  };
}

/**
 * IndexedDB Manager Class
 */
class IndexedDBManager {
  private db: IDBPDatabase<CacheDB> | null = null;
  private initPromise: Promise<void> | null = null;

  /**
   * Initialize the database
   */
  async init(): Promise<void> {
    if (this.db) return;

    // If already initializing, wait for it
    if (this.initPromise) {
      await this.initPromise;
      return;
    }

    this.initPromise = this._initDatabase();
    await this.initPromise;
    this.initPromise = null;
  }

  /**
   * Internal database initialization
   */
  private async _initDatabase(): Promise<void> {
    try {
      this.db = await openDB<CacheDB>(DB_NAME, DB_VERSION, {
        upgrade(db, oldVersion, newVersion) {
          upgradeDatabase(db as unknown as IDBDatabase, oldVersion, newVersion);
        },
      });

      console.log('IndexedDB initialized successfully');
    } catch (error) {
      console.error('Error initializing IndexedDB:', error);
      throw error;
    }
  }

  /**
   * Ensure database is initialized
   */
  private async ensureDB(): Promise<IDBPDatabase<CacheDB>> {
    await this.init();
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db;
  }

  /**
   * Get item from store
   */
  async get<T = any>(storeName: ObjectStoreName, key: string): Promise<T | null> {
    try {
      const db = await this.ensureDB();
      const entry = await db.get(storeName, key);

      if (!entry) {
        return null;
      }

      // Check if expired
      const ttl = getStoreTTL(storeName);
      if (isExpired(entry.timestamp, ttl)) {
        console.log(`Cache expired for ${storeName}:${key}`);
        await this.delete(storeName, key);
        return null;
      }

      return entry.data as T;
    } catch (error) {
      console.error(`Error getting ${storeName}:${key}:`, error);
      return null;
    }
  }

  /**
   * Set item in store with optional TTL
   */
  async set<T = any>(
    storeName: ObjectStoreName,
    key: string,
    data: T,
    ttl?: number
  ): Promise<void> {
    try {
      const db = await this.ensureDB();
      const actualTTL = ttl ?? getStoreTTL(storeName);
      const timestamp = Date.now();
      const expiresAt = calculateExpiresAt(actualTTL);

      const entry: CacheEntry<T> = {
        key,
        data,
        timestamp,
        expiresAt,
      };

      await db.put(storeName, entry as any);
      console.log(`Cached ${storeName}:${key} (TTL: ${actualTTL}ms)`);
    } catch (error) {
      console.error(`Error setting ${storeName}:${key}:`, error);
      throw error;
    }
  }

  /**
   * Delete item from store
   */
  async delete(storeName: ObjectStoreName, key: string): Promise<void> {
    try {
      const db = await this.ensureDB();
      await db.delete(storeName, key);
      console.log(`Deleted ${storeName}:${key}`);
    } catch (error) {
      console.error(`Error deleting ${storeName}:${key}:`, error);
    }
  }

  /**
   * Get all items from store
   */
  async getAll<T = any>(storeName: ObjectStoreName): Promise<T[]> {
    try {
      const db = await this.ensureDB();
      const entries = await db.getAll(storeName);
      const ttl = getStoreTTL(storeName);

      // Filter out expired entries
      const validEntries: T[] = [];
      const expiredKeys: string[] = [];

      for (const entry of entries) {
        if (isExpired(entry.timestamp, ttl)) {
          expiredKeys.push(entry.key);
        } else {
          validEntries.push(entry.data as T);
        }
      }

      // Delete expired entries
      if (expiredKeys.length > 0) {
        console.log(`Removing ${expiredKeys.length} expired entries from ${storeName}`);
        await Promise.all(expiredKeys.map((key) => this.delete(storeName, key)));
      }

      return validEntries;
    } catch (error) {
      console.error(`Error getting all from ${storeName}:`, error);
      return [];
    }
  }

  /**
   * Clear all items from a store
   */
  async clear(storeName: ObjectStoreName): Promise<void> {
    try {
      const db = await this.ensureDB();
      await db.clear(storeName);
      console.log(`Cleared store: ${storeName}`);
    } catch (error) {
      console.error(`Error clearing ${storeName}:`, error);
    }
  }

  /**
   * Clear all stores
   */
  async clearAll(): Promise<void> {
    try {
      const db = await this.ensureDB();
      const stores = Object.values(OBJECT_STORES);

      await Promise.all(stores.map((store) => db.clear(store)));
      console.log('Cleared all IndexedDB stores');
    } catch (error) {
      console.error('Error clearing all stores:', error);
    }
  }

  /**
   * Check if key exists in store
   */
  async has(storeName: ObjectStoreName, key: string): Promise<boolean> {
    try {
      const db = await this.ensureDB();
      const entry = await db.get(storeName, key);

      if (!entry) {
        return false;
      }

      // Check if expired
      const ttl = getStoreTTL(storeName);
      if (isExpired(entry.timestamp, ttl)) {
        await this.delete(storeName, key);
        return false;
      }

      return true;
    } catch (error) {
      console.error(`Error checking ${storeName}:${key}:`, error);
      return false;
    }
  }

  /**
   * Get all keys from store
   */
  async keys(storeName: ObjectStoreName): Promise<string[]> {
    try {
      const db = await this.ensureDB();
      return await db.getAllKeys(storeName);
    } catch (error) {
      console.error(`Error getting keys from ${storeName}:`, error);
      return [];
    }
  }

  /**
   * Get store size (number of items)
   */
  async size(storeName: ObjectStoreName): Promise<number> {
    try {
      const db = await this.ensureDB();
      return await db.count(storeName);
    } catch (error) {
      console.error(`Error getting size of ${storeName}:`, error);
      return 0;
    }
  }

  /**
   * Clear expired entries from a store
   */
  async clearExpired(storeName: ObjectStoreName): Promise<number> {
    try {
      const db = await this.ensureDB();
      const entries = await db.getAll(storeName);
      const ttl = getStoreTTL(storeName);
      const expiredKeys: string[] = [];

      for (const entry of entries) {
        if (isExpired(entry.timestamp, ttl)) {
          expiredKeys.push(entry.key);
        }
      }

      if (expiredKeys.length > 0) {
        await Promise.all(expiredKeys.map((key) => this.delete(storeName, key)));
        console.log(`Cleared ${expiredKeys.length} expired entries from ${storeName}`);
      }

      return expiredKeys.length;
    } catch (error) {
      console.error(`Error clearing expired from ${storeName}:`, error);
      return 0;
    }
  }

  /**
   * Clear expired entries from all stores
   */
  async clearAllExpired(): Promise<number> {
    try {
      const stores = Object.values(OBJECT_STORES);
      const results = await Promise.all(stores.map((store) => this.clearExpired(store)));
      const totalCleared = results.reduce((sum, count) => sum + count, 0);
      console.log(`Cleared ${totalCleared} expired entries from all stores`);
      return totalCleared;
    } catch (error) {
      console.error('Error clearing all expired entries:', error);
      return 0;
    }
  }

  /**
   * Get database statistics
   */
  async getStats(): Promise<Record<string, number>> {
    try {
      const stores = Object.values(OBJECT_STORES);
      const stats: Record<string, number> = {};

      await Promise.all(
        stores.map(async (store) => {
          stats[store] = await this.size(store);
        })
      );

      return stats;
    } catch (error) {
      console.error('Error getting database stats:', error);
      return {};
    }
  }

  /**
   * Export all data (for backup or debugging)
   */
  async exportData(): Promise<Record<string, any[]>> {
    try {
      const stores = Object.values(OBJECT_STORES);
      const data: Record<string, any[]> = {};

      await Promise.all(
        stores.map(async (store) => {
          const db = await this.ensureDB();
          data[store] = await db.getAll(store);
        })
      );

      return data;
    } catch (error) {
      console.error('Error exporting data:', error);
      return {};
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
      console.log('IndexedDB connection closed');
    }
  }
}

// Singleton instance
let indexedDBManager: IndexedDBManager | null = null;

/**
 * Get IndexedDB manager instance
 */
export function getIndexedDBManager(): IndexedDBManager {
  if (!indexedDBManager) {
    indexedDBManager = new IndexedDBManager();
  }
  return indexedDBManager;
}

// Export convenience functions

export async function getCache<T = any>(
  storeName: ObjectStoreName,
  key: string
): Promise<T | null> {
  const manager = getIndexedDBManager();
  return manager.get<T>(storeName, key);
}

export async function setCache<T = any>(
  storeName: ObjectStoreName,
  key: string,
  data: T,
  ttl?: number
): Promise<void> {
  const manager = getIndexedDBManager();
  return manager.set(storeName, key, data, ttl);
}

export async function deleteCache(storeName: ObjectStoreName, key: string): Promise<void> {
  const manager = getIndexedDBManager();
  return manager.delete(storeName, key);
}

export async function getAllCache<T = any>(storeName: ObjectStoreName): Promise<T[]> {
  const manager = getIndexedDBManager();
  return manager.getAll<T>(storeName);
}

export async function clearCache(storeName: ObjectStoreName): Promise<void> {
  const manager = getIndexedDBManager();
  return manager.clear(storeName);
}

export async function clearAllCache(): Promise<void> {
  const manager = getIndexedDBManager();
  return manager.clearAll();
}

export async function clearExpiredCache(): Promise<number> {
  const manager = getIndexedDBManager();
  return manager.clearAllExpired();
}

export async function getCacheStats(): Promise<Record<string, number>> {
  const manager = getIndexedDBManager();
  return manager.getStats();
}
