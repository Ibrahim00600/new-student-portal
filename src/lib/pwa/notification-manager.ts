/**
 * Notification Manager for Cosmopolitan Student Portal
 * Handles push notification subscriptions and local notifications
 */

import {
  NotificationType,
  NotificationPayload,
  PushSubscriptionData,
  NOTIFICATION_CONFIGS,
  NotificationPermissionStatus,
} from './notification-types';

/**
 * VAPID public key for web push (to be generated)
 * Generate using: npx web-push generate-vapid-keys
 */
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';

/**
 * Check if push notifications are supported in the browser
 */
export function isPushNotificationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

/**
 * Request notification permission from the user
 */
export async function requestPermission(): Promise<NotificationPermissionStatus> {
  if (!isPushNotificationSupported()) {
    console.warn('Push notifications are not supported in this browser');
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    console.log('Notification permission:', permission);
    return permission as NotificationPermissionStatus;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return 'denied';
  }
}

/**
 * Get current notification permission status
 */
export function getPermissionStatus(): NotificationPermissionStatus {
  if (!isPushNotificationSupported()) return 'denied';
  return Notification.permission as NotificationPermissionStatus;
}

/**
 * Convert URL-safe base64 string to Uint8Array
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Subscribe to push notifications
 */
export async function subscribe(): Promise<PushSubscriptionData | null> {
  if (!isPushNotificationSupported()) {
    throw new Error('Push notifications are not supported');
  }

  try {
    // Get service worker registration
    const registration = await navigator.serviceWorker.ready;

    // Check if already subscribed
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      // Subscribe to push notifications
      if (!VAPID_PUBLIC_KEY) {
        throw new Error('VAPID public key is not configured');
      }

      const convertedVapidKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);

      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey,
      });

      console.log('Successfully subscribed to push notifications');
    }

    // Convert subscription to JSON format
    const subscriptionJson = subscription.toJSON();

    return {
      endpoint: subscriptionJson.endpoint || '',
      keys: {
        p256dh: subscriptionJson.keys?.p256dh || '',
        auth: subscriptionJson.keys?.auth || '',
      },
    };
  } catch (error) {
    console.error('Error subscribing to push notifications:', error);
    throw error;
  }
}

/**
 * Unsubscribe from push notifications
 */
export async function unsubscribe(): Promise<boolean> {
  if (!isPushNotificationSupported()) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      const result = await subscription.unsubscribe();
      console.log('Successfully unsubscribed from push notifications');
      return result;
    }

    return true;
  } catch (error) {
    console.error('Error unsubscribing from push notifications:', error);
    return false;
  }
}

/**
 * Get current push subscription
 */
export async function getSubscription(): Promise<PushSubscriptionData | null> {
  if (!isPushNotificationSupported()) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      return null;
    }

    const subscriptionJson = subscription.toJSON();

    return {
      endpoint: subscriptionJson.endpoint || '',
      keys: {
        p256dh: subscriptionJson.keys?.p256dh || '',
        auth: subscriptionJson.keys?.auth || '',
      },
    };
  } catch (error) {
    console.error('Error getting push subscription:', error);
    return null;
  }
}

/**
 * Send a local notification (not push)
 */
export async function sendLocalNotification(
  type: NotificationType,
  data: Partial<NotificationPayload>
): Promise<void> {
  if (!isPushNotificationSupported()) {
    console.warn('Notifications are not supported');
    return;
  }

  if (getPermissionStatus() !== 'granted') {
    console.warn('Notification permission not granted');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const config = NOTIFICATION_CONFIGS[type];

    const notificationOptions: NotificationOptions = {
      body: data.body || '',
      icon: data.icon || config.icon || '/icons/icon-192x192.png',
      badge: data.badge || config.badge || '/icons/badge-96x96.png',
      tag: data.tag || type,
      requireInteraction: data.requireInteraction ?? config.requireInteraction ?? false,
      data: {
        type,
        ...data.data,
      },
      actions: data.actions || config.actions || [],
    };

    await registration.showNotification(data.title || 'Cosmopolitan Portal', notificationOptions);
    console.log('Local notification sent:', type);
  } catch (error) {
    console.error('Error sending local notification:', error);
  }
}

/**
 * Test notification - sends a sample notification
 */
export async function sendTestNotification(): Promise<void> {
  await sendLocalNotification(NotificationType.SYSTEM_ANNOUNCEMENT, {
    title: 'Test Notification',
    body: 'This is a test notification from Cosmopolitan Student Portal',
    requireInteraction: false,
  });
}

/**
 * Save push subscription to server
 */
export async function savePushSubscription(
  subscription: PushSubscriptionData,
  studentId: string
): Promise<boolean> {
  try {
    const response = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        subscription,
        studentId,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to save push subscription');
    }

    console.log('Push subscription saved successfully');
    return true;
  } catch (error) {
    console.error('Error saving push subscription:', error);
    return false;
  }
}

/**
 * Delete push subscription from server
 */
export async function deletePushSubscription(studentId: string): Promise<boolean> {
  try {
    const response = await fetch('/api/push/subscribe', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ studentId }),
    });

    if (!response.ok) {
      throw new Error('Failed to delete push subscription');
    }

    console.log('Push subscription deleted successfully');
    return true;
  } catch (error) {
    console.error('Error deleting push subscription:', error);
    return false;
  }
}

/**
 * Initialize push notifications
 * Requests permission and subscribes if granted
 */
export async function initializePushNotifications(
  studentId: string
): Promise<PushSubscriptionData | null> {
  try {
    // Check if supported
    if (!isPushNotificationSupported()) {
      console.warn('Push notifications not supported');
      return null;
    }

    // Request permission
    const permission = await requestPermission();
    if (permission !== 'granted') {
      console.log('Notification permission not granted');
      return null;
    }

    // Subscribe
    const subscription = await subscribe();
    if (!subscription) {
      console.error('Failed to create push subscription');
      return null;
    }

    // Save to server
    const saved = await savePushSubscription(subscription, studentId);
    if (!saved) {
      console.error('Failed to save push subscription to server');
      return null;
    }

    console.log('Push notifications initialized successfully');
    return subscription;
  } catch (error) {
    console.error('Error initializing push notifications:', error);
    return null;
  }
}
