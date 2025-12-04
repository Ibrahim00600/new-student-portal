# Monitoring & Logging Guide

Comprehensive guide for monitoring, error tracking, and logging in the Cosmopolitan Student Portal.

## Table of Contents

- [Overview](#overview)
- [Error Tracking with Sentry](#error-tracking-with-sentry)
- [Performance Monitoring](#performance-monitoring)
- [Uptime Monitoring](#uptime-monitoring)
- [Application Logging](#application-logging)
- [Alert Configuration](#alert-configuration)
- [Monitoring Dashboard](#monitoring-dashboard)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

---

## Overview

Monitoring is critical for maintaining application health and quickly identifying issues. This guide covers:

- **Error Tracking**: Capture and track JavaScript errors, API errors, and exceptions
- **Performance Monitoring**: Track page load times, API response times, Core Web Vitals
- **Uptime Monitoring**: Monitor application availability and response times
- **Logging**: Structured logging for debugging and audit trails
- **Alerts**: Configure notifications for critical issues

**Key Metrics to Monitor:**

- Application uptime (target: 99.9%)
- Page load time (target: < 3s)
- API response time (target: < 500ms)
- Error rate (target: < 0.1%)
- Database query time (target: < 100ms)
- Memory usage
- CPU usage

---

## Error Tracking with Sentry

Sentry provides real-time error tracking with stack traces, user context, and issue management.

### Setup Sentry

#### 1. Create Sentry Account

1. Go to https://sentry.io
2. Sign up for a free account
3. Create a new project (select **Next.js**)
4. Copy your DSN (Data Source Name)

#### 2. Install Sentry SDK

```bash
npm install @sentry/nextjs
```

#### 3. Initialize Sentry

Run the Sentry setup wizard:

```bash
npx @sentry/wizard@latest -i nextjs
```

This creates the following files:
- `sentry.client.config.ts`
- `sentry.server.config.ts`
- `sentry.edge.config.ts`

#### 4. Configure Sentry

**File: `sentry.client.config.ts`**

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,

  // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring.
  // We recommend adjusting this value in production
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Capture Replay for 10% of all sessions,
  // plus for 100% of sessions with an error
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,

  // You can remove this option if you're not planning to use the Sentry Session Replay feature:
  integrations: [
    new Sentry.Replay({
      // Additional Replay configuration goes in here, for example:
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],

  // Filter out sensitive information
  beforeSend(event, hint) {
    // Don't send errors from development
    if (process.env.NODE_ENV === 'development') {
      return null;
    }

    // Filter sensitive data
    if (event.request) {
      delete event.request.cookies;
      delete event.request.headers;
    }

    return event;
  },
});
```

**File: `sentry.server.config.ts`**

```typescript
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,

  // Filter sensitive information
  beforeSend(event, hint) {
    if (process.env.NODE_ENV === 'development') {
      return null;
    }

    // Remove sensitive data
    if (event.request) {
      delete event.request.cookies;
      delete event.request.headers;
    }

    return event;
  },
});
```

#### 5. Add Environment Variables

Add to `.env.production`:

```bash
SENTRY_DSN="https://xxx@xxx.ingest.sentry.io/xxx"
NEXT_PUBLIC_SENTRY_DSN="https://xxx@xxx.ingest.sentry.io/xxx"
SENTRY_AUTH_TOKEN="your-auth-token"
SENTRY_ORG="your-org"
SENTRY_PROJECT="your-project"
SENTRY_ENVIRONMENT="production"
```

#### 6. Test Sentry

**Test error in browser:**

```typescript
// pages/test-sentry.tsx (for testing only)
export default function TestSentry() {
  return (
    <button onClick={() => {
      throw new Error('Test Sentry error');
    }}>
      Trigger Error
    </button>
  );
}
```

**Test error in API route:**

```typescript
// app/api/test-sentry/route.ts
import { NextResponse } from 'next/server';
import * as Sentry from '@sentry/nextjs';

export async function GET() {
  try {
    throw new Error('Test API error');
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### Capture Custom Errors

#### Manual Error Capture

```typescript
import * as Sentry from '@sentry/nextjs';

try {
  // Your code
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      section: 'authentication',
    },
    extra: {
      userId: user.id,
      action: 'login',
    },
  });
}
```

#### Capture Messages

```typescript
Sentry.captureMessage('Payment processing started', {
  level: 'info',
  tags: {
    payment_id: paymentId,
  },
});
```

#### Set User Context

```typescript
Sentry.setUser({
  id: user.id,
  email: user.email,
  username: user.studentId,
});
```

#### Add Breadcrumbs

```typescript
Sentry.addBreadcrumb({
  category: 'auth',
  message: 'User logged in',
  level: 'info',
});
```

### Sentry Alerts

Configure alerts in Sentry dashboard:

1. Go to **Alerts** > **Create Alert**
2. Choose trigger: **Errors** or **Performance**
3. Set conditions:
   - Error rate > 1% in 5 minutes
   - Response time > 1s
   - New issue created
4. Add notification channels (email, Slack, PagerDuty)

---

## Performance Monitoring

### Vercel Analytics

If using Vercel, analytics are built-in.

#### Enable Vercel Analytics

```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

Add to `.env`:

```bash
NEXT_PUBLIC_ANALYTICS_ID="your-analytics-id"
```

### Web Vitals Monitoring

#### Custom Web Vitals Reporter

**File: `app/web-vitals.tsx`**

```typescript
'use client';

import { useReportWebVitals } from 'next/web-vitals';
import * as Sentry from '@sentry/nextjs';

export function WebVitals() {
  useReportWebVitals((metric) => {
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(metric);
    }

    // Send to Sentry
    Sentry.captureMessage(`Web Vital: ${metric.name}`, {
      level: 'info',
      tags: {
        web_vital: metric.name,
      },
      extra: {
        value: metric.value,
        rating: metric.rating,
      },
    });

    // Send to custom analytics endpoint
    fetch('/api/analytics/web-vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric),
    }).catch((error) => {
      console.error('Failed to send web vitals:', error);
    });
  });

  return null;
}
```

**File: `app/layout.tsx`**

```typescript
import { WebVitals } from './web-vitals';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <WebVitals />
      </body>
    </html>
  );
}
```

**API Endpoint: `app/api/analytics/web-vitals/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function POST(request: NextRequest) {
  try {
    const metric = await request.json();

    // Store in database (optional)
    await prisma.webVitals.create({
      data: {
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        timestamp: new Date(),
      },
    });

    // Log critical metrics
    if (metric.rating === 'poor') {
      console.warn(`Poor ${metric.name}: ${metric.value}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Web vitals error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
```

### API Response Time Monitoring

**Middleware: `middleware.ts`**

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const start = Date.now();

  const response = NextResponse.next();

  // Add response time header
  response.headers.set('X-Response-Time', `${Date.now() - start}ms`);

  // Log slow requests
  const duration = Date.now() - start;
  if (duration > 500) {
    console.warn(`Slow request: ${request.nextUrl.pathname} took ${duration}ms`);
  }

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
```

### Lighthouse CI

Lighthouse CI is configured in `.lighthouserc.js` (see Performance documentation).

Run Lighthouse in CI:

```bash
npm install -g @lhci/cli
lhci autorun
```

---

## Uptime Monitoring

### Option 1: UptimeRobot (Free)

1. Go to https://uptimerobot.com
2. Sign up for free account
3. Create new monitor:
   - **Monitor Type**: HTTP(s)
   - **URL**: https://your-domain.com/api/health
   - **Monitoring Interval**: 5 minutes
   - **Alert Contacts**: Your email

4. Configure alerts:
   - Send alert when down
   - Send alert when back up
   - Multiple alert channels (email, SMS, Slack)

### Option 2: Pingdom

1. Go to https://www.pingdom.com
2. Create monitor with similar settings

### Option 3: Better Uptime

1. Go to https://betteruptime.com
2. More advanced features including status pages

### Option 4: Self-Hosted with Uptime Kuma

```bash
# Using Docker
docker run -d --restart=always -p 3001:3001 -v uptime-kuma:/app/data --name uptime-kuma louislam/uptime-kuma:1
```

Access at http://localhost:3001

### Health Check Endpoint

The application includes a health check endpoint at `/api/health`:

```typescript
// app/api/health/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1 as health`;

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: { connected: true },
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error.message,
      },
      { status: 503 }
    );
  }
}
```

Use this endpoint for uptime monitoring.

---

## Application Logging

### Log Levels

- **ERROR**: Errors that require immediate attention
- **WARN**: Warning messages (degraded functionality)
- **INFO**: Informational messages (normal operations)
- **DEBUG**: Detailed debugging information

### Structured Logging

**File: `lib/logger.ts`**

```typescript
type LogLevel = 'error' | 'warn' | 'info' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
}

class Logger {
  private log(level: LogLevel, message: string, context?: Record<string, any>) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
    };

    // In production, send to logging service
    if (process.env.NODE_ENV === 'production') {
      // Send to external logging service (e.g., Logtail, Papertrail)
      this.sendToLoggingService(entry);
    } else {
      // Console output in development
      console[level](JSON.stringify(entry, null, 2));
    }
  }

  error(message: string, context?: Record<string, any>) {
    this.log('error', message, context);
  }

  warn(message: string, context?: Record<string, any>) {
    this.log('warn', message, context);
  }

  info(message: string, context?: Record<string, any>) {
    this.log('info', message, context);
  }

  debug(message: string, context?: Record<string, any>) {
    this.log('debug', message, context);
  }

  private sendToLoggingService(entry: LogEntry) {
    // Implement your logging service integration
    // Example: Send to Logtail, Papertrail, or custom endpoint
  }
}

export const logger = new Logger();
```

**Usage:**

```typescript
import { logger } from '@/lib/logger';

// Log error
logger.error('Failed to process payment', {
  userId: user.id,
  paymentId: payment.id,
  error: error.message,
});

// Log warning
logger.warn('High memory usage detected', {
  memoryUsage: process.memoryUsage(),
});

// Log info
logger.info('User logged in', {
  userId: user.id,
  ip: request.ip,
});
```

### API Route Logging

```typescript
// app/api/[...]/route.ts
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
  const start = Date.now();

  try {
    // Your logic here

    logger.info('API request completed', {
      path: request.nextUrl.pathname,
      method: request.method,
      duration: Date.now() - start,
      status: 200,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('API request failed', {
      path: request.nextUrl.pathname,
      method: request.method,
      duration: Date.now() - start,
      error: error.message,
    });

    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
```

### Log Aggregation Services

#### Option 1: Logtail (Recommended)

```bash
npm install @logtail/node @logtail/winston
```

```typescript
import { Logtail } from '@logtail/node';

const logtail = new Logtail(process.env.LOGTAIL_TOKEN);

logtail.info('Application started', {
  environment: process.env.NODE_ENV,
});
```

#### Option 2: Papertrail

```bash
npm install winston winston-papertrail
```

#### Option 3: Self-Hosted with Loki + Grafana

For advanced users, setup Grafana Loki for log aggregation.

---

## Alert Configuration

### Critical Alerts (Immediate Action Required)

1. **Application Down**
   - Uptime monitor detects 3+ consecutive failures
   - Alert via: SMS, Phone call, Slack

2. **Database Connection Failed**
   - Health check fails
   - Alert via: SMS, Email, Slack

3. **High Error Rate**
   - > 5% of requests failing
   - Alert via: Email, Slack

4. **SSL Certificate Expiring**
   - < 7 days until expiry
   - Alert via: Email

### Warning Alerts (Monitor Closely)

1. **Slow Response Time**
   - Average response time > 1s for 10 minutes
   - Alert via: Email, Slack

2. **High Memory Usage**
   - Memory usage > 80%
   - Alert via: Slack

3. **High CPU Usage**
   - CPU usage > 90% for 5 minutes
   - Alert via: Slack

### Alert Channels

#### Slack Integration

1. Create Slack app and incoming webhook
2. Add webhook URL to environment:

```bash
SLACK_WEBHOOK_URL="https://hooks.slack.com/services/xxx/xxx/xxx"
```

3. Send alerts:

```typescript
async function sendSlackAlert(message: string, severity: 'error' | 'warning' | 'info') {
  const colors = {
    error: '#ff0000',
    warning: '#ffa500',
    info: '#0000ff',
  };

  await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      attachments: [
        {
          color: colors[severity],
          title: 'Cosmopolitan Portal Alert',
          text: message,
          ts: Math.floor(Date.now() / 1000),
        },
      ],
    }),
  });
}
```

#### Email Alerts

Use SendGrid, Mailgun, or SMTP:

```typescript
import nodemailer from 'nodemailer';

async function sendEmailAlert(subject: string, body: string) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: 'alerts@cosmopolitan.edu',
    to: 'admin@cosmopolitan.edu',
    subject,
    html: body,
  });
}
```

---

## Monitoring Dashboard

### Grafana Dashboard (Advanced)

For comprehensive monitoring, setup Grafana with Prometheus:

1. **Setup Prometheus** to scrape metrics
2. **Setup Grafana** for visualization
3. **Configure dashboards** for:
   - Application metrics
   - Database metrics
   - Server metrics
   - Custom business metrics

### Simple Dashboard

Create a simple admin dashboard:

**File: `app/admin/monitoring/page.tsx`**

```typescript
'use client';

import { useState, useEffect } from 'react';

export default function MonitoringDashboard() {
  const [health, setHealth] = useState(null);
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    // Fetch health status
    fetch('/api/health')
      .then((res) => res.json())
      .then(setHealth);

    // Fetch metrics
    fetch('/api/admin/metrics')
      .then((res) => res.json())
      .then(setMetrics);
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Monitoring Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Health Status */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Health Status</h2>
          <div className={`text-4xl ${health?.status === 'healthy' ? 'text-green-500' : 'text-red-500'}`}>
            {health?.status || 'Loading...'}
          </div>
        </div>

        {/* Uptime */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Uptime</h2>
          <div className="text-4xl text-blue-500">
            {Math.floor((health?.uptime || 0) / 3600)}h
          </div>
        </div>

        {/* Active Users */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Active Users</h2>
          <div className="text-4xl text-purple-500">
            {metrics?.activeUsers || 0}
          </div>
        </div>
      </div>

      {/* More metrics... */}
    </div>
  );
}
```

---

## Best Practices

### 1. Monitoring

- ✅ Monitor all critical endpoints
- ✅ Set up alerts for anomalies
- ✅ Track performance metrics
- ✅ Monitor error rates
- ✅ Use synthetic monitoring for critical flows

### 2. Logging

- ✅ Use structured logging (JSON)
- ✅ Include correlation IDs for request tracking
- ✅ Log at appropriate levels
- ✅ Don't log sensitive information (passwords, tokens)
- ✅ Implement log rotation

### 3. Alerting

- ✅ Don't create alert fatigue (too many alerts)
- ✅ Set proper thresholds
- ✅ Use escalation policies
- ✅ Document alert response procedures
- ✅ Test alerts regularly

### 4. Security

- ✅ Don't expose internal errors to users
- ✅ Sanitize logs (remove PII)
- ✅ Secure monitoring endpoints
- ✅ Use role-based access for dashboards

---

## Troubleshooting

### Issue: No Errors Showing in Sentry

**Solutions**:
- Check SENTRY_DSN is set correctly
- Verify Sentry is initialized
- Check if errors are being filtered out
- Test with manual error capture

### Issue: High Number of False Alerts

**Solutions**:
- Adjust alert thresholds
- Increase alert duration before triggering
- Filter out known issues
- Use alert grouping

### Issue: Logs Not Appearing

**Solutions**:
- Check logging configuration
- Verify logging service credentials
- Check network connectivity
- Review log levels

---

## Additional Resources

- [Sentry Documentation](https://docs.sentry.io/)
- [Vercel Analytics](https://vercel.com/docs/analytics)
- [UptimeRobot Documentation](https://uptimerobot.com/api/)
- [Grafana Documentation](https://grafana.com/docs/)
- [Logtail Documentation](https://betterstack.com/docs/logs/)

---

**Last Updated**: October 15, 2025
**Version**: 1.0
**Maintainer**: Cosmopolitan Education DevOps Team
