# Next Steps - Phase 2: Authentication System

## 🎯 Objective

Build a complete authentication system with login, password reset, and session management for the Cosmopolitan Student Portal.

---

## ⚠️ Prerequisites

### Before Starting Phase 2

1. **✅ Complete Phase 1** (95% done - see [PHASE1_CHECKLIST.md](./PHASE1_CHECKLIST.md))

2. **⏳ Start MySQL Server** (Required!)
   ```bash
   # Windows (XAMPP)
   Start XAMPP Control Panel → Start MySQL

   # Or MySQL Service
   net start MySQL
   ```

3. **⏳ Run Prisma Introspection**
   ```bash
   cd cosmopolitan-portal
   npx prisma db pull
   npx prisma generate
   ```

4. **✅ Verify Database Connection**
   ```bash
   npx prisma studio
   # Should open GUI showing all database tables
   ```

---

## 📋 Phase 2 Roadmap (Week 2)

### Estimated Time: 1 Week (5-7 days)
### Total Items: 25 tasks
### Priority: HIGH (Blocking all other features)

---

## Week 2 Sprint Plan

### Day 1-2: Login Page & Basic Auth
- [ ] Create login page UI (`app/login/page.tsx`)
- [ ] Build FloatLabelInput component (reusable)
- [ ] Implement login form with React Hook Form + Zod
- [ ] Add "Quick Dev Login" button (25A-MED-NSC-0239)
- [ ] Style with Tailwind + animations
- [ ] Add loading states

### Day 2-3: Authentication API Routes
- [ ] Implement POST /api/auth/login
- [ ] Implement POST /api/auth/logout
- [ ] Implement GET /api/auth/session
- [ ] Add JWT token generation
- [ ] Add HTTP-only cookie handling
- [ ] Implement rate limiting (5 attempts/15min)
- [ ] Add error handling

### Day 3-4: Middleware & Session Management
- [ ] Create `middleware.ts` for route protection
- [ ] Implement JWT token validation
- [ ] Add auto-refresh token mechanism
- [ ] Create protected routes list
- [ ] Add redirect logic (unauthorized → /login)
- [ ] Implement session timeout (30 min)

### Day 4-5: Password Reset Flow
- [ ] Create forgot password page
- [ ] Create reset password page
- [ ] Implement POST /api/auth/forgot-password
- [ ] Implement POST /api/auth/reset-password
- [ ] Add email service integration (optional)
- [ ] Add token generation & validation
- [ ] Add password strength validator

### Day 5-7: Testing & Polish
- [ ] Test login flow end-to-end
- [ ] Test password reset flow
- [ ] Test session management
- [ ] Test quick dev login button
- [ ] Add error messages
- [ ] Add success messages
- [ ] Polish UI/UX
- [ ] Write documentation

---

## 🛠️ Detailed Implementation Guide

### Task 1: Create Login Page

#### File: `src/app/login/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import FloatLabelInput from '@/components/form/float-label-input';
import { toast } from 'sonner';

const loginSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();
  const router = useRouter();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        login(result.user, result.token);
        toast.success('Login successful!');
        router.push('/dashboard');
      } else {
        toast.error(result.message || 'Login failed');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick dev login (only visible in development)
  const quickDevLogin = () => {
    setValue('studentId', '25A-MED-NSC-0239');
    setValue('password', 'Test@123');
    handleSubmit(onSubmit)();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full p-8 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-center mb-6">
          Cosmopolitan Student Portal
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FloatLabelInput
            label="Student ID"
            type="text"
            {...register('studentId')}
            error={errors.studentId?.message}
          />

          <FloatLabelInput
            label="Password"
            type="password"
            {...register('password')}
            error={errors.password?.message}
          />

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        {process.env.NODE_ENV === 'development' && (
          <Button
            type="button"
            variant="outline"
            className="w-full mt-4 border-dashed"
            onClick={quickDevLogin}
          >
            🚀 Quick Login (25A-MED-NSC-0239)
          </Button>
        )}

        <div className="mt-4 text-center text-sm text-gray-600">
          <a href="/forgot-password" className="hover:underline">
            Forgot Password?
          </a>
        </div>
      </div>
    </div>
  );
}
```

**Steps:**
1. Create file `src/app/login/page.tsx`
2. Create FloatLabelInput component (see below)
3. Test login UI (styling, animations)
4. Connect to auth store
5. Test form validation

---

### Task 2: Create FloatLabelInput Component

#### File: `src/components/form/float-label-input.tsx`

```typescript
'use client';

import { forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface FloatLabelInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const FloatLabelInput = forwardRef<HTMLInputElement, FloatLabelInputProps>(
  ({ label, error, className, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    const isFloating = isFocused || hasValue || props.value;

    return (
      <div className="relative">
        <Input
          ref={ref}
          {...props}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            setHasValue(!!e.target.value);
            props.onBlur?.(e);
          }}
          className={cn(
            'pt-6 pb-2 h-14',
            error && 'border-red-500',
            className
          )}
        />
        <Label
          className={cn(
            'absolute left-3 transition-all duration-200 pointer-events-none',
            isFloating
              ? 'top-1 text-xs text-primary'
              : 'top-1/2 -translate-y-1/2 text-base text-gray-500',
            error && 'text-red-500'
          )}
        >
          {label}
        </Label>
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
      </div>
    );
  }
);

FloatLabelInput.displayName = 'FloatLabelInput';

export default FloatLabelInput;
```

**Steps:**
1. Create folder `src/components/form/`
2. Create `float-label-input.tsx`
3. Test animations (focus, blur, value)
4. Test error states
5. Make reusable for all forms

---

### Task 3: Implement Login API Route

#### File: `src/app/api/auth/login/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { comparePassword } from '@/lib/db/auth';
import { generateAccessToken, generateRefreshToken } from '@/lib/db/auth';
import { z } from 'zod';

const loginSchema = z.object({
  studentId: z.string(),
  password: z.string(),
});

// Rate limiting (in-memory, replace with Redis in production)
const loginAttempts = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const attempt = loginAttempts.get(ip);

  if (!attempt || now > attempt.resetTime) {
    loginAttempts.set(ip, { count: 1, resetTime: now + 15 * 60 * 1000 });
    return true;
  }

  if (attempt.count >= 5) {
    return false;
  }

  attempt.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown';

    // Rate limiting
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { message: 'Too many login attempts. Try again in 15 minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { studentId, password } = loginSchema.parse(body);

    // Find student by ID or email
    const student = await prisma.sm_student_information.findFirst({
      where: {
        OR: [
          { StudentID: studentId },
          { EmailAddress: studentId },
        ],
      },
    });

    if (!student) {
      return NextResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Compare password (assuming Password field exists)
    const isValid = await comparePassword(password, student.Password);

    if (!isValid) {
      return NextResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Generate tokens
    const accessToken = generateAccessToken({ studentId: student.StudentID });
    const refreshToken = generateRefreshToken({ studentId: student.StudentID });

    // Set HTTP-only cookies
    const response = NextResponse.json({
      message: 'Login successful',
      user: {
        studentId: student.StudentID,
        name: `${student.FirstName} ${student.Surname}`,
        email: student.EmailAddress,
        course: student.CourseCode,
        level: student.StudentLevel,
        semester: student.StudentSemester,
      },
      token: accessToken,
    });

    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60, // 24 hours
      path: '/',
    });

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'An error occurred during login' },
      { status: 500 }
    );
  }
}
```

**Steps:**
1. Create folder `src/app/api/auth/login/`
2. Create `route.ts`
3. Test login with 25A-MED-NSC-0239
4. Test rate limiting
5. Test error cases

---

### Task 4: Create Authentication Middleware

#### File: `src/middleware.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/db/auth';

// Protected routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/profile',
  '/results',
  '/timetable',
  '/registration',
  '/payment',
  '/attendance',
  // Add more as you build them
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if route needs protection
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  // Get token from cookie
  const token = request.cookies.get('accessToken')?.value;

  if (!token) {
    // Redirect to login if no token
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Verify token
  const decoded = verifyToken(token);

  if (!decoded) {
    // Token invalid, redirect to login
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Token valid, allow request
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|logo.png|manifest.json).*)',
  ],
};
```

**Steps:**
1. Create `src/middleware.ts` at project root
2. Test protected routes
3. Test redirect to login
4. Test token validation

---

## 📊 Phase 2 Checklist

### Authentication Pages (4 tasks)
- [ ] Login page UI
- [ ] Forgot password page
- [ ] Reset password page
- [ ] Quick dev login button

### Form Components (3 tasks)
- [ ] FloatLabelInput component
- [ ] FloatTextarea component
- [ ] Password strength indicator

### API Routes (6 tasks)
- [ ] POST /api/auth/login
- [ ] POST /api/auth/logout
- [ ] POST /api/auth/refresh
- [ ] POST /api/auth/forgot-password
- [ ] POST /api/auth/reset-password
- [ ] GET /api/auth/session

### Middleware & Security (6 tasks)
- [ ] Authentication middleware
- [ ] JWT token validation
- [ ] Rate limiting
- [ ] Auto-refresh mechanism
- [ ] CSRF protection
- [ ] Session timeout

### Testing & Documentation (6 tasks)
- [ ] Test login flow
- [ ] Test password reset
- [ ] Test session management
- [ ] Test rate limiting
- [ ] Write API documentation
- [ ] Update project README

---

## 🎯 Success Criteria for Phase 2

### Functional Requirements ✅
- [ ] User can log in with valid credentials
- [ ] User can log out
- [ ] User stays logged in after page refresh
- [ ] User is redirected to login if accessing protected routes
- [ ] Quick dev login button works
- [ ] Password reset flow works
- [ ] Error messages are user-friendly
- [ ] Success messages appear

### Non-Functional Requirements ✅
- [ ] Login page loads in < 2 seconds
- [ ] API response time < 500ms
- [ ] Rate limiting prevents brute force attacks
- [ ] JWT tokens are secure (HTTP-only cookies)
- [ ] Password hashing is bcrypt with 12 rounds
- [ ] All inputs validated with Zod

---

## 🚀 Recommended Approach

### Option 1: Use Specialized Agents (Recommended)
Launch 2 agents in parallel:
- **React Frontend Expert**: Handle UI components (login page, forms)
- **Node.js Backend Architect**: Handle API routes and middleware

```bash
# You can say:
"Use 2 specialized agents to build Phase 2 authentication system"
```

### Option 2: Step-by-Step Implementation
Work through tasks sequentially:
1. Start with login page UI
2. Build FloatLabelInput component
3. Implement login API route
4. Add middleware
5. Test end-to-end
6. Add password reset

### Option 3: Hybrid Approach
- Build UI components first (visual progress)
- Then implement backend (API routes)
- Finally add middleware and security

---

## 📞 Need Help?

If you encounter issues:
1. Check [PHASE1_CHECKLIST.md](./PHASE1_CHECKLIST.md) - Is Phase 1 100% done?
2. Check MySQL is running - Most common issue!
3. Check Prisma is generated - Run `npx prisma generate`
4. Check documentation - [README.md](./README.md)

---

## 🎉 Ready to Start?

Once MySQL is running and Prisma is introspected, you can begin Phase 2!

**Recommended command:**
```
"Start Phase 2 with 2 specialized agents - build the authentication system"
```

---

**Last Updated**: October 14, 2025
**Phase**: 2 (Authentication System)
**Estimated Duration**: 1 Week
**Priority**: HIGH
