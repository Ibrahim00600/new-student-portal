# Utility Components

This directory contains reusable utility components for the Cosmopolitan Student Portal.

## Components

### 1. ErrorBoundary

A React error boundary component that catches JavaScript errors in the component tree and displays a user-friendly fallback UI.

#### Features
- Catches and logs errors anywhere in child component tree
- Displays professional fallback UI with error details
- Reset button to attempt recovery
- Home button to navigate to dashboard
- Development-only stack trace display
- Custom fallback UI support
- Optional callback for external error tracking (e.g., Sentry)
- Console logging for debugging
- Responsive design with dark mode support

#### Usage

**Basic Usage:**
```tsx
import { ErrorBoundary } from '@/components/utility';

function App() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  );
}
```

**With Custom Error Handler:**
```tsx
import { ErrorBoundary } from '@/components/utility';

function App() {
  const handleError = (error: Error, errorInfo: ErrorInfo) => {
    // Send to error tracking service
    console.error('Error caught:', error, errorInfo);
    // Example: Sentry.captureException(error);
  };

  return (
    <ErrorBoundary onError={handleError}>
      <YourComponent />
    </ErrorBoundary>
  );
}
```

**With Custom Fallback UI:**
```tsx
import { ErrorBoundary } from '@/components/utility';

const customFallback = (
  <div className="p-4">
    <h1>Something went wrong</h1>
    <p>Please try again later</p>
  </div>
);

function App() {
  return (
    <ErrorBoundary fallback={customFallback}>
      <YourComponent />
    </ErrorBoundary>
  );
}
```

**Using the useErrorHandler Hook:**
```tsx
import { useErrorHandler } from '@/components/utility';

function MyComponent() {
  const handleError = useErrorHandler();

  const fetchData = async () => {
    try {
      const response = await fetch('/api/data');
      if (!response.ok) throw new Error('Failed to fetch');
      // Process data...
    } catch (error) {
      // This will trigger the nearest ErrorBoundary
      handleError(error as Error);
    }
  };

  return <button onClick={fetchData}>Load Data</button>;
}
```

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `children` | `ReactNode` | Yes | - | The component tree to protect |
| `fallback` | `ReactNode` | No | Default UI | Custom fallback UI to display on error |
| `onError` | `(error: Error, errorInfo: ErrorInfo) => void` | No | - | Callback for error tracking |

---

### 2. OfflineIndicator

A component that detects and displays the user's online/offline status with smooth animations.

#### Features
- Automatically detects online/offline status using `navigator.onLine`
- Listens to browser 'online' and 'offline' events
- Animated slide-in/slide-out transitions with Framer Motion
- Shows banner when connection is lost
- Optional "Back online" message with auto-hide
- Fixed positioning at top of screen (z-index: 9999)
- Fully responsive design
- Accessible with proper ARIA attributes
- Customizable messages and behavior
- Dark mode support
- Console logging for debugging
- Prevents hydration mismatch with SSR

#### Usage

**Basic Usage:**
```tsx
import { OfflineIndicator } from '@/components/utility';

function App() {
  return (
    <>
      <OfflineIndicator />
      <YourContent />
    </>
  );
}
```

**In Layout (Recommended):**
```tsx
// app/layout.tsx or app/(dashboard)/layout.tsx
import { OfflineIndicator } from '@/components/utility';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <OfflineIndicator />
        {children}
      </body>
    </html>
  );
}
```

**With Custom Configuration:**
```tsx
import { OfflineIndicator } from '@/components/utility';

function App() {
  const handleStatusChange = (isOnline: boolean) => {
    console.log('Connection status changed:', isOnline);
    // You could update app state, show notifications, etc.
  };

  return (
    <OfflineIndicator
      reconnectDisplayDuration={5000}
      offlineMessage="No internet connection. Some features may be unavailable."
      onlineMessage="Connection restored!"
      showReconnectMessage={true}
      onStatusChange={handleStatusChange}
    />
  );
}
```

**Using the useOnlineStatus Hook:**
```tsx
import { useOnlineStatus } from '@/components/utility';

function MyComponent() {
  const isOnline = useOnlineStatus();

  return (
    <div>
      {isOnline ? (
        <button onClick={handleSync}>Sync Data</button>
      ) : (
        <p>Offline mode - Changes will sync when online</p>
      )}
    </div>
  );
}
```

#### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `reconnectDisplayDuration` | `number` | No | `3000` | Duration (ms) to show "Back online" message |
| `offlineMessage` | `string` | No | `"You're offline. Check your internet connection."` | Message displayed when offline |
| `onlineMessage` | `string` | No | `"You're back online!"` | Message displayed when reconnected |
| `showReconnectMessage` | `boolean` | No | `true` | Whether to show "Back online" message |
| `onStatusChange` | `(isOnline: boolean) => void` | No | - | Callback when status changes |

---

## Installation

These components are already included in the project. No additional installation is required.

### Dependencies
- **ErrorBoundary**: React, shadcn/ui components (Button, Card), Lucide React icons
- **OfflineIndicator**: React, Framer Motion, shadcn/ui (Alert), Lucide React icons

---

## Integration Examples

### Wrapping the Entire App

```tsx
// app/layout.tsx
import { ErrorBoundary } from '@/components/utility';
import { OfflineIndicator } from '@/components/utility';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <OfflineIndicator />
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
```

### Protecting Specific Routes

```tsx
// app/(dashboard)/layout.tsx
import { ErrorBoundary } from '@/components/utility';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <div className="dashboard-layout">
        <Sidebar />
        <main>{children}</main>
      </div>
    </ErrorBoundary>
  );
}
```

### Protecting Individual Components

```tsx
// components/ComplexFeature.tsx
import { ErrorBoundary } from '@/components/utility';

function ComplexFeature() {
  return (
    <ErrorBoundary
      fallback={<div>Failed to load this feature</div>}
      onError={(error) => console.error('Feature error:', error)}
    >
      <DataVisualization />
      <UserInteractions />
      <RealTimeUpdates />
    </ErrorBoundary>
  );
}
```

---

## Best Practices

### ErrorBoundary

1. **Place at appropriate levels**: Use multiple error boundaries to isolate failures
2. **Custom error tracking**: Integrate with services like Sentry for production monitoring
3. **User-friendly messages**: Provide clear guidance on what users should do
4. **Avoid catching in event handlers**: Error boundaries don't catch errors in event handlers - use try/catch there
5. **Test error scenarios**: Verify error boundaries work by throwing test errors in development

### OfflineIndicator

1. **Place in layout**: Add once at the top level (e.g., root layout) to avoid duplicates
2. **Handle offline state**: Use `useOnlineStatus` hook in components that need online connectivity
3. **Queue operations**: Store user actions when offline and sync when online
4. **Inform users**: Let users know which features are unavailable offline
5. **Test thoroughly**: Test with browser DevTools Network throttling to simulate offline conditions

---

## Browser Compatibility

Both components are compatible with all modern browsers:
- Chrome/Edge 88+
- Firefox 87+
- Safari 14+
- Opera 74+

### navigator.onLine Limitations

Note that `navigator.onLine` only detects network interface status. A device might be connected to a network but not have internet access. Consider implementing additional connectivity checks for mission-critical features.

---

## TypeScript Support

All components are written in TypeScript with full type definitions. Import types as needed:

```tsx
import type { ErrorInfo } from 'react';
import { ErrorBoundary, useErrorHandler } from '@/components/utility';
```

---

## Testing

### Testing ErrorBoundary

```tsx
// Create a component that throws an error
function ThrowError() {
  throw new Error('Test error');
  return null;
}

// Test in your component
<ErrorBoundary>
  <ThrowError />
</ErrorBoundary>
```

### Testing OfflineIndicator

Use browser DevTools:
1. Open DevTools (F12)
2. Go to Network tab
3. Toggle "Offline" checkbox
4. Observe the offline indicator appearing/disappearing

Or programmatically:
```tsx
// Simulate offline
window.dispatchEvent(new Event('offline'));

// Simulate online
window.dispatchEvent(new Event('online'));
```

---

## Troubleshooting

### ErrorBoundary not catching errors

- Error boundaries only catch errors during rendering, lifecycle methods, and constructors
- They don't catch errors in:
  - Event handlers (use try/catch)
  - Asynchronous code (use try/catch or .catch())
  - Server-side rendering
  - Errors thrown in the error boundary itself

### OfflineIndicator not appearing

- Check z-index conflicts with other fixed/sticky elements
- Verify Framer Motion is installed (`framer-motion` in package.json)
- Check browser console for errors
- Ensure component is rendered at a high level (e.g., layout)

---

## Support

For issues or questions about these components, please:
1. Check this documentation
2. Review the component source code for inline comments
3. Contact the development team

---

## License

These components are part of the Cosmopolitan Student Portal and are proprietary.
