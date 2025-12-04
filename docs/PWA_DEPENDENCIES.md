# PWA Dependencies

## Required Packages for Progressive Web App Features

This document lists all packages required for PWA functionality in the Cosmopolitan Student Portal.

---

## Installation

### Core PWA Dependencies

```bash
# Install all PWA dependencies at once
npm install idb web-push
```

### Individual Package Installation

```bash
# IndexedDB wrapper (Promise-based API)
npm install idb

# Web Push notification library (server-side)
npm install web-push

# Types (if using TypeScript - should auto-install with packages)
npm install --save-dev @types/web-push
```

---

## Package Details

### 1. idb (v8.0.0+)

**Purpose**: Promise-based IndexedDB wrapper for easier database operations

**Why We Need It**:
- Provides modern async/await API for IndexedDB
- Simplifies database schema management
- Better error handling
- TypeScript support out of the box

**Usage in Project**:
```typescript
// src/lib/pwa/indexeddb-manager.ts
// src/lib/pwa/request-queue.ts
import { openDB, DBSchema, IDBPDatabase } from 'idb';
```

**Documentation**: https://github.com/jakearchibald/idb

**Size**: ~5 KB (minified + gzipped)

**License**: ISC

---

### 2. web-push (v3.6.0+)

**Purpose**: Server-side push notification sending

**Why We Need It**:
- Implements Web Push Protocol (RFC 8030)
- Handles VAPID authentication
- Encrypts push payloads
- Supports all major browsers

**Usage in Project**:
```typescript
// src/app/api/push/send/route.ts
import webpush from 'web-push';

webpush.setVapidDetails(
  'mailto:admin@cosmopolitan.ac.za',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

await webpush.sendNotification(subscription, payload);
```

**Documentation**: https://github.com/web-push-libs/web-push

**Size**: ~150 KB (server-only, not included in client bundle)

**License**: MIT

---

## Already Installed Dependencies

The following dependencies are already included in the project and support PWA features:

### @tanstack/react-query (v5.90.3)

**Purpose**: Data fetching and caching (enhanced by our offline utilities)

**PWA Integration**:
- Works with `useOfflineQuery` hook
- Manages query state
- Handles refetching when online

**No additional installation needed** - already in `package.json`

---

### next-pwa (v5.6.0)

**Purpose**: Next.js PWA plugin for service worker generation

**PWA Integration**:
- Generates service worker automatically
- Precaches static assets
- Handles offline routing

**No additional installation needed** - already in `package.json`

---

## Environment Setup

### 1. Generate VAPID Keys

VAPID (Voluntary Application Server Identification) keys are required for push notifications.

```bash
# Using web-push package
npx web-push generate-vapid-keys
```

**Output**:
```
=======================================
Public Key:
BKxyz123...

Private Key:
xyz789...
=======================================
```

### 2. Configure Environment Variables

Create or update `.env.local`:

```env
# VAPID Public Key (client-side accessible)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BKxyz123...

# VAPID Private Key (server-only, NEVER commit to git)
VAPID_PRIVATE_KEY=xyz789...

# VAPID Subject (contact email or URL)
VAPID_SUBJECT=mailto:admin@cosmopolitan.ac.za
```

**Security Notes**:
- ⚠️ **NEVER commit VAPID_PRIVATE_KEY to git**
- Add `.env.local` to `.gitignore`
- Use different keys for development and production
- Rotate keys every 6-12 months

---

## Database Setup

### Create Push Subscriptions Table

Run this SQL in your MySQL database:

```sql
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh_key TEXT NOT NULL,
  auth_key TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_student (student_id),
  INDEX idx_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Or using Prisma**:

```prisma
// Add to prisma/schema.prisma
model PushSubscription {
  id         Int      @id @default(autoincrement())
  studentId  String   @unique @map("student_id") @db.VarChar(50)
  endpoint   String   @db.Text
  p256dhKey  String   @map("p256dh_key") @db.Text
  authKey    String   @map("auth_key") @db.Text
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  @@index([studentId])
  @@map("push_subscriptions")
}
```

Then run:
```bash
npx prisma db push
```

---

## Browser API Dependencies

The following browser APIs are used (no npm packages required):

### Service Worker API
- **Support**: Chrome 40+, Firefox 44+, Safari 11.1+, Edge 17+
- **Purpose**: Background script for push notifications and caching
- **Usage**: Registered via `next-pwa`

### Push API
- **Support**: Chrome 42+, Firefox 44+, Safari 16.4+, Edge 17+
- **Purpose**: Receiving push notifications
- **Usage**: `navigator.serviceWorker.ready.pushManager`

### Notification API
- **Support**: Chrome 22+, Firefox 22+, Safari 16.4+, Edge 14+
- **Purpose**: Displaying notifications
- **Usage**: `Notification.requestPermission()`, `new Notification()`

### IndexedDB API
- **Support**: Chrome 24+, Firefox 16+, Safari 10+, Edge 12+
- **Purpose**: Client-side storage (via `idb` package)
- **Usage**: Wrapped by `idb` package

### Cache API
- **Support**: Chrome 40+, Firefox 41+, Safari 11.1+, Edge 17+
- **Purpose**: Service worker caching
- **Usage**: `caches.open()`, `cache.put()`

### Broadcast Channel API
- **Support**: Chrome 54+, Firefox 38+, Safari 15.4+, Edge 79+
- **Purpose**: Cross-tab communication
- **Usage**: `new BroadcastChannel('connection-status')`

---

## Development vs Production

### Development Setup

```bash
# Install dependencies
npm install

# Generate VAPID keys (dev)
npx web-push generate-vapid-keys

# Set up .env.local with dev keys
# Start development server
npm run dev
```

### Production Setup

```bash
# Generate separate production VAPID keys
npx web-push generate-vapid-keys

# Configure production environment variables
# (in hosting platform, e.g., Vercel, AWS, etc.)

# Build production bundle
npm run build

# Start production server
npm start
```

---

## Optional Dependencies

### For Enhanced Development

```bash
# Service worker development tools
npm install --save-dev workbox-cli

# Testing utilities
npm install --save-dev @testing-library/react @testing-library/jest-dom

# End-to-end testing
npm install --save-dev @playwright/test
```

---

## Version Compatibility

| Package | Minimum Version | Recommended | Notes |
|---------|----------------|-------------|-------|
| idb | 8.0.0 | Latest | TypeScript support improved in v8+ |
| web-push | 3.6.0 | Latest | RFC 8030 compliant |
| Node.js | 18.0.0 | 20.x LTS | Required for Next.js 15 |
| npm | 9.0.0 | Latest | For package installation |

---

## Troubleshooting Dependencies

### Issue: idb not found

```bash
# Verify installation
npm list idb

# Reinstall if needed
npm install idb --force

# Check import paths
# Should be: import { openDB } from 'idb';
```

### Issue: web-push types missing

```bash
# Install types explicitly
npm install --save-dev @types/web-push

# Verify installation
npm list @types/web-push
```

### Issue: Service worker not registering

```bash
# Check next-pwa configuration in next.config.ts
# Should include:
{
  pwa: {
    dest: 'public',
    disable: process.env.NODE_ENV === 'development',
  }
}
```

### Issue: VAPID keys not working

```bash
# Regenerate keys
npx web-push generate-vapid-keys

# Verify format (should be URL-safe Base64)
# No spaces, no line breaks
# Example: BKxyz123abc...
```

---

## Security Considerations

### Package Integrity

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update packages
npm update
```

### Dependency Scanning

Add to CI/CD pipeline:

```yaml
# .github/workflows/security.yml
name: Security Scan
on: [push]
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm audit --audit-level=high
```

---

## Build Size Impact

Impact on bundle sizes:

| Package | Client Bundle | Server Bundle |
|---------|--------------|---------------|
| idb | +5 KB | - |
| web-push | - | +150 KB |
| Total | +5 KB | +150 KB |

**Note**: Minimal impact on client bundle. Most PWA code is lazy-loaded.

---

## Alternative Options

If you need alternatives to the recommended packages:

### Instead of idb:
- **localForage** - Higher-level API, larger size (~20KB)
- **dexie.js** - More features, larger size (~40KB)
- **Native IndexedDB** - No dependency, more complex API

### Instead of web-push:
- **Firebase Cloud Messaging** - Google's push service, platform lock-in
- **OneSignal** - Third-party service, easier but less control
- **Custom implementation** - Using `node-fetch` and encryption libraries

**Recommendation**: Stick with `idb` and `web-push` for best balance of features and size.

---

## Migration Guide

### From localForage to idb

```typescript
// Old (localForage)
await localforage.setItem('key', value);
const data = await localforage.getItem('key');

// New (idb + our wrapper)
import { setCache, getCache } from '@/lib/pwa/indexeddb-manager';
await setCache(OBJECT_STORES.DATA, 'key', value);
const data = await getCache(OBJECT_STORES.DATA, 'key');
```

---

## License Compliance

All dependencies use permissive licenses:

- **idb**: ISC License (MIT-compatible)
- **web-push**: MIT License

Both are safe for commercial use with no attribution requirements beyond retaining license files.

---

## Support & Updates

### Staying Up-to-Date

```bash
# Check for outdated packages
npm outdated

# Update to latest compatible versions
npm update

# Update to latest versions (may have breaking changes)
npm install idb@latest web-push@latest
```

### Breaking Changes

Monitor these resources for breaking changes:
- [idb Releases](https://github.com/jakearchibald/idb/releases)
- [web-push Releases](https://github.com/web-push-libs/web-push/releases)

---

## Complete Installation Script

Copy and run this script for complete PWA setup:

```bash
#!/bin/bash

echo "Installing PWA dependencies..."
npm install idb web-push

echo "Generating VAPID keys..."
npx web-push generate-vapid-keys > vapid-keys.txt

echo "VAPID keys saved to vapid-keys.txt"
echo "⚠️  Add these to .env.local and DELETE vapid-keys.txt"

echo "Creating database table..."
echo "Run the SQL from PWA_DEPENDENCIES.md in your MySQL database"

echo "Setup complete!"
echo "Next steps:"
echo "1. Add VAPID keys to .env.local"
echo "2. Create push_subscriptions table in database"
echo "3. Delete vapid-keys.txt (security)"
echo "4. Start development: npm run dev"
```

---

## Verification Checklist

After installation, verify:

- [ ] `idb` package installed: `npm list idb`
- [ ] `web-push` package installed: `npm list web-push`
- [ ] VAPID keys generated and added to `.env.local`
- [ ] `push_subscriptions` table created in database
- [ ] No `npm audit` high vulnerabilities
- [ ] Service worker registering (check DevTools → Application)
- [ ] No import errors when starting dev server
- [ ] TypeScript types available (no red squiggles in IDE)

---

## Further Reading

- [idb Documentation](https://github.com/jakearchibald/idb)
- [web-push Documentation](https://github.com/web-push-libs/web-push)
- [Web Push Protocol RFC 8030](https://tools.ietf.org/html/rfc8030)
- [VAPID Specification](https://tools.ietf.org/html/rfc8292)
- [IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

---

## Contact

For dependency-related issues:
- Check [PWA Testing Guide](./PWA_TESTING.md)
- Review [PWA Implementation Guide](./PWA_IMPLEMENTATION.md)
- Contact development team
- File issue in project repository
