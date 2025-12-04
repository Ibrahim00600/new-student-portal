import '@testing-library/jest-dom';
import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    pathname: '/',
    query: {},
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
}));

// Mock Next.js headers
vi.mock('next/headers', () => ({
  headers: () => new Map(),
  cookies: () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock environment variables
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-for-testing-only';
process.env.DATABASE_URL = 'mysql://test:test@localhost:3306/test_db';
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3002';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
} as any;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
} as any;

// Mock Prisma Client for testing
vi.mock('@/lib/prisma', () => ({
  prisma: {
    $connect: vi.fn(),
    $disconnect: vi.fn(),
    $transaction: vi.fn(),
    sm_student_information: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    sm_student_registered_module: {
      findMany: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    attendance: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    finance_student_payment_history: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
  },
}));

// Mock fetch for API calls
global.fetch = vi.fn();

// Test utilities for creating mock Next.js Request objects
export const createMockNextRequest = (
  url: string = 'http://localhost:3002',
  options: {
    method?: string;
    headers?: Record<string, string>;
    body?: any;
    ip?: string;
  } = {}
) => {
  const headers = new Headers(options.headers || {});
  if (options.ip) {
    headers.set('x-forwarded-for', options.ip);
  }

  return {
    url,
    method: options.method || 'GET',
    headers,
    json: async () => options.body || {},
    text: async () => JSON.stringify(options.body || {}),
    formData: async () => new FormData(),
    nextUrl: new URL(url),
    cookies: {
      get: vi.fn(),
      set: vi.fn(),
      delete: vi.fn(),
    },
  } as any;
};

// Extend expect with custom matchers if needed
export {};
