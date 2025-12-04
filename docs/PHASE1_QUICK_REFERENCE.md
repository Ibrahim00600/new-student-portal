# Phase 1 Quick Reference Guide

## Database & Backend Infrastructure Setup - Complete

### Quick Links

- **Full Documentation:** [DATABASE_AND_STATE_MANAGEMENT.md](./DATABASE_AND_STATE_MANAGEMENT.md)
- **Prisma Schema:** `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\prisma\schema.prisma`
- **Environment Variables:** `C:\Users\NEW USER\Project\cosmopolitanedu\cosmopolitan-portal\.env`

---

## Test User Credentials

```
StudentID: 25A-MED-NSC-0239
Password: Test@123
Email: test@cosmopolitan.edu
```

---

## Essential Commands

```bash
# Test database connection
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/test-db-connection.ts

# Seed database with test user
npx prisma db seed

# Open Prisma Studio (Database GUI)
npx prisma studio

# Regenerate Prisma Client
npx prisma generate

# Pull latest schema from database
npx prisma db pull

# Development server
npm run dev
```

---

## Quick Code Snippets

### Database Query (Prisma)

```typescript
import prisma from '@/lib/prisma'

// Find student
const student = await prisma.sm_student_information.findUnique({
  where: { StudentID: '25A-MED-NSC-0239' }
})

// Find all students
const students = await prisma.sm_student_information.findMany({
  where: { Status: 'active' },
  take: 10,
  orderBy: { InsertedDate: 'desc' }
})
```

### Authentication (Zustand)

```typescript
import { useAuthStore } from '@/stores/auth-store'

function Component() {
  const { user, login, logout } = useAuthStore()

  // Login
  login(userData, token)

  // Logout
  logout()

  // Check if authenticated
  if (!user) return <div>Not authenticated</div>
}
```

### Data Fetching (TanStack Query)

```typescript
import { useQuery } from '@tanstack/react-query'

function Component() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const res = await fetch('/api/students')
      return res.json()
    },
    staleTime: 4 * 60 * 1000, // 4 minutes
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>{/* Use data */}</div>
}
```

### Custom Auth Hook

```typescript
import { useAuth } from '@/hooks/use-auth'

function LoginPage() {
  const { login, isAuthenticated } = useAuth()

  const handleLogin = async () => {
    await login({
      studentId: '25A-MED-NSC-0239',
      password: 'Test@123'
    })
  }

  return <button onClick={handleLogin}>Login</button>
}
```

### Database Utilities

```typescript
import {
  studentExists,
  getStudentInfo,
  getStudentModules,
  checkDatabaseHealth,
  executeTransaction,
  getPaginationParams
} from '@/lib/db/utils'

// Check if student exists
const exists = await studentExists('25A-MED-NSC-0239')

// Get student info
const student = await getStudentInfo('25A-MED-NSC-0239')

// Health check
const health = await checkDatabaseHealth()
console.log('Database connected:', health.connected)

// Pagination
const { skip, take } = getPaginationParams({ page: 1, limit: 10 })
```

---

## Project Structure

```
cosmopolitan-portal/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Database seed script
├── scripts/
│   └── test-db-connection.ts  # Connection test script
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   ├── dashboard/         # Dashboard pages
│   │   └── layout.tsx         # Root layout with providers
│   ├── components/
│   │   └── providers/
│   │       └── query-provider.tsx  # TanStack Query provider
│   ├── hooks/
│   │   ├── use-auth.ts        # Authentication hook
│   │   └── useDashboardData.ts # Dashboard data hooks
│   ├── lib/
│   │   ├── prisma.ts          # Prisma Client singleton
│   │   ├── query-client.ts    # Query Client config
│   │   └── db/
│   │       └── utils.ts       # Database utilities
│   ├── stores/
│   │   ├── auth-store.ts      # Auth state
│   │   └── ui-store.ts        # UI state
│   └── types/                 # TypeScript types
├── .env                       # Environment variables
└── package.json
```

---

## Configuration Files

### .env

```env
DATABASE_URL="mysql://root:Password@localhost:3306/cosmopolitanedu_db"
JWT_SECRET=EUNIVERSITYSECRETFORUSERLOGIN
JWT_ACCESS_EXPIRY=24h
JWT_REFRESH_EXPIRY=7d
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### Database URL Format

```
mysql://[user]:[password]@[host]:[port]/[database]?[options]
```

With connection pooling:
```
mysql://root:Password@localhost:3306/cosmopolitanedu_db?connection_limit=10&pool_timeout=20
```

---

## Key Features Implemented

### 1. Database Setup
- ✅ Prisma installed and configured
- ✅ Schema generated from existing database (236 models)
- ✅ Prisma Client singleton with connection pooling
- ✅ Database connection tested successfully
- ✅ Test user seeded (25A-MED-NSC-0239)

### 2. State Management
- ✅ Zustand installed and configured
- ✅ Auth store with user state and token management
- ✅ UI store with sidebar, theme, and notifications
- ✅ Persistent storage with localStorage

### 3. Data Fetching
- ✅ TanStack Query installed
- ✅ Query Client configured with 4-minute stale time
- ✅ Query Provider wrapped around app
- ✅ React Query DevTools enabled in development

### 4. Custom Hooks
- ✅ useAuth for authentication
- ✅ useDashboardData for dashboard data
- ✅ useGPAData for GPA information
- ✅ useTimetable for schedule
- ✅ useDashboardStats for statistics

### 5. Database Utilities
- ✅ Student existence checks
- ✅ Student info retrieval
- ✅ Module queries
- ✅ Health checks
- ✅ Transaction helpers
- ✅ Pagination utilities

---

## Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | Next.js | 15.5.5 |
| Database ORM | Prisma | 6.17.1 |
| State Management | Zustand | 5.0.8 |
| Data Fetching | TanStack Query | 5.90.3 |
| Database | MySQL | 8.0+ |
| Password Hashing | bcrypt | 6.0.0 |
| JWT | jsonwebtoken | 9.0.2 |
| Runtime | Node.js | 24.7.0 |

---

## Database Statistics

```
Total Models: 236
Students: 557
Courses: 17
Modules: 314
```

---

## Common Issues & Solutions

### Issue: Prisma Client not found

**Solution:**
```bash
npx prisma generate
```

### Issue: Database connection refused

**Solution:**
1. Check MySQL service is running
2. Verify credentials in .env
3. Test with: `npx ts-node scripts/test-db-connection.ts`

### Issue: Import errors

**Solution:**
1. Restart TypeScript server
2. Check file paths use `@/` alias
3. Verify tsconfig.json paths

### Issue: Seed script fails

**Solution:**
```bash
# Regenerate Prisma Client first
npx prisma generate

# Then run seed
npx prisma db seed
```

---

## Next Steps (Phase 2)

1. **Authentication Frontend**
   - Login page implementation
   - Registration form
   - Password reset flow

2. **Dashboard Components**
   - Student profile card
   - GPA display
   - Timetable widget
   - Quick stats

3. **API Routes**
   - Secure endpoints with JWT
   - Input validation
   - Error handling

4. **Testing**
   - Unit tests for utilities
   - Integration tests for API routes
   - E2E tests for critical flows

---

## Support

For issues or questions, refer to:
- Full documentation in `docs/DATABASE_AND_STATE_MANAGEMENT.md`
- Prisma docs: https://www.prisma.io/docs
- Zustand docs: https://docs.pmnd.rs/zustand
- TanStack Query docs: https://tanstack.com/query

---

**Phase 1 Status: COMPLETE ✅**

All database and backend infrastructure setup tasks have been completed successfully. The system is ready for Phase 2 development.
