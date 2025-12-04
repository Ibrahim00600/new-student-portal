'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, Download } from 'lucide-react';
import { useServiceWorkerUpdate } from '@/hooks/use-pwa';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

/**
 * UpdateNotification Component
 *
 * Displays a notification when a service worker update is available.
 * Features:
 * - Detects service worker updates
 * - Listens to service worker's controllerchange event
 * - Shows notification banner when update is available
 * - Reload and dismiss buttons
 * - Positioned at bottom-right corner
 * - Animated entrance
 * - Re-shows after 1 minute if dismissed
 * - Responsive design
 * - TypeScript support
 *
 * The component automatically handles:
 * - Service worker registration
 * - Update detection
 * - Applying updates via reload
 *
 * Usage:
 * ```tsx
 * <UpdateNotification />
 * ```
 */
export function UpdateNotification() {
  const { updateAvailable, applyUpdate, dismissUpdate } = useServiceWorkerUpdate();

  const handleUpdate = () => {
    applyUpdate();
  };

  const handleDismiss = () => {
    dismissUpdate();
  };

  return (
    <AnimatePresence>
      {updateAvailable && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-4 right-4 z-50 w-full max-w-sm px-4 sm:px-0"
          role="alert"
          aria-live="polite"
          aria-atomic="true"
        >
          <Card className="shadow-2xl border-2 border-primary/30 bg-gradient-to-br from-background to-primary/5">
            <div className="p-4">
              {/* Header */}
              <div className="flex items-start gap-3 mb-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 flex-shrink-0">
                  <Download className="w-5 h-5 text-primary animate-pulse" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-semibold text-foreground mb-1">
                    Update Available
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    A new version of the app is ready to install
                  </p>
                </div>
                <Button
                  onClick={handleDismiss}
                  variant="ghost"
                  size="icon"
                  className="flex-shrink-0 h-8 w-8"
                  aria-label="Dismiss update notification"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Update Info */}
              <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-xs text-muted-foreground">
                  Get the latest features, improvements, and bug fixes by reloading the app.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={handleUpdate}
                  className="flex-1"
                  size="sm"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Reload to Update
                </Button>
                <Button
                  onClick={handleDismiss}
                  variant="outline"
                  size="sm"
                  className="flex-shrink-0"
                >
                  Later
                </Button>
              </div>

              {/* Footer Note */}
              <p className="text-xs text-muted-foreground mt-3 text-center">
                The update will be applied after reload
              </p>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
