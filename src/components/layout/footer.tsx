'use client';

import Link from 'next/link';
import { ExternalLink } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-white/50 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          {/* Copyright */}
          <div className="text-sm text-gray-600">
            &copy; {currentYear} Cosmopolitan Education. All rights reserved.
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <Link
              href="/privacy"
              className="text-gray-600 transition-colors hover:text-blue-600"
            >
              Privacy Policy
            </Link>
            <span className="text-gray-300">|</span>
            <Link
              href="/terms"
              className="text-gray-600 transition-colors hover:text-blue-600"
            >
              Terms of Service
            </Link>
            <span className="text-gray-300">|</span>
            <Link
              href="/help"
              className="text-gray-600 transition-colors hover:text-blue-600"
            >
              Help Center
            </Link>
          </div>

          {/* Powered By */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Powered by</span>
            <a
              href="https://nextjs.org"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 font-medium text-gray-900 transition-colors hover:text-blue-600"
            >
              Next.js
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
