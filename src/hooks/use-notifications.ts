/**
 * useNotifications Hook
 * Custom hook for managing push notifications
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  isPushNotificationSupported,
  requestPermission,
  getPermissionStatus,
  subscribe,
  unsubscribe,
  getSubscription,
  sendTestNotification,
  savePushSubscription,
  deletePushSubscription,
  initializePushNotifications,
} from '@/lib/pwa/notification-manager';
import { NotificationPermissionStatus, PushSubscriptionData } from '@/lib/pwa/notification-types';

interface UseNotificationsReturn {
  isSupported: boolean;
  permission: NotificationPermissionStatus;
  isSubscribed: boolean;
  subscription: PushSubscriptionData | null;
  isLoading: boolean;
  error: string | null;
  requestPermission: () => Promise<NotificationPermissionStatus>;
  subscribe: (studentId: string) => Promise<boolean>;
  unsubscribe: (studentId: string) => Promise<boolean>;
  sendTestNotification: () => Promise<void>;
  checkPermission: () => NotificationPermissionStatus;
  initialize: (studentId: string) => Promise<boolean>;
}

/**
 * Custom hook for managing push notifications
 */
export function useNotifications(): UseNotificationsReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermissionStatus>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscription, setSubscription] = useState<PushSubscriptionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if push notifications are supported
  useEffect(() => {
    const supported = isPushNotificationSupported();
    setIsSupported(supported);

    if (supported) {
      const currentPermission = getPermissionStatus();
      setPermission(currentPermission);
    }

    setIsLoading(false);
  }, []);

  // Check subscription status
  useEffect(() => {
    if (!isSupported) return;

    const checkSubscription = async () => {
      try {
        const currentSubscription = await getSubscription();
        setSubscription(currentSubscription);
        setIsSubscribed(!!currentSubscription);
      } catch (err) {
        console.error('Error checking subscription:', err);
      }
    };

    checkSubscription();
  }, [isSupported, permission]);

  // Request notification permission
  const handleRequestPermission = useCallback(async (): Promise<NotificationPermissionStatus> => {
    setIsLoading(true);
    setError(null);

    try {
      const newPermission = await requestPermission();
      setPermission(newPermission);
      return newPermission;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to request permission';
      setError(errorMsg);
      return 'denied';
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Subscribe to push notifications
  const handleSubscribe = useCallback(
    async (studentId: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        // Check permission first
        if (permission !== 'granted') {
          const newPermission = await requestPermission();
          setPermission(newPermission);

          if (newPermission !== 'granted') {
            throw new Error('Notification permission not granted');
          }
        }

        // Create subscription
        const newSubscription = await subscribe();
        if (!newSubscription) {
          throw new Error('Failed to create subscription');
        }

        // Save to server
        const saved = await savePushSubscription(newSubscription, studentId);
        if (!saved) {
          throw new Error('Failed to save subscription to server');
        }

        setSubscription(newSubscription);
        setIsSubscribed(true);
        return true;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to subscribe';
        setError(errorMsg);
        console.error('Subscription error:', err);
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [permission]
  );

  // Unsubscribe from push notifications
  const handleUnsubscribe = useCallback(async (studentId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Unsubscribe from push manager
      const unsubscribed = await unsubscribe();
      if (!unsubscribed) {
        throw new Error('Failed to unsubscribe from push manager');
      }

      // Delete from server
      const deleted = await deletePushSubscription(studentId);
      if (!deleted) {
        console.warn('Failed to delete subscription from server, but local unsubscribe succeeded');
      }

      setSubscription(null);
      setIsSubscribed(false);
      return true;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to unsubscribe';
      setError(errorMsg);
      console.error('Unsubscribe error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Check current permission status
  const checkPermission = useCallback((): NotificationPermissionStatus => {
    const currentPermission = getPermissionStatus();
    setPermission(currentPermission);
    return currentPermission;
  }, []);

  // Initialize push notifications (request permission + subscribe)
  const initialize = useCallback(async (studentId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const newSubscription = await initializePushNotifications(studentId);
      if (newSubscription) {
        setSubscription(newSubscription);
        setIsSubscribed(true);
        setPermission('granted');
        return true;
      }
      return false;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to initialize notifications';
      setError(errorMsg);
      console.error('Initialize error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isSupported,
    permission,
    isSubscribed,
    subscription,
    isLoading,
    error,
    requestPermission: handleRequestPermission,
    subscribe: handleSubscribe,
    unsubscribe: handleUnsubscribe,
    sendTestNotification,
    checkPermission,
    initialize,
  };
}
