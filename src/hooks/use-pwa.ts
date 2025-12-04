'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// Extend WindowEventMap to include beforeinstallprompt
declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

// TypeScript interface for BeforeInstallPromptEvent
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Local storage keys
const INSTALL_DISMISSED_KEY = 'pwa-install-dismissed';
const INSTALL_DISMISSED_EXPIRY = 'pwa-install-dismissed-expiry';

/**
 * Hook to manage PWA install prompt
 * Handles beforeinstallprompt event and provides install functionality
 */
export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check if already installed (standalone mode)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // Check if user dismissed the prompt
    const dismissedExpiry = localStorage.getItem(INSTALL_DISMISSED_EXPIRY);
    if (dismissedExpiry) {
      const expiryDate = new Date(dismissedExpiry);
      if (expiryDate > new Date()) {
        setIsDismissed(true);
        return;
      } else {
        // Expired, clear storage
        localStorage.removeItem(INSTALL_DISMISSED_KEY);
        localStorage.removeItem(INSTALL_DISMISSED_EXPIRY);
      }
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Store the event for later use
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Install app function
  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) {
      return;
    }

    try {
      // Show the install prompt
      await deferredPrompt.prompt();

      // Wait for user response
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
        setIsInstalled(true);
      } else {
        console.log('User dismissed the install prompt');
      }

      // Clear the deferred prompt
      setDeferredPrompt(null);
      setIsInstallable(false);
    } catch (error) {
      console.error('Error showing install prompt:', error);
    }
  }, [deferredPrompt]);

  // Dismiss prompt function (don't show for 7 days)
  const dismissPrompt = useCallback(() => {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7); // 7 days from now

    localStorage.setItem(INSTALL_DISMISSED_KEY, 'true');
    localStorage.setItem(INSTALL_DISMISSED_EXPIRY, expiryDate.toISOString());

    setIsDismissed(true);
    setIsInstallable(false);
  }, []);

  return {
    isInstallable: isInstallable && !isInstalled && !isDismissed,
    isInstalled,
    isDismissed,
    promptInstall,
    dismissPrompt,
  };
}

/**
 * Hook to detect and manage service worker updates
 * Listens for service worker updates and provides reload functionality
 */
export function useServiceWorkerUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const updateCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Get service worker registration
    navigator.serviceWorker.ready.then((reg) => {
      setRegistration(reg);

      // Check for updates immediately
      reg.update();

      // Listen for updates
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New service worker available
            setUpdateAvailable(true);
          }
        });
      });
    });

    // Listen for controller change (new service worker activated)
    const handleControllerChange = () => {
      setUpdateAvailable(true);
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    // Periodically check for updates (every 1 hour)
    const checkForUpdates = () => {
      if (registration) {
        registration.update();
      }
    };

    const updateInterval = setInterval(checkForUpdates, 60 * 60 * 1000); // 1 hour

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      clearInterval(updateInterval);
      if (updateCheckTimeoutRef.current) {
        clearTimeout(updateCheckTimeoutRef.current);
      }
    };
  }, [registration]);

  // Reload to apply update
  const applyUpdate = useCallback(() => {
    window.location.reload();
  }, []);

  // Dismiss update (but show again after 1 minute)
  const dismissUpdate = useCallback(() => {
    setUpdateAvailable(false);

    // Show again after 1 minute
    updateCheckTimeoutRef.current = setTimeout(() => {
      setUpdateAvailable(true);
    }, 60 * 1000); // 1 minute
  }, []);

  return {
    updateAvailable,
    applyUpdate,
    dismissUpdate,
  };
}

/**
 * Hook to detect online/offline status
 * Provides real-time network status updates
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Set initial status
    setIsOnline(navigator.onLine);

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
