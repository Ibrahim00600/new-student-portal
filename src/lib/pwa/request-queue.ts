/**
 * Request Queue for Background Sync
 * Queues failed requests and retries them when back online
 */

'use client';

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { isOnline, addConnectionListener } from './connection-status';

/**
 * Queued request interface
 */
export interface QueuedRequest {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
  nextRetryTime?: number;
}

/**
 * Request queue database schema
 */
interface RequestQueueDB extends DBSchema {
  requests: {
    key: string;
    value: QueuedRequest;
    indexes: {
      timestamp: number;
      nextRetryTime: number;
    };
  };
}

const DB_NAME = 'cosmopolitan-request-queue';
const DB_VERSION = 1;
const STORE_NAME = 'requests';

/**
 * Request Queue Manager
 */
class RequestQueueManager {
  private db: IDBPDatabase<RequestQueueDB> | null = null;
  private isProcessing = false;
  private connectionUnsubscribe: (() => void) | null = null;

  /**
   * Initialize the database
   */
  async init(): Promise<void> {
    if (this.db) return;

    try {
      this.db = await openDB<RequestQueueDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('timestamp', 'timestamp');
            store.createIndex('nextRetryTime', 'nextRetryTime');
          }
        },
      });

      console.log('Request queue database initialized');

      // Setup connection listener to process queue when online
      this.setupConnectionListener();

      // Process queue if online
      if (isOnline()) {
        this.processQueue();
      }
    } catch (error) {
      console.error('Error initializing request queue database:', error);
    }
  }

  /**
   * Setup connection listener
   */
  private setupConnectionListener(): void {
    if (this.connectionUnsubscribe) return;

    this.connectionUnsubscribe = addConnectionListener((event) => {
      if (event.online) {
        console.log('Connection restored, processing request queue');
        this.processQueue();
      }
    });
  }

  /**
   * Add request to queue
   */
  async enqueue(request: Omit<QueuedRequest, 'id' | 'timestamp' | 'retryCount'>): Promise<string> {
    await this.init();
    if (!this.db) throw new Error('Database not initialized');

    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const queuedRequest: QueuedRequest = {
      ...request,
      id,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: request.maxRetries || 3,
    };

    try {
      await this.db.add(STORE_NAME, queuedRequest);
      console.log('Request added to queue:', id);
      return id;
    } catch (error) {
      console.error('Error adding request to queue:', error);
      throw error;
    }
  }

  /**
   * Remove request from queue
   */
  async dequeue(id: string): Promise<void> {
    await this.init();
    if (!this.db) return;

    try {
      await this.db.delete(STORE_NAME, id);
      console.log('Request removed from queue:', id);
    } catch (error) {
      console.error('Error removing request from queue:', error);
    }
  }

  /**
   * Get all queued requests
   */
  async getAll(): Promise<QueuedRequest[]> {
    await this.init();
    if (!this.db) return [];

    try {
      return await this.db.getAll(STORE_NAME);
    } catch (error) {
      console.error('Error getting queued requests:', error);
      return [];
    }
  }

  /**
   * Get queued requests ready for retry
   */
  async getReadyRequests(): Promise<QueuedRequest[]> {
    const requests = await this.getAll();
    const now = Date.now();

    return requests.filter((request) => {
      // Check if ready for retry
      if (request.nextRetryTime && request.nextRetryTime > now) {
        return false;
      }
      // Check if max retries exceeded
      if (request.retryCount >= request.maxRetries) {
        return false;
      }
      return true;
    });
  }

  /**
   * Update request retry count
   */
  async updateRetryCount(id: string, retryCount: number): Promise<void> {
    await this.init();
    if (!this.db) return;

    try {
      const request = await this.db.get(STORE_NAME, id);
      if (!request) return;

      // Calculate next retry time with exponential backoff
      const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 60000); // Max 1 minute
      request.retryCount = retryCount;
      request.nextRetryTime = Date.now() + backoffDelay;

      await this.db.put(STORE_NAME, request);
      console.log(`Request ${id} retry count updated to ${retryCount}, next retry in ${backoffDelay}ms`);
    } catch (error) {
      console.error('Error updating request retry count:', error);
    }
  }

  /**
   * Process the request queue
   */
  async processQueue(): Promise<void> {
    if (this.isProcessing) {
      console.log('Queue processing already in progress');
      return;
    }

    if (!isOnline()) {
      console.log('Offline, skipping queue processing');
      return;
    }

    this.isProcessing = true;

    try {
      const requests = await this.getReadyRequests();
      console.log(`Processing ${requests.length} queued requests`);

      for (const request of requests) {
        try {
          await this.retryRequest(request);
        } catch (error) {
          console.error(`Error retrying request ${request.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error processing queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Retry a single request
   */
  private async retryRequest(request: QueuedRequest): Promise<void> {
    console.log(`Retrying request ${request.id} (attempt ${request.retryCount + 1}/${request.maxRetries})`);

    try {
      const response = await fetch(request.url, {
        method: request.method,
        headers: request.headers,
        body: request.body,
      });

      if (response.ok) {
        console.log(`Request ${request.id} succeeded, removing from queue`);
        await this.dequeue(request.id);
      } else {
        console.warn(`Request ${request.id} failed with status ${response.status}`);
        await this.handleRetryFailure(request);
      }
    } catch (error) {
      console.error(`Request ${request.id} failed:`, error);
      await this.handleRetryFailure(request);
    }
  }

  /**
   * Handle retry failure
   */
  private async handleRetryFailure(request: QueuedRequest): Promise<void> {
    const newRetryCount = request.retryCount + 1;

    if (newRetryCount >= request.maxRetries) {
      console.warn(`Request ${request.id} exceeded max retries, removing from queue`);
      await this.dequeue(request.id);
    } else {
      console.log(`Request ${request.id} will be retried later`);
      await this.updateRetryCount(request.id, newRetryCount);
    }
  }

  /**
   * Clear all queued requests
   */
  async clear(): Promise<void> {
    await this.init();
    if (!this.db) return;

    try {
      await this.db.clear(STORE_NAME);
      console.log('Request queue cleared');
    } catch (error) {
      console.error('Error clearing request queue:', error);
    }
  }

  /**
   * Get queue size
   */
  async size(): Promise<number> {
    const requests = await this.getAll();
    return requests.length;
  }

  /**
   * Cleanup and close database
   */
  async cleanup(): Promise<void> {
    if (this.connectionUnsubscribe) {
      this.connectionUnsubscribe();
      this.connectionUnsubscribe = null;
    }

    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

// Singleton instance
let requestQueueManager: RequestQueueManager | null = null;

/**
 * Get request queue manager instance
 */
export function getRequestQueueManager(): RequestQueueManager {
  if (!requestQueueManager) {
    requestQueueManager = new RequestQueueManager();
  }
  return requestQueueManager;
}

/**
 * Add request to queue
 */
export async function enqueueRequest(
  url: string,
  options: RequestInit & { maxRetries?: number } = {}
): Promise<string> {
  const manager = getRequestQueueManager();

  const headers: Record<string, string> = {};
  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, value]) => {
        headers[key] = value;
      });
    } else {
      Object.assign(headers, options.headers);
    }
  }

  return manager.enqueue({
    url,
    method: options.method || 'GET',
    headers,
    body: options.body ? String(options.body) : undefined,
    maxRetries: options.maxRetries || 3,
  });
}

/**
 * Process the request queue
 */
export async function processRequestQueue(): Promise<void> {
  const manager = getRequestQueueManager();
  await manager.processQueue();
}

/**
 * Clear the request queue
 */
export async function clearRequestQueue(): Promise<void> {
  const manager = getRequestQueueManager();
  await manager.clear();
}

/**
 * Get request queue size
 */
export async function getRequestQueueSize(): Promise<number> {
  const manager = getRequestQueueManager();
  return manager.size();
}
