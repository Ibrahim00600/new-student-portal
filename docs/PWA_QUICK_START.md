# PWA Quick Start Guide

## Development Setup

### 1. Enable PWA in Development (Optional)

Create or update `.env.local`:

```bash
NEXT_PUBLIC_PWA_ENABLED=true
```

### 2. Build and Test

```bash
# Install dependencies (if needed)
npm install

# Build the application
npm run build

# Start production server
npm run start
```

### 3. Open in Browser

Navigate to `http://localhost:3000` (or your configured port)

## Testing

### Chrome DevTools Testing

1. Open Chrome DevTools (F12)
2. Go to **Application** tab
3. Check sections:
   - **Service Workers**: Should show registered worker
   - **Manifest**: Should show app details
   - **Cache Storage**: Should show 3 caches after browsing

### Offline Testing

1. Load the app and navigate around
2. Open DevTools > **Network** tab
3. Check **Offline** checkbox
4. Try navigating to different pages
5. Should see offline page with retry button

### Install Testing

1. Look for install prompt in address bar (desktop) or "Add to Home Screen" (mobile)
2. Click to install
3. App should open in standalone window
4. Check that app icon appears on home screen/desktop

## Features Implemented

### Cache Strategies

- **Cache-First**: Static assets (CSS, JS, fonts)
- **Network-First**: API calls (4-minute stale time)
- **Stale-While-Revalidate**: Images

### Critical Assets Pre-cached

- `/` - Home page
- `/offline` - Offline fallback page
- `/dashboard` - Dashboard page
- `/logo.png`, `/logo192.png`, `/logo512.png` - Icons
- `/manifest.json` - Web app manifest

### Offline Features

- View previously loaded pages
- Access cached API responses
- Browse cached images
- Custom offline page with retry functionality

### Update Mechanism

- Automatic update detection
- Toast notification when update available
- "Update Now" button to apply immediately
- Automatic page reload after update

## Manual Steps (If Needed)

### Optional: Remove next-pwa Dependency

Since we're now using a custom service worker, you can optionally remove the `next-pwa` package:

```bash
npm uninstall next-pwa
```

**Note:** This is optional and won't affect functionality. The custom implementation takes precedence.

### Optional: Configure Push Notifications

If you want to enable push notifications:

1. Generate VAPID keys:
   ```bash
   npx web-push generate-vapid-keys
   ```

2. Add public key to `.env.local`:
   ```bash
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key_here
   ```

3. Implement server-side push API endpoint

## Troubleshooting

### Service Worker Not Registering

**Problem:** No service worker in DevTools

**Solutions:**
- Ensure using HTTPS or localhost
- Check if `NEXT_PUBLIC_PWA_ENABLED=true` (development only)
- Hard reload (Ctrl+Shift+R / Cmd+Shift+R)
- Check browser console for errors

### Old Service Worker Stuck

**Problem:** Changes not reflecting

**Solutions:**
1. DevTools > Application > Service Workers
2. Click "Unregister" on old worker
3. Hard reload page
4. Clear cache storage

### Offline Page Not Showing

**Problem:** Error page instead of offline page

**Solutions:**
- Verify `/offline` route exists
- Check if offline page is in critical assets
- Clear cache and reload
- Test with DevTools offline mode first

## Verification Checklist

- [ ] Service worker registers on page load
- [ ] Three caches created (static-assets, api-cache, images-cache)
- [ ] Critical assets pre-cached on install
- [ ] Offline page loads when offline
- [ ] Previously visited pages work offline
- [ ] Update notification shows for new versions
- [ ] App can be installed (Add to Home Screen)
- [ ] Icons display correctly in all sizes
- [ ] Manifest validates in DevTools

## Browser Console Logs

Look for these log messages:

```
[Service Worker] Loaded successfully
[Service Worker] Installing...
[Service Worker] Pre-caching critical assets
[Service Worker] Installation complete
[Service Worker] Activating...
[Service Worker] Activation complete
[PWA] Registering service worker...
[PWA] Service worker registered successfully
```

## Production Deployment

### Pre-deployment Checklist

- [ ] Build completes without errors
- [ ] HTTPS is configured on server
- [ ] Service worker accessible at `/service-worker.js`
- [ ] Manifest accessible at `/manifest.json`
- [ ] All icons present in `/public` directory
- [ ] Test on multiple browsers
- [ ] Test on mobile devices

### Post-deployment Testing

1. Visit site and verify service worker registers
2. Test offline functionality
3. Test install prompt
4. Verify caching works correctly
5. Check Lighthouse PWA score (should be 100)

## Support

For detailed documentation, see `PWA_IMPLEMENTATION.md`

## Quick Commands

```bash
# Development with PWA enabled
NEXT_PUBLIC_PWA_ENABLED=true npm run dev

# Production build
npm run build && npm run start

# Check service worker in production
# Open: http://localhost:3000
# DevTools > Application > Service Workers
```

## Success Indicators

✅ Service worker shows as "activated and running"
✅ Cache storage shows 3 caches
✅ Offline page loads when network disabled
✅ Install prompt appears
✅ Toast notification for updates
✅ Lighthouse PWA score: 100

## Next Steps

1. Test thoroughly in development
2. Deploy to staging/production
3. Test on real devices
4. Monitor service worker errors
5. Consider implementing push notifications
6. Add background sync for offline actions
