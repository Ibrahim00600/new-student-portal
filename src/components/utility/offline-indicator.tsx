'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Wifi } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface OfflineIndicatorProps {
  /**
   * Duration to show "Back online" message before hiding (milliseconds)
   * @default 3000
   */
  reconnectDisplayDuration?: number;

  /**
   * Custom message to display when offline
   * @default "You're offline. Check your internet connection."
   */
  offlineMessage?: string;

  /**
   * Custom message to display when back online
   * @default "You're back online!"
   */
  onlineMessage?: string;

  /**
   * Whether to show the "Back online" message
   * @default true
   */
  showReconnectMessage?: boolean;

  /**
   * Callback when connection status changes
   */
  onStatusChange?: (isOnline: boolean) => void;
}

/**
 * OfflineIndicator Component
 *
 * Detects and displays the user's online/offline status with smooth animations.
 *
 * Features:
 * - Detects online/offline status using navigator.onLine
 * - Listens to 'online' and 'offline' browser events
 * - Animated slide-in/slide-out transitions
 * - Shows "You're offline" banner when connection is lost
 * - Shows "Back online" message briefly before hiding
 * - Fixed positioning at top of screen with high z-index
 * - Fully responsive design
 * - Accessible with proper ARIA attributes
 * - Customizable messages and behavior
 *
 * Usage:
 * ```tsx
 * <OfflineIndicator />
 * ```
 *
 * With custom configuration:
 * ```tsx
 * <OfflineIndicator
 *   reconnectDisplayDuration={5000}
 *   offlineMessage="No internet connection"
 *   showReconnectMessage={true}
 *   onStatusChange={(isOnline) => console.log('Online:', isOnline)}
 * />
 * ```
 */
export function OfflineIndicator({
  reconnectDisplayDuration = 3000,
  offlineMessage = "You're offline. Check your internet connection.",
  onlineMessage = "You're back online!",
  showReconnectMessage = true,
  onStatusChange,
}: OfflineIndicatorProps): React.ReactElement | null {
  const [isOnline, setIsOnline] = useState(true);
  const [showReconnected, setShowReconnected] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Set initial online status
    setIsOnline(navigator.onLine);
    setIsInitialized(true);

    // Handler for when connection is lost
    const handleOffline = (): void => {
      setIsOnline(false);
      setShowReconnected(false);
      onStatusChange?.(false);
      console.warn('Connection lost: User is now offline');
    };

    // Handler for when connection is restored
    const handleOnline = (): void => {
      setIsOnline(true);

      // Show "back online" message if enabled
      if (showReconnectMessage) {
        setShowReconnected(true);

        // Hide the message after specified duration
        setTimeout(() => {
          setShowReconnected(false);
        }, reconnectDisplayDuration);
      }

      onStatusChange?.(true);
      console.info('Connection restored: User is now online');
    };

    // Add event listeners
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    // Cleanup event listeners on unmount
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [reconnectDisplayDuration, showReconnectMessage, onStatusChange]);

  // Don't render anything until initialized to avoid hydration mismatch
  if (!isInitialized) {
    return null;
  }

  // Determine if we should show the indicator
  const shouldShow = !isOnline || showReconnected;

  return (
    <AnimatePresence mode="wait">
      {shouldShow && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{
            type: 'spring',
            stiffness: 500,
            damping: 40,
            mass: 1,
          }}
          className="fixed top-0 left-0 right-0 z-[9999] flex justify-center px-4 pt-4"
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          <Alert
            className={`
              max-w-2xl w-full shadow-lg border-2
              ${
                !isOnline
                  ? 'bg-red-50 border-red-300 dark:bg-red-950 dark:border-red-700'
                  : 'bg-green-50 border-green-300 dark:bg-green-950 dark:border-green-700'
              }
            `}
          >
            <div className="flex items-center gap-3">
              {/* Icon */}
              <div
                className={`
                  p-2 rounded-full shrink-0
                  ${
                    !isOnline
                      ? 'bg-red-100 dark:bg-red-900'
                      : 'bg-green-100 dark:bg-green-900'
                  }
                `}
              >
                {!isOnline ? (
                  <WifiOff
                    className="h-5 w-5 text-red-600 dark:text-red-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Wifi
                    className="h-5 w-5 text-green-600 dark:text-green-400"
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Message */}
              <AlertDescription
                className={`
                  text-sm font-medium m-0
                  ${
                    !isOnline
                      ? 'text-red-900 dark:text-red-100'
                      : 'text-green-900 dark:text-green-100'
                  }
                `}
              >
                {!isOnline ? offlineMessage : onlineMessage}
              </AlertDescription>

              {/* Close button for online message */}
              {isOnline && showReconnected && (
                <button
                  onClick={() => setShowReconnected(false)}
                  className="ml-auto shrink-0 p-1 rounded hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
                  aria-label="Dismiss notification"
                >
                  <svg
                    className="h-4 w-4 text-green-900 dark:text-green-100"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </Alert>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Hook to access online/offline status
 *
 * Usage:
 * ```tsx
 * const isOnline = useOnlineStatus();
 * ```
 */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Set initial status
    setIsOnline(navigator.onLine);

    const handleOffline = (): void => setIsOnline(false);
    const handleOnline = (): void => setIsOnline(true);

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return isOnline;
}
