'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone, Zap, Wifi } from 'lucide-react';
import { useInstallPrompt } from '@/hooks/use-pwa';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

/**
 * InstallPrompt Component
 *
 * Displays a banner prompting users to install the PWA app.
 * Features:
 * - Detects if app is installable using beforeinstallprompt event
 * - Shows animated banner at bottom of screen
 * - Install and dismiss buttons
 * - Auto-hides after installation
 * - Respects user's dismiss choice (7 days)
 * - Responsive design
 * - TypeScript support
 *
 * The component automatically handles:
 * - Checking if already installed
 * - Managing localStorage for dismiss state
 * - Triggering native install prompt
 *
 * Usage:
 * ```tsx
 * <InstallPrompt />
 * ```
 */
export function InstallPrompt() {
  const { isInstallable, promptInstall, dismissPrompt } = useInstallPrompt();

  const handleInstall = async () => {
    await promptInstall();
  };

  const handleDismiss = () => {
    dismissPrompt();
  };

  return (
    <AnimatePresence>
      {isInstallable && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-safe"
          role="dialog"
          aria-labelledby="install-prompt-title"
          aria-describedby="install-prompt-description"
        >
          <Card className="max-w-4xl mx-auto shadow-2xl border-2 border-primary/20 bg-gradient-to-r from-background via-background to-primary/5">
            <div className="p-4 md:p-6">
              <div className="flex items-start gap-4">
                {/* App Icon */}
                <div className="hidden sm:flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 shadow-lg flex-shrink-0">
                  <Smartphone className="w-8 h-8 text-primary-foreground" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3
                    id="install-prompt-title"
                    className="text-lg md:text-xl font-bold text-foreground mb-2"
                  >
                    Install Cosmopolitan Student Portal
                  </h3>
                  <p
                    id="install-prompt-description"
                    className="text-sm md:text-base text-muted-foreground mb-4"
                  >
                    Get quick access to your student portal with our app
                  </p>

                  {/* Benefits */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                        <Zap className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-muted-foreground">Faster access</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                        <Wifi className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-muted-foreground">Offline support</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                        <Smartphone className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-muted-foreground">Native experience</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      onClick={handleInstall}
                      className="flex-1 sm:flex-none"
                      size="lg"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Install App
                    </Button>
                    <Button
                      onClick={handleDismiss}
                      variant="ghost"
                      className="flex-1 sm:flex-none"
                      size="lg"
                    >
                      Not now
                    </Button>
                  </div>
                </div>

                {/* Close Button (Desktop) */}
                <Button
                  onClick={handleDismiss}
                  variant="ghost"
                  size="icon"
                  className="hidden sm:flex flex-shrink-0"
                  aria-label="Dismiss install prompt"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
