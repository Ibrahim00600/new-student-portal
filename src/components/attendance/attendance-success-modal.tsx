'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, MapPin, Clock, BookOpen, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface AttendanceSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: {
    moduleCode: string;
    moduleName: string;
    date: string;
    time: string;
    venue: string;
  } | null;
  onMarkAnother?: () => void;
  autoDismiss?: boolean;
  dismissTimeout?: number;
}

/**
 * AttendanceSuccessModal Component
 * Displays success message with animation after marking attendance
 */
export function AttendanceSuccessModal({
  isOpen,
  onClose,
  data,
  onMarkAnother,
  autoDismiss = true,
  dismissTimeout = 5000,
}: AttendanceSuccessModalProps) {
  // Auto-dismiss after timeout
  useEffect(() => {
    if (isOpen && autoDismiss) {
      const timer = setTimeout(() => {
        onClose();
      }, dismissTimeout);

      return () => clearTimeout(timer);
    }
  }, [isOpen, autoDismiss, dismissTimeout, onClose]);

  if (!data) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md overflow-hidden p-0">
        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              {/* Success Animation */}
              <div className="relative overflow-hidden bg-gradient-to-br from-green-50 to-blue-50 p-6 pb-8">
                {/* Confetti Effect */}
                <div className="absolute inset-0 overflow-hidden">
                  {[...Array(20)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute h-2 w-2 rounded-full"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: '-10%',
                        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'][
                          Math.floor(Math.random() * 4)
                        ],
                      }}
                      animate={{
                        y: [0, 400],
                        x: [0, Math.random() * 100 - 50],
                        rotate: [0, 360],
                        opacity: [1, 0],
                      }}
                      transition={{
                        duration: 2,
                        delay: i * 0.05,
                        ease: 'easeOut',
                      }}
                    />
                  ))}
                </div>

                {/* Success Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                    delay: 0.2,
                  }}
                  className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500"
                >
                  <CheckCircle2 className="h-12 w-12 text-white" />
                </motion.div>

                {/* Success Message */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-center"
                >
                  <h2 className="text-2xl font-bold text-gray-900">
                    Attendance Marked!
                  </h2>
                  <p className="mt-2 text-sm text-gray-600">
                    Your attendance has been recorded successfully
                  </p>
                </motion.div>
              </div>

              {/* Class Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="space-y-4 p-6"
              >
                {/* Module */}
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full bg-blue-100 p-2">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Module
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {data.moduleCode}
                    </p>
                    <p className="text-sm text-gray-600">{data.moduleName}</p>
                  </div>
                </div>

                {/* Date & Time */}
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full bg-purple-100 p-2">
                    <Clock className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Date & Time
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {format(new Date(data.date), 'MMMM d, yyyy')}
                    </p>
                    <p className="text-sm text-gray-600">{data.time}</p>
                  </div>
                </div>

                {/* Venue */}
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full bg-orange-100 p-2">
                    <MapPin className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Venue
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {data.venue}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex gap-3 border-t bg-gray-50 p-4"
              >
                {onMarkAnother && (
                  <Button
                    onClick={onMarkAnother}
                    variant="default"
                    className="flex-1"
                  >
                    Mark Another
                  </Button>
                )}
                <Button onClick={onClose} variant="outline" className="flex-1">
                  Close
                </Button>
              </motion.div>

              {/* Auto-dismiss indicator */}
              {autoDismiss && (
                <motion.div
                  className="absolute bottom-0 left-0 h-1 bg-green-500"
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{
                    duration: dismissTimeout / 1000,
                    ease: 'linear',
                  }}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
