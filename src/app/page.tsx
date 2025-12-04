'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { LogIn, Loader2, Zap } from 'lucide-react';

import { FloatLabelInput } from '@/components/ui/float-label-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth-frontend';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Login Page (Root)
 *
 * Student login with email and password.
 * Includes "Remember Me" option and dev quick login for development.
 */
export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  // Form state
  const [formData, setFormData] = React.useState<LoginFormData>({
    email: 'khalfani0003@cosmopolitan.edu.ng',
    password: 'Test@123',
    rememberMe: true,
  });

  const [errors, setErrors] = React.useState<Partial<Record<keyof LoginFormData, string>>>({});

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: data.email, // Send as identifier to backend
          password: data.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      return response.json();
    },
    onSuccess: (response) => {
      // Store user data and token
      login(response.data.user, response.data.token);

      // Show success message
      toast.success('Welcome back!', {
        description: `Logged in as ${response.data.user.firstName} ${response.data.user.surname}`,
      });

      // Redirect to dashboard
      router.push('/dashboard');
    },
    onError: (error: Error) => {
      toast.error('Login Failed', {
        description: error.message || 'Invalid credentials. Please try again.',
      });

      // Shake animation on error
      setErrors({ email: ' ', password: ' ' });
      setTimeout(() => setErrors({}), 500);
    },
  });

  // Form validation
  const validateForm = (): boolean => {
    const result = loginSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {};
      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof LoginFormData;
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
    const validate = validateForm()
    if (validate) {
      toast.error('LOGIN ERROR', {
        description: `Please enter a valid username and password`,
      });
      return;
    }

    loginMutation.mutate(formData);
  };


  // Google Sign-In handler
  // NOTE: This is a placeholder implementation. In production, this should redirect to /api/auth/google
  // or integrate with a proper OAuth provider (e.g., NextAuth.js, Supabase Auth, etc.)
  const handleGoogleSignIn = async () => {
    try {
      // Show loading state
      toast.info('Redirecting to Google...');

      // TODO: In production, implement proper Google OAuth flow
      // Example: window.location.href = '/api/auth/google';

      // For now, show a message that it's not yet configured
      setTimeout(() => {
        toast.error('Google Sign-In is not yet configured. Please contact the administrator.');
      }, 800);
    } catch (error) {
      toast.error('Failed to sign in with Google');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Full-page Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/login-bg-optimized.jpg)',
          backgroundPosition: 'center right'
        }}
      >
        {/* Gradient overlay - darker on left for card readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
      </div>

      {/* Login Card - Positioned Left */}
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
                  Welcome Back
                </CardTitle>
                <CardDescription>
                  Sign in to your student account to continue
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Email Input */}
                  <motion.div
                    animate={errors.email ? { x: [-10, 10, -10, 10, 0] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <FloatLabelInput
                      label="Email Address"
                      value={formData.email}
                      onChange={(value) =>
                        setFormData((prev) => ({ ...prev, email: value }))
                      }
                      type="email"
                      required
                      error={errors.email}
                      disabled={loginMutation.isPending}
                      autoComplete="username"
                    />
                  </motion.div>

                  {/* Password Input */}
                  <motion.div
                    animate={errors.password ? { x: [-10, 10, -10, 10, 0] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <FloatLabelInput
                      label="Password"
                      value={formData.password}
                      onChange={(value) =>
                        setFormData((prev) => ({ ...prev, password: value }))
                      }
                      type="password"
                      required
                      error={errors.password}
                      disabled={loginMutation.isPending}
                      autoComplete="current-password"
                    />
                  </motion.div>

                  {/* Remember Me & Forgot Password */}
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.rememberMe}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, rememberMe: e.target.checked }))
                        }
                        className="w-4 h-4 rounded border-input text-primary focus:ring-2 focus:ring-primary/20 transition-all"
                        disabled={loginMutation.isPending}
                      />
                      <span className="text-sm text-muted-foreground select-none">
                        Remember me
                      </span>
                    </label>

                    <Link
                      href="/forgot-password"
                      className="text-sm text-primary hover:text-primary/80 font-medium transition-colors"
                      tabIndex={loginMutation.isPending ? -1 : 0}
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  {/* Login Button */}
                  <Button
                    type="submit"
                    className="w-full h-11 text-base font-semibold"
                    disabled={loginMutation.isPending}
                  >
                    {loginMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      <>
                        <LogIn className="mr-2 h-5 w-5" />
                        Sign In
                      </>
                    )}
                  </Button>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">
                        Or continue with
                      </span>
                    </div>
                  </div>

                  {/* Google Sign-In Button */}
                  <Button
                    variant="outline"
                    className="w-full h-11 text-base font-medium"
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loginMutation.isPending}
                  >
                    <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Sign in with Google
                  </Button>


                </form>

                {/* Additional Links */}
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
