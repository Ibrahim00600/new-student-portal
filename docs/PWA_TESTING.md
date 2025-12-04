# PWA Testing Guide

## Cosmopolitan Student Portal - Testing Progressive Web App Features

This guide provides step-by-step instructions for testing push notifications, offline caching, and other PWA features.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Testing Push Notifications](#testing-push-notifications)
3. [Testing Offline Mode](#testing-offline-mode)
4. [Testing Background Sync](#testing-background-sync)
5. [Testing Cache Strategies](#testing-cache-strategies)
6. [Browser-Specific Testing](#browser-specific-testing)
7. [Common Issues](#common-issues)
8. [Automated Testing](#automated-testing)

---

## Prerequisites

### Required Tools

1. **Modern Browser** (Chrome, Firefox, Safari, or Edge)
2. **Browser DevTools** (F12 or Cmd+Option+I)
3. **HTTPS Connection** (localhost is exempt)
4. **VAPID Keys** (generated and configured)

### Setup Checklist

- [ ] Environment variables configured (`.env.local`)
- [ ] Database table `push_subscriptions` created
- [ ] Service worker registered and active
- [ ] npm packages installed (`npm install`)
- [ ] Development server running (`npm run dev`)

### Verify Setup

```bash
# Check environment variables
echo $NEXT_PUBLIC_VAPID_PUBLIC_KEY

# Check database
mysql -u root -p cosmopolitanedu -e "SHOW TABLES LIKE 'push_subscriptions';"

# Start development server
npm run dev
```

---

## Testing Push Notifications

### Test 1: Check Browser Support

**Purpose**: Verify push notifications are supported

**Steps**:
1. Open browser console (F12)
2. Run:
   ```javascript
   console.log('Push supported:', 'PushManager' in window);
   console.log('Notification supported:', 'Notification' in window);
   console.log('Service Worker supported:', 'serviceWorker' in navigator);
   ```
3. All should return `true`

**Expected Result**: All three APIs are supported

**If Failed**: Use a modern browser (Chrome 42+, Firefox 44+, Safari 16.4+)

---

### Test 2: Request Notification Permission

**Purpose**: Test permission request flow

**Steps**:
1. Navigate to notification settings page
2. Click "Enable Notifications" button
3. Browser should show permission prompt
4. Click "Allow"

**Expected Result**:
- Permission granted
- Status changes to "Enabled"
- No errors in console

**Verify**:
```javascript
console.log('Permission:', Notification.permission);
// Should output: "granted"
```

**If Failed**:
- Check browser notification settings
- Try in incognito mode
- Reset permissions: DevTools → Application → Storage → Clear site data

---

### Test 3: Create Push Subscription

**Purpose**: Verify subscription is created and saved

**Steps**:
1. After granting permission, subscription should be automatic
2. Check console for "Push subscription saved" message
3. Verify in DevTools:
   - Application → Service Workers → Check "activated and running"
   - Application → Storage → IndexedDB → Check for subscription data

**Expected Result**:
- Subscription created
- Saved to database
- No errors

**Verify in Database**:
```sql
SELECT * FROM push_subscriptions WHERE student_id = 'YOUR_STUDENT_ID';
```

**If Failed**:
- Check VAPID public key is configured
- Verify service worker is active
- Check console for errors
- Verify database table exists

---

### Test 4: Send Test Notification

**Purpose**: Test local notification display

**Steps**:
1. Click "Send Test" button in notification settings
2. Notification should appear in system tray/notification center

**Expected Result**:
- Notification appears with title "Test Notification"
- Click opens the application
- Notification can be dismissed

**Test Programmatically**:
```javascript
import { sendTestNotification } from '@/lib/pwa/notification-manager';
await sendTestNotification();
```

**If Failed**:
- Check notification permission is granted
- Verify service worker is active
- Check browser notification settings (not muted/DND)
- Try in different browser

---

### Test 5: Send Push from Server

**Purpose**: Test server-to-client push notification

**Steps**:
1. Use API endpoint to send push:
   ```bash
   curl -X POST http://localhost:3002/api/push/send \
     -H "Content-Type: application/json" \
     -d '{
       "studentId": "YOUR_STUDENT_ID",
       "type": "NEW_RESULTS",
       "title": "Test Push",
       "body": "This is a test push notification"
     }'
   ```
2. Check response
3. Notification should appear

**Expected Result**:
- API returns success
- Push notification received and displayed
- Click opens app to correct page

**Note**: Requires `web-push` package installed

**If Failed**:
- Verify web-push is installed: `npm list web-push`
- Check VAPID private key is configured
- Verify subscription exists in database
- Check server logs for errors

---

### Test 6: Notification Actions

**Purpose**: Test notification action buttons

**Steps**:
1. Send notification with actions
2. Click action button (e.g., "View Results")
3. App should open to correct page

**Test Code**:
```javascript
await sendLocalNotification('NEW_RESULTS', {
  title: 'New Results',
  body: 'Your exam results are ready',
  data: { url: '/results' },
});
```

**Expected Result**:
- Notification shows action buttons
- Clicking action navigates to correct page
- Notification is dismissed

---

### Test 7: Unsubscribe

**Purpose**: Test unsubscribing from push notifications

**Steps**:
1. Click "Disable Notifications" button
2. Subscription should be removed

**Expected Result**:
- Status changes to "Disabled"
- Subscription removed from browser
- Removed from database

**Verify**:
```javascript
const registration = await navigator.serviceWorker.ready;
const subscription = await registration.pushManager.getSubscription();
console.log('Subscription:', subscription); // Should be null
```

---

## Testing Offline Mode

### Test 1: Go Offline

**Purpose**: Test offline detection

**Steps**:
1. Open DevTools → Network tab
2. Check "Offline" checkbox
3. OR: Disconnect from network

**Expected Result**:
- Connection status changes to offline
- Offline banner appears
- Console logs "Connection lost - Offline"

**Verify**:
```javascript
import { isOnline, isOffline } from '@/lib/pwa/connection-status';
console.log('Online:', isOnline()); // false
console.log('Offline:', isOffline()); // true
```

---

### Test 2: Load Cached Data

**Purpose**: Verify cached data is accessible offline

**Steps**:
1. Visit a page while online (e.g., Results page)
2. Wait for data to load and be cached
3. Go offline (DevTools → Network → Offline)
4. Refresh page or navigate away and back
5. Data should load from cache

**Expected Result**:
- Page loads successfully offline
- Data displayed from cache
- "Cached data" badge shown
- No network errors

**Verify in DevTools**:
- Application → Storage → IndexedDB → cosmopolitan-portal-cache
- Check for cached entries

---

### Test 3: Offline Form Submission

**Purpose**: Test request queuing when offline

**Steps**:
1. Go offline
2. Try to submit a form (e.g., mark attendance)
3. Request should be queued

**Expected Result**:
- Form submission fails gracefully
- Request added to queue
- User notified request will retry when online
- No data loss

**Verify Queue**:
```javascript
import { getRequestQueueSize } from '@/lib/pwa/request-queue';
const size = await getRequestQueueSize();
console.log('Queued requests:', size);
```

---

### Test 4: Come Back Online

**Purpose**: Test background sync when connection restored

**Steps**:
1. While offline, queue some requests (Test 3)
2. Go back online (DevTools → Network → uncheck Offline)
3. Wait a few seconds

**Expected Result**:
- Console logs "Connection restored - Online"
- Queued requests automatically processed
- Queue size reduces to 0
- UI updates with fresh data

**Verify**:
```javascript
// Should be empty after processing
const size = await getRequestQueueSize();
console.log('Remaining in queue:', size); // Should be 0
```

---

### Test 5: Cache Expiration

**Purpose**: Test cache TTL and expiration

**Steps**:
1. Load data (gets cached with TTL)
2. Wait longer than TTL (e.g., 5 minutes for results)
3. Try to access data offline
4. Should show as expired

**Expected Result**:
- Expired cache entries not returned
- Fresh data fetched when online
- Old cache cleared automatically

**Test with Short TTL**:
```javascript
import { setCache, getCache } from '@/lib/pwa/indexeddb-manager';
import { OBJECT_STORES } from '@/lib/pwa/db-schema';

// Cache with 10 second TTL
await setCache(OBJECT_STORES.TEST, 'test-key', { value: 123 }, 10000);

// Wait 11 seconds
await new Promise(resolve => setTimeout(resolve, 11000));

// Try to get - should be null (expired)
const data = await getCache(OBJECT_STORES.TEST, 'test-key');
console.log('Cached data:', data); // null
```

---

## Testing Background Sync

### Test 1: Queue Request

**Purpose**: Test manual request queueing

**Steps**:
1. Queue a request:
   ```javascript
   import { enqueueRequest } from '@/lib/pwa/request-queue';

   await enqueueRequest('/api/test', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ test: true }),
     maxRetries: 3,
   });
   ```
2. Check queue size

**Expected Result**:
- Request added to queue
- ID returned
- Visible in IndexedDB

---

### Test 2: Process Queue

**Purpose**: Test queue processing

**Steps**:
1. Ensure some requests in queue
2. Go online
3. Manually trigger:
   ```javascript
   import { processRequestQueue } from '@/lib/pwa/request-queue';
   await processRequestQueue();
   ```

**Expected Result**:
- Queued requests sent to server
- Successful requests removed from queue
- Failed requests retry with backoff

---

### Test 3: Exponential Backoff

**Purpose**: Test retry backoff mechanism

**Steps**:
1. Queue request to failing endpoint
2. Watch console for retry attempts
3. Should see increasing delays: 1s, 2s, 4s, 8s, etc.

**Expected Result**:
- First retry: ~1 second
- Second retry: ~2 seconds
- Third retry: ~4 seconds
- Max retry: 60 seconds

---

## Testing Cache Strategies

### Test 1: Network First

**Purpose**: Test network-first cache strategy

**Steps**:
1. Use network-first query:
   ```javascript
   const { data } = useOfflineQuery({
     queryKey: ['test'],
     storeName: OBJECT_STORES.RESULTS,
     cacheKey: 'test-data',
     queryFn: fetchData,
     cacheStrategy: 'network-first',
   });
   ```
2. Load page online - should fetch from network
3. Go offline - should load from cache

**Expected Result**:
- Online: Fresh data from network
- Offline: Cached data displayed
- Cache updated after network fetch

---

### Test 2: Cache First

**Purpose**: Test cache-first strategy

**Steps**:
1. Use cache-first query
2. First load: Fetches from network, caches
3. Second load: Returns cached data immediately
4. Background updates cache

**Expected Result**:
- Instant load from cache
- Network fetch happens in background
- Cache updated silently

---

### Test 3: Stale While Revalidate

**Purpose**: Test stale-while-revalidate strategy

**Steps**:
1. Use SWR query
2. Load shows cached data instantly
3. Watch for background update
4. Data refreshes when new version arrives

**Expected Result**:
- Immediate cached data
- Background fetch
- UI updates when fresh data available
- Callback fired on update

---

## Browser-Specific Testing

### Chrome/Edge

**DevTools Tips**:
- Application → Service Workers
- Application → Storage → IndexedDB
- Application → Storage → Cache Storage
- Network → Offline checkbox

**Test Push**:
```javascript
// In console
registration.showNotification('Test', {
  body: 'Chrome test notification',
  icon: '/icon-192x192.png',
});
```

---

### Firefox

**DevTools Tips**:
- Storage → Service Workers
- Storage → IndexedDB
- Network → Throttling → Offline

**Test Push**:
- about:debugging → Service Workers
- Push button to trigger push event

---

### Safari

**DevTools Tips**:
- Storage → IndexedDB
- Service Workers → Console

**Known Issues**:
- Push notifications require iOS 16.4+ or macOS 12.1+
- Some cache APIs have size limitations
- Service worker may be killed more aggressively

**Safari Testing**:
1. Ensure iOS 16.4+ or macOS 12.1+
2. Enable push in Settings → Safari → Advanced
3. Test on actual device, not simulator (for iOS)

---

## Common Issues

### Issue: Notifications Not Showing

**Symptoms**: Permission granted but no notifications appear

**Solutions**:
1. Check browser notification settings (system level)
2. Verify Do Not Disturb is off
3. Check notification permission:
   ```javascript
   console.log(Notification.permission);
   ```
4. Test with simple notification:
   ```javascript
   new Notification('Test', { body: 'Direct notification' });
   ```
5. Verify service worker is active

---

### Issue: Cache Not Working

**Symptoms**: Data not cached or not loading from cache

**Solutions**:
1. Check IndexedDB in DevTools
2. Verify cache keys are consistent
3. Check TTL hasn't expired immediately
4. Clear all caches and retry:
   ```javascript
   import { clearAllCache } from '@/lib/pwa/indexeddb-manager';
   await clearAllCache();
   ```
5. Check for QuotaExceededError

---

### Issue: Service Worker Not Updating

**Symptoms**: Code changes not reflected

**Solutions**:
1. Hard refresh: Ctrl+Shift+R (Cmd+Shift+R on Mac)
2. DevTools → Application → Service Workers → Unregister
3. Clear cache: DevTools → Application → Clear storage
4. Update service worker version number
5. Check "Update on reload" in DevTools

---

### Issue: Offline Detection Failing

**Symptoms**: App thinks it's online when offline or vice versa

**Solutions**:
1. Check navigator.onLine:
   ```javascript
   console.log('Navigator online:', navigator.onLine);
   ```
2. Test actual network request:
   ```javascript
   fetch('/api/health').then(res => console.log('Online')).catch(() => console.log('Offline'));
   ```
3. Some proxies/firewalls may interfere
4. Test with real network disconnect

---

### Issue: Push Subscription Fails

**Symptoms**: Subscription creation throws error

**Solutions**:
1. Verify VAPID public key is correct (URL-safe Base64)
2. Check service worker is active
3. Ensure HTTPS (or localhost)
4. Clear service worker and reregister:
   ```javascript
   navigator.serviceWorker.getRegistrations().then(regs => {
     regs.forEach(reg => reg.unregister());
   });
   ```
5. Check VAPID key format (no line breaks, correct encoding)

---

## Automated Testing

### Unit Tests

Create tests for PWA utilities:

```typescript
// __tests__/pwa/cache-utils.test.ts
import { cacheApiResponse, getCachedData } from '@/lib/pwa/cache-utils';
import { OBJECT_STORES } from '@/lib/pwa/db-schema';

describe('Cache Utils', () => {
  it('should cache and retrieve data', async () => {
    const testData = { id: 1, name: 'Test' };

    await cacheApiResponse(
      OBJECT_STORES.STUDENT_INFO,
      'test-key',
      testData
    );

    const cached = await getCachedData(
      OBJECT_STORES.STUDENT_INFO,
      'test-key'
    );

    expect(cached).toEqual(testData);
  });
});
```

### Integration Tests

Test offline scenarios:

```typescript
// __tests__/integration/offline.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { useOfflineQuery } from '@/hooks/use-offline-query';

describe('Offline Functionality', () => {
  it('should load cached data when offline', async () => {
    // Mock offline state
    Object.defineProperty(navigator, 'onLine', {
      value: false,
      writable: true,
    });

    // Render component that uses offline query
    render(<ResultsPage />);

    // Should show cached data
    await waitFor(() => {
      expect(screen.getByText('Cached data')).toBeInTheDocument();
    });
  });
});
```

### End-to-End Tests

Use Playwright or Cypress:

```typescript
// e2e/pwa.spec.ts
import { test, expect } from '@playwright/test';

test('should receive push notification', async ({ page, context }) => {
  // Grant notification permission
  await context.grantPermissions(['notifications']);

  // Navigate to app
  await page.goto('/');

  // Enable notifications
  await page.click('text=Enable Notifications');

  // Send test notification
  await page.click('text=Send Test');

  // Wait for notification (requires notification API mocking)
  // Verify notification appeared
});
```

---

## Performance Testing

### Measure Cache Performance

```javascript
// Test cache hit/miss rates
let hits = 0;
let misses = 0;

async function testCachePerformance() {
  for (let i = 0; i < 100; i++) {
    const start = performance.now();
    const data = await getCachedData(OBJECT_STORES.RESULTS, 'test');
    const end = performance.now();

    if (data) {
      hits++;
      console.log(`Hit: ${end - start}ms`);
    } else {
      misses++;
      console.log(`Miss: ${end - start}ms`);
    }
  }

  console.log(`Hit rate: ${(hits / (hits + misses) * 100).toFixed(2)}%`);
}
```

### Measure Offline Performance

```javascript
// Compare online vs offline load times
async function comparePerformance() {
  // Online
  const onlineStart = performance.now();
  await fetchData();
  const onlineEnd = performance.now();
  console.log(`Online: ${onlineEnd - onlineStart}ms`);

  // Offline (from cache)
  // Simulate offline
  const offlineStart = performance.now();
  const cached = await getCachedData(OBJECT_STORES.RESULTS, 'key');
  const offlineEnd = performance.now();
  console.log(`Offline: ${offlineEnd - offlineStart}ms`);
}
```

---

## Testing Checklist

### Before Release

- [ ] Push notifications work on all target browsers
- [ ] Offline mode works correctly
- [ ] Cache strategies perform as expected
- [ ] Background sync processes queued requests
- [ ] Cache clears on logout
- [ ] No console errors in normal operation
- [ ] Performance is acceptable (cache hits < 50ms)
- [ ] Mobile devices tested (iOS and Android)
- [ ] Different network conditions tested (slow 3G, offline, etc.)
- [ ] VAPID keys are properly secured
- [ ] Database migrations tested
- [ ] Error handling works correctly

---

## Additional Resources

- [Chrome DevTools for PWA](https://developer.chrome.com/docs/devtools/progressive-web-apps/)
- [Firefox DevTools for Service Workers](https://firefox-source-docs.mozilla.org/devtools-user/application/)
- [Safari Web Inspector](https://developer.apple.com/safari/tools/)
- [Lighthouse PWA Audit](https://developer.chrome.com/docs/lighthouse/pwa/)

---

## Reporting Issues

When reporting PWA issues, include:

1. **Browser & Version**: Chrome 120, Firefox 121, etc.
2. **Operating System**: Windows 11, macOS 14, iOS 17, etc.
3. **Steps to Reproduce**: Detailed steps
4. **Expected vs Actual**: What should happen vs what happened
5. **Console Errors**: Any errors in browser console
6. **Screenshots**: DevTools screenshots if relevant
7. **Network Logs**: Network tab showing failed requests

**Template**:
```
Browser: Chrome 120
OS: Windows 11
Issue: Push notifications not appearing

Steps:
1. Navigate to /settings
2. Click "Enable Notifications"
3. Click "Send Test"

Expected: Notification appears
Actual: No notification shown

Console Errors:
TypeError: Cannot read property 'subscribe' of undefined

Screenshot: [attached]
```
