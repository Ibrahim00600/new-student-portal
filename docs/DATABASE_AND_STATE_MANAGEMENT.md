# Database & State Management Documentation

## Overview

This document provides comprehensive information about the database setup, Prisma ORM usage, state management with Zustand, and data fetching with TanStack Query in the Cosmopolitan Student Portal.

## Table of Contents

1. [Database Setup](#database-setup)
2. [Prisma ORM](#prisma-orm)
3. [State Management with Zustand](#state-management-with-zustand)
4. [Data Fetching with TanStack Query](#data-fetching-with-tanstack-query)
5. [Custom Hooks](#custom-hooks)
6. [Best Practices](#best-practices)

---

## Database Setup

### Connection Details

The application connects to a MySQL database with the following configuration:

```env
DATABASE_URL="mysql://root:Password@localhost:3306/cosmopolitanedu_db"
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Password
DB_PORT=3306
DB_NAME=cosmopolitanedu_db
```

### Database Schema

The database contains 236 models covering:
- Student information and management
- Academic modules and courses
- Registration and enrollment
- Results and transcripts
- Hostel management
- Staff and permissions
- Timetable and scheduling
- Payment and financial records

### Test User Credentials

A test user has been seeded for development:

```
StudentID: 25A-MED-NSC-0239
Password: Test@123
Email: test@cosmopolitan.edu
Course: Computer Science (CS)
Level: 400
Semester: 1
```

---

## Prisma ORM

### Installation

Prisma is already installed with the following packages:
- `@prisma/client`: ^6.17.1
- `prisma`: ^6.17.1 (dev dependency)

### Prisma Schema

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\prisma\schema.prisma`

The schema was generated from the existing database using:

```bash
npx prisma db pull
```

### Prisma Client

The Prisma Client is generated to: `src/generated/prisma`

To regenerate the client after schema changes:

```bash
npx prisma generate
```

### Prisma Client Singleton

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\lib\prisma.ts`

The singleton pattern ensures a single Prisma Client instance across the application:

```typescript
import { PrismaClient } from '@/generated/prisma'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect()
})

export default prisma
```

**Features:**
- Singleton pattern prevents multiple instances
- Development logging for queries
- Production-ready with error logging only
- Graceful shutdown handling
- Connection pooling support

### Connection Pooling

For production environments, configure connection pooling via DATABASE_URL:

```
DATABASE_URL="mysql://user:pass@localhost:3306/db?connection_limit=10&pool_timeout=20"
```

Recommended settings:
- `connection_limit`: 10-20 for most applications
- `pool_timeout`: 20 seconds
- `connect_timeout`: 30 seconds

### Database Utility Functions

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\lib\db\utils.ts`

Available utilities:

```typescript
// Check if student exists
await studentExists('25A-MED-NSC-0239')

// Get student information
await getStudentInfo('25A-MED-NSC-0239')

// Get student login credentials
await getStudentLogin('25A-MED-NSC-0239')

// Get course information
await getCourseInfo('CS')

// Get module information
await getModuleInfo('CSC401')

// Get student's registered modules
await getStudentModules('25A-MED-NSC-0239', 'SEM_2024_1')

// Database health check
await checkDatabaseHealth()

// Execute transaction with retry logic
await executeTransaction(async (tx) => {
  // Your transaction operations
})

// Pagination helpers
const { skip, take, page, limit } = getPaginationParams({ page: 1, limit: 10 })
const totalPages = calculateTotalPages(totalRecords, limit)
```

### Testing Database Connection

Run the test script:

```bash
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/test-db-connection.ts
```

Expected output:
```
Testing database connection...
✅ Database connection successful!
✅ Found 557 students in the database
✅ Found 17 courses in the database
✅ Found 314 modules in the database

🎉 All database connection tests passed!
```

### Seeding the Database

Run the seed script:

```bash
npx prisma db seed
```

The seed script will:
1. Create/update 25A-MED-NSC-0239 student information
2. Create/update 25A-MED-NSC-0239 login credentials
3. Hash the password using bcrypt (12 rounds)
4. Display a summary of created records

---

## State Management with Zustand

### Installation

Zustand is already installed:
- `zustand`: ^5.0.8

### Auth Store

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\stores\auth-store.ts`

**State:**
```typescript
interface User {
  StudentID: string;
  FirstName: string;
  LastName: string;
  Email: string;
  CourseCode: string;
  Level: number;
  Semester: number;
  PassportPath?: string;
  Status: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}
```

**Usage:**
```typescript
import { useAuthStore } from '@/stores/auth-store'

function Component() {
  const { user, token, isAuthenticated, login, logout, updateUser } = useAuthStore()

  // Login
  login(userData, accessToken)

  // Logout
  logout()

  // Update user
  updateUser({ Level: 500 })
}
```

**Features:**
- Persistent storage (localStorage)
- Automatic hydration
- Type-safe state management

### UI Store

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\stores\ui-store.ts`

**State:**
```typescript
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
}

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
}
```

**Usage:**
```typescript
import { useUIStore } from '@/stores/ui-store'

function Component() {
  const {
    sidebarOpen,
    theme,
    notifications,
    toggleSidebar,
    setTheme,
    addNotification
  } = useUIStore()

  // Toggle sidebar
  toggleSidebar()

  // Set theme
  setTheme('dark')

  // Add notification
  addNotification({
    title: 'Success',
    message: 'Operation completed',
    type: 'success'
  })
}
```

### Cache Store

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\stores\cache-store.ts`

Used for client-side caching and optimistic updates.

---

## Data Fetching with TanStack Query

### Installation

TanStack Query is already installed:
- `@tanstack/react-query`: ^5.90.3
- `@tanstack/react-query-devtools`: ^5.90.2

### Query Client Configuration

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\lib\query-client.ts`

```typescript
import { QueryClient } from '@tanstack/react-query';

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 4 * 60 * 1000, // 4 minutes
        gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry: 1,
      },
      mutations: {
        retry: 1,
      },
    },
  });
}
```

**Configuration Details:**
- **staleTime**: 4 minutes - Data is considered fresh for 4 minutes
- **gcTime**: 5 minutes - Garbage collection time for unused cache
- **refetchOnWindowFocus**: Automatically refetch when window regains focus
- **refetchOnReconnect**: Refetch when network reconnects
- **retry**: 1 - Retry failed requests once

### Query Provider

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\components\providers\query-provider.tsx`

The provider is wrapped around the entire application in the root layout:

```typescript
'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { makeQueryClient } from '@/lib/query-client';
import { useState } from 'react';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
```

**Features:**
- React Query DevTools in development mode
- Automatic query invalidation
- Background refetching
- Request deduplication

---

## Custom Hooks

### useAuth Hook

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\hooks\use-auth.ts`

**Purpose:** Centralized authentication logic

**Features:**
- Login with credentials
- Logout with API call
- Session refresh
- Automatic token management

**Usage:**
```typescript
import { useAuth } from '@/hooks/use-auth'

function LoginComponent() {
  const { login, logout, user, isAuthenticated, refreshSession } = useAuth()

  const handleLogin = async () => {
    try {
      await login({ studentId: '25A-MED-NSC-0239', password: 'Test@123' })
      // Success - user is logged in
    } catch (error) {
      // Handle error
    }
  }

  const handleLogout = async () => {
    await logout() // Redirects to login page
  }

  return (
    <div>
      {isAuthenticated ? (
        <div>Welcome, {user?.FirstName}!</div>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  )
}
```

### useDashboardData Hook

Location: `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\src\hooks\useDashboardData.ts`

**Available Hooks:**

```typescript
// Dashboard data
const { data, isLoading, error, refetch } = useDashboardData()

// GPA data
const { data, isLoading, error, refetch } = useGPAData()

// Timetable
const { data, isLoading, error, refetch } = useTimetable()

// Dashboard statistics
const { data, isLoading, error, refetch } = useDashboardStats()
```

**Features:**
- 4-minute stale time
- Automatic refetching
- Error handling
- Loading states

### Registration Hooks

Available registration-specific hooks:

```typescript
import { useRegistrationSettings } from '@/hooks/use-registration-settings'
import { useConflictDetection } from '@/hooks/use-conflict-detection'
import { useCreditCalculator } from '@/hooks/use-credit-calculator'
import { useModuleSearch } from '@/hooks/use-module-search'
```

---

## Best Practices

### Database Queries

1. **Always use Prisma Client through the singleton:**
   ```typescript
   import prisma from '@/lib/prisma'

   const students = await prisma.sm_student_information.findMany()
   ```

2. **Use select to limit fields:**
   ```typescript
   const student = await prisma.sm_student_information.findUnique({
     where: { StudentID: '25A-MED-NSC-0239' },
     select: {
       StudentID: true,
       FirstName: true,
       Surname: true,
       EmailAddress: true,
     }
   })
   ```

3. **Implement pagination:**
   ```typescript
   import { getPaginationParams } from '@/lib/db/utils'

   const { skip, take } = getPaginationParams({ page: 1, limit: 10 })

   const students = await prisma.sm_student_information.findMany({
     skip,
     take,
     orderBy: { InsertedDate: 'desc' }
   })
   ```

4. **Use transactions for multiple operations:**
   ```typescript
   import { executeTransaction } from '@/lib/db/utils'

   await executeTransaction(async (tx) => {
     await tx.sm_student_information.update({ /* ... */ })
     await tx.student_login.update({ /* ... */ })
   })
   ```

5. **Always handle errors:**
   ```typescript
   try {
     const student = await getStudentInfo('25A-MED-NSC-0239')
   } catch (error) {
     console.error('Failed to fetch student:', error)
     // Handle error appropriately
   }
   ```

### State Management

1. **Use Zustand for global state:**
   - User authentication state
   - UI preferences
   - Notifications
   - App-wide settings

2. **Keep state minimal:**
   - Only store what needs to be shared
   - Derive computed values instead of storing them

3. **Use local state for component-specific data:**
   ```typescript
   const [isOpen, setIsOpen] = useState(false)
   ```

### Data Fetching

1. **Use TanStack Query for server state:**
   ```typescript
   const { data, isLoading, error } = useQuery({
     queryKey: ['students', studentId],
     queryFn: () => fetchStudent(studentId),
     staleTime: 4 * 60 * 1000,
   })
   ```

2. **Implement proper error handling:**
   ```typescript
   if (error) {
     return <ErrorComponent message={error.message} />
   }
   ```

3. **Show loading states:**
   ```typescript
   if (isLoading) {
     return <LoadingSpinner />
   }
   ```

4. **Use query keys consistently:**
   ```typescript
   // Good
   queryKey: ['student', studentId]
   queryKey: ['modules', { level: 400, semester: 1 }]

   // Bad
   queryKey: ['student' + studentId]
   ```

5. **Invalidate queries after mutations:**
   ```typescript
   const mutation = useMutation({
     mutationFn: updateStudent,
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ['student'] })
     }
   })
   ```

### Security Best Practices

1. **Never expose sensitive database credentials:**
   - Use environment variables
   - Never commit .env files

2. **Validate all input:**
   ```typescript
   import { z } from 'zod'

   const schema = z.object({
     studentId: z.string().min(1),
     password: z.string().min(6),
   })

   const result = schema.safeParse(input)
   ```

3. **Hash passwords with bcrypt:**
   ```typescript
   import bcrypt from 'bcrypt'

   const hashedPassword = await bcrypt.hash(password, 12)
   ```

4. **Use JWT for authentication:**
   ```typescript
   import jwt from 'jsonwebtoken'

   const token = jwt.sign(
     { studentId: student.StudentID },
     process.env.JWT_SECRET!,
     { expiresIn: '24h' }
   )
   ```

5. **Implement rate limiting:**
   - Use the rate-limit utility in `src/lib/rate-limit.ts`
   - Protect authentication endpoints
   - Limit API calls per user

### Performance Optimization

1. **Database Indexing:**
   - Ensure primary keys and foreign keys are indexed
   - Add indexes on frequently queried fields

2. **Query Optimization:**
   - Use `select` to fetch only needed fields
   - Implement pagination for large datasets
   - Use database-level aggregations

3. **Caching:**
   - Leverage TanStack Query's built-in caching
   - Use appropriate stale times
   - Implement optimistic updates

4. **Connection Pooling:**
   - Configure appropriate pool size
   - Monitor connection usage
   - Handle connection errors gracefully

---

## Useful Commands

```bash
# Database introspection
npx prisma db pull

# Generate Prisma Client
npx prisma generate

# Run database seed
npx prisma db seed

# Open Prisma Studio (GUI for database)
npx prisma studio

# Test database connection
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/test-db-connection.ts

# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

---

## Troubleshooting

### Prisma Client not initialized

**Error:** `@prisma/client did not initialize yet`

**Solution:**
```bash
npx prisma generate
```

### Database connection failed

**Error:** `Can't reach database server`

**Solution:**
1. Check MySQL service is running
2. Verify DATABASE_URL in .env
3. Test connection with test script

### Import errors

**Error:** `Cannot find module '@/generated/prisma'`

**Solution:**
1. Run `npx prisma generate`
2. Restart TypeScript server in IDE
3. Check tsconfig.json paths

---

## Support and Resources

- **Prisma Documentation:** https://www.prisma.io/docs
- **Zustand Documentation:** https://docs.pmnd.rs/zustand
- **TanStack Query Documentation:** https://tanstack.com/query
- **Next.js Documentation:** https://nextjs.org/docs

---

## Conclusion

This comprehensive setup provides a robust foundation for:
- Type-safe database access with Prisma
- Global state management with Zustand
- Efficient data fetching with TanStack Query
- Production-ready architecture

All components are optimized for performance, security, and developer experience.
