'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

import { FloatLabelInput } from '@/components/ui/float-label-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth-frontend';

/**
 * Forgot Password Page
 *
 * Allows users to request a password reset link via email.
 * Shows success message after submission and rate limit notice.
 */
export default function ForgotPasswordPage() {
  const [formData, setFormData] = React.useState<ForgotPasswordFormData>({
    identifier: '',
  });

  const [errors, setErrors] = React.useState<Partial<Record<keyof ForgotPasswordFormData, string>>>({});
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [attemptCount, setAttemptCount] = React.useState(0);

  // Forgot password mutation
  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: ForgotPasswordFormData) => {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send reset link');
      }

      return response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      setAttemptCount((prev) => prev + 1);

      toast.success('Reset Link Sent!', {
        description: 'Check your email for the password reset link.',
      });
    },
    onError: (error: Error) => {
      toast.error('Request Failed', {
        description: error.message || 'Unable to send reset link. Please try again.',
      });

      // Shake animation on error
      setErrors({ identifier: ' ' });
      setTimeout(() => setErrors({}), 500);
    },
  });

  // Form validation
  const validateForm = (): boolean => {
    const result = forgotPasswordSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ForgotPasswordFormData, string>> = {};
      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof ForgotPasswordFormData;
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

    // Check rate limit (max 3 attempts)
    if (attemptCount >= 3) {
      toast.error('Rate Limit Reached', {
        description: 'Maximum 3 requests per hour. Please try again later.',
      });
      return;
    }

    if (!validateForm()) {
      return;
    }

    forgotPasswordMutation.mutate(formData);
  };

  // Reset form to try again
  const handleTryAgain = () => {
    setIsSuccess(false);
    setFormData({ identifier: '' });
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Full-page Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/forgot-password-bg-optimized.jpg)',
          backgroundPosition: 'center right'
        }}
      >
        {/* Gradient overlay - darker on left for card readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/70 via-blue-900/40 to-transparent" />
      </div>

      {/* Forgot Password Card - Positioned Left */}
      <div className="relative z-10 min-h-screen flex items-center justify-start p-6 md:p-12">
        <div className="w-full max-w-md lg:ml-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="shadow-2xl border-border/50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm">
              <CardHeader className="space-y-1 text-center">
                {/* University Logo */}
                <div className="flex justify-center mb-4">
                  <img
                    src="/logo.png"
                    alt="Cosmopolitan University Logo"
                    className="h-20 w-auto"
                  />
                </div>
                <CardTitle className="text-2xl font-bold tracking-tight">
                  {isSuccess ? 'Check Your Email' : 'Forgot Password?'}
                </CardTitle>
                <CardDescription>
                  {isSuccess
                    ? 'We sent you a password reset link'
                    : 'Enter your Student ID or Email to receive a reset link'}
                </CardDescription>
              </CardHeader>

              <CardContent>
                {!isSuccess ? (
                  <>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Student ID / Email Input */}
                      <motion.div
                        animate={errors.identifier ? { x: [-10, 10, -10, 10, 0] } : {}}
                        transition={{ duration: 0.4 }}
                      >
                        <FloatLabelInput
                          label="Student ID or Email"
                          value={formData.identifier}
                          onChange={(value) =>
                            setFormData((prev) => ({ ...prev, identifier: value }))
                          }
                          type="text"
                          required
                          error={errors.identifier}
                          disabled={forgotPasswordMutation.isPending}
                          autoComplete="username"
                          prefixIcon={<Mail className="w-4 h-4" />}
                        />
                      </motion.div>

                      {/* Rate Limit Notice */}
                      {attemptCount > 0 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md"
                        >
                          <AlertCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-yellow-800 dark:text-yellow-300">
                            <strong>Rate Limit:</strong> {attemptCount}/3 requests used. Maximum 3 requests per hour.
                          </p>
                        </motion.div>
                      )}

                      {/* Send Link Button */}
                      <Button
                        type="submit"
                        className="w-full h-11 text-base font-semibold"
                        disabled={forgotPasswordMutation.isPending || attemptCount >= 3}
                      >
                        {forgotPasswordMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Sending Link...
                          </>
                        ) : (
                          <>
                            <Mail className="mr-2 h-5 w-5" />
                            Send Reset Link
                          </>
                        )}
                      </Button>
                    </form>

                    {/* Back to Login */}
                    <div className="mt-6">
                      <Link href="/">
                        <Button
                          variant="ghost"
                          className="w-full"
                          disabled={forgotPasswordMutation.isPending}
                        >
                          <ArrowLeft className="mr-2 h-4 w-4" />
                          Back to Login
                        </Button>
                      </Link>
                    </div>
                  </>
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
                          A password reset link has been sent to the email address associated with{' '}
                          <strong className="text-foreground">{formData.identifier}</strong>.
                        </p>
                        <p className="text-xs text-muted-foreground bg-muted p-3 rounded-md">
                          <strong>Important:</strong> The reset link will expire in 30 minutes.
                          If you don't see the email, check your spam folder.
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Link href="/">
                          <Button className="w-full h-11 text-base font-semibold">
                            <ArrowLeft className="mr-2 h-5 w-5" />
                            Back to Login
                          </Button>
                        </Link>

                        <Button
                          variant="ghost"
                          className="w-full"
                          onClick={handleTryAgain}
                          disabled={attemptCount >= 3}
                        >
                          Didn't receive the email? Try again
                        </Button>
                      </div>
                    </motion.div>
                  </>
                )}

                {/* Additional Help */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    Need help?{' '}
                    <Link
                      href="/support"
                      className="text-primary hover:text-primary/80 font-medium transition-colors"
                    >
                      Contact Support
                    </Link>
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-xs text-white/80 dark:text-white/60">
              &copy; {new Date().getFullYear()} Cosmopolitan University. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
