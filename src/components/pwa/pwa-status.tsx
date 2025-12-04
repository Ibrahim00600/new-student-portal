"use client";

import { useEffect, useState } from "react";
import {
  isServiceWorkerActive,
  getServiceWorkerRegistration,
} from "@/lib/pwa";
import { CheckCircle2, WifiOff, RefreshCw } from "lucide-react";

/**
 * PWA Status Component
 * Shows current PWA status (optional debug component)
 */
export function PWAStatus() {
  const [isActive, setIsActive] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [registration, setRegistration] =
    useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      const active = await isServiceWorkerActive();
      const reg = await getServiceWorkerRegistration();
      setIsActive(active);
      setRegistration(reg);
    };

    checkStatus();

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Only show in development or if explicitly enabled
  if (
    process.env.NODE_ENV === "production" &&
    !process.env.NEXT_PUBLIC_SHOW_PWA_STATUS
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-3 text-xs space-y-2 border border-gray-200">
        <div className="font-semibold text-gray-900">PWA Status</div>

        {/* Service Worker Status */}
        <div className="flex items-center gap-2">
          {isActive ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">Service Worker Active</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 text-gray-400" />
              <span className="text-gray-500">Service Worker Inactive</span>
            </>
          )}
        </div>

        {/* Network Status */}
        <div className="flex items-center gap-2">
          {isOnline ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-red-600" />
              <span className="text-red-700">Offline</span>
            </>
          )}
        </div>

        {/* Registration Info */}
        {registration && (
          <div className="pt-2 border-t border-gray-200 text-gray-600">
            <div>Scope: {registration.scope}</div>
            {registration.active && (
              <div>State: {registration.active.state}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
