/**
 * Service Worker Registration Utility
 * Handles registration, updates, and lifecycle events for the custom service worker
 */

export interface ServiceWorkerConfig {
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
  onError?: (error: Error) => void;
}

/**
 * Check if service workers are supported and should be registered
 */
function shouldRegisterServiceWorker(): boolean {
  // Check if service workers are supported
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }

  // Check if PWA is enabled via environment variable
  const isPWAEnabled = process.env.NEXT_PUBLIC_PWA_ENABLED === "true";

  // Only register in production or when explicitly enabled
  return process.env.NODE_ENV === "production" || isPWAEnabled;
}

/**
 * Register the service worker
 */
export async function registerServiceWorker(
  config: ServiceWorkerConfig = {}
): Promise<ServiceWorkerRegistration | null> {
  if (!shouldRegisterServiceWorker()) {
    console.log(
      "[PWA] Service worker registration skipped (not in production or PWA not enabled)"
    );
    return null;
  }

  try {
    console.log("[PWA] Registering service worker...");

    const registration = await navigator.serviceWorker.register(
      "/service-worker.js",
      {
        scope: "/",
      }
    );

    console.log(
      "[PWA] Service worker registered successfully:",
      registration.scope
    );

    // Handle service worker updates
    registration.addEventListener("updatefound", () => {
      const newWorker = registration.installing;

      if (!newWorker) return;

      console.log("[PWA] New service worker found, installing...");

      newWorker.addEventListener("statechange", () => {
        if (newWorker.state === "installed") {
          if (navigator.serviceWorker.controller) {
            // New service worker available
            console.log("[PWA] New service worker installed, update available");
            config.onUpdate?.(registration);
          } else {
            // Service worker installed for the first time
            console.log("[PWA] Service worker installed for the first time");
            config.onSuccess?.(registration);
          }
        }
      });
    });

    // Check for updates periodically (every hour)
    setInterval(
      () => {
        registration.update().catch((error) => {
          console.error("[PWA] Error checking for updates:", error);
        });
      },
      60 * 60 * 1000
    ); // 1 hour

    return registration;
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("[PWA] Service worker registration failed:", err);
    config.onError?.(err);
    return null;
  }
}

/**
 * Unregister the service worker
 */
export async function unregisterServiceWorker(): Promise<boolean> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();

    if (registration) {
      const success = await registration.unregister();
      console.log(
        "[PWA] Service worker unregistered:",
        success ? "success" : "failed"
      );
      return success;
    }

    return false;
  } catch (error) {
    console.error("[PWA] Error unregistering service worker:", error);
    return false;
  }
}

/**
 * Skip waiting and activate new service worker immediately
 */
export function skipWaiting(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  navigator.serviceWorker.getRegistration().then((registration) => {
    if (registration?.waiting) {
      console.log("[PWA] Skipping waiting for new service worker");
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    }
  });
}

/**
 * Clear all service worker caches
 */
export async function clearServiceWorkerCaches(): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return false;
  }

  try {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((name) => caches.delete(name)));
    console.log("[PWA] All caches cleared");
    return true;
  } catch (error) {
    console.error("[PWA] Error clearing caches:", error);
    return false;
  }
}

/**
 * Get service worker registration
 */
export async function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  try {
    return await navigator.serviceWorker.getRegistration();
  } catch (error) {
    console.error("[PWA] Error getting service worker registration:", error);
    return null;
  }
}

/**
 * Check if service worker is registered and active
 */
export async function isServiceWorkerActive(): Promise<boolean> {
  const registration = await getServiceWorkerRegistration();
  return !!registration?.active;
}

/**
 * Subscribe to push notifications (placeholder for future implementation)
 */
export async function subscribeToPushNotifications(): Promise<PushSubscription | null> {
  const registration = await getServiceWorkerRegistration();

  if (!registration) {
    console.warn("[PWA] No service worker registration found");
    return null;
  }

  try {
    // Check if permission is granted
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      console.log("[PWA] Notification permission denied");
      return null;
    }

    // Subscribe to push notifications
    // Note: You need to provide your VAPID public key here
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    });

    console.log("[PWA] Subscribed to push notifications");
    return subscription;
  } catch (error) {
    console.error("[PWA] Error subscribing to push notifications:", error);
    return null;
  }
}

/**
 * Unsubscribe from push notifications
 */
export async function unsubscribeFromPushNotifications(): Promise<boolean> {
  const registration = await getServiceWorkerRegistration();

  if (!registration) {
    return false;
  }

  try {
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      const success = await subscription.unsubscribe();
      console.log(
        "[PWA] Unsubscribed from push notifications:",
        success ? "success" : "failed"
      );
      return success;
    }

    return false;
  } catch (error) {
    console.error("[PWA] Error unsubscribing from push notifications:", error);
    return false;
  }
}

/**
 * Listen for service worker messages
 */
export function addServiceWorkerMessageListener(
  callback: (event: MessageEvent) => void
): () => void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return () => {};
  }

  navigator.serviceWorker.addEventListener("message", callback);

  // Return cleanup function
  return () => {
    navigator.serviceWorker.removeEventListener("message", callback);
  };
}

/**
 * Send message to service worker
 */
export async function sendMessageToServiceWorker(
  message: unknown
): Promise<void> {
  const registration = await getServiceWorkerRegistration();

  if (!registration?.active) {
    console.warn("[PWA] No active service worker found");
    return;
  }

  registration.active.postMessage(message);
}
