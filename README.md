# Cosmopolitan Student Portal

A comprehensive, modern Progressive Web Application (PWA) for student portal management built with Next.js 15+, TypeScript, Prisma ORM, and MySQL. This enterprise-grade application provides a complete digital solution for academic institution management, featuring student registration, examination results, attendance tracking, payment processing, and more.

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Database Schema](#-database-schema)
- [API Documentation](#-api-documentation)
- [Authentication & Security](#-authentication--security)
- [Development Workflow](#-development-workflow)
- [PWA Features](#-pwa-features)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

## 📱 Features

### Core Modules

#### 1. Authentication & Authorization
- Secure JWT-based authentication
- Password hashing with bcrypt (10 rounds)
- HTTP-only secure cookies
- Role-based access control
- Session management with 7-day token expiry
- XSS and CSRF protection

#### 2. Student Dashboard
- Real-time student information display
- Academic performance overview
- Quick access to all modules
- Personalized notifications
- Attendance summary
- Financial status overview

#### 3. Examination Results
- Semester-wise result viewing
- GPA and CGPA calculation (5.0 scale)
- Credit unit tracking
- Financial clearance verification
- Printable academic transcripts (A4 landscape)
- Grade point system: A+ (5.0), A (4.5), B+ (4.0), B (3.5), C+ (3.0), C (2.5), D (2.0), F (0.0)
- Pass/Fail decision tracking

#### 4. Module Registration
- Online course registration
- Semester-based module selection
- Credit unit validation
- Pre-requisite checking
- Registration status tracking
- Module drop/add functionality

#### 5. Attendance Management
- Real-time attendance tracking
- QR code-based check-in
- Attendance percentage calculation
- Semester-wise attendance reports
- Class-by-class breakdown
- Attendance alerts for low percentage

#### 6. Payment Processing
- Online fee payment
- Payment history tracking
- Receipt generation
- Outstanding balance display
- Payment confirmation emails
- Financial clearance management

#### 7. Module Evaluation
- Lecturer evaluation forms
- Anonymous feedback system
- Rating submission tracking
- Mandatory evaluation for result access

#### 8. Timetable & Schedule
- Personal class schedule
- Semester timetable view
- Exam schedule display
- Calendar integration
- Room and lecturer information

#### 9. Deferment Management
- Semester deferment requests
- Status tracking (Pending/Approved/Rejected)
- Document upload support
- Approval workflow

#### 10. Complaints System
- Online complaint submission
- Complaint tracking
- Status updates
- Response notification

### Progressive Web App (PWA) Features

- ✅ **Installable** - Works as standalone app on all devices
- ✅ **Offline Support** - Access cached data without internet
- ✅ **Push Notifications** - Real-time updates and alerts
- ✅ **Responsive Design** - Optimized for mobile, tablet, and desktop
- ✅ **Fast Loading** - Service worker caching for instant loads
- ✅ **Auto Updates** - Background sync for latest content

## 🏗️ Architecture

### Application Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client Layer (Browser)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Next.js    │  │   Service    │  │   IndexedDB  │  │
│  │  App Router  │  │    Worker    │  │   (Cache)    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↕ HTTP/HTTPS
┌─────────────────────────────────────────────────────────┐
│              Server Layer (Next.js API Routes)           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ API Routes   │  │ Middleware   │  │  Auth Guard  │  │
│  │ (/api/*)     │  │  (JWT Auth)  │  │  (Session)   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          ↕ Prisma ORM
┌─────────────────────────────────────────────────────────┐
│              Database Layer (MySQL 8.4.6)                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │   Student    │  │   Academic   │  │   Finance    │  │
│  │   Tables     │  │   Tables     │  │   Tables     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Design Patterns

- **API Route Handlers**: RESTful API design with Next.js 15 App Router
- **Server Components**: Optimized performance with React Server Components
- **Client Components**: Interactive UI with 'use client' directive
- **Data Fetching**: TanStack Query for caching and synchronization
- **State Management**: Zustand for global state + React Query for server state
- **Error Handling**: Centralized error handling with custom error classes
- **Authentication**: JWT tokens with HTTP-only cookies
- **Database Access**: Prisma ORM with type-safe queries

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.5.5 (App Router, React 19)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 3.x
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Data Fetching**: TanStack Query (React Query) v5
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod validation
- **Toast Notifications**: Sonner

### Backend
- **Runtime**: Node.js (via Next.js)
- **API**: Next.js API Routes (App Router)
- **Database**: MySQL 8.4.6
- **ORM**: Prisma 6.x
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Security**: bcrypt (10 rounds), XSS protection

### PWA & Performance
- **PWA**: next-pwa with Workbox
- **Service Worker**: Custom caching strategies
- **Manifest**: Web app manifest for installation
- **Caching**: 4-minute stale-time for API responses
- **Bundle Optimization**: Code splitting and lazy loading

### Development Tools
- **Code Quality**: ESLint + Prettier
- **Type Checking**: TypeScript strict mode
- **Git**: Version control with .gitignore
- **Database Tools**: Prisma Studio for database management

## 📁 Project Structure

```
cosmopolitan-portal/
├── public/
│   ├── logo.png                    # Institution logo
│   ├── manifest.json               # PWA manifest
│   └── icons/                      # PWA icons
├── src/
│   ├── app/
│   │   ├── (auth)/                 # Authentication routes
│   │   │   ├── login/
│   │   │   │   └── page.tsx        # Login page
│   │   │   └── register/
│   │   │       └── page.tsx        # Registration page
│   │   ├── dashboard/              # Protected dashboard routes
│   │   │   ├── page.tsx            # Dashboard home
│   │   │   ├── results/
│   │   │   │   └── page.tsx        # Examination results (with print layout)
│   │   │   ├── attendance/
│   │   │   │   └── page.tsx        # Attendance tracking
│   │   │   ├── timetable/
│   │   │   │   └── page.tsx        # Class timetable
│   │   │   ├── payment/
│   │   │   │   └── page.tsx        # Payment processing
│   │   │   ├── registration/       # Module registration workflows
│   │   │   │   ├── new-student/    # New student registration
│   │   │   │   ├── register-modules/ # Module registration
│   │   │   │   ├── add-drop/       # Add/Drop modules
│   │   │   │   ├── defer/          # Deferment requests
│   │   │   │   ├── complaint/      # Complaint submission
│   │   │   │   ├── module-evaluation/ # Lecturer evaluation
│   │   │   │   └── print/          # Print registration forms
│   │   │   └── profile/
│   │   │       └── page.tsx        # Student profile
│   │   ├── api/                    # API Routes
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   │   └── route.ts    # POST /api/auth/login
│   │   │   │   ├── logout/
│   │   │   │   │   └── route.ts    # POST /api/auth/logout
│   │   │   │   └── validate/
│   │   │   │       └── route.ts    # GET /api/auth/validate
│   │   │   ├── student/
│   │   │   │   ├── profile/
│   │   │   │   │   └── route.ts    # GET /api/student/profile
│   │   │   │   └── dashboard/
│   │   │   │       └── route.ts    # GET /api/student/dashboard
│   │   │   ├── results/
│   │   │   │   ├── [semester]/
│   │   │   │   │   └── route.ts    # GET /api/results/:semester
│   │   │   │   ├── semesters/
│   │   │   │   │   └── route.ts    # GET /api/results/semesters
│   │   │   │   └── summary/
│   │   │   │       └── route.ts    # GET /api/results/summary (CGPA)
│   │   │   ├── attendance/
│   │   │   │   └── route.ts        # GET /api/attendance
│   │   │   └── timetable/
│   │   │       └── route.ts        # GET /api/timetable
│   │   ├── layout.tsx              # Root layout
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── select.tsx
│   │   │   └── ...
│   │   ├── results/
│   │   │   ├── ResultsTable.tsx    # Results data table
│   │   │   └── GpaCard.tsx         # GPA summary card
│   │   └── dashboard/
│   │       └── ...
│   ├── lib/
│   │   ├── prisma.ts               # Prisma client singleton
│   │   ├── auth.ts                 # JWT authentication utilities
│   │   ├── auth-request.ts         # Request authentication helpers
│   │   ├── errors.ts               # Error handling utilities
│   │   ├── api-handler.ts          # API response handlers
│   │   └── utils.ts                # Utility functions
│   ├── hooks/
│   │   └── use-auth.ts             # Authentication hooks
│   └── types/
│       └── index.ts                # TypeScript type definitions
├── prisma/
│   ├── schema.prisma               # Prisma schema (database models)
│   └── migrations/                 # Database migrations
├── docs/
│   ├── COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md
│   ├── PHASE1_COMPLETE.md
│   └── README.md
├── .gitignore                      # Git ignore rules
├── .env                            # Environment variables (not in git)
├── next.config.js                  # Next.js configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies and scripts
└── README.md                       # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **MySQL**: 8.4.6 (included in project setup)
- **Git**: For version control
- **Windows**: This setup is optimized for Windows (uses .bat scripts)

### First Time Setup

**Step 1: Setup MySQL Database** (One-Time Only)

Right-click `setup-mysql.bat` and select **"Run as Administrator"**

This automated script will:
- Initialize MySQL 8.4.6 server
- Create `cosmopolitanedu_db` database with UTF-8 encoding
- Import all required tables from SQL dump file
- Configure connection credentials (root/Password)
- Start MySQL service

After completion, check `SETUP_COMPLETE.md` for verification steps.

**Step 2: Install Dependencies**

```bash
# Install all npm packages
npm install
```

**Step 3: Configure Environment Variables**

Create a `.env` file in the root directory:

```env
# Database Configuration
DATABASE_URL="mysql://root:Password@localhost:3306/cosmopolitanedu_db"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Application
NODE_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Institution Details
NEXT_PUBLIC_INSTITUTION_NAME="Cosmopolitan University"
NEXT_PUBLIC_INSTITUTION_EMAIL="info@cosmopolitan.edu.ng"
NEXT_PUBLIC_INSTITUTION_PHONE="+234 805 208 0828"
```

**Step 4: Initialize Prisma**

```bash
# Pull database schema to Prisma
npx prisma db pull

# Generate Prisma client
npx prisma generate

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

**Step 5: Start Development Server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Subsequent Runs

For daily development, simply run:

```bash
npm run dev
```

The MySQL service should auto-start. If not, run `setup-mysql.bat` as admin.

## 🗄️ Database Schema

### Key Tables Overview

#### Student Management (sm_*)
- `sm_student_information` - Student personal and academic details
- `sm_student_registered_module` - Module registration records
- `sm_module_result_entry` - Examination results and grades
- `sm_student_attendance` - Attendance records (legacy)

#### Academic Management (am_*)
- `am_course` - Course/Program definitions
- `am_module` - Module/Course details with credit units
- `am_module_running` - Active modules per semester
- `am_room` - Classroom information

#### Timetable Management (timetable_*)
- `timetable_semester` - Semester periods
- `timetable_routine` - Class schedules
- `timetable_exam` - Examination schedules

#### Finance (finance_*)
- `finance_clearance` - Financial clearance status per semester
- `finance_payment` - Payment transactions
- `finance_fee_structure` - Fee definitions

#### Attendance (attendance)
- `attendance` - QR code-based attendance records

#### User Management
- `student_login` - Authentication credentials (hashed passwords)

### Entity Relationships

```
sm_student_information (1) ─── (N) sm_student_registered_module
                          └─── (N) sm_module_result_entry
                          └─── (N) finance_clearance
                          └─── (N) attendance

am_module (1) ─── (N) sm_student_registered_module
          └─── (N) sm_module_result_entry
          └─── (N) timetable_routine

timetable_semester (1) ─── (N) sm_student_registered_module
                      └─── (N) sm_module_result_entry
                      └─── (N) finance_clearance
```

## 🔌 API Documentation

All API endpoints are protected with JWT authentication unless specified.

### Authentication

#### POST /api/auth/login
Login with student credentials.

**Request:**
```json
{
  "studentId": "25A-MED-NSC-0239",
  "password": "Test@123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "studentId": "25A-MED-NSC-0239",
    "firstName": "John",
    "lastName": "Doe",
    "courseCode": "MED-NSC"
  }
}
```

**Cookie Set:** `auth-token` (HTTP-only, Secure, 7 days)

#### POST /api/auth/logout
Logout and clear authentication cookie.

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### GET /api/auth/validate
Validate current JWT token.

**Response:**
```json
{
  "success": true,
  "data": {
    "studentId": "25A-MED-NSC-0239",
    "isValid": true
  }
}
```

### Student Profile

#### GET /api/student/profile
Get complete student profile information.

**Response:**
```json
{
  "success": true,
  "data": {
    "studentId": "25A-MED-NSC-0239",
    "firstName": "John",
    "middleName": "Paul",
    "surname": "Doe",
    "email": "test@cosmopolitan.edu",
    "phone": "+234 123 456 7890",
    "courseCode": "MED-NSC",
    "courseName": "Medicine and Surgery",
    "studentLevel": "300",
    "status": "Active",
    "isActive": true
  }
}
```

#### GET /api/student/dashboard
Get dashboard summary data.

**Response:**
```json
{
  "success": true,
  "data": {
    "studentInfo": {...},
    "currentSemester": "25A",
    "cgpa": 4.25,
    "totalCreditsCompleted": 45,
    "attendancePercentage": 87.5,
    "registeredModules": 6,
    "financialStatus": "Cleared",
    "pendingEvaluations": 2
  }
}
```

### Results & Grades

#### GET /api/results/semesters
Get list of semesters with available results.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "code": "25A",
      "name": "2025 First Semester",
      "startDate": "2025-01-06",
      "endDate": "2025-05-30"
    },
    {
      "code": "24C",
      "name": "2024 Second Semester",
      "startDate": "2024-08-05",
      "endDate": "2024-12-20"
    }
  ]
}
```

#### GET /api/results/:semester
Get examination results for a specific semester.

**Parameters:**
- `semester` - Semester code (e.g., "25A")

**Response:**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "moduleCode": "MED301",
        "moduleName": "Anatomy",
        "grade": "A",
        "creditUnit": 4,
        "gradePoint": 4.5,
        "decision": "Pass",
        "isLecturerRated": true
      }
    ],
    "semesterGPA": 4.25,
    "totalCredits": 20,
    "clearedToView": true,
    "studentInfo": {
      "firstName": "John",
      "middleName": "Paul",
      "surname": "Doe",
      "studentId": "25A-MED-NSC-0239",
      "courseCode": "MED-NSC",
      "courseName": "Medicine and Surgery",
      "studentLevel": "300"
    },
    "semesterInfo": {
      "code": "25A",
      "name": "2025 First Semester"
    }
  }
}
```

#### GET /api/results/summary
Get overall academic summary with CGPA.

**Response:**
```json
{
  "success": true,
  "data": {
    "allResults": {
      "25A": [{...}],
      "24C": [{...}]
    },
    "cgpa": 4.15,
    "totalCreditsCompleted": 65,
    "totalCreditsRequired": 120,
    "semesterGPAs": [
      {
        "semester": "25A",
        "semesterName": "2025 First Semester",
        "gpa": 4.25,
        "credits": 20
      }
    ]
  }
}
```

### Attendance

#### GET /api/attendance?semester=25A
Get attendance records for a semester.

**Query Parameters:**
- `semester` - Semester code (optional, defaults to current)

**Response:**
```json
{
  "success": true,
  "data": {
    "attendanceRecords": [
      {
        "moduleCode": "MED301",
        "moduleName": "Anatomy",
        "totalClasses": 24,
        "attendedClasses": 21,
        "percentage": 87.5
      }
    ],
    "overallPercentage": 85.2
  }
}
```

## 🔐 Authentication & Security

### JWT Authentication Flow

1. **Login**: User submits credentials → Server validates → JWT token generated → Token stored in HTTP-only cookie
2. **Protected Routes**: Each request → Middleware extracts token → Verifies signature → Extracts studentId → Attaches to request
3. **Logout**: Cookie cleared → Client redirected to login

### Security Measures

- **Password Hashing**: bcrypt with 10 salt rounds
- **JWT Tokens**: Signed with HS256 algorithm, 7-day expiry
- **HTTP-Only Cookies**: Prevents XSS attacks
- **Secure Cookies**: HTTPS-only in production
- **SameSite**: CSRF protection
- **Input Validation**: Zod schemas for all forms
- **SQL Injection Prevention**: Prisma parameterized queries
- **XSS Prevention**: React auto-escaping + DOMPurify
- **CORS**: Configured for allowed origins only
- **Rate Limiting**: Implemented on auth endpoints

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

## 🔧 Development Workflow

### Available Scripts

```bash
# Development
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run format       # Format code with Prettier

# Database
npx prisma studio    # Open Prisma Studio (database GUI)
npx prisma db pull   # Pull schema from database
npx prisma generate  # Generate Prisma client
npx prisma migrate dev  # Run migrations (not recommended for existing DB)

# Testing
npm run test         # Run tests (if configured)
```

### Development Best Practices

1. **Always use TypeScript** - No `any` types
2. **Follow naming conventions**:
   - Components: PascalCase (e.g., `ResultsTable.tsx`)
   - Utilities: camelCase (e.g., `getStudentId.ts`)
   - API routes: kebab-case (e.g., `/api/results/semesters`)
3. **Use Server Components by default** - Only add 'use client' when needed
4. **Implement error boundaries** - Catch and display errors gracefully
5. **Add loading states** - Use Suspense and loading.tsx files
6. **Cache API responses** - Use TanStack Query with appropriate stale times
7. **Validate all inputs** - Use Zod schemas
8. **Handle all errors** - Use centralized error handler
9. **Write meaningful commits** - Follow conventional commits
10. **Test before committing** - Ensure build succeeds

### Code Style Guide

```typescript
// ✅ Good: Descriptive names, type safety, error handling
export async function GET(request: NextRequest) {
  try {
    const studentId = getStudentId(request);
    const results = await prisma.sm_module_result_entry.findMany({
      where: { StudentID: studentId },
    });

    if (!results || results.length === 0) {
      throw notFoundError('Results');
    }

    return createSuccessResponse(results);
  } catch (error) {
    return handleError(error);
  }
}

// ❌ Bad: No types, poor error handling, magic strings
export async function GET(req: any) {
  const data = await prisma.sm_module_result_entry.findMany();
  return Response.json(data);
}
```

## 📱 PWA Features

### Installation

The app can be installed on:
- **Desktop**: Chrome, Edge, Opera (Install button in address bar)
- **Android**: Chrome, Samsung Internet (Add to Home Screen)
- **iOS**: Safari (Add to Home Screen)

### Offline Support

- **Cached Pages**: Dashboard, Results, Attendance
- **Cached API Responses**: 4-minute cache with background refresh
- **IndexedDB Storage**: Persistent client-side database
- **Service Worker**: Custom caching strategies

### Push Notifications

Enable push notifications to receive:
- New result announcements
- Payment reminders
- Attendance alerts
- Important announcements
- Examination schedules

## 🚀 Deployment

### Production Build

```bash
# Build optimized production bundle
npm run build

# Test production build locally
npm run start
```

### Environment Variables (Production)

```env
NODE_ENV="production"
NEXT_PUBLIC_APP_URL="https://portal.cosmopolitan.edu.ng"
DATABASE_URL="mysql://user:password@production-host:3306/cosmopolitanedu_db"
JWT_SECRET="strong-random-secret-minimum-32-chars"
```

### Deployment Platforms

#### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy automatically on push

#### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

#### VPS/Cloud Server
1. Install Node.js 18+
2. Clone repository
3. Configure environment variables
4. Install dependencies: `npm ci`
5. Build: `npm run build`
6. Use PM2: `pm2 start npm --name "cosmopolitan-portal" -- start`
7. Configure Nginx reverse proxy

## 🐛 Troubleshooting

### Common Issues

#### MySQL Connection Error
```
Error: P1001: Can't reach database server at `localhost:3306`
```
**Solution**: Run `setup-mysql.bat` as Administrator to start MySQL service.

#### Prisma Client Not Generated
```
Error: Cannot find module '@prisma/client'
```
**Solution**: Run `npx prisma generate` to generate the client.

#### JWT Token Invalid
```
Error: JsonWebTokenError: invalid token
```
**Solution**: Clear cookies and login again. Check JWT_SECRET in .env.

#### Build Errors
```
Error: Type error: Property 'X' does not exist on type 'Y'
```
**Solution**: Check TypeScript types in `src/types`. Run `npx prisma generate` if database types are missing.

#### Port 3000 Already in Use
```
Error: Port 3000 is already in use
```
**Solution**:
- Kill process: `npx kill-port 3000`
- Or use different port: `PORT=3001 npm run dev`

### Database Issues

If data seems incorrect:
1. Check Prisma schema matches database
2. Run `npx prisma db pull` to sync schema
3. Verify student exists: `StudentID = '25A-MED-NSC-0239'`
4. Check semester codes match: `SemesterCode = '25A'`

### Debug Mode

Enable detailed logging:
```env
DEBUG=prisma:*
LOG_LEVEL=debug
```

## 🤝 Contributing

### Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/cosmopolitan-portal.git`
3. Create feature branch: `git checkout -b feature/amazing-feature`
4. Make changes and test thoroughly
5. Commit: `git commit -m "feat: add amazing feature"`
6. Push: `git push origin feature/amazing-feature`
7. Open Pull Request

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting, missing semicolons
refactor: code restructuring
test: adding tests
chore: maintenance tasks
```

### Pull Request Checklist

- [ ] Code follows project style guide
- [ ] TypeScript types are properly defined
- [ ] All tests pass (when implemented)
- [ ] Build succeeds (`npm run build`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] Changes are documented
- [ ] Commit messages follow convention

## 🧪 Test Credentials

For development and testing purposes:

```
Student ID: 25A-MED-NSC-0239
Password: Test@123
Email: test@cosmopolitan.edu
Phone: +234 123 456 7890
```

**Note**: Change default credentials in production.

## 📞 Support & Contact

- **Institution**: Cosmopolitan University
- **Address**: 32 Yakubu James Pam, Ali Muhammad Zarah St, opposite National Hospital, Central Business District, Abuja 900001, Federal Capital Territory
- **Email**: info@cosmopolitan.edu.ng
- **Phone**: +234 805 208 0828
- **Documentation**: See [docs/](./docs/) folder for detailed guides

## 📄 License

This project is proprietary software developed for Cosmopolitan University. All rights reserved.

## 📚 Additional Documentation

For more detailed information, see:

- **[Requirements Document](./docs/COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md)** - Complete feature specifications
- **[Phase 1 Report](./docs/PHASE1_COMPLETE.md)** - Initial setup and infrastructure
- **[Developer Guide](./docs/README.md)** - Comprehensive development documentation

---

**Version**: 0.1.0
**Last Updated**: January 2025
**Built with** ❤️ **by Cosmopolitan Education Team**
