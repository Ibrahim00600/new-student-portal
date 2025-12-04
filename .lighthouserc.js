/**
 * Lighthouse CI Configuration
 * Performance budgets and CI/CD integration for Core Web Vitals monitoring
 *
 * Usage:
 * - Install: npm install -D @lhci/cli
 * - Run locally: npx lhci autorun
 * - CI/CD: Add to your pipeline (GitHub Actions, GitLab CI, etc.)
 */

module.exports = {
  ci: {
    collect: {
      // Build and serve the application before collecting metrics
      startServerCommand: 'npm run build && npm run start',
      startServerReadyPattern: 'ready on',
      url: [
        'http://localhost:3002/',
        'http://localhost:3002/dashboard',
        'http://localhost:3002/dashboard/attendance',
        'http://localhost:3002/dashboard/results',
        'http://localhost:3002/dashboard/timetable',
      ],
      numberOfRuns: 3, // Average of 3 runs for more stable results
      settings: {
        // Use mobile emulation for performance testing
        preset: 'desktop',
        throttling: {
          rttMs: 40,
          throughputKbps: 10240,
          cpuSlowdownMultiplier: 1,
        },
      },
    },
    assert: {
      // Performance budgets based on Core Web Vitals targets
      assertions: {
        // Core Web Vitals
        'first-contentful-paint': ['error', { maxNumericValue: 2000 }], // < 2s
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }], // < 2.5s
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }], // < 0.1
        'total-blocking-time': ['error', { maxNumericValue: 300 }], // < 300ms
        'speed-index': ['error', { maxNumericValue: 3500 }], // < 3.5s

        // Additional Performance Metrics
        'interactive': ['warn', { maxNumericValue: 3800 }], // Time to Interactive < 3.8s
        'max-potential-fid': ['warn', { maxNumericValue: 130 }], // FID < 100ms (with margin)

        // Best Practices
        'categories:performance': ['error', { minScore: 0.9 }], // Performance score > 90
        'categories:accessibility': ['warn', { minScore: 0.9 }], // Accessibility score > 90
        'categories:best-practices': ['warn', { minScore: 0.9 }], // Best Practices score > 90
        'categories:seo': ['warn', { minScore: 0.9 }], // SEO score > 90

        // Resource Hints
        'uses-rel-preconnect': 'off',
        'uses-rel-preload': 'off',

        // JavaScript Performance
        'bootup-time': ['warn', { maxNumericValue: 3500 }], // JS execution time < 3.5s
        'mainthread-work-breakdown': ['warn', { maxNumericValue: 4000 }], // Main thread work < 4s
        'dom-size': ['warn', { maxNumericValue: 1500 }], // DOM nodes < 1500

        // Network Performance
        'network-requests': ['warn', { maxNumericValue: 50 }], // < 50 network requests
        'total-byte-weight': ['warn', { maxNumericValue: 2097152 }], // < 2MB total weight
        'uses-optimized-images': ['warn', { maxNumericValue: 0 }],
        'modern-image-formats': 'off', // We're using AVIF/WebP in next.config.ts
        'uses-text-compression': 'off', // Handled by Next.js compression
        'uses-responsive-images': 'off', // Handled by Next.js Image component

        // Code Quality
        'unused-javascript': ['warn', { maxNumericValue: 51200 }], // < 50KB unused JS
        'unused-css-rules': 'off', // Tailwind CSS purges unused styles
        'duplicated-javascript': ['warn', { maxNumericValue: 0 }],

        // Accessibility
        'color-contrast': 'warn',
        'image-alt': 'warn',
        'label': 'warn',
        'link-name': 'warn',
        'meta-viewport': 'error',

        // PWA
        'viewport': 'error',
        'installable-manifest': 'off', // Will implement if PWA is required
        'splash-screen': 'off',
        'themed-omnibox': 'off',
        'maskable-icon': 'off',

        // Security
        'is-on-https': 'off', // Local testing is HTTP
        'external-anchors-use-rel-noopener': 'warn',
        'geolocation-on-start': 'warn',
        'notification-on-start': 'warn',
      },
    },
    upload: {
      // Configure upload target (optional - for CI/CD integration)
      // Uncomment and configure when ready to use Lighthouse CI server
      // target: 'temporary-public-storage',
      // Or use custom LHCI server:
      // target: 'lhci',
      // serverBaseUrl: 'http://your-lhci-server.com',
      // token: process.env.LHCI_TOKEN,
    },
  },
};
