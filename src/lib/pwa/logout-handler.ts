/**
 * Logout Handler with Cache Cleanup
 * Clears all caches and unregisters push notifications on logout
 */

'use client';

import { clearAllCache } from './indexeddb-manager';
import { clearRequestQueue } from './request-queue';
import { unsubscribe as unsubscribePush, deletePushSubscription } from './notification-manager';

/**
 * Clear all PWA caches and data
 */
export async function clearPWAData(): Promise<void> {
  console.log('Clearing PWA data...');

  try {
    // Clear IndexedDB caches
    await clearAllCache();
    console.log('IndexedDB caches cleared');

    // Clear request queue
    await clearRequestQueue();
    console.log('Request queue cleared');

    // Clear localStorage (optional - be careful with this)
    // Only clear app-specific items, not all localStorage
    const keysToRemove = [
      'notification-settings',
      'pwa-settings',
      'last-sync-time',
      'offline-mode',
    ];
    keysToRemove.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error(`Error removing localStorage key ${key}:`, error);
      }
    });
    console.log('localStorage cleared');

    // Clear sessionStorage
    try {
      sessionStorage.clear();
      console.log('sessionStorage cleared');
    } catch (error) {
      console.error('Error clearing sessionStorage:', error);
    }

    console.log('PWA data cleared successfully');
  } catch (error) {
    console.error('Error clearing PWA data:', error);
    throw error;
  }
}

/**
 * Unregister push notifications
 */
export async function unregisterPushNotifications(studentId?: string): Promise<void> {
  console.log('Unregistering push notifications...');

  try {
    // Unsubscribe from push manager
    await unsubscribePush();
    console.log('Push subscription removed');

    // Delete subscription from server
    if (studentId) {
      await deletePushSubscription(studentId);
      console.log('Push subscription deleted from server');
    }
  } catch (error) {
    console.error('Error unregistering push notifications:', error);
    // Don't throw - allow logout to continue even if this fails
  }
}

/**
 * Clear service worker caches
 */
export async function clearServiceWorkerCaches(): Promise<void> {
  console.log('Clearing service worker caches...');

  if (typeof window === 'undefined' || !('caches' in window)) {
    console.log('Cache API not available');
    return;
  }

  try {
    const cacheNames = await caches.keys();
    console.log(`Found ${cacheNames.length} service worker caches`);

    await Promise.all(
      cacheNames.map(async (cacheName) => {
        await caches.delete(cacheName);
        console.log(`Deleted cache: ${cacheName}`);
      })
    );

    console.log('Service worker caches cleared');
  } catch (error) {
    console.error('Error clearing service worker caches:', error);
    // Don't throw - allow logout to continue
  }
}

/**
 * Complete logout with full cache cleanup
 */
export async function handleLogoutWithCleanup(studentId?: string): Promise<void> {
  console.log('Starting logout with cleanup...');

  try {
    // Clear all PWA data
    await clearPWAData();

    // Unregister push notifications
    await unregisterPushNotifications(studentId);

    // Clear service worker caches
    await clearServiceWorkerCaches();

    console.log('Logout cleanup completed successfully');
  } catch (error) {
    console.error('Error during logout cleanup:', error);
    // Don't throw - we want logout to succeed even if cleanup partially fails
  }
}

/**
 * API logout function (calls server + cleanup)
 */
export async function logout(studentId?: string): Promise<boolean> {
  try {
    // Perform cleanup before calling API
    await handleLogoutWithCleanup(studentId);

    // Call logout API
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Logout API call failed');
    }

    console.log('Logout successful');
    return true;
  } catch (error) {
    console.error('Error during logout:', error);
    // Even if API call fails, cleanup was done
    return false;
  }
}

/**
 * Soft logout - only clears client-side data, doesn't call API
 * Useful for when server is unreachable
 */
export async function softLogout(studentId?: string): Promise<void> {
  console.log('Performing soft logout...');
  await handleLogoutWithCleanup(studentId);
  console.log('Soft logout completed');
}

/**
 * Clear cache only (keep login state)
 */
export async function clearCacheOnly(): Promise<void> {
  console.log('Clearing cache only...');

  try {
    await clearAllCache();
    await clearServiceWorkerCaches();
    console.log('Cache cleared successfully');
  } catch (error) {
    console.error('Error clearing cache:', error);
    throw error;
  }
}

/**
 * Reset PWA to initial state
 * Clears everything including service worker registration
 */
export async function resetPWA(): Promise<void> {
  console.log('Resetting PWA...');

  try {
    // Clear all data
    await clearPWAData();
    await clearServiceWorkerCaches();

    // Unregister service worker
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map((registration) => {
          console.log('Unregistering service worker');
          return registration.unregister();
        })
      );
    }

    console.log('PWA reset completed');
  } catch (error) {
    console.error('Error resetting PWA:', error);
    throw error;
  }
}
