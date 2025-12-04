'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export interface FloatTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  maxLength?: number;
  showCount?: boolean;
  autoResize?: boolean;
  className?: string;
}

/**
 * FloatTextarea Component
 *
 * An accessible textarea component with animated floating label.
 * Supports character counter, auto-resize, and error states.
 *
 * @example
 * ```tsx
 * <FloatTextarea
 *   label="Message"
 *   value={message}
 *   onChange={setMessage}
 *   maxLength={500}
 *   showCount
 *   rows={4}
 * />
 * ```
 */
const FloatTextarea = React.forwardRef<HTMLTextAreaElement, FloatTextareaProps>(
  (
    {
      label,
      value,
      onChange,
      rows = 3,
      required = false,
      error,
      disabled = false,
      maxLength,
      showCount = false,
      autoResize = false,
      className,
      id,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const generatedId = React.useId();
    const inputId = id || generatedId;

    // Determine if label should float
    const shouldFloat = isFocused || value.length > 0;

    // Handle input change
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    };

    // Auto-resize functionality
    React.useEffect(() => {
      if (autoResize && textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
      }
    }, [value, autoResize]);

    // Combine refs
    React.useImperativeHandle(ref, () => textareaRef.current!);

    // Character count
    const currentLength = value.length;
    const isNearLimit = maxLength && currentLength >= maxLength * 0.9;
    const isAtLimit = maxLength && currentLength >= maxLength;

    return (
      <div className={cn('relative w-full', className)}>
        <div className="relative">
          {/* Textarea Field */}
          <textarea
            ref={textareaRef}
            id={inputId}
            value={value}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={
              error
                ? `${inputId}-error`
                : showCount && maxLength
                ? `${inputId}-count`
                : undefined
            }
            aria-required={required}
            className={cn(
              'peer w-full rounded-md border bg-background px-3 pb-2 pt-6 text-base shadow-xs transition-all duration-200 outline-none resize-none',
              'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
              'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted',
              'placeholder:text-transparent',
              error
                ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40'
                : 'border-input',
              autoResize ? 'overflow-hidden' : 'overflow-auto',
              'md:text-sm'
            )}
            {...props}
          />

          {/* Floating Label */}
          <motion.label
            htmlFor={inputId}
            initial={false}
            animate={{
              top: shouldFloat ? '0.5rem' : '1.5rem',
              fontSize: shouldFloat ? '0.75rem' : '0.875rem',
              fontWeight: shouldFloat ? 500 : 400,
            }}
            transition={{
              duration: 0.2,
              ease: [0.4, 0, 0.2, 1], // cubic-bezier
            }}
            className={cn(
              'absolute left-3 pointer-events-none origin-left z-10',
              'transition-colors duration-200',
              error
                ? 'text-destructive'
                : isFocused
                ? 'text-ring'
                : 'text-muted-foreground',
              disabled && 'opacity-50'
            )}
          >
            {label}
            {required && (
              <span className="text-destructive ml-0.5" aria-label="required">
                *
              </span>
            )}
          </motion.label>
        </div>

        {/* Character Counter and Error Message Container */}
        <div className="flex items-start justify-between gap-2 mt-1.5">
          {/* Error Message */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                id={`${inputId}-error`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                role="alert"
                aria-live="polite"
                className="flex-1"
              >
                <p className="text-xs text-destructive font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Character Counter */}
          {showCount && maxLength && (
            <motion.div
              id={`${inputId}-count`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className={cn(
                'text-xs font-medium whitespace-nowrap transition-colors duration-200',
                isAtLimit
                  ? 'text-destructive'
                  : isNearLimit
                  ? 'text-warning-500'
                  : 'text-muted-foreground'
              )}
              aria-live="polite"
              aria-atomic="true"
            >
              {currentLength}/{maxLength}
            </motion.div>
          )}
        </div>
      </div>
    );
  }
);

FloatTextarea.displayName = 'FloatTextarea';

export { FloatTextarea };
