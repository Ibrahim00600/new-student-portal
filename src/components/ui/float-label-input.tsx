'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export interface FloatLabelInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  className?: string;
}

/**
 * FloatLabelInput Component
 *
 * An accessible input component with animated floating label.
 * Label floats up when input is focused or has a value.
 *
 * @example
 * ```tsx
 * <FloatLabelInput
 *   label="Email Address"
 *   value={email}
 *   onChange={setEmail}
 *   type="email"
 *   error={errors.email}
 * />
 * ```
 */
const FloatLabelInput = React.forwardRef<HTMLInputElement, FloatLabelInputProps>(
  (
    {
      label,
      value,
      onChange,
      type = 'text',
      required = false,
      error,
      disabled = false,
      placeholder,
      className,
      prefixIcon,
      suffixIcon,
      id,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const generatedId = React.useId();
    const inputId = id || generatedId;

    // Determine if label should float
    const shouldFloat = isFocused || value.length > 0;

    // Handle input change
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value);
    };

    return (
      <div className={cn('relative w-full', className)}>
        <div className="relative">
          {/* Prefix Icon */}
          {prefixIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none z-10">
              {prefixIcon}
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            id={inputId}
            type={type}
            value={value}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={disabled}
            placeholder={placeholder}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${inputId}-error` : undefined}
            aria-required={required}
            className={cn(
              'peer w-full rounded-md border bg-background px-3 pb-2 pt-6 text-base shadow-xs transition-all duration-200 outline-none',
              'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
              'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted',
              'placeholder:text-transparent',
              error
                ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40'
                : 'border-input',
              prefixIcon && 'pl-10',
              suffixIcon && 'pr-10',
              'md:text-sm'
            )}
            {...props}
          />

          {/* Floating Label */}
          <motion.label
            htmlFor={inputId}
            initial={false}
            animate={{
              top: shouldFloat ? '0.5rem' : '50%',
              translateY: shouldFloat ? '0%' : '-50%',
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
              prefixIcon && 'left-10',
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

          {/* Suffix Icon */}
          {suffixIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10">
              {suffixIcon}
            </div>
          )}
        </div>

        {/* Error Message */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              id={`${inputId}-error`}
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: '0.375rem' }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
              role="alert"
              aria-live="polite"
            >
              <p className="text-xs text-destructive font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

FloatLabelInput.displayName = 'FloatLabelInput';

export { FloatLabelInput };
