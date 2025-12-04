# Security Implementation Usage Guide

This guide explains how to use the security utilities implemented in Module 17.

## Table of Contents
1. [Middleware (Route Protection)](#middleware-route-protection)
2. [API Middleware](#api-middleware)
3. [CSRF Protection](#csrf-protection)
4. [File Security](#file-security)
5. [Input Sanitization](#input-sanitization)
6. [Error Handling](#error-handling)

---

## Middleware (Route Protection)

The root-level `middleware.ts` automatically protects routes and handles JWT token validation.

### Protected Routes
All routes under these paths are automatically protected:
- `/dashboard/*`
- `/registration/*`
- `/results/*`
- `/attendance/*`
- `/timetable/*`
- `/payment/*`
- `/portals/*`
- `/thesis/*`
- And more...

### Public Routes
These routes are accessible without authentication:
- `/`
- `/login`
- `/forgot-password`
- `/reset-password/*`
- `/offline`

### Features
- Automatic JWT validation
- Token refresh when expiring soon (< 5 minutes)
- Redirect to login for unauthenticated users
- Redirect to dashboard if already logged in

**No additional configuration needed - it works automatically!**

---

## API Middleware

Use these middleware wrappers for your API routes.

### Basic Usage

```typescript
// app/api/example/route.ts
import { protectedRoute, successResponse } from '@/lib/api-middleware';
import { AuthenticatedRequest } from '@/lib/api-middleware';

export const GET = protectedRoute(async (request: AuthenticatedRequest) => {
  // Access authenticated user
  const user = request.user; // { studentId, email, name }

  // Your logic here
  const data = { message: 'Hello ' + user?.name };

  return successResponse(data);
});
```

### Public Route (No Authentication)

```typescript
import { publicRoute, successResponse } from '@/lib/api-middleware';

export const GET = publicRoute(async (request) => {
  // No authentication required
  const data = { message: 'Public endpoint' };
  return successResponse(data);
});
```

### Highly Protected Route (Auth + CSRF + Strict Rate Limiting)

```typescript
import { highlyProtectedRoute, successResponse } from '@/lib/api-middleware';

export const POST = highlyProtectedRoute(async (request: AuthenticatedRequest) => {
  const body = await request.json();

  // Process sensitive operation

  return successResponse({ success: true });
});
```

### Custom Middleware Options

```typescript
import { withMiddleware, successResponse } from '@/lib/api-middleware';

export const POST = withMiddleware(
  async (request: AuthenticatedRequest) => {
    // Your handler
    return successResponse({ success: true });
  },
  {
    requireAuth: true,
    csrfProtection: true,
    rateLimit: {
      interval: 60000, // 1 minute
      maxRequests: 5,
    },
    maxBodySize: 5 * 1024 * 1024, // 5MB
  }
);
```

### Multiple HTTP Methods

```typescript
import { createRouteHandler, protectedRoute } from '@/lib/api-middleware';

const handler = createRouteHandler({
  GET: protectedRoute(async (request) => {
    // Handle GET
  }),
  POST: protectedRoute(async (request) => {
    // Handle POST
  }),
  DELETE: protectedRoute(async (request) => {
    // Handle DELETE
  }),
});

export { handler as GET, handler as POST, handler as DELETE };
```

---

## CSRF Protection

CSRF tokens are automatically validated on POST/PUT/PATCH/DELETE requests when using the middleware.

### Client-Side: Get CSRF Token

```typescript
import { getClientCsrfToken } from '@/lib/csrf';

// Get token for manual fetch
const token = getClientCsrfToken();

fetch('/api/example', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': token || '',
  },
  body: JSON.stringify(data),
});
```

### Client-Side: Use csrfFetch Helper

```typescript
import { csrfFetch } from '@/lib/csrf';

// Automatically includes CSRF token
await csrfFetch('/api/example', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});
```

### Server-Side: Generate CSRF Token (for GET endpoints)

```typescript
import { createCsrfToken } from '@/lib/csrf';
import { successResponse } from '@/lib/error-handler';

export async function GET() {
  const { token, setCookie } = createCsrfToken();

  const response = successResponse({ csrfToken: token });
  setCookie(response);

  return response;
}
```

---

## File Security

Validate file uploads before processing.

### Validate Single File

```typescript
import { validateFile, FileCategory } from '@/lib/file-security';

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file') as File;

  // Validate image file
  const validation = validateFile(file, 'IMAGE');

  if (!validation.valid) {
    return NextResponse.json(
      { success: false, message: validation.error },
      { status: 400 }
    );
  }

  // File is valid, proceed with upload
}
```

### Generate Secure Filename

```typescript
import { generateSecureFilename, generateSecureFilePath } from '@/lib/file-security';

const originalName = file.name; // "photo.jpg"
const secureName = generateSecureFilename(originalName); // "a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6.jpg"

const filePath = generateSecureFilePath('IMAGE', secureName, studentId);
// "uploads/image/25A-MED-NSC-0239/a1b2c3d4-e5f6-7g8h-9i0j-k1l2m3n4o5p6.jpg"
```

### File Categories and Limits

```typescript
// Available categories:
type FileCategory = 'IMAGE' | 'DOCUMENT' | 'PDF' | 'EXCEL' | 'THESIS';

// Size limits:
IMAGE: 5MB
DOCUMENT: 10MB
PDF: 10MB
EXCEL: 10MB
THESIS: 50MB
```

### Validate Multiple Files

```typescript
import { validateFiles, areAllFilesValid, getFirstValidationError } from '@/lib/file-security';

const files = Array.from(formData.getAll('files')) as File[];
const validations = validateFiles(files, 'DOCUMENT');

if (!areAllFilesValid(validations)) {
  const error = getFirstValidationError(validations);
  return NextResponse.json({ success: false, message: error }, { status: 400 });
}
```

---

## Input Sanitization

Sanitize user inputs to prevent XSS and injection attacks.

### Sanitize HTML Content

```typescript
import { sanitizeHtml } from '@/lib/sanitize';

const userInput = '<p>Hello <script>alert("XSS")</script></p>';
const safe = sanitizeHtml(userInput);
// Result: "<p>Hello </p>" (script tag removed)
```

### Sanitize Plain Text

```typescript
import { sanitizeInput } from '@/lib/sanitize';

const userInput = '<script>alert("XSS")</script>Hello';
const safe = sanitizeInput(userInput);
// Result: "Hello" (HTML tags removed)
```

### Sanitize Email

```typescript
import { sanitizeEmail } from '@/lib/sanitize';

const email = sanitizeEmail('  USER@EXAMPLE.COM  ');
// Result: "user@example.com" (trimmed and lowercased)
```

### Sanitize URLs

```typescript
import { sanitizeUrl } from '@/lib/sanitize';

const url = sanitizeUrl('javascript:alert("XSS")');
// Result: "" (dangerous protocol removed)

const validUrl = sanitizeUrl('https://example.com');
// Result: "https://example.com"
```

### Sanitize Search Queries

```typescript
import { sanitizeSearchQuery } from '@/lib/sanitize';

const query = sanitizeSearchQuery("'; DROP TABLE users; --");
// Result: "  TABLE users  " (SQL keywords removed)
```

### Sanitize Objects

```typescript
import { sanitizeObject } from '@/lib/sanitize';

const dirtyData = {
  name: '<script>alert("XSS")</script>John',
  email: '  admin@example.com  ',
};

const clean = sanitizeObject(dirtyData);
// Result: { name: 'John', email: 'admin@example.com' }
```

### Escape/Unescape HTML

```typescript
import { escapeHtml, unescapeHtml } from '@/lib/sanitize';

const text = 'Hello <world>';
const escaped = escapeHtml(text); // "Hello &lt;world&gt;"
const original = unescapeHtml(escaped); // "Hello <world>"
```

---

## Error Handling

Centralized error handling for consistent API responses.

### Basic Error Handling

```typescript
import { handleApiError, Errors } from '@/lib/error-handler';

export async function POST(request: Request) {
  try {
    // Your logic
    if (!someCondition) {
      throw Errors.badRequest('Invalid request');
    }

    return successResponse(data);
  } catch (error) {
    return handleApiError(error);
  }
}
```

### Predefined Error Types

```typescript
import { Errors } from '@/lib/error-handler';

// 401 Unauthorized
throw Errors.unauthorized('Please log in');

// 403 Forbidden
throw Errors.forbidden('Access denied');

// 404 Not Found
throw Errors.notFound('Resource not found');

// 400 Bad Request
throw Errors.badRequest('Invalid data');

// 422 Validation Error
throw Errors.validation('Validation failed', {
  email: ['Invalid email format'],
  password: ['Too short'],
});

// 409 Conflict
throw Errors.conflict('User already exists');

// 429 Rate Limit
throw Errors.rateLimit('Too many requests');

// 500 Internal Server Error
throw Errors.internal('Something went wrong');
```

### Custom API Error

```typescript
import { ApiError } from '@/lib/error-handler';

throw new ApiError(
  'Custom error message',
  400, // status code
  'CUSTOM_ERROR_CODE',
  { field: ['Error details'] } // optional validation errors
);
```

### Success Responses

```typescript
import { successResponse } from '@/lib/error-handler';

// Simple success
return successResponse({ id: 123 });

// With custom message
return successResponse(data, 'Operation successful');

// With custom status code
return successResponse(data, 'Created', 201);
```

### Try-Catch Wrapper

```typescript
import { withErrorHandler } from '@/lib/error-handler';

export const POST = withErrorHandler(async (request) => {
  // No try-catch needed - errors are automatically handled
  const data = await someOperation();
  return successResponse(data);
});
```

### Error Logging

```typescript
import { logError } from '@/lib/error-handler';

try {
  // Your code
} catch (error) {
  logError(error, {
    route: '/api/example',
    userId: user.id,
    action: 'create_record',
  });

  return handleApiError(error);
}
```

---

## Complete Example: Secure File Upload API

```typescript
// app/api/upload/route.ts
import { protectedRoute, successResponse, AuthenticatedRequest } from '@/lib/api-middleware';
import { validateFile, generateSecureFilename, generateSecureFilePath } from '@/lib/file-security';
import { handleApiError, Errors } from '@/lib/error-handler';
import { writeFile } from 'fs/promises';
import path from 'path';

export const POST = protectedRoute(async (request: AuthenticatedRequest) => {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    // Validate user
    if (!request.user) {
      throw Errors.unauthorized();
    }

    // Validate file
    const validation = validateFile(file, 'IMAGE');
    if (!validation.valid) {
      throw Errors.badRequest(validation.error || 'Invalid file');
    }

    // Generate secure filename
    const secureName = generateSecureFilename(file.name);
    const filePath = generateSecureFilePath('IMAGE', secureName, request.user.studentId);

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save file
    const fullPath = path.join(process.cwd(), 'public', filePath);
    await writeFile(fullPath, buffer);

    // Return success
    return successResponse({
      filename: secureName,
      path: filePath,
      size: file.size,
    }, 'File uploaded successfully', 201);

  } catch (error) {
    return handleApiError(error, {
      route: '/api/upload',
      userId: request.user?.studentId,
    });
  }
});
```

---

## Security Checklist

When creating new API routes, ensure:

- ✅ Use `protectedRoute` or `publicRoute` wrapper
- ✅ Validate all user inputs with Zod schemas
- ✅ Sanitize user inputs before displaying
- ✅ Validate file uploads with `validateFile`
- ✅ Use `handleApiError` for error handling
- ✅ Use secure filenames with `generateSecureFilename`
- ✅ Apply CSRF protection for state-changing operations
- ✅ Set appropriate rate limits for sensitive endpoints
- ✅ Log errors with context using `logError`
- ✅ Return consistent error responses

---

## Testing Security

### Test CSRF Protection

```bash
# Should fail without CSRF token
curl -X POST http://localhost:3002/api/example \
  -H "Content-Type: application/json" \
  -d '{"data":"test"}'
```

### Test Rate Limiting

```bash
# Send multiple requests quickly
for i in {1..20}; do
  curl http://localhost:3002/api/example
done
```

### Test Authentication

```bash
# Should return 401 without token
curl http://localhost:3002/api/protected/route
```

---

## Additional Resources

- **Security Headers**: Configured in `next.config.ts`
- **JWT Tokens**: Managed in `src/lib/db/auth.ts` and `src/lib/auth-edge.ts`
- **Rate Limiting**: Configured in `src/lib/rate-limit.ts`
- **Validation Schemas**: Located in `src/lib/validations/`

For questions or issues, refer to the main requirements document or contact the development team.
