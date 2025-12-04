/**
 * Connection Status Detector
 * Detects and monitors online/offline status
 */

'use client';

/**
 * Check if currently online
 */
export function isOnline(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return true; // Assume online on server
  }
  return navigator.onLine;
}

/**
 * Check if currently offline
 */
export function isOffline(): boolean {
  return !isOnline();
}

/**
 * Connection change event
 */
export type ConnectionChangeEvent = {
  online: boolean;
  timestamp: number;
};

/**
 * Connection status listener callback
 */
export type ConnectionStatusListener = (event: ConnectionChangeEvent) => void;

/**
 * Connection Status Manager
 */
class ConnectionStatusManager {
  private listeners: Set<ConnectionStatusListener> = new Set();
  private isListening = false;

  /**
   * Add a listener for connection changes
   */
  public addListener(listener: ConnectionStatusListener): () => void {
    this.listeners.add(listener);
    this.startListening();

    // Return unsubscribe function
    return () => {
      this.removeListener(listener);
    };
  }

  /**
   * Remove a listener
   */
  public removeListener(listener: ConnectionStatusListener): void {
    this.listeners.delete(listener);
    if (this.listeners.size === 0) {
      this.stopListening();
    }
  }

  /**
   * Start listening to connection events
   */
  private startListening(): void {
    if (this.isListening || typeof window === 'undefined') return;

    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
    this.isListening = true;

    console.log('Connection status monitoring started');
  }

  /**
   * Stop listening to connection events
   */
  private stopListening(): void {
    if (!this.isListening || typeof window === 'undefined') return;

    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    this.isListening = false;

    console.log('Connection status monitoring stopped');
  }

  /**
   * Handle online event
   */
  private handleOnline = (): void => {
    console.log('Connection restored - Online');
    this.notifyListeners({
      online: true,
      timestamp: Date.now(),
    });
  };

  /**
   * Handle offline event
   */
  private handleOffline = (): void => {
    console.log('Connection lost - Offline');
    this.notifyListeners({
      online: false,
      timestamp: Date.now(),
    });
  };

  /**
   * Notify all listeners of connection change
   */
  private notifyListeners(event: ConnectionChangeEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        console.error('Error in connection status listener:', error);
      }
    });
  }

  /**
   * Get current connection status
   */
  public getStatus(): ConnectionChangeEvent {
    return {
      online: isOnline(),
      timestamp: Date.now(),
    };
  }

  /**
   * Cleanup all listeners
   */
  public cleanup(): void {
    this.listeners.clear();
    this.stopListening();
  }
}

// Singleton instance
let connectionStatusManager: ConnectionStatusManager | null = null;

/**
 * Get connection status manager instance
 */
export function getConnectionStatusManager(): ConnectionStatusManager {
  if (!connectionStatusManager) {
    connectionStatusManager = new ConnectionStatusManager();
  }
  return connectionStatusManager;
}

/**
 * Add a connection status listener
 */
export function addConnectionListener(listener: ConnectionStatusListener): () => void {
  const manager = getConnectionStatusManager();
  return manager.addListener(listener);
}

/**
 * Remove a connection status listener
 */
export function removeConnectionListener(listener: ConnectionStatusListener): void {
  const manager = getConnectionStatusManager();
  manager.removeListener(listener);
}

/**
 * Get current connection status
 */
export function getConnectionStatus(): ConnectionChangeEvent {
  const manager = getConnectionStatusManager();
  return manager.getStatus();
}

/**
 * Wait for online connection
 * Resolves immediately if already online
 */
export function waitForOnline(timeoutMs?: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (isOnline()) {
      resolve(true);
      return;
    }

    let timeoutId: NodeJS.Timeout | null = null;
    let unsubscribe: (() => void) | null = null;

    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (unsubscribe) unsubscribe();
    };

    unsubscribe = addConnectionListener((event) => {
      if (event.online) {
        cleanup();
        resolve(true);
      }
    });

    if (timeoutMs) {
      timeoutId = setTimeout(() => {
        cleanup();
        resolve(false);
      }, timeoutMs);
    }
  });
}

/**
 * Execute function when online
 * If offline, waits for connection before executing
 */
export async function executeWhenOnline<T>(
  fn: () => Promise<T>,
  timeoutMs?: number
): Promise<T | null> {
  const online = await waitForOnline(timeoutMs);
  if (!online) {
    console.warn('Timeout waiting for online connection');
    return null;
  }

  try {
    return await fn();
  } catch (error) {
    console.error('Error executing function when online:', error);
    throw error;
  }
}

/**
 * Broadcast Channel for cross-tab connection status
 */
let connectionBroadcastChannel: BroadcastChannel | null = null;

/**
 * Create or get broadcast channel for connection status
 */
export function getConnectionBroadcastChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
    return null;
  }

  if (!connectionBroadcastChannel) {
    connectionBroadcastChannel = new BroadcastChannel('connection-status');

    // Listen to broadcasts from other tabs
    connectionBroadcastChannel.addEventListener('message', (event) => {
      console.log('Connection status broadcast received:', event.data);
    });
  }

  return connectionBroadcastChannel;
}

/**
 * Broadcast connection status to other tabs
 */
export function broadcastConnectionStatus(online: boolean): void {
  const channel = getConnectionBroadcastChannel();
  if (channel) {
    channel.postMessage({
      type: 'connection-status',
      online,
      timestamp: Date.now(),
    });
  }
}

/**
 * Setup connection status broadcasting
 */
export function setupConnectionBroadcasting(): () => void {
  const unsubscribe = addConnectionListener((event) => {
    broadcastConnectionStatus(event.online);
  });

  return unsubscribe;
}
