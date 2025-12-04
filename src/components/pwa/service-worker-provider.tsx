"use client";

import { useEffect, useState } from "react";
import { registerServiceWorker, skipWaiting } from "@/lib/pwa/register-sw";
import { toast } from "sonner";

/**
 * Service Worker Provider Component
 * Handles service worker registration and update notifications
 */
export function ServiceWorkerProvider() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] =
    useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    // Register service worker on mount
    const register = async () => {
      const reg = await registerServiceWorker({
        onSuccess: (registration) => {
          console.log("[PWA] Service worker registered successfully");
          toast.success("App is ready for offline use!", {
            description: "You can now use the app even without internet.",
            duration: 3000,
          });
        },
        onUpdate: (registration) => {
          console.log("[PWA] Service worker update available");
          setUpdateAvailable(true);
          setRegistration(registration);

          toast.info("Update Available", {
            description: "A new version of the app is available.",
            action: {
              label: "Update Now",
              onClick: () => handleUpdate(),
            },
            duration: 10000,
          });
        },
        onError: (error) => {
          console.error("[PWA] Service worker registration error:", error);
          // Don't show error toast to users - it's not critical
        },
      });

      setRegistration(reg);
    };

    // Only register in browser environment
    if (typeof window !== "undefined") {
      // Wait for window load to avoid affecting page load performance
      if (document.readyState === "complete") {
        register();
      } else {
        window.addEventListener("load", register);
        return () => window.removeEventListener("load", register);
      }
    }
  }, []);

  const handleUpdate = () => {
    if (registration?.waiting) {
      skipWaiting();

      // Reload the page after service worker is activated
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.location.reload();
      });

      toast.success("Updating...", {
        description: "The app will reload with the latest version.",
        duration: 2000,
      });
    }
  };

  // This component doesn't render anything
  return null;
}
