'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { checkPasswordStrength } from '@/lib/validations/auth-frontend';
import { Check, X } from 'lucide-react';

export interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
  className?: string;
}

/**
 * PasswordStrengthIndicator Component
 *
 * Visual password strength meter with optional requirements checklist.
 * Shows strength levels: weak, medium, strong, very strong with color-coded bars.
 *
 * @example
 * ```tsx
 * <PasswordStrengthIndicator
 *   password={password}
 *   showRequirements={true}
 * />
 * ```
 */
export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  showRequirements = true,
  className,
}) => {
  const { checks, strength, passedChecks } = checkPasswordStrength(password);

  // Strength configuration
  const strengthConfig = {
    weak: {
      label: 'Weak',
      color: 'bg-red-500',
      textColor: 'text-red-500',
      bars: 1,
    },
    medium: {
      label: 'Medium',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-500',
      bars: 2,
    },
    strong: {
      label: 'Strong',
      color: 'bg-green-500',
      textColor: 'text-green-500',
      bars: 3,
    },
    'very-strong': {
      label: 'Very Strong',
      color: 'bg-blue-500',
      textColor: 'text-blue-500',
      bars: 4,
    },
  };

  const config = strengthConfig[strength];

  // Requirements list
  const requirements = [
    {
      label: 'At least 8 characters',
      met: checks.minLength,
    },
    {
      label: 'Contains uppercase letter (A-Z)',
      met: checks.hasUppercase,
    },
    {
      label: 'Contains lowercase letter (a-z)',
      met: checks.hasLowercase,
    },
    {
      label: 'Contains number (0-9)',
      met: checks.hasNumber,
    },
    {
      label: 'Contains special character (!@#$...)',
      met: checks.hasSpecialChar,
    },
  ];

  // Don't show anything if password is empty
  if (!password) {
    return null;
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* Strength Meter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Password Strength
          </span>
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className={cn('text-xs font-semibold', config.textColor)}
          >
            {config.label}
          </motion.span>
        </div>

        {/* Strength Bars */}
        <div className="flex gap-1.5" role="progressbar" aria-valuenow={passedChecks} aria-valuemin={0} aria-valuemax={5}>
          {[1, 2, 3, 4].map((bar) => (
            <motion.div
              key={bar}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.3, delay: bar * 0.05 }}
              className="flex-1 h-2 rounded-full bg-muted overflow-hidden origin-left"
            >
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: bar <= config.bars ? '100%' : '0%' }}
                transition={{ duration: 0.3 }}
                className={cn('h-full rounded-full', config.color)}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Requirements Checklist */}
      {showRequirements && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-1.5 overflow-hidden"
          >
            <p className="text-xs font-medium text-muted-foreground">
              Password must contain:
            </p>
            <ul className="space-y-1" role="list">
              {requirements.map((req, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className="flex items-start gap-2 text-xs"
                >
                  <span
                    className={cn(
                      'flex items-center justify-center w-4 h-4 rounded-full mt-0.5 flex-shrink-0 transition-colors duration-200',
                      req.met
                        ? 'bg-green-500 text-white'
                        : 'bg-muted text-muted-foreground'
                    )}
                    aria-label={req.met ? 'Requirement met' : 'Requirement not met'}
                  >
                    {req.met ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <X className="w-3 h-3" />
                    )}
                  </span>
                  <span
                    className={cn(
                      'transition-colors duration-200',
                      req.met ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {req.label}
                  </span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

PasswordStrengthIndicator.displayName = 'PasswordStrengthIndicator';
