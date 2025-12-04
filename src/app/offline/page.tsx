"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { WifiOff, RefreshCw, CheckCircle2 } from "lucide-react";

/**
 * Offline Fallback Page
 * Displayed when the user is offline and tries to access content that's not cached
 */
export default function OfflinePage() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    // Listen for online/offline events
    const handleOnline = () => {
      setIsOnline(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Check initial online status
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [router]);

  const handleTryAgain = async () => {
    setIsChecking(true);

    try {
      // Try to fetch a small resource to check connectivity
      const response = await fetch("/manifest.json", {
        method: "HEAD",
        cache: "no-store",
      });

      if (response.ok) {
        setIsOnline(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 500);
      } else {
        setIsChecking(false);
      }
    } catch (error) {
      setIsChecking(false);
      console.log("Still offline:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Offline Icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                isOnline
                  ? "bg-green-100 animate-pulse"
                  : "bg-gray-100 animate-bounce"
              }`}
            >
              {isOnline ? (
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              ) : (
                <WifiOff className="w-12 h-12 text-gray-600" />
              )}
            </div>
            {/* Animated rings */}
            {!isOnline && (
              <>
                <div className="absolute inset-0 rounded-full border-2 border-gray-300 animate-ping opacity-20"></div>
                <div className="absolute inset-0 rounded-full border-2 border-gray-300 animate-ping opacity-20 animation-delay-150"></div>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            {isOnline ? "You're Back Online!" : "You're Offline"}
          </h1>

          <p className="text-gray-600 mb-6">
            {isOnline
              ? "Your connection has been restored. Redirecting..."
              : "It looks like you've lost your internet connection. Please check your network settings and try again."}
          </p>

          {/* Try Again Button */}
          {!isOnline && (
            <button
              onClick={handleTryAgain}
              disabled={isChecking}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 mb-6"
            >
              <RefreshCw
                className={`w-5 h-5 ${isChecking ? "animate-spin" : ""}`}
              />
              {isChecking ? "Checking Connection..." : "Try Again"}
            </button>
          )}

          {/* Offline Features */}
          <div className="bg-gray-50 rounded-lg p-6 text-left">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              Available Offline Features
            </h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700">
                  View previously loaded dashboard data
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700">
                  Access cached timetable information
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700">
                  Review saved academic results
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700">
                  Browse previously viewed pages
                </span>
              </li>
            </ul>
          </div>

          {/* Tips */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">
              Troubleshooting Tips:
            </h3>
            <ul className="text-xs text-gray-600 space-y-1 text-left">
              <li>• Check your WiFi or mobile data connection</li>
              <li>• Try turning airplane mode off</li>
              <li>• Move to an area with better signal</li>
              <li>• Restart your router if using WiFi</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Cosmopolitan Student Portal - PWA Enabled
          </p>
        </div>
      </div>

      {/* Animation styles */}
      <style jsx>{`
        @keyframes ping {
          75%,
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        .animation-delay-150 {
          animation-delay: 150ms;
        }

        .animate-ping {
          animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}
