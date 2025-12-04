import * as React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentication - Cosmopolitan Student Portal',
  description: 'Sign in to access your student portal',
};

/**
 * Auth Layout
 *
 * Minimal layout for authentication pages.
 * Individual pages handle their own styling and backgrounds.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
