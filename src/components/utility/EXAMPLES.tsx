/**
 * USAGE EXAMPLES FOR UTILITY COMPONENTS
 *
 * This file contains practical examples of how to use ErrorBoundary and OfflineIndicator
 * in the Cosmopolitan Student Portal.
 *
 * DO NOT import this file in production code - it's for reference only.
 */

/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useState } from 'react';
import { ErrorBoundary, useErrorHandler } from './error-boundary';
import { OfflineIndicator, useOnlineStatus } from './offline-indicator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { ErrorInfo } from 'react';

// ============================================================================
// EXAMPLE 1: Basic ErrorBoundary Usage
// ============================================================================

function Example1_BasicErrorBoundary() {
  return (
    <ErrorBoundary>
      <YourApp />
    </ErrorBoundary>
  );
}

function YourApp() {
  return <div>Your app content here</div>;
}

// ============================================================================
// EXAMPLE 2: ErrorBoundary with Custom Error Handler
// ============================================================================

function Example2_ErrorBoundaryWithTracking() {
  const handleError = (error: Error, errorInfo: ErrorInfo) => {
    // Send to error tracking service (e.g., Sentry)
    console.error('Error tracked:', error, errorInfo);

    // You could send to your own logging service
    fetch('/api/log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
      }),
    }).catch(console.error);
  };

  return (
    <ErrorBoundary onError={handleError}>
      <YourApp />
    </ErrorBoundary>
  );
}

// ============================================================================
// EXAMPLE 3: ErrorBoundary with Custom Fallback
// ============================================================================

function Example3_CustomFallback() {
  const customFallback = (
    <Card className="p-8 m-4">
      <h2 className="text-xl font-bold text-red-600 mb-4">
        Oops! Something went wrong
      </h2>
      <p className="text-gray-700 mb-4">
        We're sorry for the inconvenience. Our team has been notified.
      </p>
      <Button onClick={() => window.location.reload()}>
        Reload Page
      </Button>
    </Card>
  );

  return (
    <ErrorBoundary fallback={customFallback}>
      <YourApp />
    </ErrorBoundary>
  );
}

// ============================================================================
// EXAMPLE 4: Using useErrorHandler Hook
// ============================================================================

function Example4_UseErrorHandler() {
  const handleError = useErrorHandler();
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/data');
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
    } catch (error) {
      // This will trigger the nearest ErrorBoundary
      handleError(error as Error);
    }
  };

  return (
    <div>
      <Button onClick={fetchData}>Load Data</Button>
      {data && <div>Data: {JSON.stringify(data)}</div>}
    </div>
  );
}

// ============================================================================
// EXAMPLE 5: Basic OfflineIndicator Usage
// ============================================================================

function Example5_BasicOfflineIndicator() {
  return (
    <div>
      <OfflineIndicator />
      <YourApp />
    </div>
  );
}

// ============================================================================
// EXAMPLE 6: OfflineIndicator with Custom Messages
// ============================================================================

function Example6_CustomOfflineMessages() {
  return (
    <div>
      <OfflineIndicator
        offlineMessage="No internet connection - Working in offline mode"
        onlineMessage="Connected! Your data is being synced..."
        reconnectDisplayDuration={5000}
        showReconnectMessage={true}
      />
      <YourApp />
    </div>
  );
}

// ============================================================================
// EXAMPLE 7: OfflineIndicator with Status Change Handler
// ============================================================================

function Example7_OfflineWithHandler() {
  const handleStatusChange = (isOnline: boolean) => {
    if (isOnline) {
      console.log('Back online - syncing data...');
      syncPendingData();
    } else {
      console.log('Gone offline - pausing real-time updates');
      pauseRealtimeUpdates();
    }
  };

  const syncPendingData = async () => {
    // Implement your sync logic
  };

  const pauseRealtimeUpdates = () => {
    // Pause WebSocket connections, polling, etc.
  };

  return (
    <div>
      <OfflineIndicator onStatusChange={handleStatusChange} />
      <YourApp />
    </div>
  );
}

// ============================================================================
// EXAMPLE 8: Using useOnlineStatus Hook
// ============================================================================

function Example8_UseOnlineStatus() {
  const isOnline = useOnlineStatus();
  const [message, setMessage] = useState('');

  const sendMessage = async () => {
    if (!isOnline) {
      // Queue message for later
      localStorage.setItem('pendingMessage', message);
      alert('Message saved - will send when online');
      return;
    }

    try {
      await fetch('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
      alert('Message sent!');
      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isOnline ? 'bg-green-500' : 'bg-red-500'
          }`}
        />
        <span>{isOnline ? 'Online' : 'Offline'}</span>
      </div>

      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message"
        className="w-full p-2 border rounded"
      />

      <Button onClick={sendMessage} disabled={!isOnline && !message}>
        {isOnline ? 'Send' : 'Save for Later'}
      </Button>
    </div>
  );
}

// ============================================================================
// EXAMPLE 9: Combining Both Components
// ============================================================================

function Example9_CombinedUsage() {
  const handleError = (error: Error, errorInfo: ErrorInfo) => {
    console.error('Error occurred:', error, errorInfo);
  };

  const handleStatusChange = (isOnline: boolean) => {
    console.log('Connection status changed:', isOnline);
  };

  return (
    <ErrorBoundary onError={handleError}>
      <OfflineIndicator onStatusChange={handleStatusChange} />
      <YourApp />
    </ErrorBoundary>
  );
}

// ============================================================================
// EXAMPLE 10: Component-Level Error Boundaries
// ============================================================================

function Example10_ComponentLevelBoundaries() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Each widget has its own error boundary */}
      <ErrorBoundary
        fallback={<div className="p-4 text-red-600">Widget 1 failed</div>}
      >
        <Widget1 />
      </ErrorBoundary>

      <ErrorBoundary
        fallback={<div className="p-4 text-red-600">Widget 2 failed</div>}
      >
        <Widget2 />
      </ErrorBoundary>

      <ErrorBoundary
        fallback={<div className="p-4 text-red-600">Widget 3 failed</div>}
      >
        <Widget3 />
      </ErrorBoundary>
    </div>
  );
}

function Widget1() {
  return <Card className="p-4">Widget 1 Content</Card>;
}
function Widget2() {
  return <Card className="p-4">Widget 2 Content</Card>;
}
function Widget3() {
  return <Card className="p-4">Widget 3 Content</Card>;
}

// ============================================================================
// EXAMPLE 11: Offline-Aware Data Fetching Component
// ============================================================================

function Example11_OfflineAwareComponent() {
  const isOnline = useOnlineStatus();
  const handleError = useErrorHandler();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    // Check cache first if offline
    if (!isOnline) {
      const cached = localStorage.getItem('cachedData');
      if (cached) {
        setData(JSON.parse(cached));
        return;
      }
      throw new Error('No cached data available');
    }

    setLoading(true);
    try {
      const response = await fetch('/api/data');
      if (!response.ok) throw new Error('Failed to fetch');

      const result = await response.json();
      setData(result);

      // Cache for offline use
      localStorage.setItem('cachedData', JSON.stringify(result));
    } catch (error) {
      handleError(error as Error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, [isOnline]);

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {!isOnline && (
        <div className="p-2 bg-yellow-100 text-sm">
          Showing cached data (offline)
        </div>
      )}
      <ul>
        {data.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}

// ============================================================================
// EXAMPLE 12: Root Layout Integration (RECOMMENDED)
// ============================================================================

function Example12_RootLayoutIntegration() {
  return `
// app/layout.tsx
import { ErrorBoundary } from '@/components/utility/error-boundary';
import { OfflineIndicator } from '@/components/utility/offline-indicator';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cosmopolitan Student Portal',
  description: 'Student portal for Cosmopolitan University',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationMismatch>
      <body>
        <ErrorBoundary>
          <OfflineIndicator />
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
  `;
}

// ============================================================================
// EXAMPLE 13: Testing Error Boundary
// ============================================================================

function Example13_TestErrorBoundary() {
  const [shouldError, setShouldError] = useState(false);

  const BrokenComponent = () => {
    if (shouldError) {
      throw new Error('This is a test error!');
    }
    return <div>Component is working fine</div>;
  };

  return (
    <div>
      <Button onClick={() => setShouldError(true)}>
        Trigger Test Error
      </Button>
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    </div>
  );
}

// ============================================================================
// EXAMPLE 14: Form with Offline Support
// ============================================================================

function Example14_OfflineForm() {
  const isOnline = useOnlineStatus();
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [pendingSubmissions, setPendingSubmissions] = useState<any[]>([]);

  React.useEffect(() => {
    // Check for pending submissions
    const pending = localStorage.getItem('pendingSubmissions');
    if (pending) {
      setPendingSubmissions(JSON.parse(pending));
    }

    // Auto-sync when coming online
    if (isOnline && pendingSubmissions.length > 0) {
      syncPendingSubmissions();
    }
  }, [isOnline]);

  const syncPendingSubmissions = async () => {
    for (const submission of pendingSubmissions) {
      try {
        await fetch('/api/submit', {
          method: 'POST',
          body: JSON.stringify(submission),
        });
      } catch (error) {
        console.error('Failed to sync:', error);
      }
    }
    localStorage.removeItem('pendingSubmissions');
    setPendingSubmissions([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isOnline) {
      // Save offline
      const pending = [...pendingSubmissions, formData];
      setPendingSubmissions(pending);
      localStorage.setItem('pendingSubmissions', JSON.stringify(pending));
      alert('Saved offline - will sync when online');
      return;
    }

    // Submit normally
    try {
      await fetch('/api/submit', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      alert('Submitted successfully!');
      setFormData({ name: '', email: '' });
    } catch (error) {
      console.error('Submission failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {pendingSubmissions.length > 0 && (
        <div className="p-3 bg-yellow-100 text-sm rounded">
          {pendingSubmissions.length} submission(s) pending sync
        </div>
      )}

      <input
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Name"
        className="w-full p-2 border rounded"
        required
      />

      <input
        type="email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        placeholder="Email"
        className="w-full p-2 border rounded"
        required
      />

      <Button type="submit">
        {isOnline ? 'Submit' : 'Save Offline'}
      </Button>
    </form>
  );
}

export {
  Example1_BasicErrorBoundary,
  Example2_ErrorBoundaryWithTracking,
  Example3_CustomFallback,
  Example4_UseErrorHandler,
  Example5_BasicOfflineIndicator,
  Example6_CustomOfflineMessages,
  Example7_OfflineWithHandler,
  Example8_UseOnlineStatus,
  Example9_CombinedUsage,
  Example10_ComponentLevelBoundaries,
  Example11_OfflineAwareComponent,
  Example12_RootLayoutIntegration,
  Example13_TestErrorBoundary,
  Example14_OfflineForm,
};
