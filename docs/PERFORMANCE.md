# Performance Optimization Guide

## Overview

This document outlines the performance optimization strategies implemented in the Cosmopolitan Student Portal, including Next.js-specific optimizations, caching strategies, and monitoring setup.

## Table of Contents

- [Performance Targets](#performance-targets)
- [Next.js Optimizations](#nextjs-optimizations)
- [Caching Strategy](#caching-strategy)
- [Dynamic Imports](#dynamic-imports)
- [Performance Monitoring](#performance-monitoring)
- [Bundle Analysis](#bundle-analysis)
- [Best Practices](#best-practices)

---

## Performance Targets

### Core Web Vitals Goals

Based on Google's Core Web Vitals metrics:

| Metric | Target | Acceptable | Poor |
|--------|--------|------------|------|
| **Largest Contentful Paint (LCP)** | < 2.5s | 2.5s - 4.0s | > 4.0s |
| **First Input Delay (FID)** | < 100ms | 100ms - 300ms | > 300ms |
| **Cumulative Layout Shift (CLS)** | < 0.1 | 0.1 - 0.25 | > 0.25 |
| **Time to Interactive (TTI)** | < 3.8s | 3.8s - 7.3s | > 7.3s |
| **Speed Index** | < 3.5s | 3.5s - 5.8s | > 5.8s |
| **Total Blocking Time (TBT)** | < 300ms | 300ms - 600ms | > 600ms |

### Additional Performance Metrics

- **First Contentful Paint (FCP)**: < 2.0s
- **Performance Score**: > 90
- **Total Bundle Size**: < 2MB
- **JavaScript Execution Time**: < 3.5s
- **Network Requests**: < 50 per page

---

## Next.js Optimizations

### 1. Image Optimization

**Configuration** (`next.config.ts`):

```typescript
images: {
  formats: ['image/avif', 'image/webp'], // Modern formats
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  minimumCacheTTL: 60, // Cache images for 60 seconds
  dangerouslyAllowSVG: true,
  contentDispositionType: 'attachment',
  contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
}
```

**Best Practices**:
- Always use Next.js `<Image>` component instead of `<img>` tags
- Specify `width` and `height` to prevent CLS
- Use `priority` prop for above-the-fold images
- Implement lazy loading for below-the-fold images

**Example**:
```tsx
import Image from 'next/image';

<Image
  src="/student-avatar.jpg"
  alt="Student profile"
  width={200}
  height={200}
  priority={false} // Lazy load
  placeholder="blur"
/>
```

### 2. Code Splitting & Bundle Optimization

**Configuration** (`next.config.ts`):

```typescript
// Enable SWC minification
swcMinify: true,

// Enable compression
compress: true,

// Remove console logs in production
compiler: {
  removeConsole: process.env.NODE_ENV === 'production',
},

// Optimize package imports
experimental: {
  optimizePackageImports: [
    'framer-motion',
    'recharts',
    'lucide-react',
    '@radix-ui/react-dialog',
    '@radix-ui/react-dropdown-menu',
    '@radix-ui/react-select',
    '@radix-ui/react-tabs',
    '@radix-ui/react-popover',
  ],
},
```

### 3. Static Asset Caching

**Configuration** (`next.config.ts` headers):

```typescript
// Cache static assets for 1 year
{
  source: '/static/(.*)',
  headers: [
    {
      key: 'Cache-Control',
      value: 'public, max-age=31536000, immutable',
    },
  ],
}
```

---

## Caching Strategy

### 1. TanStack Query (React Query)

**Configuration** (`src/lib/query-client.ts`):

```typescript
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 4 * 60 * 1000, // 4 minutes
        gcTime: 5 * 60 * 1000,    // 5 minutes
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry: 1,
      },
    },
  });
}
```

**Benefits**:
- Reduces redundant API calls
- Implements automatic cache invalidation
- Provides optimistic updates
- Prefetches data on hover

**Usage Example**:
```tsx
import { useQuery } from '@tanstack/react-query';

const { data, isLoading } = useQuery({
  queryKey: ['dashboard', studentId],
  queryFn: fetchDashboardData,
  staleTime: 4 * 60 * 1000, // Override default if needed
});
```

### 2. IndexedDB Caching

**Implementation** (`src/stores/cache-store.ts`):

- Caches dashboard data, timetable, and results
- 4-minute expiry for cache freshness
- Automatic cache invalidation
- Offline support

**Key Features**:
- Persistent storage across sessions
- Falls back gracefully if unavailable
- Validates cache expiry before serving

### 3. Service Worker Caching

**Next.js PWA** configuration ensures:
- Static assets cached on first load
- Runtime caching for API responses
- Offline fallback pages
- Background sync for failed requests

---

## Dynamic Imports

Dynamic imports reduce initial bundle size by code-splitting heavy components that load only when needed.

### Implemented Dynamic Imports

#### 1. Chart Components (Recharts)

**Dashboard Performance Chart**:
```typescript
const PerformanceChart = dynamic(
  () => import('@/components/dashboard/performance-chart')
    .then((mod) => ({ default: mod.PerformanceChart })),
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  }
);
```

**Attendance Chart**:
```typescript
const AttendanceChart = dynamic(
  () => import('@/components/attendance/attendance-chart')
    .then((mod) => ({ default: mod.AttendanceChart })),
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  }
);
```

**CA Performance Chart**:
```typescript
const CAPerformanceChart = dynamic(
  () => import('@/components/assessment/ca-performance-chart')
    .then((mod) => ({ default: mod.CAPerformanceChart })),
  {
    loading: () => <ChartSkeleton />,
    ssr: false,
  }
);
```

#### 2. QR Code Scanner (Heavy Dependencies)

```typescript
const QRCodeScanner = dynamic(
  () => import('@/components/attendance/qr-code-scanner')
    .then((mod) => ({ default: mod.QRCodeScanner })),
  {
    loading: () => <CameraSkeleton />,
    ssr: false, // Disable SSR (requires browser APIs)
  }
);
```

### Benefits of Dynamic Imports

1. **Reduced Initial Bundle Size**: Heavy components don't load until needed
2. **Faster Time to Interactive**: Critical path is smaller
3. **Better Code Splitting**: Automatic chunk generation by Next.js
4. **Improved User Experience**: Loading states provide visual feedback

### When to Use Dynamic Imports

Use dynamic imports for:
- Heavy chart/visualization libraries (recharts, d3.js)
- Camera/media components (react-webcam, @zxing/browser)
- Large modal/dialog content
- Rich text editors
- PDF viewers
- Map components

**Don't use for**:
- Critical above-the-fold components
- Small, frequently-used components
- Components needed for SEO

---

## Performance Monitoring

### 1. Bundle Analyzer

**Setup**:
```bash
# Install (already configured)
npm install --save-dev @next/bundle-analyzer

# Run analysis
npm run analyze
```

**What to Look For**:
- Large dependencies (> 100KB)
- Duplicate packages
- Unused code
- Opportunities for code splitting

### 2. Lighthouse CI

**Configuration** (`.lighthouserc.js`):

```javascript
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run build && npm run start',
      url: [
        'http://localhost:3002/',
        'http://localhost:3002/dashboard',
        'http://localhost:3002/dashboard/attendance',
      ],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'categories:performance': ['error', { minScore: 0.9 }],
      },
    },
  },
};
```

**Running Lighthouse CI**:
```bash
# Install
npm install -D @lhci/cli

# Run locally
npx lhci autorun

# Run on specific URL
npx lhci autorun --url=http://localhost:3002/dashboard
```

### 3. Real User Monitoring (RUM)

**Web Vitals Tracking** (recommended):

```typescript
// src/app/layout.tsx
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
```

### 4. Chrome DevTools Performance

**Manual Performance Audit**:
1. Open Chrome DevTools (F12)
2. Go to Performance tab
3. Click Record
4. Interact with the page
5. Stop recording
6. Analyze:
   - Long tasks (> 50ms)
   - Layout shifts
   - JavaScript execution time
   - Network waterfall

---

## Bundle Analysis

### Current Bundle Strategy

**Main Bundle** (Critical Path):
- Next.js framework
- React core
- App layout and navigation
- Authentication logic
- UI primitives (buttons, cards, inputs)

**Separate Chunks**:
- Chart components (recharts)
- Camera components (react-webcam, @zxing/browser)
- Radix UI components (on-demand)
- Framer Motion animations

### Optimization Techniques

1. **Tree Shaking**: Automatic with ES modules
2. **Code Splitting**: Dynamic imports for heavy components
3. **Module Federation**: Not implemented (overkill for current size)
4. **External CDN**: Not recommended (defeats Next.js optimizations)

### Expected Bundle Sizes

| Chunk | Size | Status |
|-------|------|--------|
| Main bundle | ~250KB (gzipped) | Optimized |
| Recharts chunk | ~180KB | Lazy loaded |
| Webcam/QR chunk | ~120KB | Lazy loaded |
| Radix UI chunks | ~50KB each | On-demand |
| Total initial load | < 300KB | Target met |

---

## Best Practices

### 1. Component Optimization

**Use React.memo for Expensive Components**:
```tsx
export const ExpensiveComponent = React.memo(({ data }) => {
  // Heavy rendering logic
  return <div>{/* ... */}</div>;
}, (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.data.id === nextProps.data.id;
});
```

**Avoid Inline Functions in Props**:
```tsx
// Bad
<Button onClick={() => handleClick(id)} />

// Good
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);

<Button onClick={handleClick} />
```

### 2. Data Fetching

**Server Components for Static Data** (Next.js App Router):
```tsx
// app/dashboard/page.tsx (Server Component)
async function getData() {
  const res = await fetch('...', { cache: 'force-cache' });
  return res.json();
}

export default async function Page() {
  const data = await getData();
  return <div>{data.content}</div>;
}
```

**Client Components for Interactive Data**:
```tsx
'use client';

import { useQuery } from '@tanstack/react-query';

export function InteractiveDashboard() {
  const { data } = useQuery({ queryKey: ['dashboard'], queryFn: fetchData });
  return <div>{/* Interactive UI */}</div>;
}
```

### 3. Image Optimization Checklist

- [ ] Use Next.js `<Image>` component
- [ ] Specify explicit width/height
- [ ] Use `priority` for LCP images
- [ ] Implement lazy loading
- [ ] Use WebP/AVIF formats
- [ ] Compress images before upload
- [ ] Use responsive images (srcset)
- [ ] Add proper alt text

### 4. Font Optimization

**Use Next.js Font Optimization**:
```tsx
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export default function RootLayout({ children }) {
  return (
    <html className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
```

### 5. Third-Party Scripts

**Use Next.js Script Component**:
```tsx
import Script from 'next/script';

<Script
  src="https://analytics.example.com/script.js"
  strategy="lazyOnload" // or 'afterInteractive', 'beforeInteractive'
/>
```

---

## Performance Testing Workflow

### 1. Local Development

```bash
# Run development server
npm run dev

# Monitor bundle size
npm run analyze

# Check for unused dependencies
npm install -g depcheck
depcheck
```

### 2. Pre-Production Testing

```bash
# Build production bundle
npm run build

# Analyze production bundle
npm run analyze

# Run Lighthouse CI
npx lhci autorun

# Run E2E performance tests
npm run test:e2e
```

### 3. Production Monitoring

1. **Vercel Analytics**: Automatic on Vercel deployment
2. **Google Search Console**: Core Web Vitals report
3. **Lighthouse CI**: Scheduled CI/CD runs
4. **Custom RUM**: Track user metrics

---

## Troubleshooting Performance Issues

### Issue: High LCP (> 2.5s)

**Possible Causes**:
- Large images without optimization
- Render-blocking resources
- Slow server response time

**Solutions**:
- Use Next.js Image component
- Add `priority` to hero images
- Implement font preloading
- Optimize API response times

### Issue: High CLS (> 0.1)

**Possible Causes**:
- Images without dimensions
- Dynamically injected content
- Web fonts causing FOIT/FOUT

**Solutions**:
- Set explicit width/height on images
- Reserve space for dynamic content
- Use `font-display: swap`
- Avoid layout shifts in animations

### Issue: High TBT (> 300ms)

**Possible Causes**:
- Large JavaScript bundles
- Long-running synchronous code
- Heavy third-party scripts

**Solutions**:
- Implement code splitting
- Use web workers for heavy tasks
- Defer non-critical JavaScript
- Remove unused dependencies

---

## Continuous Improvement

### Monthly Performance Review

1. Run Lighthouse audits on all key pages
2. Analyze bundle size trends
3. Review Core Web Vitals in production
4. Identify slow API endpoints
5. Update performance budgets

### Performance Budget

Set and enforce performance budgets:

```javascript
// .lighthouserc.js (budgets)
resourceSizes: [
  { resourceType: 'script', budget: 250 },
  { resourceType: 'image', budget: 100 },
  { resourceType: 'stylesheet', budget: 50 },
  { resourceType: 'total', budget: 500 },
]
```

### Performance Checklist

Before releasing new features:

- [ ] Bundle size increase < 10%
- [ ] No new render-blocking resources
- [ ] Images optimized (Next.js Image)
- [ ] Heavy components lazy loaded
- [ ] API responses cached appropriately
- [ ] Lighthouse score > 90
- [ ] Core Web Vitals pass
- [ ] No console errors/warnings

---

## Additional Resources

- [Next.js Performance Docs](https://nextjs.org/docs/app/building-your-application/optimizing)
- [Web.dev Performance](https://web.dev/performance/)
- [Core Web Vitals](https://web.dev/vitals/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
- [React Performance](https://react.dev/learn/render-and-commit)

---

## Summary

The Cosmopolitan Student Portal implements comprehensive performance optimizations:

1. **Next.js Optimizations**: Image optimization, SWC minification, compression
2. **Code Splitting**: Dynamic imports for heavy components (charts, camera)
3. **Caching**: TanStack Query (4 min), IndexedDB, Service Worker
4. **Monitoring**: Bundle analyzer, Lighthouse CI, Core Web Vitals
5. **Best Practices**: React.memo, useCallback, proper data fetching

**Expected Performance**: LCP < 2.5s, CLS < 0.1, Performance Score > 90

For questions or improvements, contact the development team.
