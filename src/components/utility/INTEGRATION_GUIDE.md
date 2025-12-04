# Integration Guide for Utility Components

This guide shows you exactly how to integrate the ErrorBoundary and OfflineIndicator components into your Cosmopolitan Student Portal application.

## Quick Start

### Option 1: Global Integration (Recommended)

Add both components to your root layout for app-wide protection:

```tsx
// src/app/layout.tsx
import { ErrorBoundary } from '@/components/utility/error-boundary';
import { OfflineIndicator } from '@/components/utility/offline-indicator';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationMismatch>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        <ErrorBoundary>
          <OfflineIndicator />
          {children}
          <Toaster />
        </ErrorBoundary>
      </body>
    </html>
  );
}
```

### Option 2: Dashboard-Only Integration

Add components only to authenticated routes:

```tsx
// src/app/(dashboard)/layout.tsx
import { ErrorBoundary } from '@/components/utility/error-boundary';
import { OfflineIndicator } from '@/components/utility/offline-indicator';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ErrorBoundary>
      <OfflineIndicator />
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
            {children}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
}
```

---

## Advanced Integration Examples

### Example 1: Error Tracking with External Service

Integrate with error tracking services like Sentry:

```tsx
// src/app/layout.tsx
import { ErrorBoundary } from '@/components/utility/error-boundary';
import type { ErrorInfo } from 'react';

// Mock Sentry integration (replace with actual Sentry import)
const logErrorToSentry = (error: Error, errorInfo: ErrorInfo) => {
  // Sentry.captureException(error, {
  //   contexts: {
  //     react: {
  //       componentStack: errorInfo.componentStack,
  //     },
  //   },
  // });
  console.error('Logged to error tracking:', error, errorInfo);
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary onError={logErrorToSentry}>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
```

### Example 2: Custom Offline Behavior

Handle offline status changes in your app:

```tsx
// src/app/layout.tsx
'use client';

import { OfflineIndicator } from '@/components/utility/offline-indicator';
import { toast } from 'sonner';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const handleStatusChange = (isOnline: boolean) => {
    if (!isOnline) {
      // Pause API polling or real-time updates
      console.log('Going offline - pausing background tasks');

      // Show custom notification
      toast.warning('Working offline', {
        description: 'Some features may be limited',
      });
    } else {
      // Resume API polling or sync data
      console.log('Back online - resuming background tasks');

      // Trigger data sync
      syncOfflineData();

      toast.success('Connected', {
        description: 'All features are now available',
      });
    }
  };

  const syncOfflineData = async () => {
    // Implement your data sync logic here
    console.log('Syncing offline data...');
  };

  return (
    <>
      <OfflineIndicator
        onStatusChange={handleStatusChange}
        offlineMessage="Connection lost - Working in offline mode"
        onlineMessage="Connected - Syncing your data..."
        reconnectDisplayDuration={5000}
      />
      {children}
    </>
  );
}
```

### Example 3: Component-Level Error Boundaries

Protect specific features with isolated error boundaries:

```tsx
// src/app/dashboard/page.tsx
import { ErrorBoundary } from '@/components/utility/error-boundary';
import { StudentInfoCard } from '@/components/dashboard/student-info-card';
import { GPACard } from '@/components/dashboard/gpa-card';
import { PerformanceChart } from '@/components/dashboard/performance-chart';

export default function DashboardPage() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* Each section has its own error boundary */}
      <ErrorBoundary
        fallback={
          <div className="p-4 text-center text-red-600">
            Failed to load student info
          </div>
        }
      >
        <StudentInfoCard />
      </ErrorBoundary>

      <ErrorBoundary
        fallback={
          <div className="p-4 text-center text-red-600">
            Failed to load GPA
          </div>
        }
      >
        <GPACard />
      </ErrorBoundary>

      <ErrorBoundary
        fallback={
          <div className="p-4 text-center text-red-600">
            Failed to load performance chart
          </div>
        }
      >
        <PerformanceChart />
      </ErrorBoundary>
    </div>
  );
}
```

### Example 4: Using Hooks in Functional Components

Use the provided hooks for more control:

```tsx
// src/components/features/DataSyncButton.tsx
'use client';

import { useState } from 'react';
import { useOnlineStatus } from '@/components/utility/offline-indicator';
import { useErrorHandler } from '@/components/utility/error-boundary';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export function DataSyncButton() {
  const isOnline = useOnlineStatus();
  const handleError = useErrorHandler();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    if (!isOnline) {
      toast.error('Cannot sync while offline');
      return;
    }

    setIsSyncing(true);
    try {
      const response = await fetch('/api/sync', { method: 'POST' });
      if (!response.ok) throw new Error('Sync failed');

      const data = await response.json();
      toast.success(`Synced ${data.count} items`);
    } catch (error) {
      // This will trigger the nearest ErrorBoundary
      handleError(error as Error);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Button
      onClick={handleSync}
      disabled={!isOnline || isSyncing}
      variant={isOnline ? 'default' : 'outline'}
    >
      <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
      {isOnline ? 'Sync Data' : 'Offline'}
    </Button>
  );
}
```

### Example 5: Offline-Aware Form with Local Storage

Save form data when offline and sync when online:

```tsx
// src/components/forms/OfflineAwareForm.tsx
'use client';

import { useEffect, useState } from 'react';
import { useOnlineStatus } from '@/components/utility/offline-indicator';
import { useErrorHandler } from '@/components/utility/error-boundary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const STORAGE_KEY = 'pending_form_submissions';

export function OfflineAwareForm() {
  const isOnline = useOnlineStatus();
  const handleError = useErrorHandler();
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [pendingCount, setPendingCount] = useState(0);

  // Check for pending submissions on mount and when coming online
  useEffect(() => {
    const pending = localStorage.getItem(STORAGE_KEY);
    if (pending) {
      const submissions = JSON.parse(pending);
      setPendingCount(submissions.length);

      // Auto-sync when online
      if (isOnline && submissions.length > 0) {
        syncPendingSubmissions(submissions);
      }
    }
  }, [isOnline]);

  const syncPendingSubmissions = async (submissions: any[]) => {
    try {
      for (const submission of submissions) {
        await fetch('/api/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(submission),
        });
      }

      // Clear pending submissions
      localStorage.removeItem(STORAGE_KEY);
      setPendingCount(0);
      toast.success('All pending submissions synced!');
    } catch (error) {
      console.error('Failed to sync:', error);
      toast.error('Failed to sync some submissions');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isOnline) {
      // Save to local storage when offline
      const pending = localStorage.getItem(STORAGE_KEY);
      const submissions = pending ? JSON.parse(pending) : [];
      submissions.push({ ...formData, timestamp: Date.now() });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
      setPendingCount(submissions.length);

      toast.info('Saved offline - will sync when online');
      setFormData({ name: '', email: '' });
      return;
    }

    // Submit normally when online
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Submission failed');

      toast.success('Submitted successfully!');
      setFormData({ name: '', email: '' });
    } catch (error) {
      handleError(error as Error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {pendingCount > 0 && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded text-sm">
          {pendingCount} submission(s) pending sync
        </div>
      )}

      <Input
        type="text"
        placeholder="Name"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />

      <Input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        required
      />

      <Button type="submit" className="w-full">
        {isOnline ? 'Submit' : 'Save Offline'}
      </Button>
    </form>
  );
}
```

---

## Testing Your Integration

### Test ErrorBoundary

Create a test component that throws an error:

```tsx
// src/app/test-error/page.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

function BrokenComponent() {
  throw new Error('This is a test error!');
  return null;
}

export default function TestErrorPage() {
  const [showError, setShowError] = useState(false);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Error Boundary</h1>
      <Button onClick={() => setShowError(true)}>
        Trigger Error
      </Button>
      {showError && <BrokenComponent />}
    </div>
  );
}
```

### Test OfflineIndicator

1. Open browser DevTools (F12)
2. Go to Network tab
3. Toggle "Offline" checkbox
4. Watch the indicator appear/disappear

Or test programmatically:

```tsx
// In browser console or component
window.dispatchEvent(new Event('offline'));
// Wait a few seconds...
window.dispatchEvent(new Event('online'));
```

---

## Troubleshooting

### ErrorBoundary not catching errors

**Problem**: Errors in event handlers or async code not caught

**Solution**: Wrap async code in try/catch and use `useErrorHandler`:

```tsx
const handleError = useErrorHandler();

const fetchData = async () => {
  try {
    const response = await fetch('/api/data');
    if (!response.ok) throw new Error('Failed');
    // Process data...
  } catch (error) {
    handleError(error as Error);
  }
};
```

### OfflineIndicator showing incorrect status

**Problem**: Indicator shows offline when internet is available

**Note**: `navigator.onLine` only detects network interface status, not actual internet connectivity. For mission-critical features, implement additional connectivity checks:

```tsx
const checkConnectivity = async () => {
  try {
    const response = await fetch('/api/health', {
      method: 'HEAD',
      cache: 'no-cache',
    });
    return response.ok;
  } catch {
    return false;
  }
};
```

### Hydration mismatch with OfflineIndicator

**Problem**: Console warning about hydration mismatch

**Solution**: The OfflineIndicator already handles this by checking `isInitialized` before rendering. If you still see issues, ensure the component is marked as `'use client'` and isn't being pre-rendered with incorrect state.

---

## Performance Considerations

### ErrorBoundary
- Minimal performance impact
- Only renders fallback when error occurs
- Consider using multiple boundaries to isolate failures

### OfflineIndicator
- Lightweight event listeners
- No polling or heavy operations
- AnimatePresence only runs during transitions
- Safe to use globally

---

## Best Practices Summary

1. **Place ErrorBoundary at multiple levels** - One global + specific feature boundaries
2. **Place OfflineIndicator once** - In root or dashboard layout
3. **Handle offline gracefully** - Queue operations, show appropriate UI
4. **Test error scenarios** - Verify boundaries work as expected
5. **Monitor in production** - Integrate with error tracking services
6. **Inform users clearly** - Provide actionable error messages
7. **Sync offline data** - Resume operations when connection restored

---

## Next Steps

1. Add ErrorBoundary to your root layout
2. Add OfflineIndicator to your root layout
3. Test both components using the testing guides above
4. Integrate error tracking (optional but recommended)
5. Implement offline data persistence for critical forms

For more details, see the main [README.md](./README.md) file.
