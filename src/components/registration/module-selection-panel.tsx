'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, GripVertical } from 'lucide-react';
import { Module } from '@/types/registration';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface ModuleSelectionPanelProps {
  selectedModules: Module[];
  onRemove: (moduleCode: string) => void;
  totalCredits: number;
  title?: string;
  emptyMessage?: string;
  className?: string;
}

export function ModuleSelectionPanel({
  selectedModules,
  onRemove,
  totalCredits,
  title = 'Selected Modules',
  emptyMessage = 'No modules selected yet',
  className,
}: ModuleSelectionPanelProps) {
  return (
    <Card className={cn('sticky top-4', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <Badge variant="outline" className="text-sm">
            {selectedModules.length} Module{selectedModules.length !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {selectedModules.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <p className="text-sm text-muted-foreground">{emptyMessage}</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-2">
                {selectedModules.map((module, index) => (
                  <motion.div
                    key={module.code}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.2, delay: index * 0.05 }}
                  >
                    <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                      {/* Drag Handle (visual only) */}
                      <GripVertical className="h-4 w-4 text-gray-400 flex-shrink-0" />

                      {/* Module Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {module.code}
                          </p>
                          <Badge
                            variant="secondary"
                            className="text-xs px-1.5 py-0"
                          >
                            {module.credits}cr
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                          {module.name}
                        </p>
                      </div>

                      {/* Remove Button */}
                      <Button
                        onClick={() => onRemove(module.code)}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </ScrollArea>

        {/* Total Credits Display */}
        {selectedModules.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Total Credit Load
              </span>
              <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                {totalCredits} Credits
              </span>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
