'use client';

import * as React from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Lock, Loader2, CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react';

import { FloatLabelInput } from '@/components/ui/float-label-input';
import { PasswordStrengthIndicator } from '@/components/ui/password-strength-indicator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { resetPasswordSchema, type ResetPasswordFormData } from '@/lib/validations/auth-frontend';

/**
 * Reset Password Page
 *
 * Allows users to set a new password using a reset token.
 * Validates token on load and shows password strength requirements.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [formData, setFormData] = React.useState<ResetPasswordFormData>({
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = React.useState<Partial<Record<keyof ResetPasswordFormData, string>>>({});
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  // Validate token on mount
  const { data: tokenValidation, isLoading: isValidatingToken, error: tokenError } = useQuery({
    queryKey: ['validate-reset-token', token],
    queryFn: async () => {
      const response = await fetch(`/api/auth/validate-reset-token?token=${token}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Invalid or expired token');
      }

      return response.json();
    },
    retry: false,
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (data: ResetPasswordFormData) => {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          password: data.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to reset password');
      }

      return response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);

      toast.success('Password Reset Successful!', {
        description: 'You can now login with your new password.',
      });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/');
      }, 3000);
    },
    onError: (error: Error) => {
      toast.error('Reset Failed', {
        description: error.message || 'Unable to reset password. Please try again.',
      });

      // Shake animation on error
      setErrors({ password: ' ', confirmPassword: ' ' });
      setTimeout(() => setErrors({}), 500);
    },
  });

  // Form validation
  const validateForm = (): boolean => {
    const result = resetPasswordSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ResetPasswordFormData, string>> = {};
      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof ResetPasswordFormData;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    resetPasswordMutation.mutate(formData);
  };

  // Show loading state while validating token
  if (isValidatingToken) {
    return (
      <Card className="shadow-xl border-border/50">
        <CardContent className="py-16">
          <div className="flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Validating reset link...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state if token is invalid
  if (tokenError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="shadow-xl border-border/50">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-destructive" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight">
              Invalid Reset Link
            </CardTitle>
            <CardDescription>
              This password reset link is invalid or has expired
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">
                Password reset links expire after 30 minutes for security reasons.
                Please request a new reset link to continue.
              </p>
            </div>

            <div className="space-y-2">
              <Link href="/forgot-password">
                <Button className="w-full h-11 text-base font-semibold">
                  Request New Reset Link
                </Button>
              </Link>

              <Link href="/">
                <Button variant="ghost" className="w-full">
                  Back to Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="shadow-xl border-border/50">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">
            {isSuccess ? 'Password Reset!' : 'Create New Password'}
          </CardTitle>
          <CardDescription>
            {isSuccess
              ? 'Your password has been successfully reset'
              : 'Choose a strong password for your account'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* New Password Input */}
              <motion.div
                animate={errors.password ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                <FloatLabelInput
                  label="New Password"
                  value={formData.password}
                  onChange={(value) =>
                    setFormData((prev) => ({ ...prev, password: value }))
                  }
                  type={showPassword ? 'text' : 'password'}
                  required
                  error={errors.password}
                  disabled={resetPasswordMutation.isPending}
                  autoComplete="new-password"
                  prefixIcon={<Lock className="w-4 h-4" />}
                  suffixIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="cursor-pointer hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  }
                />
              </motion.div>

              {/* Password Strength Indicator */}
              <AnimatePresence>
                {formData.password && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <PasswordStrengthIndicator
                      password={formData.password}
                      showRequirements={true}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Confirm Password Input */}
              <motion.div
                animate={errors.confirmPassword ? { x: [-10, 10, -10, 10, 0] } : {}}
                transition={{ duration: 0.4 }}
              >
                <FloatLabelInput
                  label="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={(value) =>
                    setFormData((prev) => ({ ...prev, confirmPassword: value }))
                  }
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  error={errors.confirmPassword}
                  disabled={resetPasswordMutation.isPending}
                  autoComplete="new-password"
                  prefixIcon={<Lock className="w-4 h-4" />}
                  suffixIcon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="cursor-pointer hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  }
                />
              </motion.div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-11 text-base font-semibold"
                disabled={resetPasswordMutation.isPending}
              >
                {resetPasswordMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Resetting Password...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 h-5 w-5" />
                    Reset Password
                  </>
                )}
              </Button>
            </form>
          ) : (
            <>
              {/* Success State */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Success Icon */}
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                </div>

                {/* Success Message */}
                <div className="space-y-2 text-center">
                  <p className="text-sm text-muted-foreground">
                    Your password has been successfully reset. You can now login with your new password.
                  </p>
                  <p className="text-xs text-muted-foreground bg-muted p-3 rounded-md">
                    You will be redirected to the login page in a few seconds...
                  </p>
                </div>

                {/* Action Button */}
                <Link href="/">
                  <Button className="w-full h-11 text-base font-semibold">
                    Go to Login
                  </Button>
                </Link>
              </motion.div>
            </>
          )}

          {/* Additional Help */}
          {!isSuccess && (
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Remember your password?{' '}
                <Link
                  href="/"
                  className="text-primary hover:text-primary/80 font-medium transition-colors"
                >
                  Back to Login
                </Link>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
